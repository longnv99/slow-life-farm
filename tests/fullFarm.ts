import { kinds, species } from '../src/animals/config'
import { purchase } from '../src/farm/expansion'
import { seed, varieties } from '../src/farm/config'
import { trade } from '../src/inventory/trade'
import { act, advance, createFarm, validFarm } from '../src/farm/farm'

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

export function ripeFarm() {
  let f = expanded()
  f.money = 1500
  for (const crop of varieties) {
    const r = trade(f, { id: seed(crop), kind: 'buy', quantity: 12 })
    if (!r.ok) throw Error(r.message)
    f = r.farm
  }
  for (const [i, id] of Object.keys(f.plots).entries()) {
    const crop = varieties[i % 8]!
    for (const action of ['till', 'sow', 'water'] as const) {
      const r = act(f, id, action, crop, 0)
      if (!r.ok) throw Error(r.message)
      f = r.farm
    }
  }
  for (let n = 0; n < 450; n++) f = advance(f, 4, 'rain')
  return f
}
