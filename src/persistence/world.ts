import { readFish, storedWorld } from './fish'
import { storage } from '../config'
import { createFarm, validFarm, type Farm } from '../farm/farm'
import { decode, type SaveRepository, type Snapshot } from './save'
import { createHerd } from '../animals/herd'
import { strayCat } from '../companion/bond'

import { balance } from '../farm/config'
import { emptyStock } from '../inventory/items'
import { emptyHomestead, oldSlots, retiredSlots, validHomestead } from '../farm/homestead'

export const worldVersion = 8
const legacyFish = ['carp', 'tilapia', 'grass', 'trout']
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
    legacyFish.some((id) => Object.hasOwn(old.inventory!, id))
  )
    throw Error('Invalid v2 farm')
  const inventory = { ...old.inventory }
  for (const id of legacyFish) inventory[id] = 0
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
  ...legacyFish,
]
// Freeze historical keys independently of the live registry.
const v5Items = [
  ...v4Items, 'duckEgg', 'goatMilk', 'wool', 'milk',
  ...['strawberry', 'cabbage', 'sunflower', 'potato', 'pumpkin'].flatMap(id => [id, 'seed-' + id]),
]
function extendStock(stock: Farm['inventory'], keys: string[], defaults: Farm['inventory']) {
  if (!stock || typeof stock !== 'object' || Array.isArray(stock) ||
      Object.keys(stock).length !== keys.length || keys.some(id => !Object.hasOwn(stock, id)))
    throw Error('Invalid legacy stock')
  return { ...defaults, ...stock }
}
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
  const stock = Object.fromEntries(v5Items.map(id => [id, 0]))
  const fresh = createFarm()
  return {
    ...old,
    unlocks: fresh.unlocks,
    plots: { ...fresh.plots, ...old.plots },
    inventory: extendStock(old.inventory, v4Items, stock),
    storage: extendStock(old.storage, v4Items, stock),
    herd: { ...old.herd, pens: fresh.herd.pens },
  }
}

const legacyMeals = ['salad', 'friedEgg', 'grilledFish', 'vegetableSoup']
const v6Items = [...v5Items, ...legacyMeals]
const v7Items = [...v6Items, ...[1,2,3,4,5,6,7,10,11,12,13,14,15,16,17,18,19,20,21,23,24,25,26,28,29,30]
  .map(n => 'fish' + n)]
const v6Stock = () => Object.fromEntries(v6Items.map(id => [id, 0]))
function fromExpansion(data: unknown) {
  const old = data as Omit<Farm, 'homestead' | 'journal' | 'cat'> & { journal: Record<string, object> }
  if (!old?.journal || Object.getPrototypeOf(old.journal) !== Object.prototype || 'homestead' in old || 'cat' in old)
    throw Error('Invalid v5 world')
  const journal = Object.fromEntries(Object.entries(old.journal).map(([id, entry]) => {
    fields(entry, 'count kept sold cm kg')
    return [id, { ...entry, consumed: 0 }]
  }))
  return {
    ...old, journal, homestead: emptyHomestead(), cat: strayCat(),
    inventory: extendStock(old.inventory, v5Items, v6Stock()),
    storage: extendStock(old.storage, v5Items, v6Stock()),
  }
}

// Check the original layout before returning retired decorations to the
// owned catalogue. A duplicate or malformed item must never be discarded.
function fromCabin(data: unknown) {
  const old = data as Omit<Farm, 'fishHistory' | 'specimens'>
  if (!old?.journal || 'specimens' in old || 'fishHistory' in old ||
      !validHomestead(old.homestead, oldSlots)) throw Error('Invalid v6 world')
  for (const e of Object.values(old.journal)) fields(e, 'count kept sold consumed cm kg')
  if (old.pendingCatch) fields(old.pendingCatch, 'id species cm kg')
  for (const p of old.homestead.decorations) fields(p, 'id slot rotation')
  const stock = Object.fromEntries(v7Items.map(id => [id, 0]))
  return {
    ...old, specimens: [], fishHistory: [],
    homestead: { ...old.homestead, decorations: old.homestead.decorations.filter(p => !retiredSlots.has(p.slot)) },
    inventory: extendStock(old.inventory, v6Items, stock),
    storage: extendStock(old.storage, v6Items, stock),
  }
}

// v7 has the same individual fish records and album reference as v8.
// An incomplete or mixed stock is invalid, even if the extra recipes are zero.
function fromAquarium(data: unknown) {
  const old = readFish(data as Farm)
  if (!validHomestead(old.homestead) || old.homestead.recipes.some(id => !legacyMeals.includes(id)))
    throw Error('Invalid v7 world')
  const stock = emptyStock()
  return {
    ...old,
    inventory: extendStock(old.inventory, v7Items, stock),
    storage: extendStock(old.storage, v7Items, stock),
  }
}

// Reject foreign fields too. Otherwise imported blobs could be copied into every autosave.
function fields(record: object, names: string) {
  const allowed = names.split(' ')
  if (Array.isArray(record) || Object.keys(record).some((key) => !allowed.includes(key)))
    throw Error('Unknown save fields')
}

export function decodeWorld(raw: unknown) {
  // v1.0.0 also used world v6. Supply only an absent extension, never
  // replace a malformed record or mutate the previous/checkpoint snapshot.
  const source = raw as Partial<Snapshot<Partial<Farm>>>
  const data = source?.data
  const legacy = source?.schemaVersion === 6 && data && typeof data === 'object' &&
    !Array.isArray(data) && !('cat' in data)
  const snapshot = decode(
    legacy ? { ...source, data: { ...data, cat: strayCat() } } :
      source?.schemaVersion === worldVersion ? { ...source, data: readFish(data as Farm) } : raw,
    validFarm,
    new Map<number, (data: unknown) => unknown>([
      [1, fromGarden],
      [2, fromCoop],
      [3, fromLake],
      [4, fromMarket],
      [5, fromExpansion],
      [6, fromCabin],
      [7, fromAquarium],
    ]),
    worldVersion,
  )
  const f = snapshot.data
  if (snapshot.revision >= Number.MAX_SAFE_INTEGER || snapshot.savedAt > 8.64e15)
    throw Error('Invalid world metadata')
  fields(raw as object, 'schemaVersion revision savedAt data albumId')
  if ('albumId' in source) {
    if ((source.schemaVersion !== 6 && source.schemaVersion !== 7 && source.schemaVersion !== worldVersion) || typeof source.albumId !== 'string' ||
      !/^(?:[a-f0-9]{32}|legacy-\d{1,16}-\d{1,16})$/.test(source.albumId))
      throw Error('Invalid album reference')
    snapshot.albumId = source.albumId
  }
  fields(f, 'unlocks herd journal pendingCatch specimens fishHistory plots inventory storage money farmClock activeSeconds speed homestead cat')
  fields(f.cat, 'adopted name bond')
  fields(f.homestead, 'crops recipes decorations')
  for (const placement of f.homestead.decorations) fields(placement, 'id slot rotation')
  fields(f.unlocks, 'outside greenhouse goat sheep cow')
  fields(f.herd, 'animals food water open pens')
  fields(f.herd.pens, 'duck goat sheep cow')
  for (const bin of Object.values(f.herd.pens)) fields(bin, 'food water')
  for (const a of f.herd.animals)
    fields(a, 'x z id name species hunger thirst comfort bond petAt progress produced collected')
  for (const p of Object.values(f.plots))
    fields(p, 'id tilled cropId growthMinutes moisture fertilized harvestCount revision wateredAt')
  return snapshot
}

// Reading a pre-camera world must not trigger a save or alter its checkpoints.
// Until the next normal write, the same local snapshot must reopen the same
// album, even if the page closes immediately after adding the first photo.
export function albumFor(snapshot: Snapshot<Farm>) {
  return snapshot.albumId ?? `legacy-${snapshot.savedAt}-${snapshot.revision}`
}

function newAlbum() {
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  return Array.from(bytes, byte => byte.toString(16).padStart(2,'0')).join('')
}

// Up to 72 stacks of 99 individuals, 20 residents and the independent record snapshots.
export const maxSaveBytes = 4 * 1024 * 1024
export function exportWorld(snapshot: Snapshot<Farm>) {
  return JSON.stringify({ game: storage.world, snapshot: storedWorld(decodeWorld(snapshot)) })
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

// Metadata is separate from current, previous, beforeReplace and JSON exports.
// Revision is the last LOCAL commit acknowledged by the server. Version is its
// independent cloud counterpart. Zero means a newly joined, unconfirmed farm.
export type CloudLink = {token:string; version:number; revision:number; albumId:string}
type Pull = {expected:CloudLink; version:number; keepLocal:boolean}

function checkLink(current:CloudLink|undefined, expected:CloudLink|null) {
  if ((current?.token ?? null) !== (expected?.token ?? null) ||
      current?.version !== expected?.version || current?.revision !== expected?.revision)
    throw Error('Link changed')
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
      const snapshot = decodeWorld(raw)
      return { ...snapshot, albumId: albumFor(snapshot) }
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

  async cloudBackup() {
    return await this.read('beforeCloud') ?? this.read('stagedCloud')
  }

  hasCloudBackup() {
    return new Promise<boolean>((resolve,reject)=>{
      const store = this.db.transaction('snapshots').objectStore('snapshots')
      const before = store.getKey('beforeCloud')
      const staged = store.getKey('stagedCloud')
      store.transaction.oncomplete = () => resolve(!!before.result || !!staged.result)
      store.transaction.onabort = () => reject(store.transaction.error)
    })
  }

  link() {
    return new Promise<CloudLink|null>((resolve,reject)=>{
      const read = this.db.transaction('snapshots').objectStore('snapshots').get('cloudLink')
      read.onsuccess = () => resolve(read.result ?? null)
      read.onerror = () => reject(read.error)
    })
  }

  // A delayed response from a previous tab must not re-link a device or
  // acknowledge a newer commit. Save the losing cloud copy BEFORE pushing.
  changeLink(expected:CloudLink|null, next:CloudLink|null, backup?:Snapshot<Farm>, stage=false) {
    return new Promise<void>((resolve,reject)=>{
      if (this.readOnly) throw Error('Read-only tab')
      const tx = this.db.transaction('snapshots','readwrite')
      const store = tx.objectStore('snapshots')
      const read = store.get('cloudLink')
      read.onsuccess = () => {
        try {
          checkLink(read.result,expected)
          if (backup) store.put(storedWorld(backup),stage ? 'stagedCloud' : 'beforeCloud')
          if (!stage && backup) store.delete('stagedCloud')
          if (next) store.put(next,'cloudLink')
          else store.delete('cloudLink')
        } catch (error) {
          tx.abort()
          reject(error)
        }
      }
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error)
    })
  }

  receive(save:Snapshot<Farm>, revision:number|null, pull:Pull) {
    return this.write(save.data,revision,true,albumFor(save),pull)
  }

  commit(data: Farm, expectedRevision: number | null) {
    return this.write(data, expectedRevision, false)
  }

  replace(data: Farm, expectedRevision: number | null, albumId?: string) {
    return this.write(data, expectedRevision, true, albumId)
  }

  private write(data: Farm, expectedRevision: number | null, replace: boolean, albumId?: string, pull?:Pull) {
    return new Promise<Snapshot<Farm>>((resolve, reject) => {
      if (this.readOnly) throw Error('Read-only tab')
      const tx = this.db.transaction('snapshots', 'readwrite')
      const store = tx.objectStore('snapshots')
      const link = pull ? store.get('cloudLink') : null
      const read = store.get('current')
      const backup = store.get('previous')
      // Only first writes/recovery can lack current. Include the checkpoint in their revision floor.
      const checkpoint = expectedRevision === null ? store.get('beforeReplace') : undefined
      let next: Snapshot<Farm>
      const last = checkpoint ?? backup
      last.onsuccess = () => {
        try {
          if (pull) checkLink(link!.result,pull.expected)
          const repairing = replace && this.damaged !== undefined
          if (repairing && JSON.stringify(read.result) !== this.damaged) throw Error('Save changed')
          const current = repairing || read.result === undefined ? null : decodeWorld(read.result)
          if ((current?.revision ?? null) !== expectedRevision) throw Error('Revision conflict')
          if (!current && !replace && (backup.result !== undefined || checkpoint?.result !== undefined))
            throw Error('Recovery required')
          let revision = expectedRevision ?? 0
          if (!current) {
            // Recovery never replaces a good previous snapshot with unreadable bytes.
            for (const candidate of [backup.result, checkpoint?.result, read.result]) {
              const prior = candidate?.revision
              if (Number.isSafeInteger(prior) && prior > revision && prior < Number.MAX_SAFE_INTEGER)
                revision = prior
            }
          }
          next = decodeWorld({
            schemaVersion: worldVersion,
            albumId: !replace && current ? albumFor(current) : albumId ?? newAlbum(),
            revision: revision + 1,
            savedAt: Date.now(),
            data,
          })
          if (current) {
            store.put(read.result, 'previous')
            if (pull?.keepLocal) store.put(read.result,'beforeCloud')
            if (replace && !pull) store.put(read.result, 'beforeReplace')
          } else if (replace && backup.result !== undefined) {
            // Keep a usable recovery point after the next automatic rotation.
            let valid = false
            try {
              decodeWorld(backup.result)
              valid = true
            } catch {
              // An invalid previous record must not displace an older checkpoint.
            }
            if (valid) store.put(backup.result, 'beforeReplace')
          }
          if (pull) store.put({
            token:pull.expected.token, version:pull.version, revision:next.revision, albumId:albumFor(next),
          } satisfies CloudLink,'cloudLink')
          store.put(storedWorld(next), 'current')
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
