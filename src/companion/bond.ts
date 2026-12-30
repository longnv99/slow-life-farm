import type { Farm, Result } from '../farm/farm'

export type CatBond = { adopted: boolean; name: string; bond: number }
export type CatAction = 'feed' | 'pet' | 'adopt'

// Treats are always available, like grain for the hens. No hunger or offline clock.
export const catCare = {
  feed: { gain: 25, cooldown: 15 },
  pet: { gain: 15, cooldown: 1.5 },
  adoptAt: 40,
  maxName: 20,
} as const

export function strayCat(): CatBond {
  return { adopted: false, name: '', bond: 0 }
}

function validName(name: string) {
  return name.length <= catCare.maxName && name === name.trim() &&
    /[\p{L}\p{N}\p{Extended_Pictographic}]/u.test(name) &&
    !/[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u.test(name)
}

export function validCat(cat: CatBond) {
  return !!cat && typeof cat === 'object' && !Array.isArray(cat) && Object.keys(cat).length === 3 &&
    typeof cat.adopted === 'boolean' && typeof cat.name === 'string' &&
    Number.isInteger(cat.bond) && cat.bond >= 0 && cat.bond <= 100 &&
    (cat.adopted ? cat.bond >= catCare.adoptAt && validName(cat.name) : cat.name === '')
}

export function befriend(farm: Farm, action: CatAction, name: string): Result {
  const cat = farm.cat
  if (action === 'adopt') {
    if (cat.adopted) return { ok: false, message: 'Mèo đã có nhà rồi' }
    if (cat.bond < catCare.adoptAt) return { ok: false, message: 'Hãy cho ăn và vuốt ve để kết thân' }
    const clean = name.trim().normalize('NFC')
    if (!validName(clean)) return { ok: false, message: 'Hãy chọn một tên ngắn cho mèo' }
    return {
      ok: true, message: 'Chào mừng mèo về nhà!',
      farm: { ...farm, cat: { ...cat, adopted: true, name: clean } },
    }
  }
  const bond = Math.min(100, cat.bond + catCare[action].gain)
  return {
    ok: true, message: action === 'feed' ? 'Mèo ăn ngon lành' : 'Mèo rúc vào tay bạn',
    farm: bond === cat.bond ? farm : { ...farm, cat: { ...cat, bond } },
  }
}
