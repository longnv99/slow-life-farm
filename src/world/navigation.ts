import { bank, bodies, land, player, type Body, type Point } from './layout'

const cells = new Map<number, Body[]>()
const cell = (n: number) => Math.floor(n / 5)
const key = (x: number, z: number) => x * 1000 + z
for (const b of bodies) {
  const dx = b.w / 2 + player.reach,
    dz = b.d / 2 + player.reach
  for (let i = cell(b.x - dx); i <= cell(b.x + dx); i++)
    for (let j = cell(b.z - dz); j <= cell(b.z + dz); j++) {
      const k = key(i, j)
      if (!cells.has(k)) cells.set(k, [])
      cells.get(k)!.push(b)
    }
}
const nearby = (x: number, z: number) => cells.get(key(cell(x), cell(z))) ?? []

export function walkable(x: number, z: number, gate?: Body) {
  const r = player.radius
  if (gate && Math.abs(x - gate.x) < gate.w / 2 + r && Math.abs(z - gate.z) < gate.d / 2 + r) return false
  if (Math.max(Math.abs(x), Math.abs(z)) > land.half - r) return false
  const onDock = Math.abs(x) <= 1.29 - r && z >= land.dockEnd + r
  if (!onDock && bank(x, z) < r + 0.18) return false
  for (const b of nearby(x, z)) {
    if (b.kind === 'plot') continue
    const dx = Math.max(0, Math.abs(x - b.x) - b.w / 2)
    const dz = Math.max(0, Math.abs(z - b.z) - b.d / 2)
    if (dx * dx + dz * dz < r * r) return false
  }
  return true
}

// Slide along obstacles. Bound each substep even for long synthetic time steps.
export function travel({ x, z }: Point, dx: number, dz: number, gate?: Body) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.06))
  for (let i = 0; i < steps; i++) {
    if (walkable(x + dx / steps, z, gate)) x += dx / steps
    if (walkable(x, z + dz / steps, gate)) z += dz / steps
  }
  return { x, z }
}

export type Pose = Point & { yaw: number; pitch: number; lift: number; velocity: number }

// Ray against finite slabs, including solid occluders without an action.
export function targetAt(pose: Pose, dynamic: Body[] = []) {
  const { x, z, yaw, pitch, lift } = pose
  const origin = [x, player.eye + lift, z]
  const dir = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)]
  let nearest: Body | undefined
  let limit: number = player.reach
  for (const b of dynamic.length ? nearby(x, z).concat(dynamic) : nearby(x, z)) {
    const center = [b.x, b.h / 2, b.z],
      extent = [b.w / 2, b.h / 2, b.d / 2]
    let enter = 0,
      exit = limit
    for (let i = 0; i < 3; i++) {
      const delta = center[i]! - origin[i]!,
        half = extent[i]!,
        v = dir[i]!
      if (Math.abs(v) < 1e-8) {
        if (Math.abs(delta) > half) exit = -1
      } else {
        const a = (delta - half) / v,
          end = (delta + half) / v
        enter = Math.max(enter, Math.min(a, end))
        exit = Math.min(exit, Math.max(a, end))
      }
    }
    if (enter <= exit) {
      limit = enter
      nearest = b
    }
  }
  return nearest?.label ? nearest : undefined
}
