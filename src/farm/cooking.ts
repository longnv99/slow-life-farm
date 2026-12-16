import { ids, type FishId } from '../fishing/config'
import { debitFish } from '../fishing/journal'
import { adjust, items } from '../inventory/items'
import type { Farm, Result } from './farm'
import { meals, recipes, type RecipeId } from './homestead'

export type MealOrder = { kind: 'cook' | 'enjoy'; id: RecipeId; fish?: FishId }
export type Serving = {
  order: MealOrder
  elapsed: number
  duration: number
  fromDish: boolean
  phase: 'active' | 'saving' | 'served'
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
  if (kind !== 'cook' || (id === 'grilledFish' && (!fish || !ids.includes(fish))))
    return { ok: false, message: 'Chọn loài cá trong túi' }

  const batch: Record<string, number> = { [id]: 1 }
  for (const key of ingredients(id, fish ?? ids[0]!)) {
    if (!farm.inventory[key]) return { ok: false, message: 'Còn thiếu ' + items.get(key)!.name.toLowerCase() }
    batch[key] = -1
  }
  const inventory = adjust(farm.inventory, batch)
  if (!inventory) return { ok: false, message: 'Túi đầy · Cần thêm một ô để cất món' }
  const journal = id === 'grilledFish' ? debitFish(farm.journal, fish!, 'consumed', 1) : farm.journal
  if (!journal) return { ok: false, message: 'Số cá không khớp với sổ' }
  const known = farm.homestead.recipes
  const homestead = known.includes(id) ? farm.homestead : { ...farm.homestead, recipes: [...known, id] }
  return { ok: true, farm: { ...farm, inventory, journal, homestead }, message: name + ' · +1 vào túi' }
}
