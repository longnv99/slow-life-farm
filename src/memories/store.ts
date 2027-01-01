export type Memory = {
  id: string
  slot: number
  image: Blob
  thumbnail: Blob
  caption: string
  area: string
  timestamp: number
  weather: string
  song?: { id: string; title: string }
}
export type Print = Omit<Memory,'image'>
export const albumLimit = 100
export const albumWarning = 90
export class AlbumFullError extends Error {
  constructor() {
    super('Album full')
    this.name = 'AlbumFullError'
  }
}

export type Wall = {
  note: string
  flower: 'white' | 'gold' | 'purple' | null
  milestone: 'garden' | 'fish' | 'kitchen' | null
}
const emptyWall = (): Wall => ({ note:'', flower:null, milestone:null })
type Album = { count: number; pins: number[]; wall?: Wall }
type Change = 'add' | 'caption' | 'pins' | 'delete' | 'wall'
type Listener = (change: Change) => void
const listeners = new Map<string,Set<Listener>>()

export function subscribeAlbum(profile: string, notify: Listener) {
  const set = listeners.get(profile) ?? new Set()
  listeners.set(profile, set)
  set.add(notify)
  return () => {
    set.delete(notify)
    if (!set.size) listeners.delete(profile)
  }
}

const graphemes = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null
export function captionGraphemes(value: string) {
  return graphemes ? Array.from(graphemes.segment(value), item => item.segment) : Array.from(value)
}

function checkCaption(caption: string) {
  if (captionGraphemes(caption).length > 60 || caption.split(/\r\n|[\r\n]/).length > 2)
    throw Error('Invalid caption')
}

function open() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('slow-life-farm:albums', 1)
    let blocked = false
    request.onupgradeneeded = () => {
      const db = request.result
      db.createObjectStore('albums')
      db.createObjectStore('images')
      const prints = db.createObjectStore('prints', { keyPath: ['profile','slot'] })
      prints.createIndex('shot', ['profile','id'], { unique: true })
    }
    request.onsuccess = () => blocked ? request.result.close() : resolve(request.result)
    request.onerror = () => reject(request.error)
    request.onblocked = () => {
      blocked = true
      reject(Error('Album database blocked'))
    }
  })
}

function read<T>(request: IDBRequest<T>) {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

// One transaction serialises appends across tabs. Wait for oncomplete, since
// a browser may report quota exhaustion after the individual writes succeed.
async function transact<T>(profile: string, change: Change | null, work: (tx: IDBTransaction) => Promise<T>) {
  if (!profile) throw Error('No farm')
  const db = await open()
  try {
    const tx = db.transaction(['albums','prints','images'], change ? 'readwrite' : 'readonly')
    const committed = new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error ?? Error('Album transaction failed'))
    })
    const [result] = await Promise.all([work(tx).catch(error => {
      if (!tx.error) tx.abort()
      throw error
    }), committed])
    if (change) listeners.get(profile)?.forEach(notify => notify(change))
    return result
  } finally {
    db.close()
  }
}

async function album(tx: IDBTransaction, profile: string): Promise<Album> {
  return (await read(tx.objectStore('albums').get(profile))) ?? { count: 0, pins: [] }
}

export function countMemories(profile: string) {
  return transact(profile, null, async tx => (await album(tx,profile)).count)
}

export function pinnedSlots(profile: string) {
  return transact(profile, null, async tx => (await album(tx,profile)).pins)
}

async function printAt(tx: IDBTransaction, profile: string, slot: number): Promise<Print> {
  const print = await read(tx.objectStore('prints').get([profile,slot]))
  if (!print) throw Error('No photo in slot')
  return print
}

// A slot can be reused while a detail view in another tab still points at
// the removed shot. Always compare identity inside the write transaction.
async function checkShot(tx: IDBTransaction, profile: string, slot: number, id: string) {
  const key = await read(tx.objectStore('prints').index('shot').getKey([profile,id]))
  if (!Array.isArray(key) || key[1] !== slot) throw Error('Photo changed')
}

// Store keepsakes next to the existing pin list, never in the world save.
// Reading the old record shape is side-effect free, even on a full device.
export function readWall(profile: string) {
  return transact(profile, null, async tx => {
    const { pins, wall } = await album(tx,profile)
    const photos = await Promise.all(pins.map(slot => printAt(tx,profile,slot)))
    return { photos, wall: wall ?? emptyWall() }
  })
}

export async function readPins(profile: string) {
  return (await readWall(profile)).photos
}

export function saveWall(profile: string, wall: Wall, original: Wall) {
  return transact(profile, 'wall', async tx => {
    checkCaption(wall.note)
    const state = await album(tx,profile)
    // Never replace an edit committed elsewhere while the panel was open.
    // Other changes such as unpinning a photo are merged in this transaction.
    const current = state.wall ?? emptyWall()
    if (original.note !== current.note || original.flower !== current.flower ||
        original.milestone !== current.milestone) throw Error('Memory wall changed')
    tx.objectStore('albums').put({ ...state, wall },profile)
  })
}

export function readSpread(profile: string, spread: number) {
  return transact(profile, null, async tx => {
    const first = 4 * spread
    const range = IDBKeyRange.bound([profile,first], [profile,first+3])
    const prints = tx.objectStore('prints')
    // Count no longer determines pagination. Read one key, even for pre-limit albums.
    const all = IDBKeyRange.bound([profile,0], [profile,Number.MAX_SAFE_INTEGER])
    const [photos,tail,state] = await Promise.all([
      read<Print[]>(prints.getAll(range,4)), read(prints.openKeyCursor(all,'prev')), album(tx,profile),
    ])
    const last = tail ? Math.floor((tail.key as [string,number])[1] / 4) : 0
    return { photos, last, ...state }
  })
}

export function readMemory(profile: string, slot: number, expectedId?: string): Promise<Memory> {
  return transact(profile, null, async tx => {
    const [print,image] = await Promise.all([
      printAt(tx,profile,slot), read(tx.objectStore('images').get([profile,slot])),
    ])
    if (expectedId !== undefined && print.id !== expectedId) throw Error('Photo changed')
    if (!image) throw Error('Missing photo')
    return { ...print, image }
  })
}

export function addMemory(profile: string, photo: Memory) {
  return transact(profile, 'add', async tx => {
    const { image, ...print } = photo
    checkCaption(print.caption)
    if (!print.id || !image.size || !print.thumbnail.size) throw Error('Incomplete photo')
    const prints = tx.objectStore('prints')
    const existing = await read(prints.index('shot').getKey([profile,print.id]))
    if (Array.isArray(existing)) return existing[1] as number
    const state = await album(tx,profile)
    if (state.count >= albumLimit) throw new AlbumFullError()
    // The first free slot cannot exceed count. Scan only the ordered keys in
    // this bounded prefix, without reading any image or thumbnail blobs.
    const keys = await read(prints.getAllKeys(IDBKeyRange.bound([profile,0],[profile,state.count])))
    let slot = 0
    for (const key of keys) {
      if (!Array.isArray(key) || key[1] !== slot) break
      slot++
    }
    state.count++
    prints.add({ ...print, profile, slot })
    tx.objectStore('images').add(image,[profile,slot])
    tx.objectStore('albums').put(state,profile)
    return slot
  })
}

export function updateCaption(profile: string, slot: number, caption: string, id: string) {
  return transact(profile, 'caption', async tx => {
    checkCaption(caption)
    const print = await printAt(tx,profile,slot)
    if (print.id !== id) throw Error('Photo changed')
    tx.objectStore('prints').put({ ...print, caption })
  })
}

export function setPinned(profile: string, slot: number, pinned: boolean, id: string) {
  return transact(profile, 'pins', async tx => {
    await checkShot(tx,profile,slot,id)
    const state = await album(tx,profile)
    if (state.pins.includes(slot) !== pinned) {
      state.pins = pinned ? [...state.pins.slice(-4),slot] : state.pins.filter(item => item !== slot)
      tx.objectStore('albums').put(state,profile)
    }
    return state.pins
  })
}

export function deleteMemory(profile: string, slot: number, id: string) {
  return transact(profile, 'delete', async tx => {
    await checkShot(tx,profile,slot,id)
    const state = await album(tx,profile)
    state.count--
    state.pins = state.pins.filter(item => item !== slot)
    tx.objectStore('prints').delete([profile,slot])
    tx.objectStore('images').delete([profile,slot])
    tx.objectStore('albums').put(state,profile)
  })
}
