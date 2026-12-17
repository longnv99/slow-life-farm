import {
  care,
  residents,
  species,
  regions,
  kinds,
  pens,
  resident,
  type Resident,
  type Species,
} from './config'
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
export const knownAnimal = (a: Animal) => a.bond > 0 || a.collected > 0 || a.petAt >= 0

export type Bin = { food: number; water: number }
export type Herd = {
  pens: Record<(typeof pens)[number], Bin>
  animals: Animal[]
  food: number
  water: number
  open: boolean
}
export type Resource = 'food' | 'water'

export function newcomer({ id, name, x, z, species }: Resident): Animal {
  return {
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
  }
}
export function createHerd(): Herd {
  const bin = () => ({ food: 0, water: 0 })
  return {
    ...bin(),
    open: true,
    pens: { duck: bin(), goat: bin(), sheep: bin(), cow: bin() },
    animals: residents.slice(0, 3).map(newcomer),
  }
}
export const supplies = (h: Herd, k: Species): Bin => (k === 'chicken' ? h : h.pens[k])
export function fill(h: Herd, k: Species, key: Resource, n: number): Herd {
  return k === 'chicken' ? { ...h, [key]: n } : { ...h, pens: { ...h.pens, [k]: { ...h.pens[k], [key]: n } } }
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
  const k = herd.animals[index]!.species
  const portions = supplies(herd, k)[key]
  if (!portions) return herd
  const metric = key === 'food' ? 'hunger' : 'thirst'
  const animals = herd.animals.slice()
  const a = animals[index]!
  animals[index] = { ...a, [metric]: add(a[metric], care.portion) }
  return fill({ ...herd, animals }, k, key, portions - 1)
}

const whole = (n: number) => Number.isSafeInteger(n) && n >= 0
export function validHerd(h: Herd, active: number) {
  return (
    !!h &&
    typeof h.open === 'boolean' &&
    Array.isArray(h.animals) &&
    h.animals.length >= 3 &&
    h.animals.length <= residents.length &&
    !!h.pens &&
    pens.every((k) => !!h.pens[k]) &&
    residents.slice(0, 3).every((r, i) => h.animals[i]?.id === r.id) &&
    kinds.every((k) => {
      const group = h.animals.filter((a) => a?.species === k)
      const bin = supplies(h, k)
      return (
        group.length <= species[k].capacity &&
        group.every((a, i) => resident(a.id)?.slot === i) &&
        [bin.food, bin.water].every((n) => whole(n) && n <= group.length)
      )
    }) &&
    h.animals.every((a) => {
      const home = a && resident(a.id)
      return (
        a &&
        !!home &&
        a.id === home.id &&
        a.species === home.species &&
        typeof a.name === 'string' &&
        a.name.trim().length > 0 &&
        a.name.length <= 32 &&
        regions[a.species].inside(a, h.open) &&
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
