export const timing = {
  hz: 60,
  maxSteps: 5,
  animalHz: 4,
  farmHz: 1,
} as const

export const preview = {
  dragRadiansPerPixel: 0.003,
  stickRadius: 40,
  shortRadius: 28,
  jumpBufferMs: 100,
  dpr: { low: 1, medium: 1.5, high: 2 },
} as const

export const cameraMotion = {
  minFov: 65, maxFov: 90, sprintDegrees: 2,
  bob: 0.009, sway: 0.006, breath: 0.0025,
  landingDepth: 0.024, landingSeconds: 0.22,
  stepDecay: 19, swayDecay: 21, fovDecay: 9,
  near: 0.04, clearance: 0.13,
} as const

export const storage = {
  world: 'slow-life-farm:world',
  settings: 'slow-life-farm:settings',
  schemaVersion: 1,
} as const
