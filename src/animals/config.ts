import { bodies, paddocks, type Point } from '../world/layout'

export const care = {
  initial: 80,
  decay: 1,
  portion: 40,
  clean: 30,
  pet: 5,
  cooldown: 60,
  threshold: 30,
  slow: 0.25,
  maxCycles: 2,
  seek: 80,
  timeout: 8,
  retries: 3,
}

export const species = {
  chicken: {
    name: 'Gà',
    price: 24,
    barn: 0,
    hold: 0,
    height: 0.63,
    goods: 'Trứng gà',
    sell: 5,
    minutes: 8,
    product: 'egg',
    yield: 1,
    capacity: 5,
    speed: 0.72,
    radius: 0.32,
    biteSeconds: 4,
    sipSeconds: 3,
    stride: 0.31,
  },
  duck: {
    name: 'Vịt',
    price: 32,
    barn: 0,
    hold: 0,
    height: 0.64,
    goods: 'Trứng vịt',
    sell: 7,
    minutes: 10,
    product: 'duckEgg',
    yield: 1,
    capacity: 3,
    speed: 0.81,
    radius: 0.35,
    biteSeconds: 3.6,
    sipSeconds: 4.3,
    stride: 0.28,
  },
  goat: {
    name: 'Dê',
    price: 48,
    barn: 150,
    hold: 2,
    height: 1.04,
    goods: 'Sữa dê',
    sell: 14,
    minutes: 15,
    product: 'goatMilk',
    yield: 1,
    capacity: 3,
    speed: 1.14,
    radius: 0.5,
    biteSeconds: 5,
    sipSeconds: 4,
    stride: 0.72,
  },
  sheep: {
    name: 'Cừu',
    price: 56,
    barn: 180,
    hold: 3,
    height: 0.97,
    goods: 'Len',
    sell: 21,
    minutes: 20,
    product: 'wool',
    yield: 1,
    capacity: 2,
    speed: 0.86,
    radius: 0.51,
    biteSeconds: 6,
    sipSeconds: 4,
    stride: 0.65,
  },
  cow: {
    name: 'Bò',
    price: 72,
    barn: 250,
    hold: 2,
    height: 1.51,
    goods: 'Sữa bò',
    sell: 12,
    minutes: 20,
    product: 'milk',
    yield: 2,
    capacity: 3,
    speed: 0.94,
    radius: 0.62,
    biteSeconds: 8,
    sipSeconds: 6,
    stride: 0.96,
  },
} as const
export type Species = keyof typeof species

const points = (...pairs: [number, number][]): Point[] => pairs.map(([x, z]) => ({ x, z }))
function station(id: string) {
  const b = bodies.find((b) => b.id === id)!
  return [-0.77, 0, 0.77].map((offset) => ({
    x: b.x + offset,
    z: b.z - b.d / 2 - species.chicken.radius - 0.015,
  }))
}

export const kinds = Object.keys(species) as Species[]
export const pens = Object.keys(paddocks) as (keyof typeof paddocks)[]
export const yard = {
  food: [...station('grain'), ...points([21.55, 7.81], [22.45, 7.81])],
  water: [...station('pond'), ...points([27.55, 7.81], [28.45, 7.81])],
  beds: points([23.35, 10.95], [25, 12.45], [26.65, 10.95], [24.34, 11.4], [25.66, 11.4]),
  roam: points(
    [21, 5.55],
    [23.75, 5.5],
    [24.6, 7],
    [21.4, 8.6],
    [23.65, 8.25],
    [26, 8.35],
    [28.7, 8.7],
    [26.3, 5.4],
    [29.15, 5.55],
  ),
  grass: points([23.7, 3.1], [25.2, 3.45], [26.5, 3.2]),
  via: points([23.85, 6], [23.85, 8], [26.15, 6], [26.15, 8], [25, 8.8], [25, 10.25], [25, 5.25], [25, 3.8]),
  inside({ x, z }: Point, open: boolean) {
    if (z < 4.5) return open && z >= 2.8 && x >= 23.25 && x <= 26.75
    if (!open && z < 5) return false
    return z <= 9.5 ? x >= 20.45 && x <= 29.55 : x >= 22.45 && x <= 27.55 && z <= 14
  },
}

export type Resident = Point & {
  id: string
  species: Species
  name: string
  pace: number
  nest: string
  slot: number
}
export const residents: Resident[] = [
  { slot: 0, id: 'hen-1', species: 'chicken', name: 'Bơ', x: 24.1, z: 6.3, pace: 1.04, nest: 'nest-1' },
  { slot: 1, id: 'hen-2', species: 'chicken', name: 'Mơ', x: 25.85, z: 6.8, pace: 0.91, nest: 'nest1' },
  { slot: 2, id: 'hen-3', species: 'chicken', name: 'Mè', x: 24.95, z: 8.1, pace: 1, nest: 'nest-1' },
  { slot: 3, id: 'hen-4', species: 'chicken', name: 'Nếp', x: 21.1, z: 8.5, pace: 1.12, nest: 'nest1' },
  { slot: 4, id: 'hen-5', species: 'chicken', name: 'Gạo', x: 28.7, z: 5.6, pace: 0.95, nest: 'nest-1' },
]
const names = {
  duck: ['Sen', 'Súng', 'Bèo'],
  goat: ['Mận', 'Mơ rừng', 'Sim'],
  sheep: ['Mây', 'Bông'],
  cow: ['Mật', 'Kem', 'Ca Cao'],
}
function enclosure(k: keyof typeof paddocks): typeof yard {
  const x = paddocks[k],
    duck = k === 'duck'
  const z = duck ? 9 : 25
  const front = duck ? 2.55 : 15.2
  const bedZ = duck ? 11.85 : 32.6
  const row = (center: number, depth: number, gap: number) =>
    Array.from({ length: species[k].capacity }, (_, i) => ({
      x: center + (i - (species[k].capacity - 1) / 2) * gap,
      z: depth,
    }))
  const roam = [...row(x, front + 1.5, 2.3), ...row(x, z - 2.4, 2.6), ...row(x, z + 1.6, 2.35)]
  names[k].forEach((name, slot) =>
    residents.push({
      ...roam[slot]!,
      name,
      species: k,
      slot,
      id: k + '-' + (slot + 1),
      pace: [1, 0.93, 1.09][slot]!,
      nest: duck ? 'nest-duck' : '',
    }),
  )
  return {
    food: row(x - 2.17, z - 0.45 - species[k].radius, duck ? 0.91 : 1.26),
    water: row(x + 2.17, z - 0.45 - species[k].radius, duck ? 0.91 : 1.26),
    beds: row(x, bedZ, duck ? 1.38 : 2.15),
    roam,
    grass: row(x, front + 2.7, duck ? 0.91 : 1.65),
    via: points([x, z - 1.5], [x, z + 1.6], [x, z - 3.4], [x, bedZ - 1]),
    inside(p) {
      return Math.abs(p.x - x) <= 3.5 && p.z >= front && p.z <= bedZ + 0.8
    },
  }
}
export const regions = {
  chicken: yard,
  duck: enclosure('duck'),
  goat: enclosure('goat'),
  sheep: enclosure('sheep'),
  cow: enclosure('cow'),
}
const byId = new Map(residents.map((r) => [r.id, r]))
export const resident = (id: string) => byId.get(id)!
