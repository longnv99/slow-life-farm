import { generator, type Body, type Point } from '../world/layout'
import { clear, distance } from './navigation'

export const playSeconds = { watch:.9, stalk:6, crouch:.72, swat:.62, follow:2.1 } as const
type Stage = keyof typeof playSeconds | 'idle'

// Bridge the visible insects and the fixed-step cat without retaining a mesh
// or consuming randomness from the farm, the cat's outings or the meadow.
export class ButterflyPlay {
  stage: Stage = 'idle'
  time = 0
  target = -1
  x = 0
  y = 0
  z = 0
  side = 1
  reduced = false
  available = false
  readonly stop = { x:0, z:0 }
  private seed?: number
  private random = generator(13313)
  private cooldown = 0
  private age = Infinity
  private candidate = -1
  private score = Infinity
  private originX = 0
  private originZ = 0

  beginFrame(reduced: boolean, cat: Point, seed: number) {
    if (seed !== this.seed) {
      this.seed = seed
      this.random = generator(seed ^ 0x3ac46)
    }
    this.reduced = reduced
    this.originX = cat.x
    this.originZ = cat.z
    this.available = false
    this.candidate = -1
    this.score = Infinity
  }

  observe(index: number, pos: Point & { y:number }, available: boolean) {
    if (this.stage === 'idle') {
      if (this.cooldown > 0 || !available) return
      const d2 = (pos.x-this.originX)**2 + (pos.z-this.originZ)**2
      if (d2 < .55**2 || d2 > 3.6**2) return
      // Prefer a low daisy to a taller flower across the same path.
      const score = d2 + pos.y*pos.y*2
      if (score >= this.score) return
      this.candidate = index
      this.score = score
    } else if (index !== this.target) return
    this.x = pos.x
    this.y = pos.y
    this.z = pos.z
    this.age = 0
    this.available = available
  }

  start(cat: Point, eye: Point, bodies: readonly Body[]) {
    if (!this.available || this.candidate < 0 || this.cooldown > 0) return false
    const d = distance(cat,this)
    if (d < .5 || d > 3.7) return false
    this.cooldown = 2
    // No detours or leaps through a fence, over a bed or past the player.
    if (!clear(cat,this,bodies,{ x:eye.x, z:eye.z, radius:.68 })) return false
    if (this.random() >= .68) {
      this.cooldown = 8 + this.random()*9
      return false
    }
    const reach = Math.max(0,1-.65/d)
    this.stop.x = cat.x + (this.x-cat.x)*reach
    this.stop.z = cat.z + (this.z-cat.z)*reach
    this.target = this.candidate
    this.side = this.random() < .5 ? -1 : 1
    this.enter('watch')
    return true
  }

  enter(stage: Stage) {
    this.stage = stage
    this.time = 0
    if (stage === 'idle') {
      this.target = -1
      this.cooldown = 36 + this.random()*44
    }
  }

  tick(dt: number) {
    this.age += dt
    if (this.age > .2) this.available = false
    if (this.stage !== 'idle') this.time += dt
    else if (this.cooldown > 0) this.cooldown -= dt
  }
}
