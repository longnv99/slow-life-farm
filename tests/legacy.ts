import type { Farm } from '../src/farm/farm'
import { ids } from '../src/fishing/config'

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
    ...ids,
  ]
  const old: Partial<Farm> = structuredClone(f)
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
