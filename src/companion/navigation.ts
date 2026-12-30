import { entry, picture } from '../world/cabin'
import { inPond } from '../world/ground'
import type { Panel } from '../world/fixtures'
import { buildings, meadowFence, player, type Body, type Point } from '../world/layout'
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

// The endpoints are checked separately. Project a corner (relative to
// the start) onto the open segment and compare squared perpendicular distances.
function clips(x: number, z: number, dx: number, dz: number, length2: number, radius: number) {
  const along = x*dx + z*dz
  if (along <= 0 || along >= length2) return false
  const cross = x*dz - z*dx
  return cross*cross < radius*radius*length2
}

function grazes(a: Point, dx: number, dz: number, length2: number, body: Body) {
  const r = body.kind === 'plot' ? .18 : player.radius
  const w = body.w/2, d = body.d/2
  let x = body.x-a.x, z = body.z-a.z
  // Same local frame as gap(), including a partially opened door.
  if (body.yaw) {
    const c = Math.cos(body.yaw), s = Math.sin(body.yaw)
    const u = x*c-z*s, du = dx*c-dz*s
    z = x*s+z*c
    dz = dx*s+dz*c
    x = u
    dx = du
  }
  if (Math.abs(x-dx/2) >= w+r+Math.abs(dx)/2 || Math.abs(z-dz/2) >= d+r+Math.abs(dz)/2) return false
  return clips(x-w, z-d, dx, dz, length2, r) || clips(x+w, z-d, dx, dz, length2, r) ||
    clips(x-w, z+d, dx, dz, length2, r) || clips(x+w, z+d, dx, dz, length2, r)
}

export function clear(a: Point, b: Point, bodies: readonly Body[], avoid?: Blocker) {
  const dx = b.x-a.x, dz = b.z-a.z, length2 = dx*dx + dz*dz
  if (avoid && clips(avoid.x-a.x, avoid.z-a.z, dx, dz, length2, avoid.radius)) return false
  // Spacing below the smallest radius catches crossings of the solid
  // rectangles. Shallow grazes between samples can only be at their corners.
  const n = Math.max(1, Math.ceil(Math.sqrt(length2) / .15))
  let checked: readonly Body[] | undefined
  for (let i = n; i > 0; i--) {
    const x = a.x + dx*i/n, z = a.z + dz*i/n
    if (!catGround(x, z, bodies, avoid)) return false
    const cell = nearby(x, z)
    if (cell === checked) continue
    checked = cell
    for (const body of cell) if (grazes(a, dx, dz, length2, body)) return false
  }
  for (const body of bodies) if (grazes(a, dx, dz, length2, body)) return false
  return true
}

type Step = Point & { parent?: Step }
type Node = Step & { cost: number; score: number }
const directions = [
  [0,.5], [.5,0], [0,-.5], [-.5,0], [.5,.5], [.5,-.5], [-.5,.5], [-.5,-.5],
] as const

function turns(at: Step, goal: Point, bodies: readonly Body[], avoid?: Blocker) {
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

// A stalled leaf stays in the collision set. Search its immediate vicinity
// at finer spacing than the farm grid, stopping beyond the remaining arc.
export function escapePanel(start: Point, panel: Panel, bodies: readonly Body[], avoid: Blocker) {
  // A gap narrower than one grid cell may fall between two rows. Follow
  // its centreline past the free end of the cabin door before the grid search.
  const lane = panel.escapeLaneZ
  if (lane !== undefined) {
    const bend = { x:start.x, z:lane }
    if (clear(start, bend, bodies, avoid)) {
      const exit = { ...bend }
      const steps = Math.ceil(panel.body.w / .1)
      for (let i = 0; i < steps; i++) {
        exit.x -= .1
        if (!catGround(exit.x, exit.z, bodies, avoid)) break
        if (distance(avoid, exit) > .62 && panel.clearExit(exit)) {
          if (clear(bend, exit, bodies, avoid)) return [exit, bend]
          break
        }
      }
    }
  }
  const queue: Step[] = [{ x:start.x, z:start.z }]
  const seen = new Set<number>([0])
  for (let i = 0; i < queue.length && i < 144; i++) {
    const at = queue[i]!
    for (const [dx,dz] of directions) {
      const x = at.x + dx*.4, z = at.z + dz*.4 // 20 cm
      const key = Math.round((x-start.x)*5)*512 + Math.round((z-start.z)*5)
      if (seen.has(key)) continue
      const p = { x, z }
      if (!clear(at, p, bodies, avoid)) continue
      seen.add(key)
      if (distance(avoid, p) > .62 && panel.clearExit(p)) return turns(at, p, bodies, avoid)
      queue.push({ x,z,parent:at })
    }
  }
  return []
}

function inCabin(x: number, z: number) {
  return Math.abs(x) < 5 && z > picture.z && z < 10
}

export const indoors = (p: Point) => inCabin(p.x, p.z)

function inMeadow(x: number, z: number) {
  return Math.abs(x-meadowFence.x) < meadowFence.halfWidth &&
    z >= meadowFence.z && z < meadowFence.z+meadowFence.depth
}

// The walk from the meadow bends behind the store and in front of the
// porch. These corners only guide A*. Every edge still has to pass clear().
const store = buildings.find(b => b.id === 'store')!
const storeBack = store.z + store.d/2
const storeCorner = { x:store.x + store.w/2 + .5, z:storeBack + .5 }
const frontWalk = { x:-5.5, z:-2.1 }
const walkLength = distance(storeCorner, frontWalk)
const toGate = distance(storeCorner, meadowFence)

// Only on a new, occluded destination or a blocked path. Weighted A* favours
// short detours. Bound work on unreachable calls, e.g. a shut pen. The
// returned stack only includes turns with a verified sight line between them.
export function route(start: Point, goal: Point, bodies: readonly Body[], avoid?: Blocker,
  alternatives?: readonly Point[]) {
  if (!catGround(goal.x, goal.z, bodies, avoid)) return []
  if (clear(start, goal, bodies, avoid)) return [goal]
  // Following a straight-line estimate from inside the fence spends the
  // budget along the rails. The way out may be in the opposite direction.
  const intoMeadow = inMeadow(goal.x, goal.z)
  const crossGate = intoMeadow !== inMeadow(start.x, start.z)
  // A seat behind the window uses the same walk as the porch. Until
  // through the doorway, aim for the opening instead of the cushion.
  const enterCabin = indoors(goal) && !indoors(start)
  const onPorch = Math.abs(goal.x) < 4.8 && goal.z >= -1.45 && goal.z < picture.z
  const toPorch = start.x < -5 && start.z > frontWalk.z && (onPorch || enterCabin)
  const fromDoor = enterCabin ? distance(entry, goal) : 0
  const fromWalk = toPorch ? distance(frontWalk, enterCabin ? entry : goal) + fromDoor : 0
  const fromGate = toPorch ? toGate + walkLength + fromWalk : crossGate ? distance(meadowFence, goal) : 0

  function estimate(x: number, z: number) {
    if (crossGate && inMeadow(x, z) !== intoMeadow) {
      if (intoMeadow && x > storeCorner.x && z < storeBack)
        return Math.hypot(storeCorner.x-x, storeCorner.z-z) + toGate + fromGate
      return Math.hypot(meadowFence.x-x, meadowFence.z-z) + fromGate
    }
    if (toPorch) {
      if (x < storeCorner.x && z > storeBack)
        return Math.hypot(storeCorner.x-x, storeCorner.z-z) + walkLength + fromWalk
      if (x < -5 && z > frontWalk.z)
        return Math.hypot(frontWalk.x-x, frontWalk.z-z) + fromWalk
    }
    if (enterCabin && !inCabin(x, z))
      return Math.hypot(entry.x-x, entry.z-z) + fromDoor
    return Math.hypot(goal.x-x, goal.z-z)
  }

  const open: Node[] = [{ x:start.x, z:start.z, cost:0, score:0 }]
  const best = new Map<number, number>([[0, 0]])
  let alternate: Step | undefined, rank = alternatives?.length ?? 0
  for (let budget = 640; budget && open.length; budget--) {
    const at = open.pop()!
    const remaining = distance(at, goal)
    if (remaining < 1 && clear(at, goal, bodies, avoid)) return turns(at, goal, bodies, avoid)
    // A spot visible to the caller can be unreachable from the cat's side.
    // Share the search across approaches. Give the front spot a few more
    // turns once we can reach a fallback, never a new A* per candidate.
    if (alternatives && remaining < 3.2) {
      for (let i = 0; i < rank; i++) {
        const p = alternatives[i]!
        if (distance(at, p) >= 1 || !clear(at, p, bodies, avoid)) continue
        alternate = at
        rank = i
        budget = Math.min(budget, 32)
        break
      }
    }
    for (const [dx, dz] of directions) {
      const x = at.x+dx, z = at.z+dz
      const key = Math.round((x-start.x)*2)*512 + Math.round((z-start.z)*2)
      const cost = at.cost + (dx && dz ? Math.SQRT1_2 : .5)
      if ((best.get(key) ?? Infinity) <= cost) continue
      const next = { x, z, cost, score:cost + 1.45*estimate(x, z), parent:at }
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
  return alternate && alternatives ? turns(alternate, alternatives[rank]!, bodies, avoid) : []
}
