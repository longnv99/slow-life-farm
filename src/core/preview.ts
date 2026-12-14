import { preview } from '../config'
import type { InputFrame } from '../input/input'
import { player, type Body } from '../world/layout'
import { travel, type Pose } from '../world/navigation'

export function homePose(): Pose {
  return { x: 0, z: 0, yaw: 0, pitch: player.initialPitch, lift: 0, velocity: 0 }
}

export function move(pose: Pose, input: InputFrame, dt: number, sensitivity: number, gate?: Body): Pose {
  const scale = preview.dragRadiansPerPixel * sensitivity
  const yaw = pose.yaw - input.lookX * scale
  const pitch = Math.max(-player.pitchLimit, Math.min(player.pitchLimit, pose.pitch - input.lookY * scale))
  const distance = (input.run ? player.run : player.speed) * dt
  const dx = input.right * Math.cos(yaw) - input.forward * Math.sin(yaw)
  const dz = -input.forward * Math.cos(yaw) - input.right * Math.sin(yaw)
  const speed = input.jump && !pose.lift ? player.jump : pose.velocity
  const lift = Math.max(0, pose.lift + speed * dt - (player.gravity * dt * dt) / 2)
  return {
    ...travel(pose, dx * distance, dz * distance, gate),
    pitch,
    yaw,
    lift,
    velocity: lift ? speed - player.gravity * dt : 0,
  }
}
