import { inPond } from '../world/ground'
import type { Body, Point } from '../world/layout'
import { gap, nearby, walkable } from '../world/navigation'

export const distance = (a: Point, b: Point) => Math.hypot(b.x - a.x, b.z - a.z)
export type Blocker = Point & { radius: number }

// Keep the player's conservative footprint on the dock, at doorways and
// around the shore. Unlike the player, the cat takes the aisles between beds.
export function catGround(x: number, z: number, bodies: readonly Body[], avoid?: Blocker) {
  if (avoid && (x-avoid.x)**2 + (z-avoid.z)**2 < avoid.radius**2) return false
  if (!walkable(x, z, bodies) || inPond(x, z)) return false
  if (x > 8 && x < 31 && z > -5 && z < 18) {
    for (const b of nearby(x, z))
      if (b.kind === 'plot' && gap(x, z, b) < .18**2) return false
  }
  return true
}

export function clear(a: Point, b: Point, bodies: readonly Body[], avoid?: Blocker) {
  const n = Math.max(1, Math.ceil(distance(a, b) / .15))
  for (let i = n; i > 0; i--)
    if (!catGround(a.x + (b.x-a.x)*i/n, a.z + (b.z-a.z)*i/n, bodies, avoid)) return false
  return true
}

type Node = Point & { cost: number; score: number; parent?: Node }
const directions = [
  [0,.5], [.5,0], [0,-.5], [-.5,0], [.5,.5], [.5,-.5], [-.5,.5], [-.5,-.5],
] as const

// Only on a new, occluded destination or a blocked path. Weighted A* favours
// short detours. Bound work on unreachable calls, e.g. a shut pen. The
// returned stack only includes turns with a verified sight line between them.
export function route(start: Point, goal: Point, bodies: readonly Body[], avoid?: Blocker) {
  if (!catGround(goal.x, goal.z, bodies, avoid)) return []
  if (clear(start, goal, bodies, avoid)) return [goal]
  const open: Node[] = [{ x:start.x, z:start.z, cost:0, score:0 }]
  const best = new Map<number, number>([[0, 0]])
  for (let budget = 640; budget && open.length; budget--) {
    const at = open.pop()!
    if (distance(at, goal) < 1 && clear(at, goal, bodies, avoid)) {
      const path = [goal]
      let last = goal
      for (let p = at; p.parent; p = p.parent) {
        // Skip collinear cells without re-sampling the same long corridor.
        const a = p.parent
        const cross = (p.x-a.x)*(last.z-p.z) - (p.z-a.z)*(last.x-p.x)
        if (Math.abs(cross) < 1e-9) continue
        if (!clear(a, last, bodies, avoid)) {
          path.push({ x:p.x, z:p.z })
          last = p
        }
      }
      return path
    }
    for (const [dx, dz] of directions) {
      const x = at.x+dx, z = at.z+dz
      const key = Math.round((x-start.x)*2)*512 + Math.round((z-start.z)*2)
      const cost = at.cost + (dx && dz ? Math.SQRT1_2 : .5)
      if ((best.get(key) ?? Infinity) <= cost) continue
      const next = { x, z, cost, score:cost+1.45*Math.hypot(goal.x-x, goal.z-z), parent:at }
      if (!clear(at, next, bodies, avoid)) continue
      best.set(key, cost)
      let lo = 0, hi = open.length
      while (lo < hi) {
        const mid = (lo+hi) >> 1
        if (open[mid]!.score > next.score) lo = mid+1
        else hi = mid
      }
      open.splice(lo, 0, next)
    }
  }
  return []
}
