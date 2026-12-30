import { describe, expect, it } from 'vitest'
import { homePose, move } from '../../src/core/preview'
import { Input } from '../../src/input/input'
import { bank, bodies, land, paths, player, sites, trail, type Point } from '../../src/world/layout'
import { targetAt, travel, walkable } from '../../src/world/navigation'
import { Interaction } from '../../src/world/interaction'

const routes: Record<string, [number, number][]> = {
  'Nhà gỗ': [[2.18,0],[2.18,4],[0,4],[0,6]],
  'Bến câu': [[0, -17]],
  'Vườn rau': [
    [0, -5],
    [14, -5],
    [14, 0],
  ],
  'Nhà kính': [
    [0, -5],
    [14, -5],
    [14, 14],
  ],
  'Sân gà': [
    [0, -5],
    [12, -5],
    [24, -4],
    [25, 7],
    [25, 11],
  ],
  'Kho dụng cụ': [
    [0, -5],
    [-12, -5],
    [-18, -4],
    [-18, 5],
  ],
  'Quầy ven đường': [
    [0, -5],
    [-10, -5],
    [-10, -3.6],
  ],
  'Đồng cỏ': [
    [0, -5],
    [-12, -5],
    [-18, -4],
    [-25, 0],
    [-29, 6],
    [-29, 20],
  ],
  'Ghế ven hồ': [[0, -5], ...trail.slice(0, 81), [0, -66]],
}

function follow(start: Point, route: [number, number][]) {
  let p = start,
    distance = 0
  for (const [x, z] of route) {
    const dx = x - p.x,
      dz = z - p.z
    distance += Math.hypot(dx, dz)
    p = travel(p, dx, dz)
    expect(Math.hypot(p.x - x, p.z - z), 'blocked near ' + x + ',' + z).toBeLessThan(0.001)
  }
  return distance / player.speed
}

// Steer with the same analog intent as a stick, without teleporting at waypoints.
function walkRoute(route: [number, number][]) {
  let p = homePose(), ticks = 0
  const input = new Input()
  for (const [x, z] of route) {
    let remaining = Math.hypot(x - p.x, z - p.z)
    for (let n = 0; remaining > 0.24 && n < 60 * 60; n++) {
      input.stick((x - p.x) / remaining, (p.z - z) / remaining)
      p = move(p, input.sample(), 1 / 60, 1)
      if (!p.grounded || !walkable(p.x, p.z)) throw Error('Unsafe route at ' + p.x + ',' + p.z)
      ticks++
      remaining = Math.hypot(x - p.x, z - p.z)
    }
    expect(remaining, 'blocked near ' + x + ',' + z).toBeLessThanOrEqual(0.24)
  }
  input.stick(0, 0)
  for (let i = 0; i < 12; i++) p = move(p, input.sample(), 1 / 60, 1)
  const [x, z] = route.at(-1)!
  expect(Math.hypot(x - p.x, z - p.z)).toBeLessThan(0.25)
  expect([p.vx, p.vz]).toEqual([0, 0])
  return (ticks + 12) / 60
}

describe('walking from the porch', () => {
  for (const site of sites.slice(1))
    it(site.name + ' in less than a minute', () => {
      const seconds = follow(homePose(), routes[site.name]!)
      console.log(site.name, seconds.toFixed(2), 's')
      expect(seconds).toBeLessThan(60)
      const actual = walkRoute(routes[site.name]!)
      console.log('PA-01', site.name, actual.toFixed(2), 's')
      expect(actual).toBeLessThan(60)
    })
  it('keeps the center of each marked path open', () => {
    for (const path of paths) {
      const [x, z] = path[0]!
      expect(walkable(x, z)).toBe(true)
      follow({ x, z }, path)
      const [endX,endZ] = path.at(-1)!
      follow({ x: endX, z: endZ }, [...path].reverse())
    }
  })
  it('13.4 stops long steps and touch movement at the window ivy rim', () => {
    const x = -3.58, z = 1.46, clearance = player.radius + .207
    expect(walkable(x,z)).toBe(false)
    expect(walkable(x+clearance+.005,z)).toBe(true)
    const start = { ...homePose(), x:-2, z }
    const input = new Input()
    input.stick(-1,0)
    let pose = start
    for (let i=0;i<60;i++) pose = move(pose,input.sample(),1/60,1)
    for (const stop of [travel(start,-2,0),pose]) {
      expect(stop.x-x).toBeGreaterThanOrEqual(clearance)
      expect(stop.x-x).toBeLessThan(clearance+.06)
    }
  })
  it('13.4 keeps the tea table approach and the porch route to the door open', () => {
    // This corner clears the round rim but would be blocked by a square proxy.
    follow({ x:-1.65, z:.77 }, [[-1.65,1.12],[-3.16,1.12],[-1.65,1.12],[1.15,.96]])
  })
  it('allows a full circuit of the shoreline in both directions', () => {
    follow(homePose(), trail)
    follow(homePose(), [...trail].reverse())
    walkRoute(trail)
    walkRoute([...trail].reverse())
  })
  it('leaves a continuous casting corridor 3 to 25 m from the pier', () => {
    for (let distance = 3; distance <= 25; distance += 0.1) {
      expect(bank(0, -18 - distance)).toBeLessThan(-1)
    }
  })
  it('keeps the player on land or deck and within the four world edges', () => {
    expect(walkable(0, land.lakeZ)).toBe(false)
    expect(walkable(1.4, -17)).toBe(false)
    for (const sign of [-1, 1]) {
      expect(walkable(75 * sign, 0)).toBe(false)
      expect(walkable(0, 75 * sign)).toBe(false)
    }
    for (const [x, z] of trail) {
      const stop = travel({ x, z }, -x, land.lakeZ - z)
      expect(walkable(stop.x, stop.z)).toBe(true)
      expect(bank(stop.x, stop.z) >= 0.49 || (Math.abs(stop.x) < 1 && stop.z >= -18.68)).toBe(true)
    }
  })
  it('slides across a wall, even during long steps and jumps', () => {
    const end = travel({ x: -1.35, z: 1.23 }, 2, 3)
    expect(end.x).toBeCloseTo(.65)
    expect(end.z).toBeLessThan(1.6)
    const input = new Input()
    input.key('ShiftLeft', true)
    input.key('KeyS', true)
    input.jump()
    let p = { ...homePose(), x: -1.35, z: 1.23 }
    p = move(p, input.sample(), 1 / 60, 1)
    expect(p.lift).toBeGreaterThan(0)
    for (let i = 0; i < 90; i++) p = move(p, input.sample(), 1 / 60, 1)
    expect(p.lift).toBe(0)
    expect(p.z).toBeLessThan(1.6)
  })
})

it('has stable unique IDs and allows targeting every outdoor and greenhouse plot', () => {
  expect(new Set(bodies.map((b) => b.id)).size).toBe(bodies.length)
  const plots = bodies.filter((b) => b.kind === 'plot')
  expect(plots).toHaveLength(60)
  for (const { id, x, z } of plots) {
    expect(targetAt({ ...homePose(), x, z: z + 1.2, pitch: -0.94 })?.id).toBe(id)
  }
})

it('occludes through walls and respects distance and view direction', () => {
  const p = { ...homePose(), x: 2.68, z: 10.6, pitch: -.76 }
  expect(targetAt(p)).toBeUndefined()
  expect(targetAt({ ...p, z: 7.1, yaw: Math.PI })?.id).toBe('bed')
  expect(targetAt({ ...p, x:0,z:5.4, yaw: Math.PI })).toBeUndefined()
  expect(targetAt({ ...p, x:0,z:6.4 })).toBeUndefined()
})

it('selects all six slots including returning to the first by number', () => {
  const input = new Input(),
    state = new Interaction()
  for (const slot of [2, 3, 4, 5, 6, 1]) {
    input.key('Digit' + slot, true)
    state.update(homePose(), input.sample().command, 1 / 60)
    expect(state.slot).toBe(slot - 1)
    input.key('Digit' + slot, false)
  }
})

it('toggles only the aimed lantern, consumes one action per press and cancels tool selection', () => {
  const input = new Input(),
    state = new Interaction(),
    p = { ...homePose(), yaw: -0.61 }
  input.key('Digit4', true)
  input.key('KeyE', true)
  input.key('KeyE', true)
  for (let i = 0; i < 6; i++) state.update(p, input.sample().command, 1 / 60)
  expect(state.slot).toBe(3)
  expect([...state.unlit]).toEqual(['porch-light'])
  expect(state.hud(p).prompt).toContain('Thắp')
  state.update(p, 'act', 1 / 60)
  expect(state.unlit.size).toBe(0)
  state.update(p, 'cancel', 1 / 60)
  expect(state.slot).toBe(0)
  input.send('act')
  input.clear()
  expect(input.sample().command).toBeUndefined()
})
