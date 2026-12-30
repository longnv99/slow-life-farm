import type { CatAgent } from '../../companion/ai'
import type { Foliage } from '../foliage'
import type { Camera, Group } from 'three'
import type { FarmAudio } from '../../audio/farm'
import type { Atmosphere } from '../../world/atmosphere'
import type { Point } from '../../world/layout'
import type { Level } from '../adaptive'

// Borrowed for one update only. Positions inside the group are relative to land.level.
export type NatureFrame = {
  camera: Camera
  player: Point
  cat?: Pick<CatAgent, 'x' | 'z' | 'y' | 'yaw' | 'play'> | undefined
  world: Group
  foliage?: Foliage
  level: Level
  sky: Atmosphere
  sound: FarmAudio
  dt: number
  time: number
  reduced: boolean
  strength: number
  seed: number
}
