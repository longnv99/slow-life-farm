import type { Farm } from '../farm/farm'
import { adjust, catalog } from '../inventory/items'
import { trade, type Order } from '../inventory/trade'

// Move only the partial stack (or one whole stack). A full warehouse
// can still accept matching goods. Validate both ends and the fish itself.
export function makeRoom(farm: Farm) {
  const fish = farm.pendingCatch?.species
  if (!fish || adjust(farm.inventory, { [fish]: 1 })) return
  for (const { id, stackLimit } of catalog) {
    const count = farm.inventory[id]!
    if (!count) continue
    const quantity = count % stackLimit || stackLimit
    const preview = trade(farm, { kind: 'deposit', id, quantity })
    if (preview.ok && adjust(preview.farm.inventory, { [fish]: 1 })) return { id, quantity }
  }
}

// Ask the same preview as submit. A free slot, an existing partial stack
// and the price can all limit "Tất cả" independently.
export function transferable(farm: Farm, order: Order, limit: number) {
  let min = 0
  while (min < limit) {
    const quantity = Math.ceil((min + limit) / 2)
    if (trade(farm, { ...order, quantity }).ok) min = quantity
    else limit = quantity - 1
  }
  return min
}
