import { species } from '../animals/config'
import { balance, crops, seed, varieties, type CropId } from '../farm/config'
import { fish, ids, type FishId } from '../fishing/config'
import { meals, recipes } from '../farm/homestead'

export type Inventory = Record<string, number>
export type Item = {
  id: string
  name: string
  category: 'seed' | 'supply' | 'crop' | 'animal' | 'fish' | 'meal'
  icon: CropId | FishId | 'fertilizer' | (typeof species)[keyof typeof species]['product']
  stackLimit: number
  buy: number | null
  sell: number | null
  tags: readonly string[]
}

const fishPrices: Partial<Record<FishId, number>> = { tilapia: 6, carp: 9, grass: 12, trout: 16 }
const registry = new Map<string, Item>()
function register(item: Omit<Item, 'stackLimit'>) {
  const { id, buy, sell } = item
  if (
    registry.has(id) ||
    [buy, sell].some((p) => p !== null && (!Number.isSafeInteger(p) || p <= 0)) ||
    (buy !== null && sell !== null && sell > buy)
  )
    throw Error('Invalid item: ' + id)
  registry.set(id, { ...item, stackLimit: balance.stack })
}

for (const id of varieties) {
  const { name, buy, sell } = crops[id]
  register({
    id: seed(id),
    name: 'Hạt ' + name.toLowerCase(),
    category: 'seed',
    icon: id,
    buy,
    sell: null,
    tags: [],
  })
  register({ id, name, category: 'crop', icon: id, buy: null, sell, tags: ['vegetable', id] })
}
register({
  id: 'fertilizer',
  name: 'Phân bón',
  category: 'supply',
  icon: 'fertilizer',
  buy: 3,
  sell: 1,
  tags: [],
})
for (const { product, goods, sell } of Object.values(species))
  register({ id: product, name: goods, category: 'animal', icon: product, buy: null, sell, tags: [product] })
for (const id of ids)
  register({
    id,
    name: fish[id].name,
    category: 'fish',
    icon: id,
    buy: null,
    sell: fishPrices[id] ?? null,
    tags: ['fish'],
  })

for (const id of recipes)
  register({ id, ...meals[id], category: 'meal', buy: null, tags: ['meal', id] })

export const items: ReadonlyMap<string, Item> = registry
export const catalog = [...items.values()]
export const emptyStock = (): Inventory => Object.fromEntries(catalog.map(({ id }) => [id, 0]))

export function slots(stock: Inventory) {
  return catalog.reduce((used, item) => used + Math.ceil((stock[item.id] ?? 0) / item.stackLimit), 0)
}

export function validStock(stock: Inventory, limit: number) {
  return (
    !!stock &&
    typeof stock === 'object' &&
    !Array.isArray(stock) &&
    Object.keys(stock).length === items.size &&
    catalog.every(
      ({ id }) => Object.hasOwn(stock, id) && Number.isSafeInteger(stock[id]) && stock[id]! >= 0,
    ) &&
    slots(stock) <= limit
  )
}

// Stage a complete batch on a copy, including all products from the same nest.
export function adjust(stock: Inventory, changes: Inventory, limit = balance.slots) {
  const next = { ...stock }
  for (const [id, delta] of Object.entries(changes)) {
    if (!items.has(id) || !Number.isSafeInteger(delta)) return null
    next[id] = next[id]! + delta
  }
  return validStock(next, limit) ? next : null
}
