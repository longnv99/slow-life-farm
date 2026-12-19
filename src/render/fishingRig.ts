import type { Fishing } from '../fishing/fishing'
import { rod } from '../fishing/config'

export function ease(t: number) {
  t = Math.max(0, Math.min(1, t))
  return t * t * (3 - 2 * t)
}

const pulse = (age: number, peak: number, end: number) =>
  ease(age / peak) * (1 - ease((age - peak) / (end - peak)))

// Visual response only. Angle, load and the spool are sampled before solving
// the right wrist. The mirrored hand is constrained after the crank turns.
export class RodMotion {
  pitch = 0
  yaw = 0
  roll = 0
  release = 0
  lift = 0
  extension = 0
  offset = 0
  bend = 0
  load = 0
  turn = 0
  private snapped = false
  private speed = 0
  private reach = 0
  private bracing = 0
  get brace() { return ease(this.bracing) }
  get contact() { return ease(this.reach) }

  frame(f: Fishing, dt: number, steady: boolean, equipped: boolean, yaw: number, seated = true) {
    if (!equipped) {
      this.bracing = this.reach = this.speed = this.turn = this.offset = 0
      this.release = this.pitch = this.yaw = this.roll = this.lift = this.extension = this.bend = this.load = 0
      return
    }
    const age = f.elapsed
    const cast = f.phase === 'Casting'
    const reel = f.phase === 'Reeling'
    const bite = f.phase === 'Bite'
    const waiting = f.phase === 'Waiting'
    const charge = (f.cast - rod.min) / (rod.max - rod.min)
    const windup = (0.28 + 0.53 * charge) * (f.phase === 'Charging' ? 1 : cast ? 1 - ease(age / .145) : 0)
    // A second grip behind the cork takes some load during the backswing.
    // A short tap only starts the reach. A cancelled cast lets go in place.
    const backing = f.phase === 'Charging' || (cast && age < .09)
    this.bracing = Math.min(1, Math.max(0, this.bracing + dt * (backing ? 3.6 : -4.8)))
    const send = cast ? pulse(age, .19, .63) : 0
    const strike = reel ? pulse(age, .115, .5) : 0
    const tug = bite ? pulse(age, .09, .45) : 0
    const surge = reel ? f.surge : 0
    const side = reel ? f.side : 0
    const tension = reel ? f.tension / 100 : 0
    if (f.phase !== 'Failed') this.snapped = reel && f.high > 0
    const recovery = f.phase === 'Failed' && this.snapped ? pulse(age, .075, .36) : 0
    const effort = reel ? tension * (.85 + .15 * f.force / 100) + .17 * surge : bite ? .28 + .2 * tug : 0
    const response = 1 - Math.exp(-dt * 22)
    const open = cast ? pulse(age, .39, .89) : 0
    this.release += (open - this.release) * response
    this.load += (effort - this.load) * response
    const settle = steady ? 0 : cast ? .092 * Math.sin(26 * age) * Math.exp(-5 * age)
      : waiting ? .012 * Math.sin(age * 1.9) : 0
    // Keep the hook set and the load visible with camera motion disabled.
    const rise = windup + .34 * strike + .15 * recovery - .38 * send - .11 * tug + settle
    const follow = 1 - Math.exp(-dt * (cast || reel || bite ? 32 : 15))
    this.pitch += (rise + .17 * this.load - .09 * surge - .09 - this.pitch) * follow
    this.yaw += (.13 * side - .22 * windup + .055 * send - this.yaw) * response
    const crank = steady || !reel ? 0 : .026 * Math.sin(this.turn) * this.load
    this.roll += (-.08 * side + .12 * windup - .07 * surge + crank - this.roll) * response
    this.lift += (.047 * rise - .024 * this.load - this.lift) * response
    this.extension += (.115 * windup - .08 * send + .055 * strike - .027 * surge - this.extension) * response
    // As the fish comes in, clear the float even at the top of the crank.
    // The aim guide allows a small yaw offset. Compensate with the arm only.
    const near = reel || bite || waiting ? ease((5.8 - f.distance) / 4) : 0
    const delta = f.origin ? yaw - f.origin.yaw : 0
    const bearing = Math.atan2(Math.sin(delta), Math.cos(delta)) + side / Math.max(2, f.distance)
    const shift = Math.min(.162, .126 * near + Math.max(0, bearing) * .34)
    this.offset += ((reel || bite || waiting ? shift : 0) - this.offset) * (1 - Math.exp(-dt * 10))
    const flex = .045 + .85 * this.load + .14 * surge + .18 * strike + .13 * windup
      + (cast ? -.42 * pulse(age, .11, .21) + .39 * pulse(age, .24, .47) : 0)
    this.bend += (flex - this.bend) * follow
    const approach = this.reach
    this.reach = Math.min(1, Math.max(0, this.reach + (bite || reel ? 1 : -1) * dt / .38))
    // A fast hook can arrive before the supporting fingers are closed.
    // No freewheeling on release or while an input is interrupted.
    if (reel && f.winding && seated && this.reach === 1 && !this.bracing) {
      const rate = 11.6 - 3 * this.load - 1.8 * surge
      // Only integrate time after the fingers have seated, even on a long
      // display frame. Use the integral of the exponential approach to speed.
      const active = Math.max(0, dt - (1 - approach) * .38)
      const dv = (rate - this.speed) * (1 - Math.exp(-active * 23))
      this.turn += active * rate - dv / 23
      this.speed += dv
    } else this.speed = 0
  }
}
