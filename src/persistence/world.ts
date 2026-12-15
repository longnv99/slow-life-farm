import { storage } from '../config'
import { validFarm, type Farm } from '../farm/farm'
import { decode, type SaveRepository, type Snapshot } from './save'
import { createHerd } from '../animals/herd'

import { ids } from '../fishing/config'

export const worldVersion = 3
function fromGarden(data: unknown) {
  const old = data as Partial<Farm>
  if (!old?.inventory || 'herd' in old || Object.hasOwn(old.inventory, 'egg')) throw Error('Invalid v1 farm')
  return { ...old, inventory: { ...old.inventory, egg: 0 }, herd: createHerd() }
}
function fromCoop(data: unknown) {
  const old = data as Partial<Farm>
  if (
    !old?.inventory ||
    'journal' in old ||
    'pendingCatch' in old ||
    ids.some((id) => Object.hasOwn(old.inventory!, id))
  )
    throw Error('Invalid v2 farm')
  const inventory = { ...old.inventory }
  for (const id of ids) inventory[id] = 0
  return { ...old, inventory, journal: {}, pendingCatch: null }
}
export function decodeWorld(raw: unknown) {
  return decode(
    raw,
    validFarm,
    new Map<number, (data: unknown) => unknown>([
      [1, fromGarden],
      [2, fromCoop],
    ]),
    worldVersion,
  )
}

export class WorldRepository implements SaveRepository<Farm> {
  private db: IDBDatabase
  private constructor(db: IDBDatabase) {
    this.db = db
    db.onversionchange = () => db.close()
  }

  static open() {
    return new Promise<WorldRepository>((resolve, reject) => {
      const request = indexedDB.open(storage.world, 1)
      request.onupgradeneeded = () => request.result.createObjectStore('snapshots')
      request.onsuccess = () => resolve(new WorldRepository(request.result))
      request.onerror = () => reject(request.error)
      request.onblocked = () => reject(new Error('Database blocked'))
    })
  }

  private async read(key: string) {
    const raw = await new Promise<unknown>((resolve, reject) => {
      const request = this.db.transaction('snapshots').objectStore('snapshots').get(key)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    return raw === undefined ? null : decodeWorld(raw)
  }

  load() {
    return this.read('current')
  }
  backup() {
    return this.read('previous')
  }

  commit(data: Farm, expectedRevision: number | null) {
    return new Promise<Snapshot<Farm>>((resolve, reject) => {
      const next = decodeWorld({
        schemaVersion: worldVersion,
        revision: (expectedRevision ?? 0) + 1,
        savedAt: Date.now(),
        data,
      })
      const tx = this.db.transaction('snapshots', 'readwrite')
      const store = tx.objectStore('snapshots')
      const read = store.get('current')
      read.onsuccess = () => {
        try {
          const current = read.result === undefined ? null : decodeWorld(read.result)
          if ((current?.revision ?? null) !== expectedRevision) throw new Error('Revision conflict')
          if (current) store.put(read.result, 'previous')
          store.put(next, 'current')
        } catch (error) {
          tx.abort()
          reject(error)
        }
      }
      tx.oncomplete = () => resolve(next)
      tx.onabort = () => reject(tx.error)
    })
  }
}
