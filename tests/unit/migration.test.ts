import { expect, it } from 'vitest'
import { storage } from '../../src/config'
import { createFarm, validFarm, type Farm, type Result } from '../../src/farm/farm'
import { FarmSession } from '../../src/farm/session'
import { decorations, recipes, slots } from '../../src/farm/homestead'
import { expectedWeight, getForm, getSpecies, makeSpecimen, species, type FishSpecimen } from '../../src/fishing/catalog'
import { actOnFish, legacyCount, releaseLegacy } from '../../src/fishing/specimens'
import { tankCost, tankIssue } from '../../src/fishing/aquarium'
import { prepare } from '../../src/farm/cooking'
import { debitFish, fishHistory, journalAction, record, total } from '../../src/fishing/journal'
import { adjust } from '../../src/inventory/items'
import { trade } from '../../src/inventory/trade'
import { decodeWorld, exportWorld, importWorld, maxSaveBytes, worldVersion } from '../../src/persistence/world'
import { storedWorld } from '../../src/persistence/fish'
import { legacy, legacyAquarium, legacyCabin, legacyFish as ids } from '../legacy'
import { worldV5 } from '../worldV5'

const snapshot = (data: Farm) => ({ data, revision: 13, savedAt: 100, schemaVersion: worldVersion })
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
  expect(worldVersion).toBe(8)
  expect(result.schemaVersion).toBe(8)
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
  const sold = trade({ ...back.farm, journal, inventory }, { kind: 'sell', confirmed: true, id: species, quantity: 1 })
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
  home.decorations = decorations.slice(0, slots.length).map((id, i) => ({ id, slot: slots[i]!, rotation: 270 }))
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
  expect(() => decodeWorld({ ...snapshot(f), schemaVersion: worldVersion + 1 })).toThrow()
})

function stageCatch(f: Farm, formId: string, cm: number, keep = true, weight?: number) {
  const id = total(f.journal) + 1
  const speciesId = getForm(formId).speciesId
  const grams = weight ?? expectedWeight(speciesId, cm)
  const species = getSpecies(speciesId).key
  const specimen = makeSpecimen(id, formId, cm, grams, 12, 'midday', 'afterRain', f.activeSeconds)
  const c = { id, species, cm, kg: grams / 1000, specimen }
  f.journal = record(f.journal, c)
  f.fishHistory = fishHistory(f.fishHistory, specimen)
  if (!keep) f.pendingCatch = c
  else {
    const bag: FishSpecimen = { ...specimen, location: 'bag' }
    f.journal = journalAction(f.journal, specimen, 'bag')
    f.fishHistory = fishHistory(f.fishHistory, bag)
    f.specimens.push(bag)
    f.inventory[species]!++
  }
  return specimen.uid
}

function savedFish(r: Result) {
  if (!r.ok) throw Error(r.message)
  const reloaded = importWorld(exportWorld(snapshot(r.farm)))
  expect(reloaded.data).toEqual(r.farm)
  return reloaded.data
}

it('Aquarium C migrates v6 without losing pending, legacy prices, album or either end of the shelf', () => {
  const old = legacyCabin(decodeWorld(worldV5.snapshot).data)
  old.homestead!.decorations = decorations.slice(0,5).map((id, i) =>
    ({ id, slot: (['snap-01','snap-02','snap-03','snap-04','snap-05'] as const)[i]!, rotation:90 }))
  const raw = { schemaVersion: 6, revision: 2, savedAt: 100, data: old, albumId: 'a'.repeat(32) }
  const original = structuredClone(raw)
  const next = decodeWorld(raw)
  expect(next.albumId).toBe(raw.albumId)
  expect(next.data.homestead.decorations.map(p=>p.slot)).toEqual(['snap-01','snap-05'])
  expect(next.data.pendingCatch).toEqual(old.pendingCatch)
  expect(next.data.journal).toEqual(old.journal)
  expect(next.data.specimens).toEqual([])
  expect(next.data.fishHistory).toEqual([])
  expect(importWorld(exportWorld(next))).toEqual(next)
  expect(raw).toEqual(original)
  const duplicate = structuredClone(raw)
  duplicate.data.homestead!.decorations[2]!.slot = 'snap-02'
  expect(()=>decodeWorld(duplicate)).toThrow()
  const f = next.data
  f.pendingCatch = null
  const uid = stageCatch(f,'09.2',26)
  expect(legacyCount(f,'carp','bag')).toBe(1)
  const sold = savedFish(trade(f, {kind:'sell',id:'carp',quantity:1,confirmed:true}))
  expect(sold.money - f.money).toBe(9)
  expect(sold.specimens[0]?.uid).toBe(uid)
  expect(trade(sold, {kind:'sell',id:'carp',quantity:1,confirmed:true}).ok).toBe(false)
  expect(releaseLegacy(sold,'carp',true).ok).toBe(false)
  expect(savedFish(releaseLegacy(f,'carp',true)).journal.carp?.releasedAfterKeep).toBe(1)
})

it('Cabin 14 migrates v7 stocks, packed specimens, album and journal exactly once', () => {
  const f = createFarm()
  const uid = stageCatch(f,'08.2',21)
  f.inventory.salad = 2
  f.storage.grilledFish = 1
  f.homestead.recipes = ['salad','grilledFish']
  const raw = storedWorld({ ...snapshot(legacyAquarium(f)), schemaVersion:7, albumId:'a'.repeat(32) })
  const original = structuredClone(raw)
  const migrated = importWorld(file(raw))
  expect(migrated).toEqual({ ...snapshot(f), albumId:raw.albumId })
  expect(raw).toEqual(original)
  expect(importWorld(exportWorld(migrated))).toEqual(migrated)
  const order = {kind:'cook',id:'searedFish',fish:'tilapia',uid,confirmed:true} as const
  expect(prepare(f,{...order,confirmed:false}).ok).toBe(false)
  expect(prepare(savedFish(actOnFish(f,uid,'bag','protect')),order).ok).toBe(false)
  const cooked = savedFish(prepare(migrated.data,order))
  expect(cooked.inventory).toMatchObject({searedFish:1,grilledFish:0,tilapia:0})
  expect(cooked.journal.tilapia?.byForm?.['08.2']?.consumed).toBe(1)
  expect(prepare(cooked,order).ok).toBe(false)
  for (const key of ['inventory','storage'] as const) {
    const extra = structuredClone(raw)
    extra.data[key].hotMilk = 0
    expect(()=>decodeWorld(extra)).toThrow()
    const missing = structuredClone(raw)
    delete missing.data[key].salad
    expect(()=>decodeWorld(missing)).toThrow()
  }
  raw.data.homestead.recipes.push('searedFish')
  expect(()=>decodeWorld(raw)).toThrow()
})

it('Aquarium C prices/locks one UID through transfers, cancellation, permanent actions and reload', () => {
  let f = createFarm()
  const uid = stageCatch(f,'08.2',21)
  const other = stageCatch(f,'08.1',32)
  const third = stageCatch(f,'09.3',29)
  const coins = f.specimens[0]!.coins
  const cook = {kind:'cook',id:'grilledFish',fish:'tilapia',uid,confirmed:true} as const
  expect(prepare(f,{...cook,uid:third,fish:'carp'}).ok).toBe(false)
  expect(prepare(f,{...cook,confirmed:false}).ok).toBe(false)
  expect(actOnFish(f,uid,'bag','sell').ok).toBe(false)
  const stocked = savedFish(actOnFish(f,uid,'bag','stock'))
  expect(stocked.inventory.tilapia).toBe(1)
  expect(savedFish(actOnFish(stocked,uid,'tank','retrieve'))).toEqual(f)
  f = savedFish(actOnFish(f,uid,'bag','protect'))
  expect(prepare(f,cook).ok).toBe(false)
  for (const action of ['sell','release'] as const) expect(actOnFish(f,uid,'bag',action,true).ok).toBe(false)
  f = savedFish(actOnFish(f,uid,'bag','deposit'))
  expect(prepare(f,cook).ok).toBe(false)
  expect(actOnFish(f,uid,'bag','deposit').ok).toBe(false)
  f = savedFish(actOnFish(f,uid,'storage','withdraw'))
  f = savedFish(actOnFish(f,uid,'bag','unprotect'))
  const cooked = savedFish(prepare(f,cook))
  expect(cooked.inventory.grilledFish).toBe(1)
  expect(prepare(cooked,cook).ok).toBe(false)
  expect(cooked.journal.tilapia?.byForm?.['08.2']?.consumed).toBe(1)
  f = savedFish(actOnFish(f,uid,'bag','sell',true))
  expect(f.money).toBe(100+coins)
  expect(actOnFish(f,uid,'bag','sell',true).ok).toBe(false)
  f = savedFish(actOnFish(f,other,'bag','release',true))
  expect(f.journal.tilapia?.releasedAfterKeep).toBe(1)
  expect(f.fishHistory.map(s=>s.location)).toEqual(['bag','releasedAfterKeep','sold'])
  expect(f.journal.tilapia?.maxSize?.uid).toBe(other)
})

it('Aquarium C capacity accepts every species and formerly incompatible pairs in either order', () => {
  const one = (speciesId: number, cm: number, grams = expectedWeight(speciesId,cm), form = 1) =>
    ({speciesId,cm,grams,formId:String(speciesId).padStart(2,'0')+'.'+form})
  for (const s of species) {
    for (const {formId} of s.forms) {
      expect(tankIssue([{...one(s.speciesId,s.minCm),formId}])).toBe('')
      const largest = {...one(s.speciesId,s.maxCm),formId}
      expect(tankIssue([largest])).toBe(tankCost(largest)>3000 ? 'Bể không đủ điểm' : '')
    }
  }
  for (const [count, fish, cost] of [
    [6,one(10,8,10),954],[6,one(10,8,14),1026],[20,one(7,3.5,.5),980],
  ] as const) {
    const shoal = Array.from({length:count},()=>fish)
    expect(shoal.reduce((n,s)=>n+tankCost(s),0)).toBe(cost)
    expect(tankIssue(shoal)).toBe('')
  }
  expect(tankIssue(Array(21).fill(one(7,2)))).toContain('20')
  expect(tankIssue([one(30,160)])).toBe('Bể không đủ điểm')
  for (const pair of [
    [one(5,4),one(1,3)], [one(5,4),one(14,3,.2,3)], [one(9,25),one(10,8.3)],
    [one(11,9),one(7,2.9)], [one(16,5),one(7,3)], [one(17,5),one(17,5)],
    [one(11,9),one(7,3)], [one(5,4),one(14,3)],
  ]) {
    expect(tankIssue(pair)).toBe('')
    expect(tankIssue(pair.reverse())).toBe('')
  }
})

it('Aquarium C capacity preserves Ryukin #42 measurements and price through stocking, reload and retrieval', () => {
  const f = createFarm()
  f.journal.carp = { count:41, kept:0, consumed:0, cm:35, kg:1 }
  const uid = stageCatch(f,'10.6',16.8,true,135.48)
  const stocked = savedFish(actOnFish(f,uid,'bag','stock'))
  const ryukin = stocked.specimens[0]!
  expect(ryukin).toMatchObject({uid:'catch-42',location:'tank',cm:16.8,grams:135.48,coins:10})
  expect(tankCost(ryukin)).toBe(434)
  expect(stocked.fishHistory[0]).toEqual(ryukin)
  expect(savedFish(actOnFish(stocked,uid,'tank','retrieve'))).toEqual(f)
})

it('Aquarium C capacity sums rounded costs and accepts 300.0 but rejects 300.1 on transfer and import', () => {
  let f = createFarm()
  // 15.033... points each. Rounding the sum would wrongly reject 20 of these.
  for (let i=0; i<19; i++) {
    const uid = stageCatch(f,'10.1',7.5,true,9.1)
    const result = actOnFish(f,uid,'bag','stock')
    if (!result.ok) throw Error(result.message)
    f = result.farm
  }
  const exact = structuredClone(f)
  const last = stageCatch(exact,'10.1',7.5,true,9.1)
  const full = savedFish(actOnFish(exact,last,'bag','stock'))
  expect(full.specimens.reduce((n,s)=>n+tankCost(s),0)).toBe(3000)
  expect(full.specimens.filter(s=>s.location==='tank')).toHaveLength(20)

  const above = stageCatch(f,'10.1',7.5,true,9.31)
  expect(f.specimens.reduce((n,s)=>n+tankCost(s),0)).toBe(3001)
  const before = structuredClone(f)
  expect(actOnFish(f,above,'bag','stock')).toEqual({ok:false,message:'Bể không đủ điểm'})
  expect(f).toEqual(before)
  expect(validFarm(f)).toBe(true)
  // A forged transfer must still fail with the right bag and history totals.
  f.inventory.fish10 = 0
  f.specimens[19]!.location = 'tank'
  f.fishHistory[0]!.location = 'tank'
  expect(()=>decodeWorld(snapshot(f))).toThrow()
})

it('Aquarium C saves integer units, keeps pending with a full bag, rejects duplicate or inconsistent records', async () => {
  const f = createFarm()
  const uid = stageCatch(f,'07.1',3.5)
  f.inventory.lettuce = 19*99
  const pending = stageCatch(f,'01.2',3.2,false)
  const text = exportWorld(snapshot(f))
  expect(JSON.parse(text).snapshot.data.specimens[0]).toMatchObject({
    catchUid:uid,sizeTenthCm:35,weightHundredthGram:50,protected:false,
  })
  let saved = importWorld(text)
  const session = new FarmSession(()=>{})
  await session.load(async()=>({load:async()=>saved,backup:async()=>null,
    commit:async data=>(saved=importWorld(exportWorld(snapshot(data))))}))
  session.decide(2,true)
  expect(session.farm.pendingCatch?.specimen?.uid).toBe(pending)
  const first = session.fishAction(uid,'bag','deposit')
  expect(await session.fishAction(uid,'bag','deposit')).toBeTruthy()
  expect(await first).toBe('')
  session.decide(2,true)
  session.decide(2,true)
  await session.flush()
  expect(saved.data.specimens.map(s=>s.location)).toEqual(['storage','bag'])
  expect(saved.data.pendingCatch).toBeNull()
  expect(saved.data.fishHistory).toHaveLength(2)
  const s = f.specimens[0]!
  for (const patch of [{specimens:[s,s]}, {specimens:[{...s,coins:200}]}, {specimens:[]},
    {fishHistory:[]}, {fishHistory:[{...f.fishHistory[0],location:'sold'},s]}])
    expect(()=>decodeWorld(snapshot({...f,...patch} as Farm))).toThrow()
})

it('Aquarium C fills a school, returns only to free space, and never duplicates an old UID in history', () => {
  let f = createFarm()
  for (let i=0;i<21;i++) {
    const uid = stageCatch(f,'07.1',3.5)
    const result = actOnFish(f,uid,'bag','stock')
    if (i===20) expect(result.ok).toBe(false)
    else f = savedFish(result)
  }
  const first = f.specimens[0]!
  expect(f.fishHistory.some(s=>s.uid===first.uid)).toBe(false)
  f = savedFish(actOnFish(f,f.specimens[20]!.uid,'bag','deposit'))
  f.inventory.lettuce = 20*99
  expect(actOnFish(f,first.uid,'tank','retrieve').ok).toBe(false)
  f.inventory.lettuce! -= 99
  const moved = savedFish(actOnFish(f,first.uid,'tank','retrieve'))
  expect(moved.fishHistory).toEqual(f.fishHistory)
  expect(moved.inventory.fish7).toBe(1)
  expect(moved.specimens.filter(s=>s.location==='tank')).toHaveLength(19)
})

it('Aquarium C ignores an in-flight save of the pending catch when acknowledging release', async () => {
  const farm = createFarm()
  stageCatch(farm,'07.1',3.5,false)
  let saved = snapshot(farm)
  const session = new FarmSession(()=>{})
  await session.load(async()=>({
    load: async()=>saved, backup: async()=>null,
    commit: async data=>(saved=importWorld(exportWorld(snapshot(data)))),
  }))
  const saving = session.manualSave()
  session.decide(1,false)
  await saving
  expect(saved.data.pendingCatch).toBeNull()
  expect(saved.data.fishHistory[0]?.location).toBe('releasedAtCatch')
  expect(session.savingCatch).toBe(false)
  expect(session.fishing.locked).toBe(false)
})

it('Aquarium C roundtrips all 72 stacks, 20 residents and their records within the file limit', () => {
  const f = createFarm()
  for (const key in f.inventory) f.inventory[key] = 0
  const bag = 24 * 99, store = 48 * 99
  for (let i = 0; i < bag + store + 20; i++) {
    stageCatch(f,'07.1',3.5)
    if (i < 20) f.specimens[i]!.location = 'tank'
    else if (i < 20 + store) f.specimens[i]!.location = 'storage'
  }
  f.inventory.fish7 = bag
  f.storage.fish7 = store
  const text = exportWorld(snapshot(f))
  expect(new TextEncoder().encode(text).length).toBeLessThan(maxSaveBytes)
  const loaded = importWorld(text).data
  expect(loaded.specimens).toEqual(f.specimens)
  expect(loaded.fishHistory).toEqual(f.fishHistory)
  expect(loaded.journal.fish7?.maxWeight?.uid).toBe('catch-1')
  // Even a valid catch outside recent history cannot exceed its saved record.
  f.specimens[34] = { ...makeSpecimen(35,'07.1',3.6,expectedWeight(7,3.6),12,'midday','afterRain',0), location:'storage' }
  expect(validFarm(f)).toBe(false)
})

it('Aquarium C rolls back an individual and its history on a failed tank write', async () => {
  const f = createFarm()
  const uid = stageCatch(f,'07.1',3.5)
  const session = new FarmSession(()=>{})
  await session.load(async()=>({
    load:async()=>snapshot(f), backup:async()=>null,
    commit:async()=>{ throw Error('quota') },
  }))
  expect(await session.fishAction(uid,'bag','stock')).toBeTruthy()
  expect(session.status).toBe('ready')
  session.viewingTank = true
  expect(await session.fishAction(uid,'bag','stock')).toBe('Không lưu được giao dịch')
  expect(session.status).toBe('error')
  expect(session.farm).toEqual(f)
  expect(session.journalFarm).toEqual(f)
})
