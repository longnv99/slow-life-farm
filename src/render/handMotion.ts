import type { FarmSession } from '../farm/session'
import { RodMotion } from './fishingRig'
import { Pour } from './wateringRig'
import { HoeStroke } from './hoeRig'
import { player } from '../world/layout'
import type { Pose } from '../world/navigation'

const clamp = (x: number, limit = 1) => Math.max(-limit, Math.min(limit, x))
const ease = (x: number) => x * x * (3 - 2 * x)
const damp = (x: number, target: number, rate: number, dt: number) =>
  x + (target - x) * (1 - Math.exp(-rate * dt))

// Render-only. No input sampling, ray selection, gameplay events or ownership
// of the selected slot. Keep the old socket until it is below the frame.
export class HandMotion {
  generation = 0
  reaching = 0
  slot = 0
  lower = 0
  closing = 1
  walk = 0
  run = 0
  swing = 0
  lift = 0
  sway = 0
  nod = 0
  tuck = 0
  idle = 0
  hoe = new HoeStroke()
  pour = new Pour()
  action = 0
  rod = new RodMotion()
  pendulum = 0
  private angularSpeed = 0
  private speed = 0
  private cue = 0
  private travel = 0
  private lastYaw = 0
  private lastPitch = 0
  private impact = 0
  private elapsed = 0
  private fresh = true

  reset(slot: number) {
    Object.assign(this, new HandMotion(), { generation: this.generation + 1 })
    this.slot = slot
  }

  frame(
    pose: Pose,
    yaw: number,
    pitch: number,
    slot: number,
    dt: number,
    landing: number,
    proximity: number,
    steady: boolean,
    session: FarmSession,
    breath: number,
    collecting = false,
  ) {
    dt = Math.min(dt, 1 / 12)
    const f = session.fishing
    if (this.fresh) {
      this.lastYaw = yaw
      this.lastPitch = pitch
      this.tuck = proximity
      this.fresh = false
    }
    const swapping = this.slot !== slot
    this.travel = Math.min(1, Math.max(0, this.travel + (swapping ? dt / 0.175 : -dt / 0.235)))
    if (this.travel === 1) this.slot = slot
    this.lower = ease(this.travel)
    this.closing = 1 - ease(Math.min(1, Math.max(0, (this.travel - 0.29) / 0.6)))
    this.tuck = damp(this.tuck, proximity, proximity > this.tuck ? 20 : 10, dt)
    const delta = yaw - this.lastYaw
    const dx = Math.atan2(Math.sin(delta), Math.cos(delta)),
      dy = pitch - this.lastPitch
    this.lastYaw = yaw
    this.lastPitch = pitch
    // Only presentation cues and the fishing FSM raise a hand.
    // Interrupting the carry never repeats an action or samples a button.
    if (session.careSound && (slot === 0 || slot === 4)) this.cue = 0.42
    this.cue = Math.max(0, this.cue - dt)
    const effect = session.effect
    const age = effect ? session.time - effect.start : Infinity
    this.hoe.frame(effect, age, this.slot === 1 && slot === 1, this.lower, dt)
    this.pour.frame(effect, age, this.slot === 3 && slot === 3, this.lower, dt)
    const farm =
      effect &&
      age < 0.8 &&
      ((slot === 2 && (effect.action === 'sow' || effect.action === 'feed')) ||
        (slot === 4 && effect.action === 'pick'))
    const gesture = session.fixtures.gesture
    const world = this.slot === 0 && ((gesture && !session.fixtures.preview) || session.fixtures.drink?.kind || session.serving)
    this.reaching = damp(this.reaching, world ? 1 : 0, world ? 48 : 14, dt)
    if (this.reaching > .99) this.reaching = 1
    if (this.reaching < .001) this.reaching = 0
    const usingRod = slot === 5 && f.locked
    const active = (gesture && session.time - gesture.start < .23) || !!session.fixtures.drink?.kind || !!session.fixtures.preview ||
      usingRod || collecting || (this.cue > 0 && (slot === 0 || slot === 4)) || (farm && age < (slot === 4 ? .79 : .57))
    const target = active && slot === this.slot ? 1 : 0
    this.action = damp(this.action, target, target ? 17 : 11, dt)
    if (this.action < 1e-5) this.action = 0
    if (this.slot === 1) this.action = this.hoe.weight
    if (this.slot === 3) this.action = this.pour.lift
    this.rod.frame(f, dt, steady, this.slot === 5, yaw, this.lower === 0 && slot === 5)

    if (steady) {
      this.pendulum = this.angularSpeed = this.speed = 0
      this.sway = this.nod = this.walk = this.run = this.swing = this.lift = this.impact = this.idle = 0
      return
    }

    const speed = pose.grounded && !f.locked ? Math.hypot(pose.vx, pose.vz) : 0
    this.walk = damp(this.walk, Math.min(1, speed / player.speed), 12, dt)
    this.run = damp(this.run, Math.max(0, (speed - player.speed) / (player.run - player.speed)), 9, dt)
    // nextFoot flips when stride wraps. A half cycle per actual step.
    const swing = (pose.nextFoot === 'left' ? 1 : -1) * Math.cos(pose.stride * Math.PI)
    this.swing = damp(this.swing, swing * this.walk, 22, dt)
    // Damped pendulum driven by forward acceleration and the carrying arm.
    // Smaller internal steps keep a missed display frame from kicking the load.
    const forward = -pose.vx * Math.sin(yaw) - pose.vz * Math.cos(yaw)
    const acceleration = clamp((forward - this.speed) / Math.max(dt, 1 / 240), 14)
    this.speed = forward
    const side = this.slot === 4 ? -1 : 1
    const force = (side * this.swing * 5.2 + acceleration * 0.5) * (this.slot === 3 ? 0.58 : 1)
    for (let left = dt; left > 0; left -= 1 / 120) {
      const step = Math.min(1 / 120, left)
      this.angularSpeed += (force - 46 * Math.sin(this.pendulum) - 6 * this.angularSpeed) * step
      this.pendulum = clamp(this.pendulum + this.angularSpeed * step, 0.2)
    }
    this.idle = damp(this.idle, breath * (1 - .72 * this.action), 10, dt)
    const rate = Math.max(dt, 1 / 240)
    this.sway = damp(this.sway, f.locked ? 0 : clamp(dx / rate, 5) * 0.0045, 12, dt)
    this.nod = damp(this.nod, f.locked ? 0 : -clamp(dy / rate, 5) * 0.0034, 12, dt)
    if (landing) {
      this.elapsed = 0
      this.impact = Math.min(1, landing / player.jump)
    }
    this.elapsed += dt
    const t = this.elapsed / 0.32
    const recoil = t < 1 ? this.impact * Math.sin(t * 2 * Math.PI) * (1 - t) ** 2 : 0
    const air = pose.grounded ? 0 : 0.012 - 0.031 * clamp(pose.velocity / player.jump)
    this.lift = damp(this.lift, air - .069 * recoil, 24, dt)
  }
}
