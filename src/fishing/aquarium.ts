import { getSpecies, type FishSpecimen } from './catalog'

// Capacity and charges use tenths of a point, independent of display scale.
export const tankCapacity = 3000
export const tankLimit = 20
type Resident = Pick<FishSpecimen, 'speciesId' | 'formId' | 'cm' | 'grams'>

// Always sum individual rounded charges, never the rounded total.
export function tankCost(f: Resident) {
  return Math.floor(10 * (getSpecies(f.speciesId).tank.K * f.cm + 2 * Math.sqrt(f.grams)) + .5 + 1e-8)
}

export function tankIssue(shoal: readonly Resident[]) {
  if (shoal.length > tankLimit) return 'Bể chỉ chứa tối đa 20 con'
  let cost = 0
  for (const f of shoal) {
    const s = getSpecies(f.speciesId)
    if (!(f.cm >= s.minCm && f.cm <= s.maxCm && f.grams >= s.minG && f.grams <= s.maxG) ||
        !s.forms.some(form => form.formId === f.formId)) return 'Dữ liệu cá không hợp lệ'
    cost += tankCost(f)
  }
  return cost > tankCapacity ? 'Bể không đủ điểm' : ''
}
