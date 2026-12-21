import { cameraMotion as config } from '../config'
import type { Fishing } from '../fishing/fishing'
import type { InputFrame } from '../input/input'
import { land, player } from '../world/layout'
import type { Pose } from '../world/navigation'
import { lookPitch, lookYaw } from './preview'

export type CameraOptions = { reductions?: { camera: boolean }; steady: boolean; fov: number; dynamicFov: boolean }

// The existing float guide belongs to aim. Apply once per fixed tick, before the FSM.
export function guideAim(p: Pose, line: Fishing) {
  if (!line.locked || line.phase === 'Caught') return
  if (line.phase !== 'Charging')
    p.yaw = Math.max(line.origin.yaw - 0.23, Math.min(line.origin.yaw + 0.23, p.yaw))
  const follow = line.phase === 'Charging' ? line.cast : Math.max(3, line.distance)
  const pitch = -Math.atan2(1.87, follow)
  const target = Math.min(pitch + 0.13, Math.max(pitch - 0.12, p.pitch))
  p.pitch = Math.abs(target - p.pitch) < 0.0005 ? target : p.pitch + (target - p.pitch) * 0.16
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t
const neutral = { x: 0, y: 0, z: 0, sprint: 0, breath: 0 }

// Two tick samples and one display pose, reused without changing navigation or ray origins.
export class EyeMotion {
  private from = { ...neutral }
  private to = { ...neutral }
  private stair = 0
  private impact = 0
  private age = 0
  private idle = 0
  private eye = { x: 0, y: 0, z: 0, pitch: 0, yaw: 0, fov: player.fov, breath: 0 }

  reset() {
    Object.assign(this.from, neutral)
    Object.assign(this.to, neutral)
    this.stair = this.impact = this.age = this.idle = 0
  }

  step(before: Pose, p: Pose, dt: number, disabled: boolean) {
    if (disabled) {
      this.reset()
      return
    }
    const a = this.from, b = this.to
    Object.assign(a, b)
    const speed = Math.hypot(p.vx, p.vz)
    const walking = p.grounded ? Math.min(1, speed / player.speed) : 0
    const sprint = Math.max(0, (speed - player.speed) / (player.run - player.speed))
    b.sprint = mix(a.sprint, sprint, 1 - Math.exp(-dt * config.fovDecay))
    if (b.sprint < 0.0001) b.sprint = 0

    // Oppose horizontal acceleration, including turns. Bound sudden collision impulses.
    const dx = before.vx - p.vx, dz = before.vz - p.vz
    const scale = config.sway / Math.max(player.acceleration * dt, Math.hypot(dx, dz))
    const follow = 1 - Math.exp(-dt * config.swayDecay)
    b.x = mix(a.x, dx * scale, follow) * walking
    b.z = mix(a.z, dz * scale, follow) * walking

    if (before.grounded && p.grounded) this.stair += before.lift - p.lift
    this.stair = Math.max(-player.maxStep, Math.min(player.maxStep, this.stair)) *
      Math.exp(-dt * config.stepDecay)
    if (Math.abs(this.stair) < 0.00001) this.stair = 0
    if (p.landing) {
      this.impact = config.landingDepth * Math.min(1, p.landing / player.jump)
      this.age = 0
    }
    this.age += dt
    const t = this.age / config.landingSeconds
    const dip = t < 1 ? this.impact * Math.sin(Math.PI * t) ** 2 : 0
    b.y = this.stair - dip - config.bob * walking * Math.cos(p.stride * 2 * Math.PI)
    // Resting breath moves only the equipped grip. The view and mirror stay still.
    this.idle = p.grounded && !speed ? this.idle + dt : 0
    b.breath = config.breath * Math.sin(this.idle * 1.6)
  }

  frame(previous: Pose, p: Pose, alpha: number, input: Pick<InputFrame, 'lookX' | 'lookY'>,
    sensitivity: number, options: CameraOptions, line: Fishing, time: number, paused: boolean) {
    const eye = this.eye
    const off = paused || options.steady || line.locked
    const still = off || options.reductions?.camera
    const a = still ? neutral : this.from, b = still ? neutral : this.to
    // Even the longest PA-01 tick plus sway and the near plane fit inside the player radius.
    eye.x = mix(previous.x, p.x, alpha) + mix(a.x, b.x, alpha)
    eye.z = mix(previous.z, p.z, alpha) + mix(a.z, b.z, alpha)
    const y = player.eye + land.level + mix(previous.lift, p.lift, alpha) + mix(a.y, b.y, alpha)
    const ceiling = Math.min(previous.surface.ceiling, p.surface.ceiling)
    eye.y = Math.min(y, land.level + ceiling - config.clearance)
    eye.breath = off ? 0 : mix(this.from.breath, this.to.breath, alpha)
    eye.fov = options.dynamicFov
      ? Math.min(config.maxFov, options.fov + config.sprintDegrees * (off ? 0 : mix(this.from.sprint, this.to.sprint, alpha)))
      : options.fov
    // No angular interpolation or extrapolation. Pending deltas are read-only between ticks.
    const preview = !paused && !line.locked
    eye.yaw = preview ? lookYaw(p.yaw, input.lookX, sensitivity) : p.yaw
    eye.pitch = preview ? lookPitch(p.pitch, input.lookY, sensitivity) : p.pitch
    if (!paused && !options.steady && !options.reductions?.camera) {
      const shake = line.phase === 'Reeling' ? line.surge : line.phase === 'Bite' ? Math.exp(-line.elapsed * 6) : 0
      eye.pitch += shake * 0.005 * Math.sin(time * 24)
    }
    return eye
  }
}

// Limit the entire near rectangle, including corners on ultrawide screens.
export function nearPlane(fov: number, aspect: number) {
  const halfHeight = Math.tan(fov * Math.PI / 360)
  return Math.min(config.near, config.clearance / Math.hypot(1, halfHeight, halfHeight * aspect))
}
