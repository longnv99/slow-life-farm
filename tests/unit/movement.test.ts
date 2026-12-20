import { expect, it } from 'vitest'
import { FixedLoop } from '../../src/core/loop'
import { homePose, move, stop } from '../../src/core/preview'
import { Input } from '../../src/input/input'
import { arc, fishingSpot } from '../../src/fishing/cast'
import { groundAt, type Ground, type Surface } from '../../src/world/ground'
import { land, player, yardGate } from '../../src/world/layout'
import { walkable, type Pose } from '../../src/world/navigation'

const dt = 1 / 60
const idle = new Input().sample()
const forward = { ...idle, forward: 1 }
function advance(p: Pose, n: number, frame = idle, ground = groundAt) {
  for (let i = 0; i < n; i++) p = move(p, frame, dt, 1, undefined, ground)
  return p
}

it('P01–04 repeats the same 10 s timeline, including contact ticks, at 30/60/90/144 FPS', () => {
  function replay(fps: number) {
    const loop = new FixedLoop()
    let tick = 0, dropped = 0, pose = homePose()
    const contacts: [number, Pose['step'], number][] = []
    const input = new Input()
    for (let f = 0; f < fps * 10; f++) {
      dropped += loop.advance(1 / fps, seconds => {
        if (tick === 0) input.key('KeyW', true)
        if (tick === 60) input.key('ShiftLeft', true)
        if (tick === 120) input.key('ShiftLeft', false)
        if (tick === 150 || tick === 300) input.jump()
        if (tick === 210 || tick === 390) input.look(Math.PI / 0.003, 10)
        if (tick === 450) input.key('KeyW', false)
        if (tick === 480) input.stick(0.5, -0.4)
        if (tick === 540) input.clear()
        pose = move(pose, input.sample(), seconds, 1)
        if (pose.step || pose.landing) contacts.push([tick, pose.step, pose.landing])
        tick++
      }).dropped
    }
    expect(tick).toBe(600)
    expect(dropped).toBe(0)
    expect(contacts.filter(c => c[2])).toHaveLength(2)
    return { pose, contacts }
  }
  const base = replay(60)
  for (const fps of [30, 90, 144]) expect(replay(fps)).toEqual(base)
  console.log('600 ticks', base.pose, base.contacts.length)
})

it('P01 reaches walk in 0.20 s, brakes within 0.18 s and never drifts over ten cycles', () => {
  let p = homePose()
  for (let i = 0; i < 10; i++) {
    const frame = { ...forward, forward: i % 2 ? -1 : 1 }
    for (let j = 1; j <= 12; j++) {
      p = advance(p, 1, frame)
      expect(Math.abs(p.vz)).toBeCloseTo(j * player.speed / 12, 9)
    }
    p = advance(p, 18, frame)
    const at = p.z
    p = advance(p, 10)
    expect(p.vz).toBe(0)
    expect(Math.abs(p.z - at)).toBeCloseTo(0.19875, 9)
    expect(advance(p, 60)).toEqual(p)
  }
  expect(p.z).toBeCloseTo(0, 10)
})

it('P01–03 limits turn acceleration, handles half stick, sprint, downshift and interruption', () => {
  let p = advance(homePose(), 15, { ...forward, forward: 0.5 })
  expect(p.vz).toBe(-player.speed / 2)
  p = advance(p, 30, { ...forward, run: true })
  expect(p.vz).toBe(-player.run)
  p = advance(p, 1, forward)
  expect(p.vz).toBeCloseTo(-player.run + player.runBraking * dt)
  p = advance(p, 15, forward)
  expect(p.vz).toBe(-player.speed)
  p = advance(p, 1, { ...forward, lookX: Math.PI / 0.003 })
  expect(p.vz).toBeGreaterThan(-player.speed)
  expect(p.vz).toBeLessThan(0)
  expect(advance(p, 25, forward).vz).toBeCloseTo(player.speed)
  const paused = stop(p)
  expect(advance(paused, 60)).toEqual(paused)
  expect(homePose()).toMatchObject({ distance: 0, step: null, landing: 0, vx: 0, vz: 0 })
})

it('P04 consumes one jump through a 250 ms spike, hits a ceiling and lands exactly once', () => {
  const input = new Input()
  input.key('Space', true)
  const ceiling = player.height + 0.12
  const low: Ground = () => ({ ...groundAt(0, 0), ceiling })
  const loop = new FixedLoop()
  let peak = 0, landings = 0, p = homePose()
  const tick = () => {
    p = move(p, input.sample(), dt, 1, undefined, low)
    peak = Math.max(peak, p.lift)
    if (p.landing > 0) landings++
    expect(p.step).toBeNull()
  }
  expect(loop.advance(0.25, tick).dropped).toBe(10)
  expect(p.velocity).toBeLessThan(0)
  for (let i = 0; i < 90; i++) tick()
  expect(peak).toBeCloseTo(0.12)
  expect(landings).toBe(1)
  expect(p.grounded).toBe(true)
})

it('P01–04 emits a single stride during catch-up and never counts airborne motion or a reset', () => {
  const loop = new FixedLoop()
  let p = advance(homePose(), 30, forward)
  const cues: Pose['step'][] = []
  const { dropped } = loop.advance(0.25, seconds => {
    p = move(p, forward, seconds, 1)
    if (p.step) cues.push(p.step)
  })
  expect(dropped).toBe(10)
  expect(cues).toEqual(['left'])
  const before = p.distance
  p = advance(p, 1, { ...forward, jump: true })
  p = advance(p, 16, forward)
  expect(p.distance).toBe(before)
  expect(p.step).toBeNull()
  expect(p.lift).toBeGreaterThan(0.4)
  const frozen = stop(p)
  expect(advance(frozen, 30)).toMatchObject({ grounded: true, distance: before, step: null })
  expect(advance(homePose(), 1)).toEqual(homePose())
})

const base = groundAt(0, 0)
function ledge(height: number, ceiling = Infinity): Ground {
  return (_, z) => z < -0.45 ? { ...base, height, ceiling, support: 'step' } : base
}
it.each([0.179, 0.18, 0.181])('P05 resolves a %f m step up and down', height => {
  const sample = ledge(height)
  const p = advance(homePose(), 30, forward, sample)
  expect(p.grounded).toBe(true)
  if (height > 0.18) {
    expect(p.z).toBeGreaterThanOrEqual(-0.45)
    expect(p.vz).toBe(0)
  } else {
    expect(p.lift).toBe(height)
    expect(p.surface.support).toBe('step')
    expect(advance(p, 55, { ...forward, forward: -1 }, sample).lift).toBe(0)
  }
})

it('P05 checks headroom before a step, then falls and catches a lower floor', () => {
  expect(advance(homePose(), 30, forward, ledge(0.18, player.height + 0.179)).lift).toBe(0)
  const drop = ledge(-0.25)
  let p = advance(homePose(), 18, forward, drop)
  expect(p.grounded).toBe(false)
  const at = p.distance
  while (!p.grounded && p.z > -3) p = advance(p, 1, forward, drop)
  expect(p.distance).toBe(at)
  expect(p.lift).toBe(-0.25)
  expect(p.landing).toBeGreaterThan(0)
  expect(advance(p, 1, forward, drop).landing).toBe(0)
})

it.each([24.9, 25, 25.1])('P05 checks %f° ascent, slide and descent', degrees => {
  const a = degrees * Math.PI / 180
  const normal = { x: 0, y: Math.cos(a), z: Math.sin(a) }
  const slope: Ground = (_, z) => ({ ...base, height: -z * Math.tan(a), normal })
  const p = advance(homePose(), 25, { ...idle, right: 0.6, forward: 0.8 }, slope)
  expect(p.x).toBeGreaterThan(0.25)
  expect(p.lift).toBeCloseTo(-p.z * Math.tan(a))
  if (degrees > 25) expect(p.z).toBe(0)
  else expect(p.z).toBeLessThan(-0.5)
  const down = advance(p, 45, { ...forward, forward: -1 }, slope)
  expect(down.lift).toBeLessThan(0)
  expect(down.grounded).toBe(true)
})

it('P05 follows a diagonal contour on a steep incline', () => {
  const normal = { x: -0.5, y: Math.SQRT1_2, z: -0.5 }
  const slope: Ground = (x, z) => ({ ...base, height: (x + z) * Math.SQRT1_2, normal })
  const p = advance(homePose(), 30, { ...idle, right: 1 }, slope)
  expect(p.x).toBeGreaterThan(0.3)
  expect(p.z).toBeCloseTo(-p.x)
  expect(p.lift).toBeCloseTo(0)
})

it('P04–06 counts alternating footfalls only for real supported travel up to the dock edge', () => {
  let p = homePose()
  const feet = []
  for (let i = 0; i < 500; i++) {
    p = advance(p, 1, forward)
    if (p.step) feet.push(p.step)
  }
  expect(p.distance).toBeCloseTo(-p.z)
  expect(feet.length).toBe(Math.floor(p.distance / player.walkStride))
  expect(feet.every((foot, i) => foot === (i % 2 ? 'right' : 'left'))).toBe(true)
  expect(p.surface).toMatchObject({ material: 'wood', support: 'dock' })
  expect(advance(p, 60, forward)).toEqual(p)
  expect(fishingSpot(p)).toBe(true)
  const edge = p
  p = advance(p, 1, { ...forward, jump: true })
  expect(fishingSpot(p)).toBe(false)
  expect(advance(p, 1, { ...forward, jump: true }).velocity).toBeLessThan(p.velocity)
  let peak = 0, landings = 0
  for (let i = 0; i < 60; i++) {
    p = advance(p, 1, forward)
    if (p.landing) landings++
    peak = Math.max(peak, p.lift)
    expect(walkable(p.x, p.z)).toBe(true)
    expect(p.z).toBeGreaterThanOrEqual(land.dockEnd + player.radius)
    expect(p.distance).toBe(edge.distance)
  }
  expect(peak).toBeCloseTo(player.jump ** 2 / (2 * player.gravity), 3)
  expect(landings).toBe(1)
  expect(arc(p, 10, 0)).toEqual(arc(edge, 10, 0))
})

it('P06 slides beside a wall, stops at a closed gate and preserves contact material', () => {
  // This fixture exercises the static wall without loading the moving door.
  const start = { ...homePose(), x: 3.43, z: 3 }
  expect(walkable(start.x,start.z)).toBe(true)
  const p = advance(start, 45, { ...idle, right: 0.6, forward: 0.8 })
  expect(p.x - start.x).toBeGreaterThan(.5)
  expect(p.z).toBeLessThan(2.43)
  expect(p.z).toBeGreaterThan(2.4)
  let q = { ...homePose(), x: 25, z: 3 }
  const gate = yardGate(false)
  for (let i = 0; i < 90; i++) q = move(q, { ...idle, forward: -1 }, dt, 1, gate)
  expect(q.z).toBeLessThan(4.1)
  expect(q.step).toBeNull()
  const stone: Surface = { ...base, material: 'stone', wet: true }
  expect(advance(homePose(), 1, forward, () => stone).surface).toBe(stone)
  expect(groundAt(0, -6).material).toBe('soil')
  expect(groundAt(-6, -10).material).toBe('grass')
})

it('VA-08B P05 P06 follows the flagstones and both treads in either direction without falling', () => {
  let p=homePose()
  expect(groundAt(.38,-3.25).material).toBe('stone')
  for (const sign of [1,-1]) {
    const reached=new Set<number>()
    for(let n=0;n<390;n++) {
      const previous=p.lift
      p=advance(p,1,{...idle,forward:sign})
      expect(p.grounded).toBe(true)
      expect(p.lift).toBeCloseTo(p.surface.height)
      expect(Math.abs(p.lift-previous)).toBeLessThanOrEqual(.18)
      expect(p.surface.normal.y).toBeGreaterThanOrEqual(Math.cos(25*Math.PI/180))
      reached.add(p.lift)
    }
    expect(reached.has(.075) && reached.has(.15)).toBe(true)
    p=advance(p,18)
    if(sign===1) expect(p.surface.support).toBe('dock')
  }
  expect(Math.abs(p.z)).toBeLessThan(.55)
  expect(p.surface.support).toBe('porch')
})
