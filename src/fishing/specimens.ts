import { balance } from '../farm/config'
import type { Farm, Result } from '../farm/farm'
import { adjust } from '../inventory/items'
import { tankIssue, tankLimit } from './aquarium'
import { getForm, getSpecies, species, specimenId, validSpecimen, type FishSpecimen } from './catalog'
import { debitFish, fishHistory, inStock, journalAction, total } from './journal'
import type { FishId } from './config'

export type FishPlace = 'bag' | 'storage' | 'tank'
export type FishAction = 'protect' | 'unprotect' | 'sell' | 'release' | 'deposit' | 'withdraw' | 'stock' | 'retrieve'
const deny = (message: string): Result => ({ ok: false, message })

// Unidentified stock is the remainder of a stack. It never acquires a UID,
// variant, measurements or a place in the aquarium.
export function legacyCount(farm: Farm, id: string, location: 'bag' | 'storage') {
  const count = (location === 'bag' ? farm.inventory : farm.storage)[id] ?? 0
  return count - farm.specimens.reduce((n, f) =>
    n + Number(f.location === location && getSpecies(f.speciesId).key === id), 0)
}

export function releaseLegacy(farm: Farm, id: FishId, confirmed: boolean): Result {
  if (!confirmed) return deny('Hãy xác nhận trước')
  const entry = farm.journal[id]
  if (!entry || legacyCount(farm, id, 'bag') < 1) return deny('Giao dịch đã thay đổi')
  const inventory = adjust(farm.inventory, { [id]: -1 })
  if (!inventory) return deny('Số cá không khớp với sổ')
  const journal = debitFish(farm.journal, id, 'releasedAfterKeep', 1)
  if (!journal) return deny('Số cá không khớp với sổ')
  return { ok: true, farm: { ...farm, journal, inventory }, message: '' }
}

const moves = {
  sell: ['bag', 'sold'], release: ['bag', 'releasedAfterKeep'], cook: ['bag', 'consumed'],
  deposit: ['bag', 'storage'], withdraw: ['storage', 'bag'],
  stock: ['bag', 'tank'], retrieve: ['tank', 'bag'],
} as const

// All changes (including the finished dish) are staged against one snapshot.
// No generic quantity order is allowed to debit a known individual.
export function actOnFish(farm: Farm, uid: string, from: FishPlace, action: FishAction | 'cook',
  confirmed = false, dish: 'grilledFish' | 'searedFish' = 'grilledFish'): Result {
  const f = farm.specimens.find(item => item.uid === uid)
  if (!f || f.location !== from) return deny('Giao dịch đã thay đổi')
  const favorite = action === 'protect'
  if (favorite || action === 'unprotect') {
    if (favorite === f.favorite) return deny('Giao dịch đã thay đổi')
    const next = { ...f, favorite }
    const specimens = farm.specimens.map(item => item === f ? next : item)
    return { ok: true, farm: { ...farm, specimens, fishHistory: fishHistory(farm.fishHistory, next) }, message: '' }
  }
  const move = moves[action]
  if (!move || from !== move[0]) return deny('Giao dịch đã thay đổi')
  const location = move[1]
  const permanent = location === 'consumed' || location === 'sold' || location === 'releasedAfterKeep'
  if (permanent && f.favorite) return deny('Cá đang được bảo vệ')
  if (permanent && !confirmed) return deny('Hãy xác nhận trước')
  if (action === 'cook' && !getForm(f.formId).grill) return deny('Chỉ chọn cá phù hợp để nấu')
  const next = { ...f, location }
  const specimens = permanent ? farm.specimens.filter(item => item !== f)
    : farm.specimens.map(item => item === f ? next : item)
  if (from === 'tank' || location === 'tank') {
    const issue = tankIssue(specimens.filter(item => item.location === 'tank'))
    if (issue) return deny(issue)
  }
  const id = getSpecies(f.speciesId).key
  const inventory = adjust(farm.inventory, { [id]: from === 'bag' ? -1 : 1,
    ...(action === 'cook' ? { [dish]: 1 } : {}) })
  if (!inventory) {
    if (action === 'cook') return deny('Túi đầy · Cần thêm một ô để cất món')
    return deny(from === 'storage' ? 'Túi đầy · Đồ vẫn ở trong kho' : 'Túi đầy')
  }
  const storage = from === 'storage' || location === 'storage'
    ? adjust(farm.storage, { [id]: from === 'storage' ? -1 : 1 }, balance.storageSlots)
    : farm.storage
  if (!storage) return deny('Kho đầy · Đồ vẫn ở trong túi')
  const money = farm.money + (action === 'sell' ? f.coins : 0)
  if (!Number.isSafeInteger(money)) return deny('Vượt giới hạn giao dịch')
  const journal = permanent ? journalAction(farm.journal, f, location) : farm.journal
  return { ok: true, message: '', farm: { ...farm, inventory, storage, specimens, money, journal,
    fishHistory: fishHistory(farm.fishHistory, next) } }
}

function sameCapture(a: FishSpecimen, b: FishSpecimen) {
  return a.formId === b.formId && a.cm === b.cm && a.grams === b.grams &&
    a.landedAt === b.landedAt && a.castMeters === b.castMeters &&
    a.weatherKey === b.weatherKey && a.timeSlot === b.timeSlot
}

// A malformed save must not turn a protected fish into generic saleable stock,
// duplicate a UID across containers, or exceed the tank capacity.
export function validFishStock(farm: Farm) {
  const { specimens, journal, pendingCatch, fishHistory: recent } = farm
  if (!Array.isArray(specimens) || !Array.isArray(recent) || recent.length > 20 ||
      specimens.length > (balance.slots + balance.storageSlots) * balance.stack + tankLimit) return false
  const last = total(journal)
  const pending = pendingCatch?.specimen
  const owned = new Map<string, FishSpecimen>()
  const entries = new Map<string, FishSpecimen>()
  const formCounts = new Map<string, number>()
  const remaining = new Map<string, {
    sold: number; consumed: number; releasedAtCatch: number; releasedAfterKeep: number
  }>()
  const bag = new Map<number, number>(), storage = new Map<number, number>()
  const tank: FishSpecimen[] = []
  let discovered = 0
  function check(f: FishSpecimen) {
    if (!validSpecimen(f) || specimenId(f) > last || f.landedAt > farm.activeSeconds) return false
    const form = journal[getSpecies(f.speciesId).key]?.byForm?.[f.formId]
    if (!form || f.cm > form.maxSize.cm || f.grams > form.maxWeight.grams ||
        (f.cm === form.maxSize.cm && specimenId(f) < specimenId(form.maxSize)) ||
        (f.grams === form.maxWeight.grams && specimenId(f) < specimenId(form.maxWeight))) return false
    const known = entries.get(f.uid)
    if (known) return sameCapture(f, known)
    entries.set(f.uid, f)
    return true
  }
  for (const f of specimens) {
    if (!check(f) || owned.has(f.uid)) return false
    if (f.location === 'tank') tank.push(f)
    else if (f.location === 'bag' || f.location === 'storage') {
      const counts = f.location === 'bag' ? bag : storage
      counts.set(f.speciesId, (counts.get(f.speciesId) ?? 0) + 1)
    } else return false
    owned.set(f.uid, f)
    formCounts.set(f.formId, (formCounts.get(f.formId) ?? 0) + 1)
  }
  if (tankIssue(tank)) return false
  for (const { key, speciesId, legacyId } of species) {
    const e = journal[key]
    const held = e ? inStock(e) : 0
    const oldBag = farm.inventory[key]! - (bag.get(speciesId) ?? 0)
    const oldStorage = farm.storage[key]! - (storage.get(speciesId) ?? 0)
    if (oldBag < 0 || oldStorage < 0 || (!legacyId && (oldBag || oldStorage)) ||
        farm.inventory[key]! + farm.storage[key]! + tank.filter(f => f.speciesId === speciesId).length !== held)
      return false
    for (const [form, stats] of Object.entries(e?.byForm ?? {})) {
      if ((formCounts.get(form) ?? 0) !== inStock(stats) ||
          !check(stats.maxSize) || !check(stats.maxWeight)) return false
      if (stats.consumed && !getForm(form).grill) return false
      // Only identified catches enter history. A pending catch has no outcome yet.
      const releasedAtCatch = stats.count - stats.kept - Number(pending?.formId === form)
      if (releasedAtCatch < 0) return false
      remaining.set(form, { sold: stats.sold, consumed: stats.consumed,
        releasedAfterKeep: stats.releasedAfterKeep, releasedAtCatch })
      discovered += stats.count
    }
    if ((e?.maxSize && !check(e.maxSize)) || (e?.maxWeight && !check(e.maxWeight))) return false
  }
  if (recent.length !== Math.min(discovered, 20)) return false
  if (pending && (!check(pending) || owned.has(pending.uid) || recent[0]?.uid !== pending.uid)) return false
  for (const [index, f] of recent.entries()) {
    if (!check(f) || specimenId(f) !== last - index) return false
    const current = owned.get(f.uid) ?? (pending?.uid === f.uid ? pending : undefined)
    if (current) {
      if (current.location !== f.location || current.favorite !== f.favorite) return false
      continue
    }
    // Older outcomes can fall outside the latest 20, so each count is an upper bound.
    const { location } = f
    if (f.favorite || (location !== 'sold' && location !== 'consumed' &&
        location !== 'releasedAtCatch' && location !== 'releasedAfterKeep')) return false
    const counts = remaining.get(f.formId)!
    if (--counts[location] < 0) return false
  }
  // All legacy catches precede the first individual with a UID.
  for (const f of entries.values()) if (specimenId(f) <= last - discovered) return false
  return true
}
