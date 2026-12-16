import { preview } from '../config'
import type { InputFrame } from '../input/input'
import { player } from '../world/layout'
import { groundAt, type Ground } from '../world/ground'
import { traverse, type Obstacles, type Pose } from '../world/navigation'

export function homePose(): Pose {
  return {
    x: 0, z: 0, yaw: 0, pitch: player.initialPitch,
    vx: 0, vz: 0, lift: 0, velocity: 0, grounded: true, surface: groundAt(0, 0),
    distance: 0, stride: 0, nextFoot: 'left', step: null, landing: 0,
  }
}

// Cancel planar momentum and transient cues, preserving an airborne trajectory across pause.
export function stop(pose: Pose): Pose {
  return { ...pose, vx: 0, vz: 0, stride: 0, step: null, landing: 0 }
}

export function lookYaw(yaw: number, dx: number, sensitivity: number) {
  return yaw - dx * (preview.dragRadiansPerPixel * sensitivity)
}

export function lookPitch(pitch: number, dy: number, sensitivity: number) {
  const next = pitch - dy * (preview.dragRadiansPerPixel * sensitivity)
  return Math.max(-player.pitchLimit, Math.min(player.pitchLimit, next))
}

export function move(
  pose: Pose, input: InputFrame, dt: number, sensitivity: number, gate?: Obstacles, ground: Ground = groundAt,
): Pose {
  const yaw = lookYaw(pose.yaw, input.lookX, sensitivity)
  const pitch = lookPitch(pose.pitch, input.lookY, sensitivity)
  const speed = input.run ? player.run : player.speed
  const sin = Math.sin(yaw), cos = Math.cos(yaw)
  const tx = (input.right * cos - input.forward * sin) * speed || 0
  const tz = (-input.forward * cos - input.right * sin) * speed || 0
  const change = Math.hypot(tx - pose.vx, tz - pose.vz)
  const current = Math.hypot(pose.vx, pose.vz)
  const braking = current > player.speed + 1e-9 ? player.runBraking : player.braking
  const slowing = tx * pose.vx + tz * pose.vz < current * current - 1e-9
  const limit = (slowing ? braking : player.acceleration) * dt
  // Limit the whole vector, including diagonal sticks. Snap exactly at the target.
  const reached = change <= limit + 1e-9
  const vx = reached ? tx : pose.vx + (tx - pose.vx) * limit / change
  const vz = reached ? tz : pose.vz + (tz - pose.vz) * limit / change
  const jump = input.jump && pose.grounded
  const path = traverse(pose, vx * dt, vz * dt, gate, pose.lift, pose.grounded && !jump, ground)
  const { x, z, surface, distance } = path
  let { grounded, feet: lift } = path
  let velocity = jump ? player.jump : pose.velocity
  let landing = 0
  if (!grounded) {
    lift += velocity * dt - player.gravity * dt * dt / 2
    velocity -= player.gravity * dt
    if (lift + player.height >= surface.ceiling) {
      lift = surface.ceiling - player.height
      velocity = Math.min(velocity, 0)
    }
    if (lift <= surface.height && velocity <= 0) {
      lift = surface.height
      grounded = true
      landing = -velocity
      velocity = 0
    }
  }
  const blend = Math.max(0, (Math.hypot(vx, vz) - player.speed) / (player.run - player.speed))
  const length = player.walkStride + blend * (player.runStride - player.walkStride)
  const stride = grounded && !landing ? pose.stride + distance / length : 0
  const step = stride >= 1 ? pose.nextFoot : null
  return {
    x, z, yaw, pitch, surface, grounded, lift, velocity, landing,
    vx: Math.abs(x - pose.x - vx * dt) < 1e-9 ? vx : (x - pose.x) / dt,
    vz: Math.abs(z - pose.z - vz * dt) < 1e-9 ? vz : (z - pose.z) / dt,
    distance: pose.distance + distance, step, stride: stride % 1,
    nextFoot: step === 'left' ? 'right' : step === 'right' ? 'left' : pose.nextFoot,
  }
}
