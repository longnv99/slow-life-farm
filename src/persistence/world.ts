import { storage } from '../config'
import { createFarm, validFarm, type Farm } from '../farm/farm'
import { decode, type SaveRepository, type Snapshot } from './save'
import { createHerd } from '../animals/herd'

import { ids } from '../fishing/config'
import { balance } from '../farm/config'
import { emptyStock } from '../inventory/items'

export const worldVersion = 5
function fromGarden(data: unknown) {
  const old = data as Partial<Farm>
  if (!old?.inventory || 'herd' in old || Object.hasOwn(old.inventory, 'egg')) throw Error('Invalid v1 farm')
  return { ...old, inventory: { ...old.inventory, egg: 0 }, herd: legacyHerd() }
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
function fromLake(data: unknown) {
  const old = data as Partial<Farm>
  if (
    !old?.journal ||
    'money' in old ||
    'storage' in old ||
    Object.values(old.journal).some((entry) => 'sold' in entry)
  )
    throw Error('Invalid v3 farm')
  return { ...old, storage: Object.fromEntries(v4Items.map((id) => [id, 0])), money: balance.money }
}

const v4Items = [
  'seed-lettuce',
  'seed-carrot',
  'seed-tomato',
  'lettuce',
  'carrot',
  'tomato',
  'egg',
  'fertilizer',
  ...ids,
]
function legacyHerd() {
  const { food, water, open, animals } = createHerd()
  return { food, water, open, animals }
}
function fromMarket(data: unknown) {
  const old = data as Farm
  if (
    !old?.herd ||
    'unlocks' in (data as object) ||
    Object.hasOwn(old.herd, 'pens') ||
    old.herd.animals.length !== 3 ||
    Object.keys(old.plots).length !== 12
  )
    throw Error('Invalid v4 world')
  for (let i = 1; i <= 12; i++) {
    const p = old.plots['plot-' + i]
    if (!p || (p.cropId !== null && !['lettuce', 'carrot', 'tomato'].includes(p.cropId)))
      throw Error('Invalid v4 plot')
  }
  for (const stock of [old.inventory, old.storage]) {
    if (
      Array.isArray(stock) ||
      Object.keys(stock).length !== v4Items.length ||
      v4Items.some((id) => !Object.hasOwn(stock, id))
    )
      throw Error('Invalid v4 stock')
  }
  const fresh = createFarm()
  return {
    ...old,
    unlocks: fresh.unlocks,
    plots: { ...fresh.plots, ...old.plots },
    inventory: { ...emptyStock(), ...old.inventory },
    storage: { ...emptyStock(), ...old.storage },
    herd: { ...old.herd, pens: fresh.herd.pens },
  }
}

// Reject foreign fields too. Otherwise imported blobs could be copied into every autosave.
function fields(record: object, names: string) {
  const allowed = names.split(' ')
  if (Array.isArray(record) || Object.keys(record).some((key) => !allowed.includes(key)))
    throw Error('Unknown save fields')
}

export function decodeWorld(raw: unknown) {
  const snapshot = decode(
    raw,
    validFarm,
    new Map<number, (data: unknown) => unknown>([
      [1, fromGarden],
      [2, fromCoop],
      [3, fromLake],
      [4, fromMarket],
    ]),
    worldVersion,
  )
  const f = snapshot.data
  if (snapshot.revision >= Number.MAX_SAFE_INTEGER || snapshot.savedAt > 8.64e15)
    throw Error('Invalid world metadata')
  fields(raw as object, 'schemaVersion revision savedAt data')
  fields(f, 'unlocks herd journal pendingCatch plots inventory storage money farmClock activeSeconds speed')
  fields(f.unlocks, 'outside greenhouse goat sheep cow')
  fields(f.herd, 'animals food water open pens')
  fields(f.herd.pens, 'duck goat sheep cow')
  for (const bin of Object.values(f.herd.pens)) fields(bin, 'food water')
  for (const a of f.herd.animals)
    fields(a, 'x z id name species hunger thirst comfort bond petAt progress produced collected')
  for (const p of Object.values(f.plots))
    fields(p, 'id tilled cropId growthMinutes moisture fertilized harvestCount revision wateredAt')
  for (const e of Object.values(f.journal)) fields(e, 'count kept sold cm kg')
  if (f.pendingCatch) fields(f.pendingCatch, 'id species cm kg')
  return snapshot
}

export const maxSaveBytes = 512 * 1024
export function exportWorld(snapshot: Snapshot<Farm>) {
  return JSON.stringify({ game: storage.world, snapshot: decodeWorld(snapshot) }, null, 2)
}
export function importWorld(text: string) {
  if (new TextEncoder().encode(text).length > maxSaveBytes) throw Error('File too large')
  const file = JSON.parse(text)
  if (file?.game !== storage.world) throw Error('Foreign save')
  fields(file, 'game snapshot')
  return decodeWorld(file.snapshot)
}

// The browser releases the writer on document teardown. Revision checks still
// protect against older clients and browsers without Web Locks.
export async function openWriter() {
  if (!navigator.locks) return WorldRepository.open()
  return new Promise<WorldRepository>((resolve, reject) => {
    navigator.locks
      .request(storage.world, { ifAvailable: true }, async (lock) => {
        const repository = await WorldRepository.open(!lock)
        resolve(repository)
        if (!lock) return
        await new Promise<void>((release) => {
          window.addEventListener('pagehide', () => release(), { once: true })
        })
      })
      .catch(reject)
  })
}

export class WorldRepository implements SaveRepository<Farm> {
  private db: IDBDatabase
  readonly readOnly: boolean
  private constructor(db: IDBDatabase, readOnly: boolean) {
    this.readOnly = readOnly
    this.db = db
    db.onversionchange = () => db.close()
  }

  static open(readOnly = false) {
    return new Promise<WorldRepository>((resolve, reject) => {
      const request = indexedDB.open(storage.world, 1)
      request.onupgradeneeded = () => request.result.createObjectStore('snapshots')
      request.onsuccess = () => resolve(new WorldRepository(request.result, readOnly))
      request.onerror = () => reject(request.error)
      request.onblocked = () => reject(new Error('Database blocked'))
    })
  }

  damaged: string | undefined

  private async read(key: string) {
    const raw = await new Promise<unknown>((resolve, reject) => {
      const request = this.db.transaction('snapshots').objectStore('snapshots').get(key)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    if (raw === undefined) return null
    try {
      return decodeWorld(raw)
    } catch (error) {
      if (key === 'current') this.damaged = JSON.stringify(raw)
      throw error
    }
  }

  async load() {
    const current = await this.read('current')
    if (!current && ((await this.backup()) || (await this.checkpoint())))
      throw Error('Missing current snapshot')
    return current
  }

  backup() {
    return this.read('previous')
  }

  checkpoint() {
    return this.read('beforeReplace')
  }

  commit(data: Farm, expectedRevision: number | null) {
    return this.write(data, expectedRevision, false)
  }

  replace(data: Farm, expectedRevision: number | null) {
    return this.write(data, expectedRevision, true)
  }

  private write(data: Farm, expectedRevision: number | null, replace: boolean) {
    return new Promise<Snapshot<Farm>>((resolve, reject) => {
      if (this.readOnly) throw Error('Read-only tab')
      const tx = this.db.transaction('snapshots', 'readwrite')
      const store = tx.objectStore('snapshots')
      const read = store.get('current')
      const backup = store.get('previous')
      let next: Snapshot<Farm>
      backup.onsuccess = () => {
        try {
          const repairing = replace && this.damaged !== undefined
          if (repairing && JSON.stringify(read.result) !== this.damaged) throw Error('Save changed')
          const current = repairing || read.result === undefined ? null : decodeWorld(read.result)
          if ((current?.revision ?? null) !== expectedRevision) throw Error('Revision conflict')
          if (!current && backup.result !== undefined && !replace) throw Error('Recovery required')
          let revision = expectedRevision ?? 0
          if (!current) {
            // Recovery never replaces a good previous snapshot with unreadable bytes.
            const prior = backup.result?.revision
            if (Number.isSafeInteger(prior) && prior > 0 && prior < Number.MAX_SAFE_INTEGER - 1)
              revision = prior
            const broken = read.result?.revision
            if (Number.isSafeInteger(broken) && broken > revision && broken < Number.MAX_SAFE_INTEGER - 1)
              revision = broken
          }
          next = decodeWorld({
            schemaVersion: worldVersion,
            revision: revision + 1,
            savedAt: Date.now(),
            data,
          })
          if (current) {
            store.put(read.result, 'previous')
            if (replace) store.put(read.result, 'beforeReplace')
          } else if (replace && backup.result !== undefined) {
            // Keep a usable recovery point after the next automatic rotation.
            try {
              decodeWorld(backup.result)
              store.put(backup.result, 'beforeReplace')
            } catch {
              // An invalid previous record must not displace an older checkpoint.
            }
          }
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
