// Approved SL-FISH 03/04/05–07, joined by the two stable IDs. Only the final
// conditional probabilities are needed at runtime. The draft 03 prices are omitted.
import balance from './balance.json' with { type: 'json' }

export const { grades, times, weather, timeKeys, weatherKeys, patterns } = balance
type OtherId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 |
  18 | 19 | 20 | 21 | 23 | 24 | 25 | 26 | 28 | 29 | 30
export type FishId = 'tilapia' | 'carp' | 'grass' | 'trout' | `fish${OtherId}`
export const species = balance.species.map(s => ({
  ...s,
  key: (s.legacyId ?? 'fish' + s.speciesId) as FishId,
  forms: s.forms.map(f => ({ ...f, speciesId: s.speciesId })),
  pattern: patterns.find(p => p.id === s.patternId)!,
}))
export const forms = species.flatMap(s => s.forms)
const bySpecies = new Map(species.map(s => [s.speciesId, s]))
const byForm = new Map(forms.map(f => [f.formId, f]))

export function getSpecies(speciesId: number) {
  const s = bySpecies.get(speciesId)
  if (!s) throw new RangeError('Invalid species')
  return s
}

export function getForm(formId: string) {
  const f = byForm.get(formId)
  if (!f) throw new RangeError('Invalid form')
  return f
}

const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x))
const round1 = (n: number) => Math.round((n + 1e-10) * 10) / 10
const round2 = (n: number) => Math.round((n + 1e-10) * 100) / 100

export function expectedWeight(speciesId: number, cm: number) {
  const { minCm, maxCm, minG, maxG } = getSpecies(speciesId)
  const exponent = Math.log(maxG / minG) / Math.log(maxCm / minCm)
  return round2(clamp(minG * (cm / minCm) ** exponent, minG, maxG))
}

function weightRange(speciesId: number, cm: number) {
  const { minG, maxG } = getSpecies(speciesId)
  const w = expectedWeight(speciesId, cm)
  return [Math.max(minG, round2(.8 * w)), Math.min(maxG, round2(1.2 * w))] as const
}

export function measure(speciesId: number, random: () => number) {
  const { minCm, maxCm } = getSpecies(speciesId)
  const cm = round1(minCm + (random() + random()) / 2 * (maxCm - minCm))
  const [low, high] = weightRange(speciesId, cm)
  return { cm, grams: round2(low + random() * (high - low)) }
}

// Shared, unrounded score. Form only affects the price, never the fight.
function score(speciesId: number, cm: number, grams: number) {
  const { minCm, maxCm, minG, maxG } = getSpecies(speciesId)
  const x = (cm - minCm) / (maxCm - minCm)
  const y = (Math.sqrt(grams) - Math.sqrt(minG)) / (Math.sqrt(maxG) - Math.sqrt(minG))
  return clamp(.4 * x + .6 * y, 0, 1)
}

export function fightSpec(speciesId: number, cm: number, grams: number) {
  const { Fmin, Fmax, P0, B0, pattern } = getSpecies(speciesId)
  const u = score(speciesId, cm, grams)
  const force = round2(Fmin + (Fmax - Fmin) * u)
  return {
    force,
    tier: force < 20 ? 1 : force < 35 ? 2 : force < 55 ? 3 : force < 75 ? 4 : 5,
    period: P0 * (1.08 - .16 * u),
    burst: B0 * (.86 + .28 * u),
    life: 28 + 22 * force / 100 + 12 * u,
    pattern,
  }
}

export function price(formId: string, cm: number, grams: number) {
  const { speciesId, baseCoins } = getForm(formId)
  return Math.floor(baseCoins * (.75 + .5 * score(speciesId, cm, grams)) + .5 + 1e-9)
}

const locations = ['pending', 'bag', 'storage', 'tank', 'sold', 'consumed', 'releasedAtCatch', 'releasedAfterKeep'] as const
export type FishLocation = (typeof locations)[number]
export type FishSpecimen = {
  uid: string
  speciesId: number
  formId: string
  cm: number
  grams: number
  coins: number
  priceVersion: 1
  favorite: boolean
  location: FishLocation
  landedAt: number
  timeSlot: string
  weatherKey: string
  castMeters: number
}

// The journal total is monotonic even across releases, transfers and sales.
export const catchUid = (id: number) => 'catch-' + id
export const specimenId = (s: FishSpecimen) => Number(s.uid.slice(6))

export function makeSpecimen(
  id: number, formId: string, cm: number, grams: number, castMeters: number,
  timeSlot: string, weatherKey: string, landedAt: number,
): FishSpecimen {
  return {
    uid: catchUid(id), speciesId: getForm(formId).speciesId, formId, cm, grams,
    coins: price(formId, cm, grams), priceVersion: 1, favorite: false,
    location: 'pending', landedAt, timeSlot, weatherKey, castMeters,
  }
}

const fields = new Set('uid speciesId formId cm grams coins priceVersion favorite location landedAt timeSlot weatherKey castMeters'.split(' '))

export function validSpecimen(f: FishSpecimen) {
  if (!f || Object.getPrototypeOf(f) !== Object.prototype ||
    Object.keys(f).some(k => !fields.has(k)) || typeof f.uid !== 'string') return false
  const id = specimenId(f)
  const s = bySpecies.get(f.speciesId)
  if (!s || byForm.get(f.formId)?.speciesId !== f.speciesId ||
      !Number.isSafeInteger(id) || id <= 0 || catchUid(id) !== f.uid ||
      !Number.isSafeInteger(f.landedAt) || f.landedAt < 0 ||
      !timeKeys.includes(f.timeSlot) || !weatherKeys.includes(f.weatherKey) ||
      !Number.isFinite(f.castMeters) || f.castMeters < 3 || f.castMeters > 25 ||
      !locations.includes(f.location) || typeof f.favorite !== 'boolean' ||
      f.cm < s.minCm || f.cm > s.maxCm || f.cm !== round1(f.cm)) return false
  const [low, high] = weightRange(f.speciesId, f.cm)
  return f.grams >= low && f.grams <= high && f.grams === round2(f.grams) &&
    f.priceVersion === 1 && f.coins === price(f.formId, f.cm, f.grams)
}

export function bestScene(speciesId: number) {
  const { p } = getSpecies(speciesId)
  return p.indexOf(Math.max(...p))
}
