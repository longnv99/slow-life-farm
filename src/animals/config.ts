import { bodies, type Point } from '../world/layout'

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
}
export type Species = keyof typeof species

const points = (...pairs: [number, number][]): Point[] => pairs.map(([x, z]) => ({ x, z }))
function station(id: string) {
  const b = bodies.find((b) => b.id === id)!
  return [-0.77, 0, 0.77].map((offset) => ({
    x: b.x + offset,
    z: b.z - b.d / 2 - species.chicken.radius - 0.015,
  }))
}

export const yard = {
  food: station('grain'),
  water: station('pond'),
  beds: points([23.35, 10.95], [25, 12.45], [26.65, 10.95]),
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

export const residents = [
  { id: 'hen-1', species: 'chicken', name: 'Bơ', x: 24.1, z: 6.3, pace: 1.04, nest: 'nest-1' },
  { id: 'hen-2', species: 'chicken', name: 'Mơ', x: 25.85, z: 6.8, pace: 0.91, nest: 'nest1' },
  { id: 'hen-3', species: 'chicken', name: 'Mè', x: 24.95, z: 8.1, pace: 1, nest: 'nest-1' },
] as const
