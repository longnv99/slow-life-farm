import { legacy } from '../legacy'
import { describe, expect, it, vi } from 'vitest'
import { homePose, move } from '../../src/core/preview'
import { FixedLoop } from '../../src/core/loop'
import { Fishing, type Phase } from '../../src/fishing/fishing'
import { clearCast, arc, fishingSpot } from '../../src/fishing/cast'
import { daylight, fish, ids, odds } from '../../src/fishing/config'
import { record, total } from '../../src/fishing/journal'
import { createFarm, validFarm, type Farm } from '../../src/farm/farm'
import { FarmSession } from '../../src/farm/session'
import { Interaction } from '../../src/world/interaction'
import { lakePosition, lineCue } from '../../src/ui/lineHud'
import { generator, lakeside } from '../../src/world/layout'
import { walkable } from '../../src/world/navigation'
import { decodeWorld, worldVersion } from '../../src/persistence/world'
import { Input } from '../../src/input/input'
import { PerspectiveCamera } from 'three'
import { hands } from '../../src/render/hands'

const dock = { ...homePose(), z: -18.5 }
const dt = 1 / 60
function run(f: Fishing, steps: number, hold = false, press = false, water = daylight) {
  for (let i = 0; i < steps; i++) {
    const c = f.step(dock, dt, press && !i, hold, 1, water)
    if (c) return c
  }
}
function cast(f: Fishing, ticks = 91, p = dock) {
  f.step(p, dt, true, true, 1)
  for (let i = 0; i < ticks; i++) f.step(p, dt, false, true, 1)
  f.step(p, dt, false, false, 1)
}
function until(f: Fishing, phase: Phase, water = daylight) {
  for (let i = 0; i < 2600 && f.phase !== phase; i++) run(f, 1, false, false, water)
  expect(f.phase).toBe(phase)
}

it('VA-00A keeps fishing rolls independent of rendering and audio after session creation', () => {
  const trial = (draws: number) => {
    const random = vi.spyOn(Math, 'random').mockImplementation(generator(900))
    try {
      const f = new FarmSession(() => {}).fishing
      for (let i = 0; i < draws; i++) Math.random()
      cast(f, 71)
      until(f, 'Waiting')
      for (let i = 0; i < draws; i++) Math.random()
      until(f, 'Bite')
      run(f, 12, true, true)
      return [f.species, f.wait, f.force, f.phase, f.distance, f.tension]
    } finally {
      random.mockRestore()
    }
  }
  expect(trial(1000)).toEqual(trial(0))
})

it('G01 WORLD-04 uses walkable lake edges, not cabin, airborne, railing or reverse casts', () => {
  const f = new Fishing()
  for (const p of [homePose(), { ...dock, lift: 0.01 }, { ...dock, z: -13 }]) {
    cast(f, 10, p)
    expect(f.phase).toBe('Idle')
  }
  expect(walkable(0, dock.z)).toBe(true)
  for (let d = 3; d <= 25; d++) {
    expect(clearCast(dock, d)).toBe(true)
    expect(arc(dock, d, 1)).toEqual({ x: 0, y: 0, z: dock.z - d })
    expect(arc(dock, d, 0.5).y).toBeGreaterThan(arc(dock, d, 0).y / 2)
  }
  expect(clearCast({ ...dock, yaw: Math.PI / 2 }, 15)).toBe(false)
  let sites = 0
  for (let i = 0; i < 120; i++) {
    const yaw = (i * Math.PI) / 60
    const [x, z] = lakeside(yaw, 1)
    const p = { ...dock, x, z, yaw }
    if (walkable(x, z) && fishingSpot(p) && clearCast(p, 15)) sites++
  }
  expect(sites).toBeGreaterThan(20)
  cast(f, 90, { ...dock, yaw: Math.PI })
  expect(f.phase).toBe('Casting')
  until(f, 'Failed')
  expect(f.failure).toContain('Vướng')
  run(f, 119)
  expect(f.phase).toBe('Failed')
  run(f, 1)
  expect(f.phase).toBe('Idle')
  cast(f, 0)
  expect(f.cast).toBe(3)
  until(f, 'Waiting')
  run(f, 1, true, true)
  expect(f.phase).toBe('Waiting')
})

it.each([30, 60, 144])('G01 fixed loop at %i fps charges 1.5s then clamps distance', (fps) => {
  const f = new Fishing()
  run(f, 1, true, true)
  const loop = new FixedLoop()
  for (let i = 0; i < fps * 1.5; i++)
    loop.advance(1 / fps, () => {
      run(f, 1, true)
    })
  expect(f.cast).toBeCloseTo(25)
  run(f, 60, true)
  expect(f.cast).toBe(25)
})

for (const assist of [false, true])
  describe(assist ? 'Assist' : 'Relaxed', () => {
    function bite() {
      const f = new Fishing(generator(232))
      f.assist = assist
      cast(f)
      until(f, 'Bite')
      return f
    }
    it('G02 timeout exactly at window, early hold never hooks', () => {
      const f = bite()
      run(f, (assist ? 7 : 4) * 60 - 1, true)
      expect(f.phase).toBe('Bite')
      run(f, 1, true)
      expect(f.phase).toBe('Failed')
      expect(f.failure).toContain('nhả')
    })
    it.each([true, false])('G02 continuous danger only, winding %j', (hold) => {
      const f = bite()
      run(f, 1, hold, true)
      expect(f.tension).toBe(50)
      const field = hold ? 'high' : 'low'
      for (let i = 0; i < 300 && !f[field]; i++) run(f, 1, hold)
      expect(f[field]).toBe(dt)
      const count = (hold ? 2 : 3) * 60 * (assist ? 2 : 1)
      run(f, count - 2, hold)
      expect(f.phase).toBe('Reeling')
      run(f, 1, hold)
      expect(f.phase).toBe('Failed')
      expect(f.failure).toContain(hold ? 'đứt' : 'tuột')
    })
  })

it('G03 even the minimum cast fails when the player only holds reel', () => {
  const f = new Fishing(() => 0)
  cast(f, 0)
  until(f, 'Bite')
  run(f, 240, true, true)
  expect(f.failure).toContain('đứt')
})

it('G02 resets danger on recovery, ignores late hold after an interruption', () => {
  const f = new Fishing(generator(3))
  cast(f)
  until(f, 'Bite')
  run(f, 115, true, true)
  expect(f.high).toBeGreaterThan(0)
  f.interrupt()
  run(f, 100, true)
  expect(f.winding).toBe(false)
  expect(f.high).toBe(0)
  expect(f.phase).toBe('Reeling')
})

it('G02 G06 cancels all active phases, interrupt drops charge without release', () => {
  for (const state of ['Charging', 'Casting', 'Waiting', 'Bite', 'Reeling'] as const) {
    const f = new Fishing()
    if (state === 'Charging') run(f, 50, true, true)
    else cast(f)
    if (state === 'Waiting' || state === 'Bite') until(f, state)
    if (state === 'Reeling') {
      until(f, 'Bite')
      run(f, 1, true, true)
    }
    expect(f.phase).toBe(state)
    if (state === 'Charging') f.interrupt()
    else f.cancel()
    run(f, 300)
    expect(f.phase).toBe('Idle')
  }
})

it('G03 FISH-03 wins every species by managing tension in all conditions with equal Assist results', () => {
  const caught = new Set()
  const waits: number[] = []
  for (const weather of ['clear', 'fog', 'rain', 'hot'] as const)
    for (const light of ['dawn', 'day', 'dusk', 'night'] as const) {
      const water = { weather, light }
      const weights = odds(water, 25)
      expect(weights.reduce((a, b) => a + b)).toBeCloseTo(1)
      expect(weights.every((w) => w > 0)).toBe(true)
      expect(odds(water, 4)).not.toEqual(weights)
      for (const id of ids) {
        const index = ids.indexOf(id)
        const roll = weights.slice(0, index).reduce((a, b) => a + b, 0) + weights[index]! / 2
        function play(assist: boolean) {
          const rng = generator(99 + index)
          let first = true
          const f = new Fishing(() => {
            if (!first) return rng()
            first = false
            return roll
          })
          f.assist = assist
          cast(f)
          until(f, 'Bite', water)
          const force = f.force
          expect(f.species).toBe(id)
          expect(f.wait).toBeGreaterThanOrEqual(fish[id].wait[0])
          expect(f.wait).toBeLessThanOrEqual(fish[id].wait[1])
          waits.push(f.wait)
          let hold = false
          for (let i = 0; i < 4500; i++) {
            const next: boolean = f.phase === 'Bite' || (hold ? f.tension < 70 : f.tension <= 42)
            const c = run(f, 1, next, !hold && next, daylight)
            hold = next
            if (c) {
              expect(f.water).toEqual(water)
              expect(f.force).toBe(force)
              expect(f.phase).toBe('Caught')
              f.cancel()
              expect(f.phase).toBe('Caught')
              caught.add(id)
              return c
            }
          }
          throw Error(id + ' ' + f.phase + ' ' + f.failure)
        }
        expect(play(true)).toEqual(play(false))
      }
    }
  expect(caught.size).toBe(4)
  console.log('Skill trials', waits.length, 'wins, wait range', Math.min(...waits), Math.max(...waits))
})

function repository(farm: Farm) {
  let current = { schemaVersion: worldVersion, revision: 1, savedAt: 1, data: farm }
  return {
    load: async () => decodeWorld(structuredClone(current)),
    backup: async () => null,
    commit: async (data: Farm) => {
      await Promise.resolve()
      current = decodeWorld({ ...current, data, revision: current.revision + 1 })
      return current
    },
  }
}

it.each(['keep', 'release', 'reject'] as const)('PB-05B C11–13 same seed, five ticks/frame and %s', async (choice) => {
  const session = new FarmSession(() => {})
  const repo = repository(createFarm())
  await session.load(async () => repo)
  const reference = new Fishing(generator(89))
  session.fishing = new Fishing(generator(89))
  const rig = hands()
  rig.motion.reset(5)
  const camera = new PerspectiveCamera(70, 16 / 9, .04, 420)
  camera.position.set(0, 2.13, dock.z)
  const cues: string[] = []
  const frame = () => {
    rig.update(camera, dock, session, 5, 5 * dt, 0, choice === 'keep', 0)
    if (rig.catchRig.cue) cues.push(rig.catchRig.cue)
  }
  let held = false
  let expected
  for (let i = 0; i < 5000 && !expected; i++) {
    const next: boolean = i === 0 || reference.phase === 'Bite' ||
      (reference.phase === 'Reeling' && reference.tension < (held ? 70 : 40))
    expected = reference.step(dock, dt, next && !held, next, 1)
    session.angle(dock, dt, next && !held, next)
    if (i % 5 === 0) frame()
    held = next
  }
  expect(expected).toBeDefined()
  await session.flush()
  expect(session.farm.pendingCatch).toEqual(expected)
  const frozen = JSON.stringify(session.farm)
  for (let i = 0; i < 18; i++) frame()
  expect(JSON.stringify(session.farm)).toEqual(frozen)
  expect(rig.catchRig.fish?.visible).toBe(true)
  expect(rig.catchRig.lifting).toBe(false)
  if (choice === 'reject') repo.commit = async () => { throw Error('quota') }
  session.decide(1, choice !== 'release')
  session.decide(1, choice === 'release')
  for (let i = 0; i < 18; i++) frame()
  expect(rig.catchRig.fish?.visible).toBe(true)
  expect(rig.catchRig.creel.visible).toBe(false)
  expect(cues).toEqual([])
  await session.flush()
  let basket = false, ripple = false
  for (let i = 0; i < 32; i++) {
    frame()
    basket ||= rig.catchRig.creel.visible
    ripple ||= rig.ripple.w > 0
  }
  expect(cues).toEqual(choice === 'reject' ? [] : [choice])
  expect(basket).toBe(choice === 'keep')
  expect(ripple).toBe(choice === 'release')
  expect(rig.catchRig.fish?.visible).toBe(choice === 'reject')
  const saved = (await repo.load()).data
  expect(saved.pendingCatch).toEqual(choice === 'reject' ? expected : null)
  expect(saved.inventory[expected!.species]).toBe(choice === 'keep' ? 1 : 0)
  expect(total(saved.journal)).toBe(1)
})

it('keeps the same fishing timeline while crops and hens advance at 4x', async () => {
  const sessions = await Promise.all(
    ([1, 4] as const).map(async (speed) => {
      const farm = createFarm()
      farm.speed = speed
      farm.plots['plot-1']!.tilled = true
      farm.plots['plot-1']!.cropId = 'lettuce'
      const s = new FarmSession(() => {})
      await s.load(async () => repository(farm))
      s.fishing = new Fishing(generator(89))
      return s
    }),
  )
  const loop = new FixedLoop()
  for (let tick = 0; tick < 600; tick++) {
    loop.advance(dt, (seconds, _, pulse) => {
      for (const s of sessions) {
        s.step(seconds, pulse, 'normal', dock)
        s.angle(dock, seconds, tick === 0, tick < 100)
      }
    })
  }
  const [normal, fast] = sessions
  const line = normal!.fishing
  expect(fast!.fishing).toMatchObject({
    phase: line.phase,
    wait: line.wait,
    elapsed: line.elapsed,
    distance: line.distance,
    species: line.species,
  })
  expect(normal!.farm.farmClock).toBe(10)
  expect(fast!.farm.farmClock).toBe(40)
  expect(fast!.farm.plots['plot-1']!.growthMinutes).toBeCloseTo(
    4 * normal!.farm.plots['plot-1']!.growthMinutes,
  )
  expect(fast!.farm.herd.animals[0]!.hunger).toBeLessThan(normal!.farm.herd.animals[0]!.hunger)
})

it('G04 FISH-02 serializes catch and choices, keeps records after release and rejects duplicate IDs', async () => {
  const repo = repository(createFarm())
  const session = new FarmSession(() => {})
  await session.load(async () => repo)
  session.fishing = new Fishing(generator(44))
  session.changeSpeed(4)
  for (let id = 1; id <= 3; id++) {
    session.angle(dock, dt, true, true)
    let held = false
    for (let i = 0; i < 4000 && !session.farm.pendingCatch; i++) {
      const f = session.fishing
      const next: boolean = f.phase === 'Bite' || (f.phase === 'Reeling' && f.tension < (held ? 70 : 40))
      session.angle(dock, dt, next && !held, next)
      held = next
    }
    const pending = session.farm.pendingCatch!
    expect(pending.id).toBe(id)
    session.decide(id, true)
    expect(session.farm.pendingCatch).toEqual(pending)
    await vi.waitFor(() => expect(session.savingCatch).toBe(false))
    const saved = (await repo.load()).data
    expect(saved.pendingCatch).toEqual(pending)
    expect(record(saved.journal, pending)).toBe(saved.journal)
    session.decide(id - 1, true)
    session.decide(id, id === 2)
    session.decide(id, true)
    await vi.waitFor(() => expect(session.savingCatch).toBe(false))
    const after = (await repo.load()).data
    expect(after.pendingCatch).toBeNull()
    expect(total(after.journal)).toBe(id)
    expect(ids.reduce((n, key) => n + after.inventory[key]!, 0)).toBe(id >= 2 ? 1 : 0)
    expect(after.journal[pending.species]!.cm).toBeGreaterThanOrEqual(pending.cm)
  }
})

it('does not show a phantom inventory credit if the decision commit fails', async () => {
  const f = createFarm()
  f.pendingCatch = { id: 1, species: 'carp', cm: 47, kg: 2 }
  f.journal = record({}, f.pendingCatch)
  const repo = repository(f)
  const session = new FarmSession(() => {})
  await session.load(async () => repo)
  repo.commit = async () => {
    throw Error('revision conflict')
  }
  session.decide(1, true)
  await vi.waitFor(() => expect(session.status).toBe('error'))
  expect(session.farm).toEqual(f)
  expect(session.fishing.phase).toBe('Caught')
})

it('FISH-05 preserves pending on overflow, permits release or filling an existing stack', async () => {
  const f = createFarm()
  const c = { id: 1, species: 'carp', cm: 60, kg: 4 } as const
  f.journal = record({}, c)
  f.pendingCatch = c
  f.inventory.lettuce = 1980
  const repo = repository(f)
  const s = new FarmSession(() => {})
  await s.load(async () => repo)
  s.decide(1, true)
  expect(s.farm).toEqual(f)
  s.decide(1, false)
  await vi.waitFor(() => expect(s.savingCatch).toBe(false))
  expect(s.farm.inventory.carp).toBe(0)
  expect(s.farm.journal.carp?.cm).toBe(60)
  f.inventory.lettuce = 19 * 99
  f.inventory.carp = 1
  f.journal.carp!.kept = 1
  f.pendingCatch = { ...c, id: 2 }
  f.journal = record(f.journal, f.pendingCatch)
  await s.load(async () => repository(f))
  s.decide(2, true)
  expect(s.farm.inventory.carp).toBe(2)
})

it('FISH-04 blocks farming, switching cancels, pointer loss clears charge, reload drops cast', async () => {
  const s = new FarmSession(() => {})
  const repo = repository(createFarm())
  await s.load(async () => repo)
  const interaction = new Interaction(s)
  const input = new Input()
  interaction.update(dock, 5, dt)
  input.hold(4, true)
  interaction.update(dock, input.sample().command, dt, true)
  expect(s.fishing.locked).toBe(true)
  input.abortHold(4)
  expect(input.interrupted).toBe(true)
  expect(input.holding).toBe(false)
  expect(s.perform('plot-1', 'till', 'lettuce')).toContain('thu cần')
  expect(s.care('hen-1', dock)).toContain('thu cần')
  interaction.update(dock, 1, dt)
  expect(s.fishing.phase).toBe('Idle')
  expect(interaction.slot).toBe(1)
  cast(s.fishing)
  until(s.fishing, 'Bite')
  run(s.fishing, 1, true, true)
  const fresh = new FarmSession(() => {})
  await fresh.load(async () => repo)
  expect(fresh.fishing.phase).toBe('Idle')
  expect(fresh.farm.journal).toEqual({})
})

it('migrates v2 without mutation and rejects malformed journal, pending ID and tampered inventory', () => {
  const old: Partial<Farm> = legacy(createFarm())
  delete old.storage
  delete old.money
  delete old.pendingCatch
  delete old.journal
  for (const id of ids) delete old.inventory![id]
  old.inventory!.egg = 7
  const snap = { schemaVersion: 2, revision: 7, savedAt: 0, data: old }
  const f = decodeWorld(snap).data
  expect(f.inventory.egg).toBe(7)
  expect(old.inventory!.carp).toBeUndefined()
  expect(() => decodeWorld({ ...snap, data: createFarm() })).toThrow()
  f.pendingCatch = { id: 1, species: 'carp', cm: 55, kg: 2 }
  expect(validFarm(f)).toBe(false)
  f.journal = record({}, f.pendingCatch)
  expect(validFarm(f)).toBe(true)
  expect(validFarm({ ...f, pendingCatch: { ...f.pendingCatch, id: 2 } })).toBe(false)
  expect(validFarm({ ...f, inventory: { ...f.inventory, carp: 1 } })).toBe(false)
  f.journal.carp!.kg = NaN
  expect(validFarm(f)).toBe(false)
})

it.each([3,25])('VA-04 post-bite rain and night preserve the full fight and reward at %i m', metres => {
  function trial(assist: boolean, change: boolean) {
    const f = new Fishing(generator(97))
    f.assist = assist
    cast(f,metres === 3 ? 0 : 90)
    until(f,'Bite')
    const trace: number[] = []
    let held = false
    for (let i=0;i<4500;i++) {
      const next: boolean = f.phase === 'Bite' || f.tension < (held ? 68 : 40)
      const caught = run(f,1,next,next && !held,change ? { weather: 'rain', light: 'night' } : daylight)
      trace.push(f.force,f.surge,f.distance,f.tension)
      held = next
      if (caught) return { trace, caught, water: f.water }
    }
    throw Error('No catch')
  }
  const baseline = trial(false,false)
  for (const assist of [false,true]) expect(trial(assist,true)).toEqual(baseline)
})

it('P08 reaches the dock by active tick and accepts slot + hold after a stalled frame', async () => {
  const session = new FarmSession(() => {})
  const repo = repository(createFarm())
  await session.load(async () => repo)
  const loop = new FixedLoop()
  const input = new Input()
  const interaction = new Interaction(session)
  let ticks = 0
  let pose = homePose()
  const frame = (elapsed: number) => loop.advance(elapsed, (seconds, _, pulse) => {
    ticks++
    input.setLocked(session.fishing.locked)
    const sample = input.sample()
    pose = move(pose, sample, seconds, 1, session.obstacles)
    session.step(seconds, pulse, 'normal', pose)
    interaction.update(pose, sample.command, seconds, input.holding)
    input.canFish = fishingSpot(pose)
    input.rodSelected = interaction.slot === 5
  })
  input.key('KeyW', true)
  for (let i = 0; i < 4; i++) expect(frame(4).dropped).toBe(235)
  expect(ticks).toBe(20)
  expect(session.time).toBeCloseTo(ticks * dt, 8)
  expect(pose.z).toBeCloseTo(-.6404, 3)
  expect(session.farm.activeSeconds).toBe(0)
  expect(input.canFish).toBe(false)

  for (let i = 0; i < 400 && pose.z > -18; i++) frame(dt)
  input.key('KeyW', false)
  for (let i = 0; i < 12; i++) frame(dt)
  expect(pose.vz).toBe(0)
  expect(input.canFish).toBe(true)
  expect(session.farm.activeSeconds).toBe(Math.floor(ticks / 60))
  input.key('Digit6', true)
  input.key('Digit6', false)
  expect(input.rod).toBe(true)
  input.hold(7, true)
  frame(4)
  expect(session.fishing.phase).toBe('Charging')
  input.hold(7, false)
  frame(dt)
  expect(session.fishing.phase).toBe('Casting')
  input.key('KeyX', true)
  frame(dt)
  expect(session.fishing.phase).toBe('Idle')
  await session.flush()
  expect((await repo.load()).data).toMatchObject({ journal: {}, pendingCatch: null })
})

it('11.7C rotation keeps charge until a new press and still allows cancellation', () => {
  const line = new Fishing()
  run(line, 20, true, true)
  const {cast, elapsed} = line
  for (let i = 0; i < 3; i++) {
    line.suspendCharge()
    run(line, 120)
    expect(line).toMatchObject({phase:'Charging', cast, elapsed})
  }
  run(line, 5, true, true)
  expect(line.cast).toBeGreaterThan(cast)
  run(line, 1)
  expect(line.phase).toBe('Casting')
  line.cancel()
  run(line, 12, true, true)
  line.suspendCharge()
  line.interrupt()
  run(line, 1)
  expect(line.phase).toBe('Idle')
})

describe('13.5 fishing HUD', () => {
  const sample = () => {
    const session = new FarmSession(() => {})
    const view = new Interaction(session)
    view.slot = 5
    return { f:session.fishing, hud:()=>view.hud(dock).fishing! }
  }

  it.each([0, 31, 91])('tracks the real cast and a run back out after %i charge ticks', ticks => {
    const {f,hud} = sample()
    cast(f,ticks)
    expect(lakePosition(hud())).toBe(0)
    until(f,'Waiting')
    expect(lakePosition(hud())).toBe(1)
    until(f,'Bite')
    run(f,1,true,true)
    f.distance = f.cast / 4
    expect(lakePosition(hud())).toBeCloseTo(.25)
    f.distance += f.cast / 2
    expect(lakePosition(hud())).toBeCloseTo(.75)
    f.distance = 0
    expect(lakePosition(hud())).toBe(0)
  })

  it('uses the Assist clock and prioritizes continuous danger over struggle and landing', () => {
    const {f,hud} = sample()
    f.assist = true
    cast(f)
    until(f,'Bite')
    run(f,90)
    expect(hud().remaining).toBeCloseTo(5.5)
    run(f,1,true,true)
    f.surge = .5
    expect(lineCue(hud())).toBe('Cá vùng vẫy')
    f.distance = 2
    for (const tension of [20,80]) {
      f.tension = tension
      expect(lineCue(hud())).toBe('Sắp vào bờ')
    }
    f.tension = 19.9
    expect(lineCue(hud())).toContain('Dây chùng')
    f.tension = 80.1
    expect(lineCue(hud())).toContain('sắp đứt')
  })
})
