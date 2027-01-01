import { CurtainPanel } from './cabin'
import { player, type Body } from './layout'
import type { Pose } from './navigation'

const rad = Math.PI / 180
export const aim = { mouse: 2 * rad, touch: 4 * rad, hysteresis: .35 * rad }
const epsilon = 1e-9
const clamp = (x: number, min: number, max: number) => Math.max(min, Math.min(max, x))

// Direction is normalized. All proxies, including unlabelled walls, block sight.
function entry(p: Pose, b: Body, dx: number, dy: number, dz: number) {
  const c = b.yaw ? Math.cos(b.yaw) : 1, s = b.yaw ? Math.sin(b.yaw) : 0
  const x = c*(b.x-p.x) - s*(b.z-p.z), z = s*(b.x-p.x) + c*(b.z-p.z)
  const y = (b.base ?? 0) - player.eye - p.lift
  const localX = c*dx - s*dz
  dz = s*dx + c*dz
  dx = localX
  const w = b.w / 2, d = b.d / 2
  let near = 0, far = player.reach + epsilon
  if (Math.abs(dx) < epsilon) {
    if (Math.abs(x) > w) return Infinity
  } else {
    near = Math.max(near, (x - Math.sign(dx) * w) / dx)
    far = Math.min(far, (x + Math.sign(dx) * w) / dx)
  }
  if (Math.abs(dy) < epsilon) {
    if (y > 0 || y + b.h < 0) return Infinity
  } else {
    near = Math.max(near, (dy > 0 ? y : y + b.h) / dy)
    far = Math.min(far, (dy > 0 ? y + b.h : y) / dy)
  }
  if (Math.abs(dz) < epsilon) {
    if (Math.abs(z) > d) return Infinity
  } else {
    near = Math.max(near, (z - Math.sign(dz) * d) / dz)
    far = Math.min(far, (z + Math.sign(dz) * d) / dz)
  }
  return near <= far + epsilon ? near : Infinity
}

// The placement reticle may snap away from the central ray. Check that
// exact point against the same oriented surfaces used by the picker.
export function clearPlacement(p: Pose, target: Body, fixed: readonly Body[], moving: readonly Body[], held: Body) {
  const x = target.x - p.x, y = (target.base ?? 0) + target.h/2 - player.eye - p.lift, z = target.z - p.z
  const r = Math.hypot(x, y, z)
  for (const b of fixed) if (entry(p, b, x/r, y/r, z/r) < r) return false
  for (const b of moving) if (b !== held && entry(p, b, x/r, y/r, z/r) < r) return false
  return true
}

export type Preference = (body: Body) => boolean

// Scratch space belongs to one interaction. No candidate arrays or hit objects per tick.
export class TargetPicker {
  private close: Body[] = []
  private point = { x: 0, y: 0, z: 0 }

  private add(p: Pose, b: Body) {
    const radius = b.yaw ? (b.w + b.d) / 2 : 0
    const x = Math.max(0, Math.abs(b.x - p.x) - (radius || b.w / 2))
    const z = Math.max(0, Math.abs(b.z - p.z) - (radius || b.d / 2))
    const y = Math.max(0, player.eye + p.lift - b.h - (b.base ?? 0))
    if (x*x + y*y + z*z <= player.reach ** 2 + epsilon) this.close.push(b)
  }

  private first(p: Pose, dx: number, dy: number, dz: number) {
    let best: Body | undefined, distance = Infinity
    for (const b of this.close) {
      const t = entry(p, b, dx, dy, dz)
      if (t === Infinity) continue
      if (b instanceof CurtainPanel && !b.covers(p.x + dx*t, player.eye + p.lift + dy*t)) continue
      if (!best || t < distance - epsilon || (Math.abs(t - distance) <= epsilon &&
          (!!best.label !== !!b.label ? !b.label : b.id < best.id))) {
        distance = t
        best = b
      }
    }
    return best
  }

  // Project points along the ray onto the box. At minimum angular error the
  // residual (t * direction - point) is perpendicular to point, or reach binds.
  private closest(p: Pose, b: Body, dx: number, dy: number, dz: number, limit: number) {
    const c = b.yaw ? Math.cos(b.yaw) : 1, s = b.yaw ? Math.sin(b.yaw) : 0
    const x = c*(b.x-p.x) - s*(b.z-p.z), z = s*(b.x-p.x) + c*(b.z-p.z)
    const y = (b.base ?? 0) - player.eye - p.lift
    const localX = c*dx - s*dz
    dz = s*dx + c*dz
    dx = localX
    const w = b.w / 2, d = b.d / 2
    let lo = 0, hi = player.reach / Math.cos(limit)
    const v = this.point
    for (let i = 0; i < 22; i++) {
      const t = (lo + hi) / 2
      v.x = clamp(t * dx, x - w, x + w)
      v.y = clamp(t * dy, y, y + b.h)
      v.z = clamp(t * dz, z - d, z + d)
      const r2 = v.x*v.x + v.y*v.y + v.z*v.z
      if (r2 > player.reach ** 2 || t * (dx*v.x + dy*v.y + dz*v.z) >= r2) hi = t
      else lo = t
    }
    v.x = clamp(lo * dx, x - w, x + w)
    v.y = clamp(lo * dy, y, y + b.h)
    v.z = clamp(lo * dz, z - d, z + d)
    const worldX = c*v.x + s*v.z
    v.z = c*v.z - s*v.x
    v.x = worldX
    return Math.hypot(v.x, v.y, v.z)
  }

  pick(p: Pose, fixed: readonly Body[], dynamic: readonly Body[], touch = false,
    previous?: string, preferred?: Preference, locked?: string) {
    const dx = -Math.sin(p.yaw) * Math.cos(p.pitch), dy = Math.sin(p.pitch)
    const dz = -Math.cos(p.yaw) * Math.cos(p.pitch)
    this.close.length = 0
    for (const b of fixed) {
      this.add(p,b)
      // An overhanging part may be within reach while its post is not.
      if (b.aimPart) this.add(p,b.aimPart)
    }
    for (const b of dynamic) this.add(p,b)
    const hit = this.first(p, dx, dy, dz)
    if (hit) return hit.label && (!locked || locked === hit.id) ? hit : undefined

    const limit = touch ? aim.touch : aim.mouse
    let best: Body | undefined, score = Infinity, distance = Infinity
    for (const b of this.close) {
      if (!b.label || (locked && b.id !== locked)) continue
      const r = this.closest(p, b, dx, dy, dz, limit)
      if (r > player.reach + epsilon || r < epsilon) continue
      const { x, y, z } = this.point
      const cos = (x*dx + y*dy + z*dz) / r
      if (cos < Math.cos(limit) - epsilon) continue
      if (this.first(p, x/r, y/r, z/r) !== b) continue
      // A useful tool wins only among visible misses. Never enlarge the cone.
      const rank = (preferred && !preferred(b) ? 1 : 0) + Math.acos(Math.min(1, cos))
        - (previous === b.id ? aim.hysteresis : 0)
      if (!best || rank < score - epsilon || (Math.abs(rank - score) <= epsilon &&
          (r < distance - epsilon || (Math.abs(r - distance) <= epsilon && b.id < best.id)))) {
        best = b
        score = rank
        distance = r
      }
    }
    return best
  }
}
