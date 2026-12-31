import { readFileSync } from 'node:fs'
import { legacy } from '../legacy'
import { describe, expect, it, vi } from 'vitest'
import { homePose, move } from '../../src/core/preview'
import { FixedLoop } from '../../src/core/loop'
import { Fishing, type Phase } from '../../src/fishing/fishing'
import { clearCast, arc, fishingSpot } from '../../src/fishing/cast'
import { daylight, fish, ids, odds, scene, type Water } from '../../src/fishing/config'
import { fishHistory, journalAction, record, total, validJournal, type Journal } from '../../src/fishing/journal'
import { expectedWeight, fightSpec, forms, getForm, getSpecies, makeSpecimen, price, species, validSpecimen, type FishSpecimen } from '../../src/fishing/catalog'
import { actOnFish } from '../../src/fishing/specimens'
import { resolve } from '../../src/core/environment'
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
  expect(caught.size).toBe(30)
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
  const models = Uint8Array.from(readFileSync('src/render/aquatics/sculpt.bin')).buffer
  const rig = hands(null, models)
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

describe('Fishing Overhaul', () => {
  it('indexes all 60 splashdown contexts and preserves the two normalized approved tables', () => {
    expect(new Set(ids).size).toBe(30)
    expect(new Set(forms.map(f => f.formId)).size).toBe(90)
    expect(getSpecies(28).measurement).toBe('discWidth')
    expect(getSpecies(30).p[59]).toBe(0.013937450454092616)
    expect(getSpecies(1).forms[0]!.conditionalAtSpecies[0]).toBe(0.7399679835474929)
    const scenes = new Set<number>()
    for (const [t, minute] of [300, 420, 600, 900, 1020, 1140].entries()) {
      const { light } = resolve({ seed: 1, minute }, minute)
      for (const [w, weather] of (['clear', 'rain', 'fog', 'hot', 'clear'] as const).entries()) {
        const sample: Water = { light, localMinute: minute, weather, afterRain: w === 4 }
        for (const [d, distance] of [12.999, 13].entries()) {
          const { index } = scene(sample, distance)
          expect(index).toBe(t * 10 + w * 2 + d)
          scenes.add(index)
          expect(odds(sample, distance).reduce((a, b) => a + b)).toBeCloseTo(1, 12)
          for (const s of species)
            expect(s.forms.reduce((n, f) => n + f.conditionalAtSpecies[index]!, 0)).toBeCloseTo(1, 12)
        }
      }
    }
    expect(scenes.size).toBe(60)
    // Local light takes precedence over mock hour boundaries for live sunrise and sunset.
    expect(scene({ localMinute: 430, light: 'dawn', weather: 'rain', afterRain: true }, 3).index).toBe(2)
    expect(scene({ localMinute: 1015, light: 'dusk', weather: 'hot', afterRain: true }, 25).index).toBe(47)
  })

  it('samples every form directly from its conditional vector and prices the individual once landed', () => {
    const { index } = scene(daylight, 3)
    let speciesStart = 0
    for (const s of species) {
      let formStart = 0
      for (const form of s.forms) {
        const probability = form.conditionalAtSpecies[index]!
        const rolls = [speciesStart + s.p[index]! / 2, formStart + probability / 2, .5]
        const f = new Fishing(() => rolls.shift()!)
        cast(f, 0)
        until(f, 'Waiting')
        expect(f).toMatchObject({ speciesId: s.speciesId, formId: form.formId, cm: 0, grams: 0 })
        expect(rolls).toHaveLength(0)
        expect(price(form.formId, s.minCm, s.minG)).toBe(form.minCoins)
        expect(price(form.formId, s.maxCm, s.maxG)).toBe(form.maxCoins)
        formStart += probability
      }
      speciesStart += s.p[index]!
    }
    expect(forms.filter(f => f.grill).map(f => f.formId)).toEqual(['08.1', '08.2', '09.1', '22.1', '27.1'])
  })

  it('limits afterRain to active clear time after observed rain in the same environment', () => {
    const env = (options = {}) => resolve({ seed: 1, minute: 599, ...options }, 599)
    const line = new Fishing(() => .5)
    function sample(sample: ReturnType<typeof env>, seconds = dt) {
      line.observe(sample, seconds)
      cast(line, 0)
      until(line, 'Waiting', sample.water)
      line.cancel()
      return scene(line.water, line.cast).weatherKey
    }
    expect(sample(env())).toBe('clear')
    expect(sample(env({ rain: true, fog: true }))).toBe('rain')
    expect(sample(env({ fog: true, hot: true }))).toBe('fog')
    expect(sample(env({ hot: true }), 200)).toBe('hot')
    expect(sample(env(), 1599)).toBe('afterRain')
    expect(sample(env(), 1)).toBe('clear')
    expect(sample(env({ rain: true }))).toBe('rain')
    expect(sample(env({ mode: 'local' }))).toBe('clear')
    expect(sample(env({ rain: true }))).toBe('rain')
    expect(sample(env())).toBe('afterRain')
    line.resetWeather()
    expect(sample(env())).toBe('clear')
  })

  it('reproduces all 90 approved force samples, including the rounded middle weight', () => {
    // species ID, minimum F, middle cm, middle grams, middle F, middle tier, maximum F
    const samples = [
      [1, 6, 3.3, 0.3, 9.9, 1, 14],
      [2, 9, 3.7, 0.45, 14.48, 1, 20],
      [3, 7, 4, 1.14, 11.18, 1, 16],
      [4, 12, 8, 3.71, 18.05, 1, 25],
      [5, 14, 5, 2.24, 20.13, 2, 27],
      [6, 11, 5.3, 3, 17.29, 1, 24],
      [7, 6, 2.8, 0.24, 9.54, 1, 13],
      [8, 20, 25, 589.07, 27.45, 2, 35],
      [9, 35, 45, 2061.22, 44.72, 3, 55],
      [10, 13, 12, 40.93, 20.36, 2, 29],
      [11, 12, 8.5, 8.79, 18.18, 1, 25],
      [12, 8, 4.3, 1.91, 12.52, 1, 17],
      [13, 11, 6, 3.85, 16.6, 1, 23],
      [14, 8, 3.2, 0.25, 12.34, 1, 17],
      [15, 11, 4.5, 2.14, 16.71, 1, 23],
      [16, 15, 6, 2.21, 22.18, 2, 30],
      [17, 13, 5, 0.98, 20.18, 2, 28],
      [18, 16, 8.5, 12.6, 23.65, 2, 32],
      [19, 14, 4.5, 2.21, 21.18, 2, 29],
      [20, 18, 8, 8.24, 25.38, 2, 34],
      [21, 22, 16.5, 83.56, 32.73, 2, 45],
      [22, 55, 62.5, 4110.69, 64.7, 4, 75],
      [23, 10, 5.5, 0.69, 14.74, 1, 20],
      [24, 18, 12, 80.82, 26.36, 2, 36],
      [25, 20, 6.5, 2.7, 28.89, 2, 39],
      [26, 36, 24.5, 354.75, 48.23, 3, 62],
      [27, 65, 40, 1282.48, 77.41, 5, 90],
      [28, 44, 27.5, 2026.33, 57.12, 4, 72],
      [29, 58, 54, 1539.46, 71.42, 4, 87],
      [30, 70, 115, 17207.7, 82.74, 5, 98],
    ] as const
    for (const [id, min, cm, grams, force, tier, max] of samples) {
      const s = getSpecies(id)
      expect(fightSpec(id, s.minCm, s.minG).force).toBe(min)
      expect(expectedWeight(id, cm)).toBe(grams)
      expect(fightSpec(id, cm, grams)).toMatchObject({ force, tier })
      expect(fightSpec(id, s.maxCm, s.maxG).force).toBe(max)
    }
  })

  // Phase-zero examples from SL-FISH-04. The fixed test input is never linked into the game.
  it.each([
    [1, 3.3, .3, 9.9, 7.78], [2, 3.7, .45, 14.48, 7.72], [5, 5, 2.24, 20.13, 8.25],
    [6, 5.3, 3, 17.29, 8.3], [30, 115, 17207.7, 82.74, 23.78],
  ] as const)('matches approved 12 m fight for species %i at median length', (id, cm, grams, force, seconds) => {
    expect(expectedWeight(id, cm)).toBe(grams)
    expect(fightSpec(id, cm, grams).force).toBe(force)
    const weights = odds(daylight, 12)
    const index = ids.indexOf(getSpecies(id).key)
    const roll = weights.slice(0, index).reduce((a,b) => a+b, 0) + weights[index]! / 2
    const rolls = [roll, 0, .5, .5, .5, .5, 0]
    const line = new Fishing(() => rolls.shift()!)
    cast(line, 0)
    line.distance = line.cast = 12
    until(line, 'Bite')
    expect(line).toMatchObject({ speciesId: id, cm, grams, force })
    run(line, 1, true, true)
    let held = true, ticks = 0
    while (line.phase === 'Reeling' && ticks < 3000) {
      const next: boolean = ticks % 6 ? held : held ? line.tension < 68 : line.tension <= 40
      run(line, 1, next, !held && next)
      held = next
      ticks++
    }
    expect(line.phase).toBe('Caught')
    expect(Math.round(ticks / 60 * 100) / 100).toBe(seconds)
  })

  it('keeps separate earliest size and weight records, bounded history and valid legacy highs', () => {
    let journal: Journal = { carp: { count: 3, kept: 1, sold: 0, consumed: 0, cm: 60, kg: 4 } }
    let history: FishSpecimen[] = []
    const all: FishSpecimen[] = []
    for (let id = 4; id <= 26; id++) {
      const cm = id === 4 ? 31 : 30
      const grams = id === 4 ? 700 : 850
      const s = makeSpecimen(id, '09.2', cm, grams, 12, 'morning', 'afterRain', 100)
      expect(validSpecimen(s)).toBe(true)
      const c = { id, species: 'carp' as const, cm, kg: grams / 1000, specimen: s }
      journal = record(journal, c)
      expect(record(journal, c)).toBe(journal)
      history = fishHistory(history, s)
      expect(validJournal(journal, c)).toBe(true)
      history = fishHistory(history, { ...s, location: 'releasedAtCatch' })
      all.push(s)
    }
    expect(history).toHaveLength(20)
    expect(history[0]!.uid).toBe('catch-26')
    expect(fishHistory(history, { ...all[0]!, location: 'sold' })).toBe(history)
    expect(journal.carp).toMatchObject({ count: 26, cm: 60, kg: 4 })
    expect(journal.carp!.maxSize).toBeUndefined()
    expect(journal.carp!.maxWeight).toBeUndefined()
    expect(journal.carp!.byForm!['09.2']).toMatchObject({ maxSize: { uid: 'catch-4' }, maxWeight: { uid: 'catch-5' } })
    expect(validJournal(journal, null)).toBe(true)
  })

  function land(farm: Farm, formId: string, location: FishSpecimen['location']) {
    const id = total(farm.journal) + 1
    const { key, speciesId, minCm: cm } = getSpecies(getForm(formId).speciesId)
    const grams = expectedWeight(speciesId, cm)
    const s = makeSpecimen(id, formId, cm, grams, 12, 'midday', 'clear', farm.activeSeconds)
    const c = { id, species: key, cm, kg: grams / 1000, specimen: s }
    farm.journal = record(farm.journal, c)
    const fish = { ...s, location }
    farm.fishHistory = fishHistory(fishHistory(farm.fishHistory, s), fish)
    if (location === 'pending') farm.pendingCatch = c
    else if (location !== 'releasedAtCatch') {
      farm.journal = journalAction(farm.journal, s, 'bag')
      if (location === 'bag' || location === 'storage' || location === 'tank') {
        farm.specimens.push(fish)
        if (location === 'bag') farm.inventory[key]!++
        if (location === 'storage') farm.storage[key]!++
      } else farm.journal = journalAction(farm.journal, { ...s, location: 'bag' }, location)
    }
    return s.uid
  }

  it('checks recent outcomes per form and excludes pending and legacy catches', () => {
    const farm = createFarm()
    farm.journal.carp = { count: 4, kept: 4, sold: 1, consumed: 1, releasedAfterKeep: 1, cm: 60, kg: 4 }
    farm.inventory.carp = 1
    land(farm, '09.1', 'releasedAtCatch')
    land(farm, '09.2', 'sold')
    land(farm, '09.2', 'pending')
    const snapshot = { schemaVersion: worldVersion, revision: 1, savedAt: 1, data: farm }
    expect(decodeWorld(snapshot).data).toEqual(farm)
    for (const location of ['sold', 'consumed', 'releasedAfterKeep'] as const) {
      farm.fishHistory[2]!.location = location
      expect(() => decodeWorld(snapshot)).toThrow()
    }
    farm.fishHistory[2]!.location = 'releasedAtCatch'
    farm.fishHistory[1]!.location = 'releasedAtCatch'
    expect(() => decodeWorld(snapshot)).toThrow()
  })

  it('allows older outcomes outside the last 20 catches and rejects non-grill consumption', () => {
    const farm = createFarm()
    land(farm, '09.1', 'consumed')
    land(farm, '09.1', 'sold')
    land(farm, '09.1', 'releasedAfterKeep')
    for (let i = 0; i < 18; i++) land(farm, '09.1', 'releasedAtCatch')
    expect(farm.fishHistory).toHaveLength(20)
    expect(validFarm(farm)).toBe(true)
    farm.fishHistory[0]!.location = 'sold'
    expect(validFarm(farm)).toBe(false)
    const forged = createFarm()
    land(forged, '07.1', 'consumed')
    for (let i = 0; i < 20; i++) land(forged, '07.1', 'releasedAtCatch')
    expect(validFarm(forged)).toBe(false)
  })

  it('reports the right full bag reason for storage, tank and kitchen', () => {
    const farm = createFarm()
    const stored = land(farm, '07.1', 'storage')
    const resident = land(farm, '07.1', 'tank')
    const dinner = land(farm, '09.1', 'bag')
    land(farm, '09.1', 'bag')
    farm.inventory.lettuce = 19 * 99
    expect(validFarm(farm)).toBe(true)
    const before = structuredClone(farm)
    expect(actOnFish(farm, stored, 'storage', 'withdraw')).toEqual({ ok: false, message: 'Túi đầy · Đồ vẫn ở trong kho' })
    expect(actOnFish(farm, resident, 'tank', 'retrieve')).toEqual({ ok: false, message: 'Túi đầy' })
    expect(actOnFish(farm, dinner, 'bag', 'cook', true)).toEqual({ ok: false, message: 'Túi đầy · Cần thêm một ô để cất món' })
    expect(farm).toEqual(before)
  })

  it('rejects unknown fields, noncanonical IDs, invalid measurements, repricing and inconsistent counters', () => {
    const s = makeSpecimen(1, '07.1', 3.5, .5, 13, 'midday', 'clear', 1)
    const c = { id: 1, species: 'fish7' as const, cm: s.cm, kg: s.grams / 1000, specimen: s }
    const ledger = record({}, c)
    expect(validJournal(ledger, c)).toBe(true)
    for (const alteration of [{ uid: 'catch-01' }, { extra: 1 }, { formId: '01.1' }, { cm: 3.51 },
      { grams: .499 }, { grams: .1 }, { coins: s.coins + 1 }, { weatherKey: 'wet' }, { location: 'bag' }])
      expect(validJournal(ledger, { ...c, specimen: { ...s, ...alteration } as FishSpecimen })).toBe(false)
    const committed = journalAction(ledger, s, 'bag')
    expect(validJournal(committed, null)).toBe(true)
    expect(validJournal(committed, c)).toBe(false)
    committed.fish7!.byForm!['07.1']!.kept = 0
    expect(validJournal(committed, null)).toBe(false)
  })
})
