import { ids, type FishId } from '../fishing/config'
import { getSpecies } from '../fishing/catalog'
import { actOnFish, legacyCount } from '../fishing/specimens'
import { debitFish } from '../fishing/journal'
import { adjust, items } from '../inventory/items'
import type { Farm, Result } from './farm'
import { meals, recipes, type RecipeId } from './homestead'

export type MealOrder = { kind: 'cook' | 'enjoy'; id: RecipeId; fish?: FishId; uid?: string; confirmed?: boolean }
export type Serving = {
  order: MealOrder
  elapsed: number
  duration: number
  fromDish: boolean
  seat?: { x: number; z: number }
  phase: 'active' | 'saving' | 'served'
}

export function fishRecipe(id: RecipeId) {
  return id === 'grilledFish' || id === 'searedFish'
}

export function ingredients(id: RecipeId, fish: FishId) {
  return meals[id].ingredients.map(key => key === 'fish' ? fish : key)
}

// Preview and completion stage the same immutable batch. No reservation or intermediate stock.
export function prepare(farm: Farm, order: MealOrder): Result {
  const { kind, id, fish } = order
  if (farm.pendingCatch) return { ok: false, message: 'Hãy quyết định giữ hay thả cá trước' }
  if (!recipes.includes(id)) return { ok: false, message: 'Không có món này' }
  const name = meals[id].name
  if (kind === 'enjoy') {
    const inventory = adjust(farm.inventory, { [id]: -1 })
    return inventory ? { ok: true, farm: { ...farm, inventory }, message: 'Đã thưởng thức · ' + name }
      : { ok: false, message: 'Trong túi đã hết món này' }
  }
  const seafood = fishRecipe(id)
  if (kind !== 'cook' || (seafood && (!fish || !ids.includes(fish))))
    return { ok: false, message: 'Chọn loài cá trong túi' }

  const known = farm.homestead.recipes
  const homestead = known.includes(id) ? farm.homestead : { ...farm.homestead, recipes: [...known, id] }
  if (seafood) {
    if (!order.confirmed) return { ok: false, message: 'Hãy xác nhận trước' }
    if (order.uid !== undefined) {
      const selected = farm.specimens.find(f => f.uid === order.uid)
      if (!selected || getSpecies(selected.speciesId).key !== fish)
        return { ok: false, message: 'Giao dịch đã thay đổi' }
      const result = actOnFish(farm, selected.uid, 'bag', 'cook', order.confirmed, id)
      return result.ok ? { ...result, farm: { ...result.farm, homestead }, message: name + ' · +1 vào túi' } : result
    }
    if (farm.inventory[fish!] && legacyCount(farm, fish!, 'bag') <= 0) return { ok: false, message: 'Chọn từng cá thể' }
  }
  const batch: Record<string, number> = { [id]: 1 }
  for (const key of ingredients(id, fish ?? ids[0]!)) {
    if (!farm.inventory[key]) return { ok: false, message: 'Còn thiếu ' + items.get(key)!.name.toLowerCase() }
    batch[key] = -1
  }
  const inventory = adjust(farm.inventory, batch)
  if (!inventory) return { ok: false, message: 'Túi đầy · Cần thêm một ô để cất món' }
  const journal = seafood ? debitFish(farm.journal, fish!, 'consumed', 1) : farm.journal
  if (!journal) return { ok: false, message: 'Số cá không khớp với sổ' }
  return { ok: true, farm: { ...farm, inventory, journal, homestead }, message: name + ' · +1 vào túi' }
}
