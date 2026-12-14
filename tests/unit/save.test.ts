import { expect, it } from 'vitest'
import { decode } from '../../src/persistence/save'
import { storage } from '../../src/config'

const snapshot = { schemaVersion: 1, revision: 1, savedAt: 12, data: 3 }
const valid = (n: unknown): n is number => typeof n === 'number'

it('isolates settings and world snapshots', () => {
  expect(storage.settings).not.toBe(storage.world)
  expect(decode(snapshot, valid)).toEqual(snapshot)
})

it.each([null, {}, { ...snapshot, revision: -1 }, { ...snapshot, data: 'abc' },
  { ...snapshot, schemaVersion: 2 }, { ...snapshot, savedAt: NaN }])('rejects invalid saves %j', raw => {
  expect(() => decode(raw, valid)).toThrow()
})

it('requires a complete migration chain and validates its output', () => {
  expect(() => decode(snapshot, valid, new Map(), 2)).toThrow('Missing migration')
  expect(() => decode(snapshot, valid, new Map([[1, () => null]]), 2)).toThrow('Invalid data')
  expect(decode(snapshot, valid, new Map([[1, () => 7]]), 2))
    .toEqual({ ...snapshot, schemaVersion: 2, data: 7 })
  expect(snapshot.data).toBe(3)
})
