import { bodies } from '../world/layout'
import type { Intent } from '../world/contact'
import { inNest, station } from './actions'
import { resident, species, type Species } from './config'
import { supplies, type Herd } from './herd'

// Presentation markers in active seconds. Holds still end at the domain threshold.
export const touchAt = { pet: .32, food: .37, water: .37, clean: .32, egg: .36, milk: .36, wool: .36 }
export type Gesture = {
  intent: Intent
  kind: keyof typeof touchAt
  species: Species
  before: number
  duration: number
}

export function gesture(intent: Intent, herd: Herd): Gesture | undefined {
  const { id, action } = intent
  const animal = resident(id)
  if (animal) {
    const k = animal.species
    const kind = action === 'care' ? 'pet' : k === 'sheep' ? 'wool' : 'milk'
    return { intent, kind, species: k, before: 0, duration: kind === 'pet' ? 1.5 : species[k].hold }
  }
  const place = station(id)
  if (place) {
    const { k, key } = place
    const before = key === 'clean' ? 0 : supplies(herd, k)[key]
    return { intent, kind: key, species: k, before, duration: 1.22 }
  }
  if (id.startsWith('nest'))
    return { intent, kind: 'egg', species: id === 'nest-duck' ? 'duck' : 'chicken',
      before: inNest(herd, id), duration: 1.12 }
}

export const stations = new Map(bodies.filter(b => ['nest', 'trough', 'broom'].includes(b.kind)).map(b => [b.id, b]))

export function contactDelay(id: string) {
  if (resident(id)) return touchAt.pet
  const place = stations.get(id)
  return place?.kind === 'nest' ? touchAt.egg : place?.kind === 'trough' ? touchAt.food :
    place?.kind === 'broom' ? touchAt.clean : 0
}

export function progress(t: number) {
  const x = Math.min(1, Math.max(0, t))
  return x*x*(3-2*x)
}

export function stroke(g: Gesture, age: number) {
  const start = touchAt[g.kind]
  return (age - start) * (g.kind === 'wool' ? 5 : 3) / (g.duration - start)
}
