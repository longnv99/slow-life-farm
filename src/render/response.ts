import { MathUtils, type Group, type Vector3 } from 'three'
import { species } from '../animals/config'
import { progress, stations, touchAt } from '../animals/gesture'
import type { Agent } from '../animals/ai'
import type { FarmSession } from '../farm/session'
import type { Point } from '../world/layout'

// Distance along the crown, including the shorter return pass.
export function petTravel(age: number) {
  const t = age - touchAt.pet
  return progress(t / 0.53) - 0.47 * progress((t - 0.54) / 0.32)
}

// One small set of weights per actor. The hand reads the animated joints
// after the pose is solved. Looking at a scoop never reserves a portion.
export class Response {
  head!: Group
  torso!: Group
  feet: Group[] = []
  fleece = 1
  extra = 1
  surface = 0.2
  yaw = 0
  lift = 0
  lean = 0
  press = 0
  closed = 0
  look = 0

  update(a: Agent, session: FarmSession, eye: Point, hand: Vector3 | undefined, dt: number) {
    const g = session.caring
    const age = g ? session.time - g.intent.start : Infinity
    const k = a.home.species
    const speed = k === 'cow' ? 5 : k === 'sheep' ? 7 : k === 'duck' ? 9 : 11
    const station =
      g &&
      g.species === k &&
      (g.kind === 'food' || g.kind === 'water') &&
      age < g.duration &&
      stations.get(g.intent.id)
    if (k === 'sheep') {
      const sheep = session.inspection.herd.animals[a.index]
      const length =
        sheep?.collected && sheep.produced === sheep.collected
          ? 0.78 + (0.22 * sheep.progress) / (species.sheep.minutes * 60)
          : 1
      this.fleece = MathUtils.damp(this.fleece, length, 6, dt)
    }
    const notice =
      station &&
      age > 0.055 * a.home.slot &&
      Math.hypot(a.x - station.x, a.z - station.z) < 6 &&
      !['sleep', 'rest', 'home', 'pet', 'collect', 'eat', 'drink'].includes(a.mode)
    const look = a.mode === 'look' && a.elapsed > 0.09 * a.home.slot && a.elapsed < 2.86 - 0.24 * a.home.slot
    let direction = 0
    if (notice || look || a.mode === 'pet') {
      const scoop = age > 0.08 && hand ? hand : eye
      const point = notice ? (age < 0.64 ? scoop : station) : eye
      const angle = Math.atan2(point.x - a.x, point.z - a.z) - a.yaw
      direction = MathUtils.clamp(Math.atan2(Math.sin(angle), Math.cos(angle)), -0.72, 0.72)
    }
    this.yaw = MathUtils.damp(this.yaw, direction, speed, dt)
    this.look = MathUtils.damp(this.look, +(look || !!notice), speed, dt)
    this.lift = MathUtils.damp(this.lift, notice && age < 0.64 ? 0.34 : 0.13 * this.look, speed, dt)
    const pet = a.mode === 'pet' && g?.intent.id === a.home.id && g.kind === 'pet'
    const stroke = pet ? progress((age - touchAt.pet + 0.09) / 0.26) * (1 - progress((age - 1.16) / 0.6)) : 0
    // Contact starts before the animal has fully leaned into the palm.
    const pressure = pet ? progress((age - 0.16) / (touchAt.pet - 0.16)) * (1 - progress((age - 1.18) / 0.2)) : 0
    this.press = pet
      ? pressure * (k === 'sheep' ? 0.44 + 0.56 * petTravel(age) : 1)
      : MathUtils.damp(this.press, 0, 16, dt)
    this.lean = MathUtils.damp(this.lean, stroke, speed * 2, dt)
    this.closed = MathUtils.damp(this.closed, a.mode === 'sleep' ? 0.96 : this.lean * 0.88, speed, dt)
  }
}
