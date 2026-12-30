export type Memory = {
  id: string
  slot: number
  image: Blob
  thumbnail: Blob
  caption: string
  area: string
  timestamp: number
  weather: string
}
export type Print = Omit<Memory,'image'>
type Album = { count: number; pins: number[] }
type Change = 'add' | 'caption' | 'pins'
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

export function readPins(profile: string) {
  return transact(profile, null, async tx => {
    const { pins } = await album(tx,profile)
    return Promise.all(pins.map(slot => printAt(tx,profile,slot)))
  })
}

export function readSpread(profile: string, spread: number) {
  return transact(profile, null, async tx => {
    const first = 4 * spread
    const range = IDBKeyRange.bound([profile,first], [profile,first+3])
    const photos: Print[] = await read(tx.objectStore('prints').getAll(range,4))
    return { photos, ...await album(tx,profile) }
  })
}

export function readMemory(profile: string, slot: number): Promise<Memory> {
  return transact(profile, null, async tx => {
    const [print,image] = await Promise.all([
      printAt(tx,profile,slot), read(tx.objectStore('images').get([profile,slot])),
    ])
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
    const slot = state.count++
    prints.add({ ...print, profile, slot })
    tx.objectStore('images').add(image,[profile,slot])
    tx.objectStore('albums').put(state,profile)
    return slot
  })
}

export function updateCaption(profile: string, slot: number, caption: string) {
  return transact(profile, 'caption', async tx => {
    checkCaption(caption)
    const print = await printAt(tx,profile,slot)
    tx.objectStore('prints').put({ ...print, caption })
  })
}

export function setPinned(profile: string, slot: number, pinned: boolean) {
  return transact(profile, 'pins', async tx => {
    const state = await album(tx,profile)
    if (!Number.isSafeInteger(slot) || slot < 0 || slot >= state.count) throw Error('Invalid slot')
    if (state.pins.includes(slot) !== pinned) {
      state.pins = pinned ? [...state.pins.slice(-4),slot] : state.pins.filter(item => item !== slot)
      tx.objectStore('albums').put(state,profile)
    }
    return state.pins
  })
}
