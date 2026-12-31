import { grades, species, timeKeys, weatherKeys, type FishId } from './catalog'

export type { FishId }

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

function registryEntry(s: (typeof species)[number]) {
  return {
    ...s,
    cm: [s.minCm, s.maxCm] as const,
    kg: [s.minG / 1000, s.maxG / 1000] as const,
    wait: [s.waitMinSeconds, s.waitMaxSeconds] as const,
    habitat: s.tank.displayHint,
  }
}
export const fish = Object.fromEntries(species.map(s => [s.key, registryEntry(s)])) as
  Record<FishId, ReturnType<typeof registryEntry>>
export const ids = species.map(s => s.key)

export type Water = {
  weather: 'clear' | 'rain' | 'fog' | 'hot'
  light: 'dawn' | 'day' | 'dusk' | 'night'
  localMinute?: number
  afterRain?: boolean
}
export const daylight: Water = { weather: 'clear', light: 'day' }
export function rarity(id: FishId) {
  return grades[fish[id].gradeIndex]!
}

export function scene(water: Water, distance: number) {
  const { light, localMinute = 720, weather } = water
  const timeSlot = light !== 'day' ? light :
    localMinute < 600 ? 'morning' : localMinute < 900 ? 'midday' : 'afternoon'
  const weatherKey = weather === 'clear' && water.afterRain ? 'afterRain' : weather
  const index = timeKeys.indexOf(timeSlot) * 10 + weatherKeys.indexOf(weatherKey) * 2 + Number(distance >= rod.deep)
  return { index, timeSlot, weatherKey }
}

export function odds(water: Water, distance: number) {
  const { index } = scene(water, distance)
  return species.map(s => s.p[index]!)
}
