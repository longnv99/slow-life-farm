import type { EnvironmentSnapshot } from '../core/environment'
import { Atmosphere } from './atmosphere'
import type { Farm } from '../farm/farm'
import type { Pose } from './navigation'
import { groundAt, inPond, type Surface } from './ground'
import { Shelter } from './shelter'

export const limits = {
  low: { prints: 8, rings: 2, drops: 5, rain: 112 },
  normal: { prints: 16, rings: 4, drops: 9, rain: 264 },
  printLife: 5.2, ringLife: .85,
}
export type Footfall = Surface['material'] | 'mud' | 'splash'
export type Trace = { x: number; z: number; yaw: number; side: number; age: number }
const pool = (size: number) => Array.from({length: size}, () => ({
  x: 0, z: 0, yaw: 0, side: 0, age: Infinity,
}))

// Only transient presentation data. PB-06 overrides never feed back into gameplay.
export class Surroundings {
  readonly sky = new Atmosphere()
  readonly shelter = new Shelter()
  readonly prints: Trace[]
  readonly rings: Trace[]
  readonly budget: typeof limits.low | typeof limits.normal
  private print = 0
  private ring = 0
  time = 0
  rain = 0
  wetness = 0
  cover = 0
  wind = 0

  constructor(low: boolean, readonly sample: string | null = null) {
    this.budget = low ? limits.low : limits.normal
    this.prints = pool(this.budget.prints)
    this.rings = pool(this.budget.rings)
  }

  reset() {
    this.time = this.rain = this.cover = this.wetness = this.wind = 0
    for (const mark of this.prints) mark.age = Infinity
    for (const ring of this.rings) ring.age = Infinity
  }

  tick(p: Pose, dt: number, unlocks: Farm['unlocks'], sample?: EnvironmentSnapshot): Footfall | undefined {
    this.time += dt
    this.shelter.sync(unlocks)
    if (sample) this.sky.advance(sample,dt)
    this.rain = this.sky.value.rain
    this.wetness = this.sky.wetness
    // Keep the short PB-06 diagnostic shower separate from the weather clock.
    if (this.sample === 'rain' || this.sample === 'shower') {
      const drying = this.sample === 'shower' ? Math.max(0,this.time-12) : 0
      this.rain = Math.max(this.rain,Math.exp(-drying*1.5))
      this.wetness = Math.max(this.wetness,Math.exp(-drying*.18))
    }
    this.cover += (Number(this.shelter.height(p.x,p.z) > 0) - this.cover) * (1 - Math.exp(-dt * 6))
    const sky = this.sky.value
    this.wind = this.sample === 'calm' ? 0 : Math.hypot(sky.windX,sky.windZ)
    for (const mark of this.prints) mark.age += dt
    for (const ring of this.rings) ring.age += dt
    if (!p.grounded || (!p.step && !p.landing)) return

    const side = p.step === 'left' ? -1 : p.step === 'right' ? 1 : 0
    const x = p.x + side * .105 * Math.cos(p.yaw), z = p.z - side * .105 * Math.sin(p.yaw)
    if (inPond(x,z)) {
      const ring = this.rings[this.ring++ % this.rings.length]!
      ring.x = x
      ring.z = z
      ring.age = 0
      return 'splash'
    }
    if (!p.step) return
    const floor = groundAt(x,z)
    if (floor.support === 'path' && (floor.wet || this.wetness > .33) && !this.shelter.height(x,z)) {
      const mark = this.prints[this.print++ % this.prints.length]!
      mark.x = x
      mark.z = z
      mark.side = side
      mark.yaw = p.yaw - side * .09
      mark.age = 0
      return 'mud'
    }
    return floor.material
  }
}
