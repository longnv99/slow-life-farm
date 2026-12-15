import { legacy } from '../legacy'
import { expect, it } from 'vitest'
import { homePose } from '../../src/core/preview'
import { Agent, allowed, type Mode } from '../../src/animals/ai'
import { tend } from '../../src/animals/actions'
import { advanceHerd, createHerd, pending } from '../../src/animals/herd'
import { yard } from '../../src/animals/config'
import { advance, createFarm, validFarm, type Farm } from '../../src/farm/farm'
import { decodeWorld, worldVersion } from '../../src/persistence/world'
import { ids } from '../../src/fishing/config'
import { yardGate } from '../../src/world/layout'
import { travel } from '../../src/world/navigation'

const eye = homePose()
function apply(f: Farm, id: string, time = f.activeSeconds) {
  const r = tend(f, id, time, eye)
  if (!r.ok) throw Error(r.message)
  return r.farm
}

it('charges farm seconds, including the exact 30 boundary, and caps at two cycles without loss', () => {
  let h = createHerd()
  expect(h.animals[0]).toMatchObject({ hunger: 80, thirst: 80, comfort: 80, bond: 0 })
  h.animals[0]!.thirst = 30
  h.animals[1]!.hunger = 29
  h = advanceHerd(h, 4)
  expect(h.animals.map((a) => a.progress)).toEqual([1.75, 1, 4])
  h = advanceHerd(h, 476)
  expect(h.animals[2]).toMatchObject({ produced: 1, progress: 0, hunger: 72, comfort: 72 })
  expect(h.animals[1]!.progress).toBe(120)
  h.animals[1]!.bond = 15
  h = advanceHerd(h, 20000)
  expect(h.animals.map(pending)).toEqual([2, 2, 2])
  expect(h.animals[1]).toMatchObject({ bond: 15, hunger: 0, comfort: 0, thirst: 0, progress: 0 })
})

it('pet cooldown uses active time, cleaning is capped, gate waits for a clear passage', () => {
  let f = apply(createFarm(), 'hen-1')
  expect(tend(f, 'hen-1', 59.99, eye).ok).toBe(false)
  for (let i = 0; i < 60; i++) f = advance(f, 4, 'normal')
  f = apply(apply(f, 'hen-1'), 'broom')
  expect(f.herd.animals[0]).toMatchObject({ bond: 10, comfort: 100, hunger: 76 })
  expect(tend(f, 'gate', 60, { x: 25, z: 4.68 }).ok).toBe(false)
  f = apply(f, 'gate')
  expect(f.herd.open).toBe(false)
  expect(travel({ x: 25, z: 3 }, 0, 3, yardGate(false)).z).toBeLessThan(4.5)
  f = apply(f, 'gate')
  f.herd.animals[0]!.z = 3
  expect(tend(f, 'gate', 60, eye).ok).toBe(false)
})

it('collects production IDs once per nest across reload and defers the whole transaction on overflow', () => {
  let f = createFarm()
  for (let i = 0; i < 240; i++) f = advance(f, 4, 'normal')
  f.inventory.lettuce = 19 * 99
  f.inventory.egg = 96
  const old = structuredClone(f)
  expect(tend(f, 'nest-1', 240, eye).ok).toBe(false)
  expect(f).toEqual(old)
  f.inventory.egg--
  f = apply(f, 'nest-1')
  const snap = { revision: 13, schemaVersion: worldVersion, savedAt: 1, data: f }
  const loaded = decodeWorld(structuredClone(snap)).data
  expect(loaded).toEqual(f)
  expect(loaded.inventory.egg).toBe(99)
  expect(tend(loaded, 'nest-1', 240, eye).ok).toBe(false)
  expect(loaded.herd.animals.map(pending)).toEqual([0, 2, 0])
  loaded.inventory.lettuce = 0
  expect(apply(loaded, 'nest1').inventory.egg).toBe(101)
  loaded.herd.animals[0]!.collected++
  expect(validFarm(loaded)).toBe(false)
  expect(() => decodeWorld({ ...snap, data: loaded })).toThrow()
})

it.each([
  { x: 22, z: 7 },
  { z: -10 },
  { hunger: NaN },
  { thirst: -1 },
  { comfort: 150 },
  { petAt: 500 },
  { bond: 101 },
  { produced: 3 },
  { name: '' },
  { id: 'hen-2' },
])('rejects invalid animal data %j', (bad) => {
  const f = createFarm()
  Object.assign(f.herd.animals[0]!, bad)
  expect(validFarm(f)).toBe(false)
})

it('upgrades only genuine garden saves and retains plots, speed, inventory and revision', () => {
  const old = legacy(createFarm())
  delete old.herd
  delete old.journal
  delete old.storage
  delete old.money
  delete old.pendingCatch
  for (const id of ids) delete old.inventory![id]
  delete old.inventory!.egg
  old.speed = 4
  old.plots!['plot-1']!.tilled = true
  const saved = { schemaVersion: 1, revision: 27, savedAt: 1, data: old }
  const next = decodeWorld(saved)
  expect(next.revision).toBe(27)
  expect(next.data).toMatchObject(old)
  expect(next.data.herd).toEqual(createHerd())
  expect(next.data.inventory.egg).toBe(0)
  expect(() => decodeWorld({ ...saved, schemaVersion: 2 })).toThrow()
  expect(() => decodeWorld({ ...saved, data: createFarm() })).toThrow()
})

function simulation(open = true) {
  let herd = createHerd()
  herd.open = open
  const agents = herd.animals.map((a, i) => new Agent(a, i))
  const seen = new Set<Mode>()
  let tick = 0,
    min = Infinity
  const run = (seconds: number, rain = false, night = false, viewer = eye) => {
    for (let i = 0; i < seconds * 60; i++, tick++) {
      for (const a of agents) {
        const x = a.x,
          z = a.z
        herd = a.step(herd, agents, viewer, { rain, night }, tick, 1 / 60)
        if (!allowed(a, open)) throw Error('escaped ' + JSON.stringify(a))
        if (Math.hypot(a.x - x, a.z - z) > 0.02) throw Error('jump ' + JSON.stringify(a))
        seen.add(a.mode)
        for (const b of agents) if (a !== b) min = Math.min(min, Math.hypot(a.x - b.x, a.z - b.z))
      }
    }
    return herd
  }
  return { run, agents, seen, min: () => min }
}

it.each([true, false])(
  'moves naturally, seeks both stations, responds to a visitor, shelters and wakes (open=%s)',
  (open) => {
    const sim = simulation(open)
    const { run, agents, seen } = sim
    const h = run(0)
    h.food = h.water = 3
    const fed = run(40)
    expect(fed.animals.map((a) => [a.hunger, a.thirst])).toEqual([
      [100, 100],
      [100, 100],
      [100, 100],
    ])
    expect(fed.food + fed.water).toBe(0)
    run(5, false, false, { ...eye, x: agents[0]!.x, z: agents[0]!.z - 1.25 })
    expect(seen.has('look')).toBe(true)
    run(125)
    for (let i = 0; i < 6; i++) {
      run(23, true)
      for (const a of agents) expect(['rest', 'sleep']).toContain(a.mode)
      run(2, true, true)
      expect(agents.map((a) => a.mode)).toEqual(['sleep', 'sleep', 'sleep'])
      for (const a of agents)
        expect(Math.hypot(a.x - yard.beds[a.index]!.x, a.z - yard.beds[a.index]!.z)).toBeLessThan(0.16)
      run(34)
      expect(agents.some((a) => a.z < 9.5)).toBe(true)
    }
    console.log({ open, seen: [...seen], separation: sim.min(), meters: agents.map((a) => a.walked) })
    expect(sim.min()).toBeGreaterThan(0.56)
    expect(seen).toEqual(
      new Set(['idle', 'wander', 'look', 'forage', 'home', 'rest', 'sleep', 'food', 'eat', 'water', 'drink']),
    )
  },
)

it('staggered decisions and a pet interrupt never grant a meal remotely', () => {
  const sim = simulation()
  sim.run(0).food = 3
  sim.run(0.1)
  expect(sim.agents.map((a) => a.mode)).toEqual(['food', 'food', 'idle'])
  sim.agents[0]!.pet(eye)
  expect(sim.run(1).food).toBe(3)
  expect(sim.agents[0]!.mode).toBe('pet')
})

it('replans a blocked path at 8 seconds and only resets once both positions are behind the camera', () => {
  const h = createHerd()
  const bed = yard.beds[0]!
  const bird = new Agent({ x: bed.x + 1, z: bed.z }, 0)
  const obstacle = new Agent(bed, 1)
  const modes: Mode[] = []
  let jumps = 0
  for (let tick = 0; tick < 60 * 44; tick++) {
    const x = bird.x,
      z = bird.z
    const viewer = tick < 60 * 38 ? { ...eye, x: 25, z: 3, yaw: Math.PI } : eye
    bird.step(h, [bird, obstacle], viewer, { rain: true, night: true }, tick, 1 / 60)
    if (modes.at(-1) !== bird.mode) modes.push(bird.mode)
    if (Math.hypot(x - bird.x, z - bird.z) > 0.02) {
      expect(tick).toBeGreaterThanOrEqual(60 * 38)
      expect(allowed(bird, h.open)).toBe(true)
      jumps++
    }
  }
  expect(modes.filter((m) => m === 'wander').length).toBeGreaterThanOrEqual(3)
  expect(jumps).toBe(1)
})
