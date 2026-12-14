import { care, residents, species, yard, type Species } from './config'
import { walkable } from '../world/navigation'
import type { Point } from '../world/layout'

export type Animal = Point & {
  id: string
  name: string
  species: Species
  hunger: number
  thirst: number
  comfort: number
  bond: number
  petAt: number
  progress: number
  produced: number
  collected: number
}
export type Herd = { animals: Animal[]; food: number; water: number; open: boolean }
export type Resource = 'food' | 'water'

export function createHerd(): Herd {
  return {
    food: 0,
    water: 0,
    open: true,
    animals: residents.map(({ id, name, x, z, species }) => ({
      id,
      name,
      x,
      z,
      species,
      hunger: care.initial,
      thirst: care.initial,
      comfort: care.initial,
      bond: 0,
      petAt: -care.cooldown,
      progress: 0,
      produced: 0,
      collected: 0,
    })),
  }
}
export const pending = (a: Animal) => a.produced - a.collected
export const cycle = (a: Animal) => species[a.species].minutes * 60
export const slow = (a: Animal) => Math.min(a.hunger, a.thirst) < care.threshold
export const add = (value: number, n: number) => Math.min(100, value + n)

export function advanceHerd(herd: Herd, seconds: number): Herd {
  const animals = herd.animals.map((old) => {
    const a = { ...old }
    for (let i = 0; i < seconds; i++) {
      if (pending(a) < care.maxCycles) {
        a.progress += slow(a) ? care.slow : 1
        if (a.progress >= cycle(a)) {
          a.progress -= cycle(a)
          a.produced++
        }
      }
      // Round in seconds so a whole minute lands exactly on a need threshold.
      for (const key of ['hunger', 'thirst', 'comfort'] as const)
        a[key] = Math.max(0, Math.round(a[key] * 60 - care.decay) / 60)
    }
    return a
  })
  return { ...herd, animals }
}

export function consume(herd: Herd, index: number, key: Resource) {
  if (!herd[key]) return herd
  const metric = key === 'food' ? 'hunger' : 'thirst'
  const animals = herd.animals.slice()
  const a = animals[index]!
  animals[index] = { ...a, [metric]: add(a[metric], care.portion) }
  return { ...herd, animals, [key]: herd[key] - 1 }
}

const whole = (n: number) => Number.isSafeInteger(n) && n >= 0
export function validHerd(h: Herd, active: number) {
  return (
    !!h &&
    typeof h.open === 'boolean' &&
    Array.isArray(h.animals) &&
    h.animals.length === residents.length &&
    h.animals.length <= species.chicken.capacity &&
    [h.food, h.water].every((n) => whole(n) && n <= residents.length) &&
    residents.every((resident, i) => {
      const a = h.animals[i]
      return (
        a &&
        a.id === resident.id &&
        a.species === resident.species &&
        typeof a.name === 'string' &&
        a.name.trim().length > 0 &&
        a.name.length <= 32 &&
        yard.inside(a, h.open) &&
        Number.isFinite(a.x) &&
        Number.isFinite(a.z) &&
        walkable(a.x, a.z) &&
        [a.hunger, a.thirst, a.comfort, a.bond].every((n) => Number.isFinite(n) && n >= 0 && n <= 100) &&
        Number.isFinite(a.petAt) &&
        a.petAt >= -care.cooldown &&
        a.petAt <= active + 1 &&
        whole(a.produced) &&
        whole(a.collected) &&
        pending(a) >= 0 &&
        pending(a) <= care.maxCycles &&
        Number.isFinite(a.progress) &&
        a.progress >= 0 &&
        a.progress < cycle(a) &&
        (pending(a) < care.maxCycles || a.progress === 0)
      )
    })
  )
}
