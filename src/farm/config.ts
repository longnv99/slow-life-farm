export const balance = {
  plots: 12,
  slots: 24,
  storageSlots: 48,
  money: 100,
  stack: 99,
  seeds: 6,
  fertilizer: 6,
  relief: 3,
  water: 40,
  cooldown: 1,
  dry: 20,
  dryRate: 0.25,
  boost: 1.2,
  moisture: { normal: -1, hot: -1.5, rain: 8 },
  sprout: 0.25,
  growing: 0.55,
}
export const speeds = [1, 2, 4] as const
export type Speed = (typeof speeds)[number]
export type Weather = keyof typeof balance.moisture

type Crop = {
  name: string
  minutes: number
  yield: number
  harvests: number
  regrow: number
  buy: number
  sell: number
  climate: Record<Weather, number>
  model: 'rosette' | 'root' | 'vine'
  // Number of plants along each axis, followed by the model scale per stage.
  rows: number
  assets: Record<'seeded' | 'sprout' | 'growing' | 'mature', number>
  color: string
}

const mild = { normal: 1, hot: 1, rain: 1 }
export const crops = {
  lettuce: {
    name: 'Xà lách',
    minutes: 8,
    yield: 2,
    harvests: 1,
    regrow: 0,
    buy: 4,
    sell: 4,
    climate: mild,
    model: 'rosette',
    rows: 3,
    color: '#a6ca51',
    assets: { seeded: 1, sprout: 0.95, growing: 0.72, mature: 1 },
  },
  carrot: {
    name: 'Cà rốt',
    minutes: 12,
    yield: 3,
    harvests: 1,
    regrow: 0,
    buy: 6,
    sell: 4,
    climate: mild,
    model: 'root',
    rows: 4,
    color: '#f08329',
    assets: { seeded: 0.85, sprout: 0.85, growing: 0.68, mature: 1 },
  },
  tomato: {
    name: 'Cà chua',
    minutes: 18,
    yield: 3,
    harvests: 3,
    regrow: 8,
    buy: 10,
    sell: 5,
    climate: mild,
    model: 'vine',
    rows: 2,
    color: '#e64424',
    assets: { seeded: 1.2, sprout: 1.2, growing: 0.8, mature: 1 },
  },
} satisfies Record<string, Crop>
export type CropId = keyof typeof crops
export const varieties = Object.keys(crops) as CropId[]
export const seed = (crop: CropId) => 'seed-' + crop
