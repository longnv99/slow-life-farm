import { bank, bodies, land, player, type Point } from '../world/layout'
import type { Pose } from '../world/navigation'
import { rod } from './config'

const obstacles = bodies.filter((b) => b.kind === 'stone' || b.kind === 'rope' || b.id === 'dock-light')
const onDeck = (p: Point) => Math.abs(p.x) <= 1.32 && p.z >= land.dockEnd && p.z <= -10.5

export function fishingSpot(p: Pose) {
  if (!p.grounded || p.lift !== p.surface.height) return false
  if (onDeck(p)) return p.z < land.dockEnd + rod.shore
  const shore = bank(p.x, p.z)
  return shore >= 0 && shore <= rod.shore
}

export function along(p: Pose, distance: number, side = 0, out: Point = {x:0,z:0}) {
  const s = Math.sin(p.yaw),
    c = Math.cos(p.yaw)
  out.x = p.x - distance * s + side * c
  out.z = p.z - distance * c - side * s
  return out
}

export function openWater(p: Point) {
  return !onDeck(p) && bank(p.x, p.z) < -land.level - 0.1
}

// The float and the preview use the same ballistic path in world metres.
export function flightTime(distance: number) {
  return 0.71 + distance * 0.041
}
export function arc(p: Pose, distance: number, t: number, out = {x:0,y:0,z:0}) {
  along(p, 1.4 + (distance - 1.4) * t, 0.36 * (1 - t), out)
  out.y = (1 - t) * (land.level + p.lift + player.eye + 0.28 + 4.905 * flightTime(distance) ** 2 * t)
  return out
}

export function clearCast(p: Pose, distance: number, probe: Point = {x:0,z:0}) {
  if (!fishingSpot(p)) return false
  // Require a clear corridor for retrieval as well as a valid landing.
  for (let d = rod.min; d < distance; d += 0.24) if (!openWater(along(p, d, 0, probe))) return false
  if (!openWater(along(p, distance, 0, probe))) return false
  for (const b of obstacles) {
    const dx = b.x - p.x,
      dz = b.z - p.z
    const d = -dx * Math.sin(p.yaw) - dz * Math.cos(p.yaw)
    if (d < 0 || d > distance + 1) continue
    const q = along(p, Math.min(distance, d), 0, probe)
    if (Math.abs(q.x - b.x) < b.w / 2 + 0.12 && Math.abs(q.z - b.z) < b.d / 2 + 0.12) return false
  }
  return true
}
