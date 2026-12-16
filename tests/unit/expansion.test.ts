import { it, expect } from 'vitest'
import { varieties, crops } from '../../src/farm/config'
import { expanded } from '../fullFarm'
import { legacy } from '../legacy'
import { createFarm, advance, irrigate, validFarm, act } from '../../src/farm/farm'
import { purchase } from '../../src/farm/expansion'
import { Agent, allowed } from '../../src/animals/ai'
import { tend, collect } from '../../src/animals/actions'
import { homePose } from '../../src/core/preview'
import { species, kinds, regions } from '../../src/animals/config'
import { advanceHerd, supplies, cycle, pending } from '../../src/animals/herd'
import { trade } from '../../src/inventory/trade'
import { exportWorld, importWorld, worldVersion, decodeWorld } from '../../src/persistence/world'

it('migrates only genuine v4 plots, animals and both stocks without retroactive growth', () => {
  const f = createFarm()
  f.storage.egg = 48
  f.herd.animals[1]!.name = 'Cốm'
  f.plots['plot-12']!.tilled = true
  const data = legacy(f)
  const snap = { data, revision: 42, savedAt: 1, schemaVersion: 4 }
  expect(decodeWorld(snap).data).toEqual(f)
  expect(() => decodeWorld({ ...snap, data: f })).toThrow()
  delete data.inventory!.carrot
  expect(() => decodeWorld(snap)).toThrow()
})

it('checks ownership, price and caps and serializes a complete farm', () => {
  const base = createFarm()
  expect(purchase(base, 'greenhouse').ok).toBe(false)
  expect(purchase({ ...base, money: 500 }, 'goat').ok).toBe(false)
  expect(purchase(base, 'land')).toMatchObject({ ok: true, farm: { money: 0, unlocks: { outside: 36 } } })
  expect(base).toEqual(createFarm())
  const f = expanded()
  expect(Object.keys(f.plots)).toHaveLength(60)
  expect(f.herd.animals).toHaveLength(16)
  for (const id of ['land', 'greenhouse', 'barn-cow', ...kinds])
    expect(purchase({ ...f, money: 999 }, id).ok).toBe(false)
  const snap = { data: f, revision: 5, savedAt: 1, schemaVersion: worldVersion }
  expect(importWorld(exportWorld(snap))).toEqual(snap)
  f.unlocks.sheep = false
  expect(validFarm(f)).toBe(false)
})

it('protects glass beds from rain and heat, keeps the valve local and honors per-bed cooldown', () => {
  let f = expanded()
  for (const id of ['plot-48', 'glass-1', 'glass-12'])
    Object.assign(f.plots[id]!, { tilled: true, moisture: 40, cropId: 'strawberry' })
  for (let i = 0; i < 60; i++) f = advance(f, 1, 'rain')
  expect(f.plots['plot-48']!.moisture).toBeCloseTo(48)
  expect(f.plots['glass-1']!.moisture).toBeCloseTo(39.3)
  for (let i = 0; i < 60; i++) f = advance(f, 1, 'hot')
  expect(f.plots['glass-1']!.growthMinutes).toBeCloseTo(2)
  expect(f.plots['plot-48']!.growthMinutes).toBeCloseTo(1.9)
  const r = irrigate(f, 120)
  if (!r.ok) throw Error(r.message)
  expect(r.farm.plots['glass-12']!.moisture).toBeCloseTo(78.6)
  expect(r.farm.plots['plot-48']).toEqual(f.plots['plot-48'])
  expect(irrigate(r.farm, 120.9).ok).toBe(false)
  expect(act(r.farm, 'glass-1', 'water', 'carrot', 120.9).ok).toBe(false)
})

it.each(kinds)('protects %s production through cancel, full inventory, reload, transfer and sale', (k) => {
  const f = expanded()
  const a = f.herd.animals.find((a) => a.species === k)!
  const s = species[k]
  f.herd = advanceHerd(f.herd, cycle(a) - 1)
  expect(f.herd.animals.find((b) => b.id === a.id)!.produced).toBe(0)
  f.herd = advanceHerd(f.herd, 1 + cycle(a))
  expect(f.herd.animals.every((b) => pending(b) <= 2)).toBe(true)
  const take = (g: typeof f) =>
    s.hold ? collect(g, a.id, 2, s.hold) : tend(g, k === 'duck' ? 'nest-duck' : 'nest-1', 0, homePose())
  if (s.hold) expect(collect(f, a.id, 2, s.hold - 0.01).ok).toBe(false)
  f.inventory.carrot = 1980
  expect(take(f).ok).toBe(false)
  f.inventory.carrot = 0
  const r = take(f)
  if (!r.ok) throw Error(r.message)
  const g = decodeWorld({ revision: 1, savedAt: 1, schemaVersion: worldVersion, data: r.farm }).data
  expect(take(g).ok).toBe(false)
  expect(g.inventory[s.product]).toBe(s.hold ? 2 * s.yield : 6)
  expect(trade(g, { id: s.product, kind: 'deposit', quantity: 1 }).ok).toBe(true)
  expect(trade(g, { id: s.product, kind: 'sell', quantity: 1 })).toMatchObject({
    farm: { money: g.money + s.sell },
  })
})

it('routes all 16 through care, pasture, rain and sleep without leaving their zones', () => {
  let f = expanded()
  const eye = homePose()
  for (const k of kinds)
    for (const id of k === 'chicken'
      ? ['grain', 'pond', 'broom']
      : [k + '-food', k + '-water', k + '-broom']) {
      const r = tend(f, id, 0, eye)
      if (!r.ok) throw Error(r.message)
      f = r.farm
    }
  let h = f.herd
  const agents = h.animals.map((a, i) => new Agent(a, i))
  let tick = 0
  const seen = new Set<string>()
  function run(seconds: number, rain = false, night = false) {
    for (let j = 0; j < seconds * 60; j++, tick++)
      for (const a of agents) {
        h = a.step(h, agents, eye, { rain, night }, tick, 1 / 60)
        if (!allowed(a, h.open, regions[a.home.species])) throw Error(a.home.id + ' escaped')
        seen.add(a.mode)
      }
  }
  run(100)
  for (const k of kinds) expect(supplies(h, k), k).toMatchObject({ food: 0, water: 0 })
  for (const a of h.animals) expect([a.hunger, a.thirst, a.comfort], a.id).toEqual([100, 100, 100])
  for (const mode of ['graze', 'browse', 'dabble', 'chew']) expect(seen.has(mode), mode).toBe(true)
  for (let i = 0; i < 3; i++) {
    run(46, true)
    for (const a of agents) expect(['sleep', 'rest'], a.home.id + ' ' + a.x + ',' + a.z).toContain(a.mode)
    run(3, true, true)
    for (const a of agents) expect(a.mode, a.home.id).toBe('sleep')
    run(45)
  }
}, 30000)

it.each(kinds)('holds %s needs and products offline and never loses bond during long dry periods', (k) => {
  const f = expanded()
  const a = f.herd.animals.find((a) => a.species === k)!
  a.hunger = 29
  a.bond = 45
  f.herd = advanceHerd(f.herd, cycle(a))
  const snap = decodeWorld({ revision: 1, schemaVersion: worldVersion, savedAt: 1, data: f })
  expect(snap.data.herd.animals.find((b) => b.id === a.id)).toMatchObject({
    progress: cycle(a) / 4,
    bond: 45,
  })
  const long = advanceHerd(f.herd, cycle(a) * 9)
  expect(long.animals.find((b) => b.id === a.id)).toMatchObject({
    hunger: 0,
    thirst: 0,
    produced: 2,
    bond: 45,
  })
})

it.each(varieties)('keeps the complete %s harvest at the source on full glass and outdoor beds', (k) => {
  const f = expanded()
  f.inventory.egg = 1980
  for (const id of ['glass-12', 'plot-48']) {
    const plot = f.plots[id]!
    Object.assign(plot, { tilled: true, cropId: k, growthMinutes: crops[k].minutes })
    const copy = structuredClone(f)
    expect(act(f, id, 'pick', k, 0).ok).toBe(false)
    expect(f).toEqual(copy)
    const r = act({ ...f, inventory: { ...f.inventory, egg: 0 } }, id, 'pick', k, 0)
    if (!r.ok) throw Error(r.message)
    const reloaded = decodeWorld({ revision: 1, schemaVersion: worldVersion, savedAt: 1, data: r.farm }).data
    expect(act(reloaded, id, 'pick', k, 0).ok).toBe(false)
    expect(reloaded.inventory[k]).toBe(crops[k].yield)
  }
})
