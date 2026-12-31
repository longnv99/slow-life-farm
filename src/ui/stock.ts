import { balance } from '../farm/config'
import { actOnFish } from '../fishing/specimens'
import { getSpecies } from '../fishing/catalog'
import type { Farm } from '../farm/farm'
import { adjust, catalog } from '../inventory/items'
import { trade, type Order } from '../inventory/trade'

// Same capacity check as FarmSession.decide. Occupied slots alone cannot
// tell whether this species still fits in a stack.
export function canKeepCatch(farm: Farm) {
  const fish = farm.pendingCatch?.species
  return !!fish && !!adjust(farm.inventory, { [fish]: 1 })
}

export function makeRoom(farm: Farm) {
  const fish = farm.pendingCatch?.species
  if (!fish || canKeepCatch(farm)) return
  // Prefer moving one matching fish. Both inventories may be at their slot limit.
  if (farm.inventory[fish]) {
    const preview = trade(farm, { kind: 'deposit', id: fish, quantity: 1 })
    if (preview.ok && canKeepCatch(preview.farm)) return { id: fish, quantity: 1 }
  }
  const tried = new Set<string>()
  for (const specimen of farm.specimens) {
    if (specimen.location!=='bag') continue
    const id = getSpecies(specimen.speciesId).key
    if (tried.has(id) || (id!==fish && farm.inventory[id]! % balance.stack !== 1)) continue
    tried.add(id)
    const preview = actOnFish(farm,specimen.uid,'bag','deposit')
    if (preview.ok && canKeepCatch(preview.farm)) return {id,quantity:1}
  }
  for (const { id, stackLimit } of catalog) {
    const count = farm.inventory[id]!
    if (!count || id === fish) continue
    const quantity = count % stackLimit || stackLimit
    const preview = trade(farm, { kind: 'deposit', id, quantity })
    if (preview.ok && canKeepCatch(preview.farm)) return { id, quantity }
  }
}

// Ask the same preview as submit. A free slot, an existing partial stack
// and the price can all limit "Tất cả" independently.
export function transferable(farm: Farm, order: Order, limit: number) {
  let min = 0
  while (min < limit) {
    const quantity = Math.ceil((min + limit) / 2)
    if (trade(farm, { ...order, quantity, confirmed:true }).ok) min = quantity
    else limit = quantity - 1
  }
  return min
}
