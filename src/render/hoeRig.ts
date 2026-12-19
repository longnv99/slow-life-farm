import type { FarmSession } from '../farm/session'
import { impact } from '../world/contact'
import { bodies, type Body } from '../world/layout'

// Metres from the rear grip along +Y. The cutting edge projects along -Z.
// The handle and both sockets share a single transform throughout a stroke.
export const hoeHead = 1.315
export const hoeEdge = 0.153
export const guideGrip = 0.285
export const impactAt = impact.till
const smooth = (value: number) => {
  const t = Math.max(0, Math.min(1, value))
  return t * t * (3 - 2 * t)
}

export class HoeStroke {
  target: Body | undefined
  weight = 0
  strike = 0
  load = 0
  guide = 0
  private elapsed = 1
  private seen: FarmSession['effect']

  frame(effect: FarmSession['effect'], age: number, equipped: boolean, lower: number, dt: number) {
    if (effect !== this.seen && effect?.action === 'till' && age < 0.5 && equipped && lower < 0.15) {
      this.seen = effect
      this.target = bodies.find(b => b.id === effect.id)
      this.elapsed = age
    }
    if (!effect && equipped) {
      const easeOut = Math.exp(-dt * 19)
      this.load *= easeOut
      this.weight *= easeOut
      this.guide *= easeOut
      this.strike *= easeOut
      return
    }
    // Sample active time, including when several simulation ticks share a frame.
    this.elapsed = effect && effect === this.seen && equipped ? age :
      lower > 0 && lower < 1 ? this.elapsed + dt : 1
    const t = this.elapsed
    // Raise both hands, accelerate through the arc, stop briefly at the
    // surface. Draw the head back before releasing the guide hand.
    const live = 1 - smooth(lower)
    this.weight = smooth(t / 0.24) * (1 - smooth((t - 0.56) / 0.34)) * live
    this.guide = smooth(t / 0.215) * (1 - smooth((t - 0.655) / 0.235)) * live
    this.load = smooth(t / .22) * (1 - smooth((t - .24) / .16)) * live
    const arc = Math.min(1, Math.max(0, (t - 0.24) / (impactAt - 0.24)))
    const rebound = smooth((t-.52)/.05) * (1-smooth((t-.57)/.075))
    this.strike = smooth(arc * arc) * (1 - .027*rebound) * (1 - smooth((t - 0.52) / 0.33))
  }
}

// Solve the vertical component of the shaft + cutting edge at contact.
// Work in the player's horizontal frame so looking down can't roll the tool.
export function impactPitch(drop: number) {
  const radius = Math.hypot(hoeHead, hoeEdge)
  return -Math.PI / 2 - Math.asin(Math.min(1, Math.max(0, drop / radius))) + Math.atan2(hoeEdge, hoeHead)
}
