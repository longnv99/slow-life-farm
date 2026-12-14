import { preview } from '../config'
import type { InputFrame } from '../input/input'

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(n, max))

export type Pose = { x: number, z: number, yaw: number, pitch: number }

export function homePose(): Pose {
  return { x: 0, z: 0, yaw: 0, pitch: preview.initialPitch }
}

export function move(pose: Pose, input: InputFrame, dt: number, sensitivity: number): Pose {
  const scale = preview.dragRadiansPerPixel * sensitivity
  const yaw = clamp(pose.yaw - input.lookX * scale, -preview.yawLimit, preview.yawLimit)
  const pitch = clamp(pose.pitch - input.lookY * scale, -preview.pitchLimit, preview.pitchLimit)
  const distance = preview.speed * dt
  const dx = input.right * Math.cos(yaw) - input.forward * Math.sin(yaw)
  const dz = -input.forward * Math.cos(yaw) - input.right * Math.sin(yaw)
  return {
    x: clamp(pose.x + dx * distance, -preview.lateralLimit, preview.lateralLimit),
    z: clamp(pose.z + dz * distance, -preview.forwardLimit, preview.backLimit),
    pitch, yaw,
  }
}
