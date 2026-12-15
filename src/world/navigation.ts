import { bank, bodies, land, player, type Body, type Point } from './layout'
import { groundAt, type Ground, type Surface } from './ground'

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
export const nearby = (x: number, z: number): readonly Body[] => cells.get(key(cell(x), cell(z))) ?? []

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

export type Pose = Point & {
  yaw: number; pitch: number
  vx: number; vz: number; velocity: number; lift: number
  grounded: boolean; surface: Surface
  distance: number; stride: number; nextFoot: 'left' | 'right'
  step: 'left' | 'right' | null; landing: number
}

const minNormalY = Math.cos(player.maxSlope * Math.PI / 180)

function canEnter(surface: Surface, feet: number, grounded: boolean) {
  const rise = surface.height - feet
  if (rise > 1e-9 && (!grounded || rise > player.maxStep + 1e-9 || surface.normal.y < minNormalY))
    return false
  return Math.max(feet, surface.height) + player.height <= surface.ceiling
}

// Resolve one axis at a time so a blocked uphill component leaves the tangent free.
export function traverse(
  { x, z }: Point, dx: number, dz: number, gate: Body | undefined,
  feet: number, grounded: boolean, ground: Ground,
) {
  const steps = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.06))
  let surface = ground(x, z)
  let distance = 0
  for (let i = 0; i < steps; i++) {
    const fromX = x, fromZ = z
    // Axis tests alone would block both halves of a diagonal contour.
    const { normal } = surface
    if (grounded && normal.y < minNormalY && normal.x && normal.z) {
      const dot = (dx * normal.x + dz * normal.z) / steps
      const uphill = Math.min(0, dot) / (normal.x ** 2 + normal.z ** 2)
      const nx = x + dx / steps - uphill * normal.x
      const nz = z + dz / steps - uphill * normal.z
      const next = ground(nx, nz)
      if (walkable(nx, nz, gate) && canEnter(next, feet, true) && feet - next.height <= player.maxStep) {
        distance += Math.hypot(nx - x, nz - z)
        surface = next
        feet = next.height
        x = nx
        z = nz
        continue
      }
    }
    for (let axis = 0; axis < 2; axis++) {
      const nx = axis === 0 ? x + dx / steps : x
      const nz = axis === 1 ? z + dz / steps : z
      if ((nx === x && nz === z) || !walkable(nx, nz, gate)) continue
      const next = ground(nx, nz)
      if (!canEnter(next, feet, grounded)) continue
      x = nx
      z = nz
      surface = next
      if (feet - surface.height > player.maxStep + 1e-9) grounded = false
      if (grounded) feet = surface.height
    }
    if (grounded) distance += Math.hypot(x - fromX, z - fromZ)
  }
  return { x, z, surface, distance, feet, grounded }
}

export function travel(start: Point, dx: number, dz: number, gate?: Body) {
  const { x, z } = traverse(start, dx, dz, gate, groundAt(start.x, start.z).height, true, groundAt)
  return { x, z }
}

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
