import { fish, ids, type FishId } from './config'

export type Catch = { id: number; species: FishId; cm: number; kg: number }
type Entry = { count: number; kept: number; sold?: number; consumed: number; cm: number; kg: number }
export type Journal = Partial<Record<FishId, Entry>>

// IDs are contiguous within a world, so the total is also the last accepted ID.
export function total(journal: Journal) {
  return Object.values(journal).reduce((n, entry) => n + entry.count, 0)
}

export function record(journal: Journal, c: Catch): Journal {
  if (c.id !== total(journal) + 1) return journal
  const old = journal[c.species] ?? { count: 0, kept: 0, consumed: 0, cm: 0, kg: 0 }
  return {
    ...journal,
    [c.species]: {
      ...old,
      count: old.count + 1,
      kept: old.kept,
      cm: Math.max(old.cm, c.cm),
      kg: Math.max(old.kg, c.kg),
    },
  }
}

// Stage one ledger change. The caller must commit the matching stock change in the same Farm.
export function debitFish(journal: Journal, id: FishId, kind: 'sold' | 'consumed', quantity: number): Journal | null {
  const entry = journal[id]
  if (!entry || !Number.isSafeInteger(quantity) || quantity <= 0 ||
      quantity > entry.kept - (entry.sold ?? 0) - entry.consumed) return null
  return { ...journal, [id]: { ...entry, [kind]: (entry[kind] ?? 0) + quantity } }
}

function within(value: number, [min, max]: readonly number[]) {
  return Number.isFinite(value) && value >= min! && value <= max!
}

export function validJournal(journal: Journal, pending: Catch | null) {
  if (!journal || Object.getPrototypeOf(journal) !== Object.prototype) return false
  for (const key of Object.keys(journal)) {
    const id = key as FishId
    const e = journal[id]
    if (
      !ids.includes(id) ||
      !e ||
      !Number.isSafeInteger(e.count) ||
      e.count <= 0 ||
      !Number.isSafeInteger(e.kept) ||
      e.kept < 0 ||
      e.kept > e.count ||
      (e.sold !== undefined && (!Number.isSafeInteger(e.sold) || e.sold < 0 || e.sold > e.kept)) ||
      !Number.isSafeInteger(e.consumed) ||
      e.consumed < 0 ||
      e.consumed > e.kept - (e.sold ?? 0) ||
      !within(e.cm, fish[id].cm) ||
      !within(e.kg, fish[id].kg)
    )
      return false
  }
  if (!Number.isSafeInteger(total(journal))) return false
  if (pending === null) return true
  if (!pending || pending.id !== total(journal) || !ids.includes(pending.species)) return false
  const best = journal[pending.species]
  const f = fish[pending.species]
  return (
    !!best &&
    best.kept < best.count &&
    within(pending.cm, f.cm) &&
    within(pending.kg, f.kg) &&
    best.cm >= pending.cm &&
    best.kg >= pending.kg
  )
}
