import { varieties, type CropId } from './config'

// Recipe IDs also identify the finished stacks. Each ingredient contributes one item.
export const meals = {
  salad: { name: 'Salad', icon: 'lettuce', ingredients: ['lettuce','tomato'], seconds: 3, sell: 12, verb: 'Trộn salad' },
  friedEgg: { name: 'Trứng chiên', icon: 'egg', ingredients: ['egg'], seconds: 3.5, sell: 8, verb: 'Chiên trứng' },
  grilledFish: { name: 'Cá nướng', icon: 'tilapia', ingredients: ['fish'], seconds: 4, sell: 18, verb: 'Nướng cá' },
  vegetableSoup: { name: 'Súp rau', icon: 'carrot', ingredients: ['carrot','potato'], seconds: 4.5, sell: 11, verb: 'Khuấy súp rau' },
  bakedPotato: { name: 'Khoai nướng', icon: 'potato', ingredients: ['potato'], seconds: 4, sell: 7, verb: 'Nướng khoai' },
  pumpkinSoup: { name: 'Súp bí đỏ', icon: 'pumpkin', ingredients: ['pumpkin','potato'], seconds: 4.5, sell: 20, verb: 'Khuấy súp bí đỏ' },
  strawberryMilk: { name: 'Sữa dâu', icon: 'milk', ingredients: ['strawberry','milk'], seconds: 3, sell: 21, verb: 'Pha sữa dâu' },
  strawberryJam: { name: 'Mứt dâu', icon: 'strawberry', ingredients: ['strawberry'], seconds: 5, sell: 9, verb: 'Sên mứt dâu' },
  eggRoll: { name: 'Trứng cuộn', icon: 'egg', ingredients: ['egg','carrot'], seconds: 3.5, sell: 12, verb: 'Cuộn trứng' },
  searedFish: { name: 'Cá áp chảo', icon: 'tilapia', ingredients: ['fish'], seconds: 4, sell: 18, verb: 'Áp chảo cá' },
  hotMilk: { name: 'Sữa nóng', icon: 'milk', ingredients: ['milk'], seconds: 2.5, sell: 15, verb: 'Hâm sữa' },
  fruitSalad: { name: 'Salad trái cây', icon: 'strawberry', ingredients: ['strawberry','tomato'], seconds: 3, sell: 14, verb: 'Trộn salad trái cây' },
} as const
export type RecipeId = keyof typeof meals
export const recipes = Object.keys(meals) as RecipeId[]

// Persist stable IDs only. Transforms live in world/decor.ts.
export const decorations = [
  'vase', 'planter', 'rug', 'cushion', 'clock', 'painting',
  'basket', 'books', 'lantern', 'teapot', 'wreath', 'figurine',
] as const
export const oldSlots = [
  'snap-01', 'snap-02', 'snap-03', 'snap-04', 'snap-05', 'snap-06',
  'snap-07', 'snap-08', 'snap-09', 'snap-10', 'snap-11', 'snap-12',
] as const
export const retiredSlots = new Set<string>(['snap-02','snap-03','snap-04'])
export const slots = oldSlots.filter(slot => !retiredSlots.has(slot))
export type Placement = {
  id: (typeof decorations)[number]
  slot: (typeof slots)[number]
  rotation: 0 | 90 | 180 | 270
}
export type Homestead = { crops: CropId[]; recipes: RecipeId[]; decorations: Placement[] }

export function emptyHomestead(): Homestead {
  return { crops: [], recipes: [], decorations: [] }
}

function unique<T>(values: T[], allowed: readonly T[]) {
  return Array.isArray(values) && values.length <= allowed.length &&
    new Set(values).size === values.length && Array.from(values).every(id => allowed.includes(id))
}

export function validHomestead(home: Homestead, available: readonly Placement["slot"][] = slots) {
  if (!home || Array.isArray(home) || Object.keys(home).length !== 3 ||
      !unique(home.crops, varieties) || !unique(home.recipes, recipes)) return false
  const placed = home.decorations
  return Array.isArray(placed) && placed.length <= decorations.length &&
    placed.every(p => p && !Array.isArray(p) && Object.keys(p).length === 3 &&
      [0, 90, 180, 270].includes(p.rotation)) &&
    unique(placed.map(p => p.id), decorations) && unique(placed.map(p => p.slot), available)
}
