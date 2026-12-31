import { getSpecies, type FishSpecimen } from './catalog'

export const tankCapacity = 1000
export const tankLimit = 20
const longFins = new Set([1, 4, 10, 11, 13, 16, 17, 18])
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
    if (!s.tank.maxCm) return 'Cá này chỉ sống ngoài hồ'
    if (!(f.cm >= s.minCm && f.cm <= s.maxCm && f.grams >= s.minG && f.grams <= s.maxG) ||
        !s.forms.some(form => form.formId === f.formId)) return 'Dữ liệu cá không hợp lệ'
    if (f.cm > s.tank.maxCm) return 'Cá quá lớn so với bể'
    if (s.tank.type === 'R' && shoal.length > 1) return 'Loài này cần ở một mình'
    if (f.speciesId === 5 && shoal.some(b => longFins.has(b.speciesId) || b.formId === '14.3'))
      return 'Không thể ghép với cá tứ vân'
    if ((f.speciesId === 9 || f.speciesId === 11) &&
        shoal.some(b => Math.round(b.cm * 10) * 3 < Math.round(f.cm * 10)))
      return 'Chênh lệch kích thước quá lớn'
    cost += tankCost(f)
  }
  return cost > tankCapacity ? 'Bể không đủ điểm' : ''
}
