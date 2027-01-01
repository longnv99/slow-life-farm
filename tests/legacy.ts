import type { Farm } from '../src/farm/farm'
export const legacyFish = ['tilapia', 'carp', 'grass', 'trout'] as const
export function legacyAquarium(f: Farm) {
  const old = structuredClone(f)
  for (const stock of [old.inventory, old.storage])
    for (const id of ['bakedPotato','pumpkinSoup','strawberryMilk','strawberryJam','eggRoll','searedFish','hotMilk','fruitSalad'])
      delete stock[id]
  return old
}
export function legacyCabin(f: Farm) {
  const old: Partial<Farm> = legacyAquarium(f)
  delete old.specimens
  delete old.fishHistory
  for (const stock of [old.inventory!, old.storage!])
    for (const id of Object.keys(stock)) if (/^fish\d+$/.test(id)) delete stock[id]
  return old
}

export function legacy(f: Farm) {
  const keep = [
    'lettuce',
    'carrot',
    'tomato',
    'seed-lettuce',
    'seed-carrot',
    'seed-tomato',
    'fertilizer',
    'egg',
    ...legacyFish,
  ]
  const old: Partial<Farm> = structuredClone(f)
  delete old.specimens
  delete old.fishHistory
  delete old.cat
  delete old.homestead
  for (const entry of Object.values(old.journal!)) Reflect.deleteProperty(entry, 'consumed')
  delete old.unlocks
  Reflect.deleteProperty(old.herd!, 'pens')
  for (const stock of [old.inventory!, old.storage!])
    for (const id of Object.keys(stock)) if (!keep.includes(id)) delete stock[id]
  for (let i = 13; i <= 24; i++) delete old.plots!['plot-' + i]
  return old
}
