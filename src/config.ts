export const timing = {
  hz: 60,
  maxSteps: 5,
  animalHz: 4,
  farmHz: 1,
} as const

export const preview = {
  fov: 65,
  eyeHeight: 1.65,
  speed: 1.8,
  lateralLimit: 0.76,
  forwardLimit: 4.4,
  backLimit: 0.6,
  yawLimit: 0.83,
  pitchLimit: 0.55,
  initialPitch: -0.075,
  dragRadiansPerPixel: 0.003,
  stickRadius: 40,
  dpr: { low: 1, medium: 1.5, high: 2 },
} as const

export const storage = {
  world: 'slow-life-farm:world',
  settings: 'slow-life-farm:settings',
  schemaVersion: 1,
} as const
