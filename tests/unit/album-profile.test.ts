import { expect, it } from 'vitest'
import { createFarm } from '../../src/farm/farm'
import { FarmSession } from '../../src/farm/session'
import { captionGraphemes } from '../../src/memories/store'
import { albumFor, decodeWorld, exportWorld, importWorld, worldVersion } from '../../src/persistence/world'
import { legacyCabin } from '../legacy'
import { worldV5 } from '../worldV5'

it('13.2 album reopens a legacy profile before and after its first autosave', () => {
  for (const raw of [worldV5.snapshot, { schemaVersion: 6, revision: 8, savedAt: 2500, data: legacyCabin(createFarm()) }]) {
    const original = structuredClone(raw)
    const old = decodeWorld(raw)
    const albumId = albumFor(old)
    expect(albumId).toBe(albumFor(decodeWorld(structuredClone(raw))))
    const saved = decodeWorld({ ...old, albumId, revision: old.revision+1, savedAt: 5900 })
    expect(albumFor(saved)).toBe(albumId)
    expect(importWorld(exportWorld(saved))).toEqual(saved)
    expect(saved.data).toEqual(old.data)
    expect(raw).toEqual(original)
  }
})

it('13.2 album rejects malformed metadata and photos embedded in a save', () => {
  const snapshot = { schemaVersion: worldVersion, revision: 1, savedAt: 1, data: createFarm() }
  for (const albumId of [null, undefined, [], {}, 0, '', 'abc', 'a'.repeat(33)])
    expect(() => decodeWorld({ ...snapshot, albumId })).toThrow()
  expect(() => decodeWorld({ ...worldV5.snapshot, albumId: 'a'.repeat(32) })).toThrow()
  expect(() => decodeWorld({ ...snapshot, data: { ...snapshot.data, photos: [] } })).toThrow()
})

it('13.2 album exports only the profile reference and passes the chosen checkpoint on restore', async () => {
  const saved = { schemaVersion: worldVersion, revision: 8, savedAt: 900, data: createFarm(), albumId: 'a'.repeat(32) }
  const prior = { ...saved, albumId: 'b'.repeat(32), revision: 7 }
  let restored: string | undefined
  const session = new FarmSession(() => {})
  await session.load(async () => ({
    load: async () => saved,
    backup: async () => prior,
    commit: async () => saved,
    replace: async (_data, _revision, albumId) => {
      restored = albumId
      return prior
    },
  }))
  expect(session.albumId).toBe(saved.albumId)
  const file = exportWorld({ ...await session.snapshot(), schemaVersion: worldVersion })
  expect(importWorld(file).albumId).toBe(saved.albumId)
  const copy = (await session.backup())!
  expect(await session.replace(copy.data,copy.albumId)).toBe(true)
  expect(restored).toBe(prior.albumId)
})

it('13.2 album counts Vietnamese combining marks and emoji as whole graphemes', () => {
  const text = 'Ảnh vườn'.normalize('NFD') + ' 🐈‍⬛'
  const units = captionGraphemes(text)
  expect(units).toHaveLength(10)
  expect(units.join('')).toBe(text)
})
