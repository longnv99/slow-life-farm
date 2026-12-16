import { expect, it } from 'vitest'
import { storage } from '../../src/config'
import { createFarm, validFarm, type Farm } from '../../src/farm/farm'
import { FarmSession } from '../../src/farm/session'
import { decorations, recipes, slots } from '../../src/farm/homestead'
import { ids } from '../../src/fishing/config'
import { debitFish, record, total } from '../../src/fishing/journal'
import { adjust } from '../../src/inventory/items'
import { trade } from '../../src/inventory/trade'
import { decodeWorld, exportWorld, importWorld, worldVersion } from '../../src/persistence/world'
import { legacy } from '../legacy'
import { worldV5 } from '../worldV5'

const snapshot = (data: Farm) => ({ data, revision: 13, savedAt: 100, schemaVersion: 6 })
const file = (data: unknown) => JSON.stringify({ game: storage.world, snapshot: data })

it('07B delayed write and quota error keep the last durable ledger and pending ID on reload', async () => {
  let saved = decodeWorld(worldV5.snapshot)
  saved.data.journal.carp!.consumed = 1
  saved.data.inventory.carp = 0
  saved.data.storage.grilledFish = 1
  saved.data.homestead.recipes = ['grilledFish']
  const original = structuredClone(saved)
  let finish!: () => void
  const blocked = new Promise<void>(resolve => { finish = resolve })
  let writes = 0
  const repo = {
    load: async () => decodeWorld(structuredClone(saved)),
    backup: async () => null,
    async commit(data: Farm, revision: number | null) {
      writes++
      await blocked
      if (writes === 1) throw new DOMException('quota', 'QuotaExceededError')
      if (revision !== saved.revision) throw Error('revision')
      saved = decodeWorld({ ...saved, data, revision: revision + 1 })
      return saved
    },
  }
  const load = async () => {
    const s = new FarmSession(() => {})
    await s.load(async () => repo)
    return s
  }
  const first = await load()
  first.decide(5, true)
  first.decide(5, true)
  expect(first.savingCatch).toBe(true)
  expect((await load()).farm).toEqual(original.data)
  finish()
  await first.flush()
  expect(first.status).toBe('error')
  expect(first.farm).toEqual(original.data)
  expect(saved).toEqual(original)
  const next = await load()
  next.decide(5, true)
  await next.flush()
  const after = await load()
  after.decide(5, true)
  await after.flush()
  expect(writes).toBe(2)
  expect(after.farm.pendingCatch).toBeNull()
  expect(after.farm.journal.carp).toEqual({ ...original.data.journal.carp, kept: 4 })
  expect(after.farm.inventory.carp).toBe(1)
  expect(after.farm.storage).toEqual(original.data.storage)
  expect(after.farm.homestead).toEqual(original.data.homestead)
})

it.each([1, 2, 3, 4, 5])('07B v%i upgrades exactly once without changing the input or inventing history', version => {
  const farm = createFarm()
  farm.activeSeconds = 100
  farm.farmClock = 400
  farm.inventory.tomato = 8
  farm.plots['plot-12']!.tilled = true
  if (version >= 2) farm.inventory.egg = 7
  if (version >= 3) {
    farm.pendingCatch = { id: 1, species: 'carp', cm: 40, kg: 2 }
    farm.journal = record({}, farm.pendingCatch)
  }
  if (version >= 4) {
    farm.storage.egg = 4
    farm.money = 21
  }
  const old = legacy(farm)
  if (version < 4) {
    delete old.money
    delete old.storage
  }
  if (version < 3) {
    delete old.journal
    delete old.pendingCatch
    for (const id of ids) delete old.inventory![id]
  }
  if (version === 1) {
    delete old.herd
    delete old.inventory!.egg
  }
  const raw = version === 5 ? structuredClone(worldV5.snapshot) : { ...snapshot(farm), schemaVersion: version, data: old }
  const original = structuredClone(raw)
  const result = decodeWorld(raw)
  expect(worldVersion).toBe(6)
  expect(result.schemaVersion).toBe(6)
  if (version < 5) expect(result).toEqual(snapshot(farm))
  else {
    expect(result.data).toMatchObject(worldV5.snapshot.data)
    expect(result.revision).toBe(13)
    expect(result.savedAt).toBe(100)
    expect(result.data.journal.carp?.consumed).toBe(0)
  }
  expect(result.data.homestead).toEqual({ crops: [], recipes: [], decorations: [] })
  for (const id of recipes) {
    expect(result.data.inventory[id]).toBe(0)
    expect(result.data.storage[id]).toBe(0)
  }
  expect(importWorld(file(raw))).toEqual(result)
  expect(importWorld(exportWorld(result))).toEqual(result)
  expect(decodeWorld(result)).toEqual(result)
  expect(raw).toEqual(original)
  for (const patch of [{ homestead: result.data.homestead }, { inventory: { ...raw.data.inventory, salad: 0 } }])
    expect(() => decodeWorld({ ...raw, data: { ...raw.data, ...patch } })).toThrow()
})

it('07B refuses mixed, incomplete or unbalanced v5 before supplying defaults', () => {
  const raw = worldV5.snapshot
  const f = raw.data
  for (const patch of [
    { journal: { carp: { ...f.journal.carp, consumed: 0 } } },
    { journal: { carp: { ...f.journal.carp, sold: 2 } } },
    { storage: { ...f.storage, salad: 0 } },
    { inventory: { ...f.inventory, potato: undefined } },
    { storage: { ...f.storage, carp: 0 } },
    { pendingCatch: { ...f.pendingCatch, id: 4 } },
  ]) expect(() => importWorld(file({ ...raw, data: { ...f, ...patch } }))).toThrow()
})

it.each(ids)('07B %s balances both stocks after transfer, consumption, sale and new catch', species => {
  const f = createFarm()
  f.journal[species] = { count: 6, kept: 4, sold: 1, consumed: 0, cm: 35, kg: 1 }
  f.inventory[species] = 3
  const deposit = trade(f, { kind: 'deposit', id: species, quantity: 2 })
  if (!deposit.ok) throw Error(deposit.message)
  const back = trade(deposit.farm, { kind: 'withdraw', id: species, quantity: 1 })
  if (!back.ok) throw Error(back.message)
  // Simulated v6 data only, no cooking action.
  const journal = debitFish(back.farm.journal, species, 'consumed', 1)!
  const inventory = adjust(back.farm.inventory, { [species]: -1, grilledFish: 1 })!
  expect(validFarm({ ...back.farm, journal })).toBe(false)
  expect(validFarm({ ...back.farm, inventory })).toBe(false)
  const sold = trade({ ...back.farm, journal, inventory }, { kind: 'sell', id: species, quantity: 1 })
  if (!sold.ok) throw Error(sold.message)
  const pendingCatch = { id: 7, species, cm: 35, kg: 1 }
  const next = { ...sold.farm, pendingCatch, journal: record(sold.farm.journal, pendingCatch) }
  const after = importWorld(exportWorld(snapshot(next))).data
  expect(after.journal[species]).toEqual({ count: 7, kept: 4, sold: 2, consumed: 1, cm: 35, kg: 1 })
  expect(after.inventory[species]).toBe(0)
  expect(after.storage[species]).toBe(1)
  expect(total(after.journal)).toBe(7)
  expect(record(after.journal, pendingCatch)).toBe(after.journal)
  expect(f.journal[species]!.consumed).toBe(0)
  for (const n of [0, -1, 2, 0.5, 2 ** 53]) expect(debitFish(after.journal, species, 'consumed', n)).toBeNull()
  const other = ids.find(id => id !== species)!
  expect(validFarm({ ...after, storage: { ...after.storage, [species]: 0, [other]: 1 } })).toBe(false)
})

it('07B enforces integer counters, known unlocks, unique placements and no transient data', () => {
  const f = decodeWorld(worldV5.snapshot).data
  const home = f.homestead
  home.crops = ['lettuce', 'potato']
  home.recipes = [...recipes]
  home.decorations = decorations.map((id, i) => ({ id, slot: slots[i]!, rotation: 270 }))
  for (const id of recipes) f.storage[id] = 1
  expect(importWorld(exportWorld(snapshot(f)))).toEqual(snapshot(f))
  const p = home.decorations[0]!
  for (const patch of [
    { crops: ['potato', 'potato'] }, { crops: ['egg'] }, { recipes: ['__proto__'] },
    { recipes: ['salad', 'salad'] }, { recipes: null }, { creative: {} }, { cooking: true },
    { decorations: [p, { ...p, slot: slots[1] }] }, { decorations: [p, { ...p, id: decorations[1] }] },
    ...[{ rotation: 45 }, { id: 'alien' }, { slot: 'door' }, { preview: true }]
      .map(value => ({ decorations: [{ ...p, ...value }] })),
  ]) expect(() => importWorld(file(snapshot({ ...f, homestead: { ...home, ...patch } } as Farm)))).toThrow()
  for (const consumed of [undefined, null, -1, 0.5, 1, 3, 2 ** 53]) {
    const journal = { carp: { ...f.journal.carp, consumed } }
    expect(() => importWorld(file({ ...snapshot(f), data: { ...f, journal } }))).toThrow()
  }
  expect(() => decodeWorld({ ...snapshot(f), schemaVersion: 7 })).toThrow()
})
