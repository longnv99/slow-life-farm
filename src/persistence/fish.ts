import type { Farm } from '../farm/farm'
import type { FishSpecimen } from '../fishing/catalog'
import type { Snapshot } from './save'

// v7 stores the two units as integers. The UI and physics work in cm and g.
// Convert only known record positions, never arbitrary user-supplied keys.
type Stored = Omit<FishSpecimen, 'cm' | 'grams' | 'uid' | 'favorite'> & {
  sizeTenthCm: number
  weightHundredthGram: number
  catchUid: string
  protected: boolean
}

function encode({ uid, favorite, cm, grams, ...rest }: FishSpecimen): Stored {
  return { ...rest, catchUid: uid, protected: favorite, sizeTenthCm: Math.round(cm * 10),
    weightHundredthGram: Math.round(grams * 100) }
}

function unpack(s: Stored | FishSpecimen) {
  if (!('catchUid' in s)) return s
  const { catchUid, protected: favorite, sizeTenthCm, weightHundredthGram, ...rest } = s
  if ('uid' in rest || 'favorite' in rest || 'cm' in rest || 'grams' in rest ||
      !Number.isSafeInteger(sizeTenthCm) || !Number.isSafeInteger(weightHundredthGram))
    throw Error('Invalid fish record')
  return { ...rest, uid: catchUid, favorite, cm: sizeTenthCm / 10, grams: weightHundredthGram / 100 }
}

function convert<T>(data: Farm, map: (s: FishSpecimen) => T) {
  const records = (e: { maxWeight?: FishSpecimen; maxSize?: FishSpecimen }) => ({
    ...e, ...('maxWeight' in e && { maxWeight: map(e.maxWeight!) }),
    ...('maxSize' in e && { maxSize: map(e.maxSize!) }),
  })
  const journal = Object.fromEntries(Object.entries(data.journal).map(([key, e]) => {
    const entry = records(e)
    if (!e.byForm) return [key, entry]
    if (Object.getPrototypeOf(e.byForm) !== Object.prototype) throw Error('Invalid form records')
    return [key, { ...entry, byForm: Object.fromEntries(Object.entries(e.byForm)
      .map(([id, form]) => [id, records(form)])) }]
  }))
  const pendingCatch = data.pendingCatch?.specimen ?
    { ...data.pendingCatch, specimen: map(data.pendingCatch.specimen) } : data.pendingCatch
  return { ...data, journal, pendingCatch, fishHistory: data.fishHistory.map(map),
    specimens: data.specimens.map(map) }
}

export function storedWorld(snapshot: Snapshot<Farm>) {
  return { ...snapshot, data: convert(snapshot.data, encode) }
}

export function readFish(data: Farm) {
  if (Object.getPrototypeOf(data.journal) !== Object.prototype) throw Error('Invalid journal')
  return convert(data, unpack)
}
