export const balance = {
  plots: 24,
  outside: 48,
  extension: 12,
  greenhouse: 12,
  landPrice: 100,
  glassPrice: 200,
  glassDry: -0.7,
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
  model: 'rosette' | 'root' | 'vine' | 'berry' | 'head' | 'sun' | 'tuber' | 'squash'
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
  strawberry: {
    name: 'Dâu tây',
    minutes: 20,
    yield: 3,
    harvests: 3,
    regrow: 10,
    buy: 12,
    sell: 6,
    climate: { ...mild, hot: 0.9 },
    model: 'berry',
    rows: 3,
    color: '#e52336',
    assets: { seeded: 0.72, sprout: 0.78, growing: 0.88, mature: 1 },
  },
  cabbage: {
    name: 'Bắp cải',
    minutes: 16,
    yield: 2,
    harvests: 1,
    regrow: 0,
    buy: 8,
    sell: 7,
    climate: { ...mild, rain: 1.08 },
    model: 'head',
    rows: 2,
    color: '#abd064',
    assets: { seeded: 0.95, sprout: 1.1, growing: 0.76, mature: 1 },
  },
  sunflower: {
    name: 'Hướng dương',
    minutes: 15,
    yield: 2,
    harvests: 1,
    regrow: 0,
    buy: 6,
    sell: 5,
    climate: { ...mild, hot: 1.1 },
    model: 'sun',
    rows: 2,
    color: '#ffbb20',
    assets: { seeded: 1, sprout: 1.34, growing: 0.74, mature: 1 },
  },
  potato: {
    name: 'Khoai tây',
    minutes: 18,
    yield: 4,
    harvests: 1,
    regrow: 0,
    buy: 10,
    sell: 4,
    climate: { ...mild, hot: 0.94 },
    model: 'tuber',
    rows: 2,
    color: '#d2a35e',
    assets: { seeded: 1.26, sprout: 1.05, growing: 0.75, mature: 1 },
  },
  pumpkin: {
    name: 'Bí đỏ',
    minutes: 25,
    yield: 2,
    harvests: 1,
    regrow: 0,
    buy: 14,
    sell: 12,
    climate: { ...mild, hot: 1.06 },
    model: 'squash',
    rows: 1,
    color: '#f47a13',
    assets: { seeded: 1.48, sprout: 1.68, growing: 0.83, mature: 1 },
  },
} satisfies Record<string, Crop>
export type CropId = keyof typeof crops
export const varieties = Object.keys(crops) as CropId[]
export const seed = (crop: CropId) => 'seed-' + crop

export const starter = ['lettuce', 'carrot', 'tomato'] as const
export const sheltered = (id: string) => id.startsWith('glass-')
