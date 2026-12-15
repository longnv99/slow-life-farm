export const rod = {
  charge: 1.5,
  min: 3,
  max: 25,
  recovery: 2,
  bite: 4,
  assistBite: 7,
  high: 80,
  low: 20,
  snap: 2,
  slip: 3,
  pull: 3.45,
  wind: 22,
  ease: 25,
  run: 1.65,
  shore: 1.85,
  deep: 13,
  fightRange: 12,
}

export const fish = {
  tilapia: {
    name: 'Rô phi',
    weight: 45,
    cm: [15, 35],
    kg: [0.2, 1.2],
    force: [20, 35],
    wait: [5, 15],
    period: 4.7,
    burst: 0.42,
    habitat: 'Nước nông, ban ngày',
    active: 'day',
    deep: false,
    weather: { clear: 1, fog: 0.83, rain: 0.88, hot: 1.18 },
  },
  carp: {
    name: 'Chép',
    weight: 30,
    cm: [25, 65],
    kg: [0.5, 5],
    force: [35, 55],
    wait: [10, 25],
    period: 4,
    burst: 0.63,
    habitat: 'Gần bờ, chiều muộn',
    active: 'dusk',
    deep: false,
    weather: { clear: 1, fog: 1.1, rain: 1.32, hot: 1 },
  },
  grass: {
    name: 'Trắm cỏ',
    weight: 18,
    cm: [35, 90],
    kg: [1, 10],
    force: [55, 75],
    wait: [15, 30],
    period: 3.6,
    burst: 0.82,
    habitat: 'Nước sâu, ban đêm',
    active: 'night',
    deep: true,
    weather: { clear: 1, fog: 1, rain: 1.13, hot: 0.9 },
  },
  trout: {
    name: 'Hồi vân',
    weight: 7,
    cm: [20, 60],
    kg: [0.3, 3],
    force: [65, 90],
    wait: [20, 40],
    period: 2.45,
    burst: 1,
    habitat: 'Xa bờ, sáng sớm',
    active: 'dawn',
    deep: true,
    weather: { clear: 1, fog: 1.55, rain: 1.25, hot: 0.68 },
  },
} as const

export type FishId = keyof typeof fish
export const ids = Object.keys(fish) as FishId[]
export type Water = {
  weather: keyof typeof fish.tilapia.weather
  light: (typeof fish)[FishId]['active']
}
export const daylight: Water = { weather: 'clear', light: 'day' }
export function rarity(id: FishId) {
  const w = fish[id].weight
  return w < 10 ? 'Quý hiếm' : w < 20 ? 'Hiếm' : w < 40 ? 'Ít gặp' : 'Phổ biến'
}
export function activity(id: FishId, water: Water, distance: number) {
  const f = fish[id]
  return (
    f.weather[water.weather] *
    (water.light === f.active ? 1.25 : 1) *
    (f.deep === distance >= rod.deep ? 1.2 : 1)
  )
}
export function odds(water: Water, distance: number) {
  const weights = ids.map((id) => fish[id].weight * activity(id, water, distance))
  const sum = weights.reduce((a, b) => a + b, 0)
  return weights.map((w) => w / sum)
}
