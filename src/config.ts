export const timing = {
  hz: 60,
  maxSteps: 5,
  animalHz: 4,
  farmHz: 1,
} as const

export const preview = {
  dragRadiansPerPixel: 0.003,
  stickRadius: 40,
  dpr: { low: 1, medium: 1.5, high: 2 },
} as const

export const storage = {
  world: 'slow-life-farm:world',
  settings: 'slow-life-farm:settings',
  schemaVersion: 1,
} as const
