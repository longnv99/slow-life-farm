import { catchUid, getSpecies, specimenId, validSpecimen, type FishLocation, type FishSpecimen } from './catalog'
import { fish, ids, type FishId } from './config'

export type Catch = { id: number; species: FishId; cm: number; kg: number; specimen?: FishSpecimen }
type Counts = { count: number; kept: number; sold?: number; consumed: number; releasedAfterKeep?: number }
type Records = { maxSize: FishSpecimen; maxWeight: FishSpecimen }
export type FormEntry = Required<Counts> & Records
type Entry = Counts & Partial<Records> & { cm: number; kg: number; byForm?: Record<string, FormEntry> }
export type Journal = Partial<Record<FishId, Entry>>

// IDs are contiguous within a world, so the total is also the last accepted ID.
export function total(journal: Journal) {
  return Object.values(journal).reduce((n, entry) => n + entry.count, 0)
}

export function record(journal: Journal, c: Catch): Journal {
  if (c.id !== total(journal) + 1) return journal
  const old: Entry = journal[c.species] ?? { count: 0, kept: 0, consumed: 0, cm: 0, kg: 0 }
  const entry: Entry = {
    ...old, count: old.count + 1, cm: Math.max(old.cm, c.cm), kg: Math.max(old.kg, c.kg),
  }
  const s = c.specimen
  if (s) {
    if (s.uid !== catchUid(c.id) || s.location !== 'pending' || s.speciesId !== fish[c.species].speciesId) return journal
    // A tied legacy high stays a legacy high, even when we now know the form
    // of the new fish. Snapshots never share mutable ownership with inventory.
    const snap = { ...s }
    if (c.cm > old.cm) entry.maxSize = snap
    if (c.kg > old.kg) entry.maxWeight = snap
    const prev = old.byForm?.[s.formId] ?? {
      count: 0, kept: 0, sold: 0, consumed: 0, releasedAfterKeep: 0, maxSize: snap, maxWeight: snap,
    }
    entry.byForm = {
      ...old.byForm,
      [s.formId]: {
        ...prev, count: prev.count + 1,
        maxSize: s.cm > prev.maxSize.cm ? snap : prev.maxSize,
        maxWeight: s.grams > prev.maxWeight.grams ? snap : prev.maxWeight,
      },
    }
  }
  return { ...journal, [c.species]: entry }
}

// The caller stages each action with the corresponding UID move/removal.
// Releases at the pier are count - kept - pending at both levels.
export function journalAction(journal: Journal, s: FishSpecimen, destination: FishLocation): Journal {
  const key = getSpecies(s.speciesId).key
  const entry = journal[key]
  const form = entry?.byForm?.[s.formId]
  if (!entry || !form) return journal
  const field = s.location === 'pending' && destination === 'bag' ? 'kept' :
    s.location === 'bag' && !s.favorite &&
    (destination === 'sold' || destination === 'consumed' || destination === 'releasedAfterKeep') ?
      destination : null
  if (!field) return journal
  return {
    ...journal,
    [key]: {
      ...entry,
      [field]: (entry[field] ?? 0) + 1,
      byForm: { ...entry.byForm, [s.formId]: { ...form, [field]: form[field] + 1 } },
    },
  }
}

export function fishHistory(history: FishSpecimen[], s: FishSpecimen): FishSpecimen[] {
  const index = history.findIndex(item => item.uid === s.uid)
  if (index < 0) return s.location === 'pending' ? [{ ...s }, ...history.slice(0, 19)] : history
  const updated = history.slice()
  updated[index] = { ...s }
  return updated
}

export function inStock(e: Counts) {
  return e.kept - (e.sold ?? 0) - e.consumed - (e.releasedAfterKeep ?? 0)
}

// Aggregated debits may only consume pre-overhaul stock.
export function debitFish(journal: Journal, id: FishId, kind: 'sold' | 'consumed' | 'releasedAfterKeep', quantity: number): Journal | null {
  const entry = journal[id]
  if (!entry || !Number.isSafeInteger(quantity) || quantity <= 0) return null
  const identified = Object.values(entry.byForm ?? {}).reduce((n, form) => n + inStock(form), 0)
  if (quantity > inStock(entry) - identified) return null
  return { ...journal, [id]: { ...entry, [kind]: (entry[kind] ?? 0) + quantity } }
}

const counts = ['count', 'kept', 'sold', 'consumed', 'releasedAfterKeep'] as const
const formFields = [...counts, 'maxSize', 'maxWeight']
const entryFields = [...formFields, 'cm', 'kg', 'byForm']
const pendingFields = ['id', 'species', 'cm', 'kg', 'specimen']

function plain(o: object, allowed?: string[]) {
  return !!o && Object.getPrototypeOf(o) === Object.prototype &&
    (!allowed || Object.keys(o).every(k => allowed.includes(k)))
}

function validCounts(e: Counts) {
  return counts.every(k => {
    const n = e[k]
    return n === undefined ? k === 'sold' || k === 'releasedAfterKeep' : Number.isSafeInteger(n) && n >= 0
  }) && e.count > 0 && e.kept <= e.count && inStock(e) >= 0
}

function within(value: number, [min, max]: readonly [number, number]) {
  return Number.isFinite(value) && value >= min && value <= max
}

function validEntry(id: FishId, e: Entry, lastId: number) {
  const species = fish[id]
  if (!plain(e, entryFields) || !validCounts(e) || !within(e.cm, species.cm) || !within(e.kg, species.kg)) return false
  if (e.byForm === undefined) return !!species.legacyId && e.maxSize === undefined && e.maxWeight === undefined
  if (!plain(e.byForm) || !Object.keys(e.byForm).length) return false
  const legacy = { count: e.count, kept: e.kept, sold: e.sold ?? 0, consumed: e.consumed, releasedAfterKeep: e.releasedAfterKeep ?? 0 }
  let longest: FishSpecimen | undefined
  let heaviest: FishSpecimen | undefined
  for (const [formId, f] of Object.entries(e.byForm)) {
    if (!plain(f, formFields) || !validCounts(f) || f.sold === undefined || f.releasedAfterKeep === undefined) return false
    for (const k of counts) legacy[k] -= f[k]
    for (const s of [f.maxSize, f.maxWeight]) {
      if (!validSpecimen(s) || s.formId !== formId || s.speciesId !== species.speciesId ||
          s.location !== 'pending' || s.favorite || specimenId(s) > lastId ||
          s.cm > e.cm || s.grams / 1000 > e.kg) return false
    }
    if (f.maxSize.cm < f.maxWeight.cm || f.maxWeight.grams < f.maxSize.grams) return false
    if (!longest || f.maxSize.cm > longest.cm ||
        (f.maxSize.cm === longest.cm && specimenId(f.maxSize) < specimenId(longest))) longest = f.maxSize
    if (!heaviest || f.maxWeight.grams > heaviest.grams ||
        (f.maxWeight.grams === heaviest.grams && specimenId(f.maxWeight) < specimenId(heaviest))) heaviest = f.maxWeight
  }
  if (legacy.count !== 0 ? !species.legacyId || !validCounts(legacy) : counts.some(k => legacy[k] !== 0)) return false
  const validRecord = (s: FishSpecimen | undefined, best: FishSpecimen | undefined) =>
    s === undefined ? legacy.count > 0 :
      !!best && validSpecimen(s) && s.uid === best.uid && s.formId === best.formId &&
      s.cm === best.cm && s.grams === best.grams && s.location === 'pending' && !s.favorite
  return validRecord(e.maxSize, longest) && validRecord(e.maxWeight, heaviest) &&
    (!e.maxSize || e.cm === e.maxSize.cm) && (!e.maxWeight || e.kg === e.maxWeight.grams / 1000)
}

export function validJournal(journal: Journal, pending: Catch | null) {
  if (!plain(journal)) return false
  const entries = Object.values(journal)
  if (entries.some(e => !e || !Number.isSafeInteger(e.count))) return false
  const last = total(journal)
  if (!Number.isSafeInteger(last)) return false
  for (const key of Object.keys(journal)) {
    const id = key as FishId
    if (!ids.includes(id) || !validEntry(id, journal[id]!, last)) return false
  }
  if (pending === null) return true
  if (!plain(pending, pendingFields) || pending.id !== last || !ids.includes(pending.species)) return false
  const best = journal[pending.species]
  const f = fish[pending.species]
  if (!best || best.kept >= best.count || !within(pending.cm, f.cm) || !within(pending.kg, f.kg) ||
      best.cm < pending.cm || best.kg < pending.kg) return false
  const s = pending.specimen
  if (s === undefined) return !!f.legacyId && !best.byForm
  if (!validSpecimen(s) || s.speciesId !== f.speciesId || s.location !== 'pending' || s.favorite ||
      s.uid !== catchUid(last) || s.cm !== pending.cm || s.grams / 1000 !== pending.kg) return false
  const form = best.byForm?.[s.formId]
  return !!form && form.kept < form.count && form.maxSize.cm >= s.cm && form.maxWeight.grams >= s.grams
}
