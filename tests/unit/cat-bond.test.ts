import { expect, it } from 'vitest'
import { catCare, strayCat } from '../../src/companion/bond'
import { storage } from '../../src/config'
import { createFarm, type Farm } from '../../src/farm/farm'
import { FarmSession } from '../../src/farm/session'
import { decodeWorld, exportWorld, importWorld, worldVersion } from '../../src/persistence/world'
import { legacyCabin } from '../legacy'
import { worldV5 } from '../worldV5'

const snapshot = (data: unknown) => ({ schemaVersion: worldVersion, savedAt: 1, revision: 7, data })
const file = (data: unknown) => JSON.stringify({ game: storage.world, snapshot: snapshot(data) })

it('13.1 cat reads v1.0.0 without writing or changing a pending catch, stocks or progress', () => {
  const old = decodeWorld(worldV5.snapshot).data
  // v1.0.0 had all world v6 fields except the companion.
  const legacy = legacyCabin(old)
  delete legacy.cat
  const source = { ...snapshot(legacy), schemaVersion: 6 }
  const migrated = decodeWorld(source)
  expect(migrated).toEqual({ ...source, schemaVersion: worldVersion, data: { ...old, cat: strayCat() } })
  expect(source.data).not.toHaveProperty('cat')
  expect(importWorld(JSON.stringify({ game: storage.world, snapshot: source }))).toEqual(migrated)
  expect(importWorld(exportWorld(migrated))).toEqual(migrated)
  expect(decodeWorld(migrated)).toEqual(migrated)
})

it('13.1 cat rejects malformed, mixed-version and transient fields instead of resetting progress', () => {
  const farm = createFarm()
  const adopted = { adopted: true, name: '墨', bond: 65 }
  for (const cat of [null, [], {}, { ...adopted, adopted: 1 }, { ...adopted, name: 3 },
    { ...adopted, adopted: false }, { ...adopted, name: '' }, { ...adopted, name: 'Mực\n' },
    { ...adopted, x: 1 }, { ...strayCat(), bond: -1 }, { ...adopted, bond: 12 },
    { ...adopted, bond: 91.5 }, { ...adopted, bond: 101 }]) {
    expect(() => importWorld(file({ ...farm, cat }))).toThrow()
  }
  expect(() => decodeWorld(snapshot({ ...farm, cat: undefined }))).toThrow()
  const v5 = worldV5.snapshot
  expect(() => decodeWorld({ ...v5, data: { ...v5.data, cat: adopted } })).toThrow()
})

it('13.1 cat befriends once per gesture, validates names, saves and reloads without offline decay', async () => {
  let saved = decodeWorld(snapshot(createFarm()))
  let previous: typeof saved | null = null
  const repo = {
    load: async () => saved,
    backup: async () => previous,
    async commit(data: Farm, revision: number | null) {
      if (revision !== saved.revision) throw Error('Stale revision')
      previous = saved
      saved = decodeWorld({ ...saved, revision: saved.revision + 1, data })
      return saved
    },
  }
  const session = new FarmSession(() => {})
  await session.load(async () => repo)
  const before = session.farm
  expect(session.careForCat('adopt', 'Mực').ok).toBe(false)
  expect(session.careForCat('feed').ok).toBe(true)
  expect(session.careForCat('feed').ok).toBe(false)
  expect(session.farm.cat.bond).toBe(25)
  expect(session.careForCat('pet').ok).toBe(true)
  expect(session.careForCat('pet').ok).toBe(false)
  expect(session.farm.cat.bond).toBe(40)
  await session.flush()
  for (const name of ['', '   ', '猫'.repeat(21), 'X\u202eY', '\u200b', 'X\u0000Y', 'X\nY'])
    expect(session.careForCat('adopt', name).ok).toBe(false)
  expect(session.careForCat('adopt', '  Mực 🐈  '.normalize('NFD')).ok).toBe(true)
  expect(session.careForCat('adopt', 'Luna').ok).toBe(false)
  await session.flush()
  expect((await session.backup())?.data.cat).toEqual({ ...strayCat(), bond: 40 })
  expect(before.cat).toEqual(strayCat())
  expect(saved.data).toEqual({ ...before, cat: { bond: 40, adopted: true, name: 'Mực 🐈' } })
  expect(importWorld(exportWorld(saved))).toEqual(saved)
  const reload = new FarmSession(() => {})
  await reload.load(async () => repo)
  expect(reload.farm.cat).toEqual(saved.data.cat)
  for (let i = 0; i < 4; i++) {
    reload.step(catCare.pet.cooldown, false, 'normal')
    expect(reload.careForCat('pet').ok).toBe(true)
  }
  await reload.flush()
  expect(saved.data.cat.bond).toBe(100)
  const revision = saved.revision
  reload.step(catCare.pet.cooldown, false, 'normal')
  expect(reload.careForCat('pet').ok).toBe(true)
  await reload.flush()
  expect(saved.revision).toBe(revision)
})

it('13.1 cat blocks read-only and pending worlds and rolls failed adoption back to the last write', async () => {
  const session = new FarmSession(() => {})
  const saved = decodeWorld(snapshot({ ...createFarm(), cat: { ...strayCat(), bond: 60 } }))
  const repo = {
    load: async () => saved,
    backup: async () => null,
    commit: async () => { throw new Error('quota') },
  }
  await session.load(async () => ({ ...repo, readOnly: true }))
  expect(session.careForCat('feed').ok).toBe(false)
  await session.load(async () => ({ ...repo, load: async () => decodeWorld(worldV5.snapshot) }))
  expect(session.careForCat('pet').ok).toBe(false)
  await session.load(async () => repo)
  expect(session.careForCat('adopt', '夜').ok).toBe(true)
  await session.flush()
  expect(session.status).toBe('error')
  expect(session.farm.cat).toEqual({ ...strayCat(), bond: 60 })
})

it.each([false, true])('13.1 hotfix failed trade restores only durable bond and adoption (first write saved: %s)', async firstSaved => {
  const session = new FarmSession(() => {})
  let saved = decodeWorld(snapshot({ ...createFarm(), cat: { ...strayCat(), bond: 25 } }))
  let attempts = 0
  await session.load(async () => ({
    load: async () => saved,
    backup: async () => null,
    async commit(data) {
      if (++attempts > 1 || !firstSaved) throw Error('quota')
      saved = decodeWorld({ ...saved, revision: saved.revision + 1, data })
      return saved
    },
  }))
  // A stroke starts the first write. Adoption and a purchase arrive before it settles.
  expect(session.careForCat('pet').ok).toBe(true)
  expect(session.careForCat('adopt', 'Bug').ok).toBe(true)
  const preview = session.farm
  const result = session.exchange(preview, { kind: 'buy', id: 'seed-lettuce', quantity: 1 })
  expect(session.exchanging).toBe(true)
  expect(await result).toBe('Không lưu được giao dịch')
  expect(session.status).toBe('error')
  expect(attempts).toBe(firstSaved ? 2 : 1)
  expect(saved.data.cat).toEqual({ ...strayCat(), bond: firstSaved ? 40 : 25 })
  expect(session.farm.cat).toEqual(saved.data.cat)
  expect(session.farm.inventory).toEqual(saved.data.inventory)
  expect(session.farm.money).toBe(saved.data.money)
  expect((await session.snapshot()).data.cat).toEqual(saved.data.cat)
  expect(preview.cat).toEqual({ adopted: true, bond: 40, name: 'Bug' })
})
