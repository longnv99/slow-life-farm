import { kinds, species } from '../src/animals/config'
import { purchase } from '../src/farm/expansion'
import { createFarm, validFarm } from '../src/farm/farm'

export function expanded() {
  let f = { ...createFarm(), money: 2000 }
  for (const id of [
    'land',
    'land',
    'greenhouse',
    'barn-goat',
    'barn-sheep',
    'barn-cow',
    ...kinds.flatMap((k) => Array<string>(species[k].capacity - (k === 'chicken' ? 3 : 0)).fill(k)),
  ]) {
    const r = purchase(f, id)
    if (!r.ok || !validFarm(r.farm)) throw Error('Invalid purchase ' + id)
    f = r.farm
  }
  return f
}
