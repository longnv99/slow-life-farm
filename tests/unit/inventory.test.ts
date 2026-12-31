import { canKeepCatch, makeRoom, transferable } from '../../src/ui/stock'
import { ProgressValue } from '../../src/ui/Progress'
import { legacy, legacyFish as ids } from '../legacy'
import { expect, it, vi } from 'vitest'
import { createFarm, validFarm, act, type Farm } from '../../src/farm/farm'
import { FarmSession } from '../../src/farm/session'
import { balance } from '../../src/farm/config'
import { record } from '../../src/fishing/journal'
import { catalog, slots } from '../../src/inventory/items'
import { trade, relief, type Order } from '../../src/inventory/trade'
import {
  decodeWorld,
  exportWorld,
  importWorld,
  maxSaveBytes,
  worldVersion,
} from '../../src/persistence/world'
import { Interaction } from '../../src/world/interaction'
import { homePose } from '../../src/core/preview'

const snap = (data: Farm) => ({ schemaVersion: worldVersion, data, revision: 4, savedAt: 2 })
function apply(f: Farm, kind: Order['kind'], id: string, quantity: number) {
  const previous = structuredClone(f)
  const result = trade(f, { kind, id, quantity, confirmed:true })
  expect(f).toEqual(previous)
  if (!result.ok) throw Error(result.message)
  expect(validFarm(result.farm)).toBe(true)
  return result.farm
}

it('builds both stocks from the same registry, with six separate tools and no arbitrage', () => {
  const f = createFarm()
  expect(f.money).toBe(100)
  expect(slots(f.inventory)).toBe(4)
  expect(slots(f.storage)).toBe(0)
  expect(Object.keys(f.storage)).toEqual(catalog.map((i) => i.id))
  for (const item of catalog) {
    expect(item.stackLimit).toBe(99)
    if (item.category === 'seed') {
      expect(item.sell).toBeNull()
      expect(f.inventory[item.id]).toBe(['seed-lettuce','seed-carrot','seed-tomato'].includes(item.id) ? 6 : 0)
    }
    if (item.buy !== null && item.sell !== null) {
      const bought = apply(f, 'buy', item.id, 4)
      expect(apply(bought, 'sell', item.id, 4).money).toBeLessThanOrEqual(f.money)
    }
  }
})

it('counts slots for an absent egg entry without accepting an incomplete save', () => {
  const farm = createFarm()
  const before = slots(farm.inventory)
  delete farm.inventory.egg
  expect(slots(farm.inventory)).toBe(before)
  expect(validFarm(farm)).toBe(false)
  expect(Object.hasOwn(farm.inventory, 'egg')).toBe(false)
})

it('rejects invalid quantities, unknown ids, excess debits, overflow and disallowed trades atomically', () => {
  const f = createFarm()
  const before = structuredClone(f)
  for (const kind of ['buy', 'sell', 'deposit', 'withdraw'] as const) {
    for (const quantity of [-1, 0, NaN, Infinity, 1.5, 2 ** 53, Number.MAX_SAFE_INTEGER])
      expect(trade(f, { kind, quantity, id: 'fertilizer' }).ok).toBe(false)
    for (const id of ['__proto__', 'constructor', 'rod', ''])
      expect(trade(f, { kind, quantity: 1, id }).ok).toBe(false)
  }
  for (const [kind, id, quantity] of [
    ['buy', 'seed-tomato', 11],
    ['buy', 'egg', 1],
    ['sell', 'egg', 1],
    ['sell', 'seed-carrot', 1],
    ['withdraw', 'fertilizer', 1],
    ['deposit', 'seed-carrot', 7],
  ] as const)
    expect(trade(f, { kind, id, quantity, confirmed:true }).ok).toBe(false)
  expect(f).toEqual(before)
  f.money = Number.MAX_SAFE_INTEGER
  expect(trade(f, { kind: 'sell', id: 'fertilizer', quantity: 1 }).ok).toBe(false)
})

it('honors both 99 boundaries without partial delivery or partial payment', () => {
  let f = createFarm()
  f.storage.lettuce = 48 * 99 - 1
  f.inventory.lettuce = 20 * 99
  f.inventory.fertilizer = 99
  const full = structuredClone(f)
  for (const [kind, id, quantity] of [
    ['deposit', 'lettuce', 2],
    ['withdraw', 'lettuce', 1],
    ['buy', 'fertilizer', 1],
  ] as const)
    expect(trade(f, { kind, id, quantity, confirmed:true }).ok).toBe(false)
  expect(f).toEqual(full)
  f = apply(f, 'deposit', 'lettuce', 1)
  expect(slots(f.storage)).toBe(48)
  expect(apply(f, 'withdraw', 'lettuce', 1)).toEqual(full)
  expect(apply(f, 'buy', 'seed-lettuce', 25).money).toBe(0)
})

it('preserves catch history after transfer, sale, another catch and JSON roundtrip', () => {
  let f = createFarm()
  for (const species of ids) {
    const c = { species, id: Object.values(f.journal).reduce((n, e) => n + e.count, 0) + 1, cm: 35, kg: 1 }
    f.journal = record(f.journal, c)
    f.journal[species]!.kept++
    f.inventory[species] = 1
    f = apply(f, 'deposit', species, 1)
    expect(trade(f, { kind: 'sell', id: species, quantity: 1 }).ok).toBe(false)
    f = apply(apply(f, 'withdraw', species, 1), 'sell', species, 1)
    expect(f.journal[species]).toMatchObject({ count: 1, kept: 1, sold: 1 })
    f.journal = record(f.journal, { ...c, id: c.id + 1 })
    expect(validFarm(f)).toBe(true)
    expect(validFarm({ ...f, storage: { ...f.storage, [species]: 1 } })).toBe(false)
  }
  expect(importWorld(exportWorld(snap(f)))).toEqual(snap(f))
})

it('relief requires no affordable seed, stored seed or standing plant and never creates resellable stock', () => {
  const f = createFarm()
  for (const item of catalog) if (item.category === 'seed') f.inventory[item.id] = 0
  f.money = 4
  expect(relief(f).ok).toBe(false)
  f.money = 3
  f.storage['seed-carrot'] = 1
  expect(relief(f).ok).toBe(false)
  f.storage['seed-carrot'] = 0
  f.inventory.egg = 23 * 99
  expect(relief(f).ok).toBe(false)
  f.inventory.egg = 0
  const result = relief(f)
  if (!result.ok) throw Error(result.message)
  const g = result.farm
  expect(g.inventory['seed-lettuce']).toBe(balance.relief)
  expect(relief(g).ok).toBe(false)
  expect(trade(g, { kind: 'sell', id: 'seed-lettuce', quantity: 1 }).ok).toBe(false)
  const stored = apply(g, 'deposit', 'seed-lettuce', 3)
  expect(relief(stored).ok).toBe(false)
  const planted = apply(stored, 'withdraw', 'seed-lettuce', 1)
  planted.plots['plot-1']!.tilled = true
  expect(act(planted, 'plot-1', 'sow', 'lettuce', 0).ok).toBe(true)
})

it('upgrades a genuine v3 with pending catch once and rejects mixed generations', () => {
  const f = createFarm()
  f.pendingCatch = { id: 1, species: 'trout', kg: 1, cm: 31 }
  f.journal = record(f.journal, f.pendingCatch)
  const old: Partial<Farm> = legacy(f)
  delete old.money
  delete old.storage
  const v3 = { ...snap(f), data: old, schemaVersion: 3 }
  expect(decodeWorld(v3)).toEqual(snap(f))
  expect(old.storage).toBeUndefined()
  expect(() => decodeWorld({ ...v3, data: f })).toThrow()
  expect(() => decodeWorld({ ...v3, schemaVersion: worldVersion })).toThrow()
})

it('refuses foreign/oversized JSON and malformed stocks, journal, world metadata or nested fields', () => {
  const f = createFarm()
  const text = exportWorld(snap(f))
  for (const bad of ['{', text.replace('slow-life-farm', 'fishing-retreat'), ' '.repeat(maxSaveBytes) + text])
    expect(() => importWorld(bad)).toThrow()
  for (const patch of [
    { money: -1 },
    { money: 0.5 },
    { storage: { ...f.storage, egg: 48 * 99 + 1 } },
    { storage: { ...f.storage, extra: 0 } },
    { inventory: { ...f.inventory, egg: 1.5 } },
    { money: null },
    { herd: { ...f.herd, code: 'alert(1)' } },
    { journal: { carp: { kept: 1, sold: 2, count: 1, cm: 36, kg: 1 } } },
  ])
    expect(() => decodeWorld(snap({ ...f, ...patch } as Farm))).toThrow()
  expect(() => decodeWorld({ ...snap(f), schemaVersion: worldVersion + 1 })).toThrow()
  expect(() => decodeWorld({ ...snap(f), revision: Number.MAX_SAFE_INTEGER })).toThrow()
  expect(() => decodeWorld(snap({ ...f, activeSeconds: 500, farmClock: 0 }))).toThrow()
})

it('serializes a single accepted order, waits for durable manual save and rolls back rejected trades', async () => {
  const session = new FarmSession(() => {})
  const commit = vi.fn(async (data: Farm) => snap(data))
  await session.load(async () => ({ load: async () => null, backup: async () => null, commit }))
  const f = session.farm
  const order = { kind: 'buy', id: 'seed-lettuce', quantity: 5 } as const
  await Promise.all([session.exchange(f, order), session.exchange(f, order)])
  await session.exchange(f, order)
  expect(commit).toHaveBeenCalledTimes(1)
  expect(session.farm.money).toBe(80)
  for (let i = 0; i < 30; i++) {
    session.step(1, true, 'normal')
    await Promise.resolve()
  }
  expect(commit.mock.lastCall![0].activeSeconds).toBe(30)
  expect(await session.manualSave()).toBe(true)
  const before = structuredClone(session.farm)
  commit.mockRejectedValueOnce(Error('quota'))
  await session.exchange(session.farm, order)
  expect(session.status).toBe('error')
  expect(session.farm).toEqual(before)
})

it('opens the shop and house crates only on targeted use', async () => {
  const visit = vi.fn()
  const session = new FarmSession(() => {}, visit)
  await session.load(async () => ({
    load: async () => null,
    backup: async () => null,
    commit: async (data) => snap(data),
  }))
  const controls = new Interaction(session)
  controls.update(homePose(), 'act', 0)
  expect(visit).not.toHaveBeenCalled()
  controls.update({ ...homePose(), x: -10, z: 0 }, 'act', 0)
  controls.update({ ...homePose(), x: -18, z: 6, yaw: Math.PI / 2, pitch: -0.25 }, 'act', 0)
  expect(visit.mock.calls).toEqual([['shop'], ['storage']])
})

it('UI-03 I04 I05 C12 proposes one removable stack that actually fits, without mutating either side', () => {
  const farm = createFarm()
  farm.pendingCatch = {id:1, species:'carp', kg:2, cm:40}
  farm.journal = record({}, farm.pendingCatch)
  expect(makeRoom(farm)).toBeUndefined()
  farm.inventory.lettuce = 19 * 99 + 3
  const initial = structuredClone(farm)
  expect(makeRoom(farm)).toEqual({id:'seed-lettuce', quantity:6})
  expect(farm).toEqual(initial)
  farm.storage.egg = 47 * 99
  farm.storage.lettuce = 96
  expect(makeRoom(farm)).toEqual({id:'lettuce',quantity:3})
  const order = {kind:'deposit',id:'lettuce',quantity:1} as const
  expect(transferable(farm,order,farm.inventory.lettuce)).toBe(3)
  farm.storage.lettuce = 97
  expect(makeRoom(farm)).toBeUndefined()
  expect(transferable(farm,order,farm.inventory.lettuce)).toBe(2)
  expect(farm.pendingCatch).toEqual(initial.pendingCatch)
})

it('UI-03 I06 I08 I09 caps all at the actual room, price and source stock', () => {
  const f = createFarm()
  f.inventory.lettuce = 20 * 99
  f.storage.lettuce = 10
  const order = {id:'lettuce',quantity:1}
  expect(transferable(f,{...order,kind:'withdraw'},10)).toBe(0)
  f.inventory.lettuce -= 3
  expect(transferable(f,{...order,kind:'withdraw'},10)).toBe(3)
  expect(transferable(f,{...order,kind:'sell'},2376)).toBe(1977)
  expect(transferable(f,{kind:'buy',id:'seed-lettuce',quantity:1},2376)).toBe(25)
  f.money = 3
  expect(transferable(f,{kind:'buy',id:'seed-lettuce',quantity:1},2376)).toBe(0)
})

it('UI-03 hold samples only notify subscribers of the changed bar', () => {
  const gather = new ProgressValue(), meal = new ProgressValue()
  const updates:number[] = []
  const stop = gather.subscribe(() => updates.push(gather.read()))
  for (const value of [0,.25,.25,.75,0]) gather.update(value)
  meal.update(.5)
  stop()
  gather.update(.1)
  expect(updates).toEqual([.25,.75,0])
})

it('UI-03 C12 fits a matching catch without needing an empty slot in either stock', () => {
  const farm = createFarm()
  farm.pendingCatch = {id:198,species:'carp',kg:2,cm:40}
  farm.journal.carp = {count:198,kept:197,consumed:0,cm:40,kg:2}
  Object.assign(farm.inventory,{lettuce:19*99,carp:99})
  Object.assign(farm.storage,{egg:47*99,carp:98})
  expect(validFarm(farm)).toBe(true)
  expect(canKeepCatch(farm)).toBe(false)
  expect(makeRoom(farm)).toEqual({id:'carp',quantity:1})
  const result = trade(farm,{kind:'deposit',id:'carp',quantity:1})
  expect(result.ok).toBe(true)
  if (!result.ok) throw Error(result.message)
  expect(slots(result.farm.inventory)).toBe(balance.slots)
  expect(slots(result.farm.storage)).toBe(balance.storageSlots)
  expect(canKeepCatch(result.farm)).toBe(true)
  expect(makeRoom(result.farm)).toBeUndefined()
  expect(result.farm.journal).toEqual(farm.journal)
})
