import { homePose } from '../core/preview'
import type { FarmSession } from '../farm/session'
import { bedside, mattress } from './cabin'
import { groundAt } from './ground'
import { land, player, type Point } from './layout'
import { traverse, walkable, type Obstacles } from './navigation'

const aisle = mattress.z - mattress.length/2 - .45

// Require a continuous capsule path down the side of the bed and into
// the open aisle. Recheck dynamic bodies when actually handing over.
function clear(p: Point, obstacles: Obstacles, porch = false) {
  const floor = groundAt(p.x,p.z)
  if (floor.support !== (porch ? 'porch' : 'cabin') || floor.height !== 0 ||
      floor.ceiling < player.height || !walkable(p.x,p.z,obstacles)) return false
  const z = porch ? -.75 : aisle
  const path = traverse(p,0,z-p.z,obstacles,0,true,groundAt)
  if (!path.grounded || Math.abs(path.z-z) > .001) return false
  if (porch) return true
  const across = traverse(path,1-path.x,0,obstacles,0,true,groundAt)
  return across.grounded && Math.abs(across.x-1) < .001
}

export function bedExit(obstacles: Obstacles, entry?: Point) {
  if (entry && clear(entry,obstacles)) return entry
  for (const p of bedside.exits) if (clear(p,obstacles)) return p
  for (const x of [bedside.exits[0]!.x, bedside.exits[1]!.x, mattress.x]) {
    const p = { x, z: aisle }
    if (clear(p,obstacles)) return p
  }
  for (const x of [0,1,-1]) if (clear({x,z:0},obstacles,true)) return {x,z:0}
}

function standing(obstacles: Obstacles) {
  const p = bedExit(obstacles)
  if (!p) return
  const pose = homePose()
  Object.assign(pose,p,{surface:groundAt(p.x,p.z)})
  if (p.z) {
    pose.yaw = Math.atan2(p.x+.43,p.z-2)
    pose.pitch = -.085
  }
  return pose
}

export function ease(t: number) {
  t = Math.max(0,Math.min(1,t))
  return t*t*t*(10+t*(-15+6*t))
}

export const touchTime = 2.31
export const push = (t:number) => ease((t-touchTime-.07)/.51)
// Let the palms load the cuff before it travels, then let the ridge
// settle independently of the withdrawing fingers.
export const pressure = (t:number) => .011*ease((t-touchTime)/.14)*(1-ease((t-2.92)/.32))
export const settle = (t:number) => .014*push(t)*(1-ease((t-2.94)/.5))
export const release = (t:number) => ease((t-2.92)/.55)
export const fold = (slide:number) => slide >= 1 ? 0 : .052*Math.sin(Math.PI*slide)

// One instance per explicit play request, owned outside React. Retain the
// player sample across View remounts, never serialize it with the farm.
export class Wake {
  readonly pose = {current: homePose()}
  readonly eye = {x:0,y:0,z:0,yaw:0,pitch:0,fov:70,breath:0}
  elapsed = 0
  started = false
  done = false
  skip = false
  spaceHeld = false
  suspended = false
  private fresh = true
  private steady = false
  private lead = 0
  private primed = false
  contact = false
  reset = 0

  phase(session: FarmSession, frame: boolean) {
    if (session.status === 'loading') return 'loading'
    if (session.status !== 'ready' || this.suspended) return 'waiting'
    if (session.farm.pendingCatch || session.savingCatch) return 'recovery'
    if (!frame || !this.started) return 'ready'
    if (this.done) return 'play'
    return this.elapsed < 3 ? 'waking' : this.elapsed < 4 ? 'sitting' : 'standing'
  }

  freeze() { this.fresh = true }

  // Prepare the stationary view under the loading veil. No transfer of
  // control or animation time until the screen pass has been confirmed.
  prepare(session: FarmSession, stationary: boolean) {
    if (this.started || this.suspended || !session.writable) return false
    const pose = standing(session.obstacles)
    if (!pose) return false
    this.pose.current = pose
    this.primed = stationary
    return true
  }

  get stationary() { return this.primed || this.steady || this.done }

  // Only the presentation clock can carry time across a late frame. After
  // a stall show contact or the seated view before catching up. At worst
  // two extra samples, even on a renderer slower than the whole sequence.
  present(session: FarmSession, dt: number, enabled: boolean, steady: boolean) {
    if (!this.fresh && !this.steady && enabled && !this.skip && !this.done &&
        !this.suspended && session.writable) {
      const end = this.elapsed + dt + this.lead
      const stop = this.elapsed < touchTime && end > 2.89 ? 2.57
        : this.elapsed < 3.65 && end > 4.4 && end < 7 ? 3.96 : end
      this.lead = end - stop
      dt = stop - this.elapsed
    }
    return this.advance(session, dt, enabled, steady)
  }

  advance(session: FarmSession, dt: number, enabled: boolean, steady: boolean, requirePrepared = false) {
    this.contact = false
    if (this.done || this.suspended || !session.writable) {
      this.freeze()
      return false
    }
    const first = !this.started
    if (first) {
      const pose = standing(session.obstacles)
      if (!pose) return false
      if (requirePrepared && (!this.primed || pose.x !== this.pose.current.x || pose.z !== this.pose.current.z)) return false
      this.pose.current = pose
      this.primed = false
      this.started = true
      this.steady = steady
      performance.mark('H17:start')
    }
    const before = this.elapsed
    if (!this.fresh) this.elapsed += dt
    this.fresh = false
    if (this.skip || !enabled || this.elapsed >= (this.steady ? .85 : 5) - 1e-9) {
      if (!first) {
        const pose = standing(session.obstacles)
        if (!pose) return false
        this.pose.current = pose
      }
      this.done = true
      performance.mark('H17:complete')
      return true
    }
    this.contact = !this.steady && before < touchTime && this.elapsed >= touchTime && this.elapsed < 2.88
    return false
  }

  get time() { return this.stationary || (this.started && !this.pose.current.z) ? 5 : this.elapsed }
  get darkness() { return 1-ease(this.elapsed/(this.steady ? .85 : .94)) }

  view(fov: number) {
    const t = this.time, p = this.pose.current, eye = this.eye
    const lie = bedside.lying, sit = bedside.sitting
    const side = p.x > mattress.x ? 1 : -1
    const edge = mattress.x + side*(mattress.x-sit.x)
    // The gaze leads the shoulder turn. Transfer weight to the near
    // hip, then tip forward over the feet before extending the knees.
    const brace = Math.sin(Math.PI*ease((t-1.45)/1.97))
    const lift = ease((t-2.72)/1.32), roll = ease((t-2.89)/1.32)
    const lean = ease((t-3.77)/1.18), rise = ease((t-4.08)/.92)
    const glance = ease((t-.48)/1.16), down = ease((t-1.04)/1.39)
    const look = ease((t-2.69)/1.21), turn = ease((t-3.82)/1.16)
    const seatedYaw = Math.atan2(edge+.49,sit.z-2)
    const arc = Math.sin(Math.PI*lean)
    eye.x = lie.x+(edge-lie.x)*roll+(p.x-edge)*lean
    eye.z = lie.z+(sit.z-lie.z)*roll+(p.z-sit.z)*lean-.087*arc-.022*brace
    eye.y = land.level+lie.y+(sit.y-lie.y)*lift+.068*Math.sin(Math.PI*lift)
      -.038*arc-.014*brace+(player.eye+p.lift-sit.y)*rise
    eye.pitch = .39-.081*glance-.977*down+.594*look-.038*arc+(p.pitch+.074)*turn
    eye.yaw = lie.yaw+.064*glance-(lie.yaw+.064)*down+seatedYaw*look+(p.yaw-seatedYaw)*turn
    eye.fov = fov
    return eye
  }
}
