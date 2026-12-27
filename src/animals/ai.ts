import { timing } from '../config'
import { generator, type Body, type Point } from '../world/layout'
import { walkable, type Pose } from '../world/navigation'
import { care, residents, species, yard, regions, resident, type Resident } from './config'
import { consume, supplies, type Herd, type Resource } from './herd'

export const behavior = {
  graze: 'Gặm cỏ',
  browse: 'Tìm lá non',
  dabble: 'Rỉa nước',
  chew: 'Nhai lại',
  collect: 'Đứng yên',
  idle: 'Ngắm sân',
  wander: 'Dạo chơi',
  forage: 'Bới đất',
  look: 'Tò mò',
  pet: 'Được vuốt ve',
  food: 'Tìm thóc',
  water: 'Tìm nước',
  eat: 'Ăn thóc',
  drink: 'Uống nước',
  home: 'Về chuồng',
  rest: 'Nghỉ ngơi',
  sleep: 'Ngủ',
}
export type Mode = keyof typeof behavior
export type Conditions = { night: boolean; rain: boolean }
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.z - b.z)
// Axis separation is a lower bound. Keep the exact original comparison
// for nearby pairs, including tangent contacts and movement out of overlap.
function within(a: Point, b: Point, radius: number) {
  return Math.abs(a.x-b.x) < radius && Math.abs(a.z-b.z) < radius && distance(a,b) < radius
}
const offsets = [0, 0.48, -0.48, 1, -1, 1.5, -1.5]
const angle = (a: Point, b: Point) => Math.atan2(b.x - a.x, b.z - a.z)
const interval = timing.hz / timing.animalHz
const behind = (p: Point, eye: Pose) =>
  (p.x - eye.x) * Math.sin(eye.yaw) + (p.z - eye.z) * Math.cos(eye.yaw) > 2.5
export function allowed(p: Point, open: boolean, zone = yard, gate?: Body) {
  return zone.inside(p, open) && walkable(p.x, p.z, gate)
}

function clear(a: Point, b: Point, open: boolean, zone: typeof yard) {
  const count = Math.ceil(distance(a, b) / 0.1)
  for (let i = 1; i <= count; i++) {
    if (!allowed({ x: a.x + ((b.x - a.x) * i) / count, z: a.z + ((b.z - a.z) * i) / count }, open, zone))
      return false
  }
  return true
}

// Small visibility graph around the troughs and the two narrow entrances.
function route(start: Point, end: Point, open: boolean, zone: typeof yard): Point[] {
  if (clear(start, end, open, zone)) return [end]
  const remaining = new Set(zone.via)
  const queue = [{ at: start, path: [] as Point[] }]
  for (const { at, path } of queue) {
    for (const p of remaining) {
      if (!clear(at, p, open, zone)) continue
      if (clear(p, end, open, zone)) return [...path, p, end]
      remaining.delete(p)
      queue.push({ at: p, path: [...path, p] })
    }
  }
  return []
}

export class Agent {
  x: number
  z: number
  yaw: number
  facing: number
  speed = 0
  walked = 0
  mode: Mode = 'idle'
  elapsed = 0
  private duration: number
  private random: () => number
  private path: Point[] = []
  private stalled = 0
  private best = Infinity
  private failures = 0
  private attention = 0
  private nap: number
  readonly index: number

  readonly home: Resident
  readonly zone: typeof yard
  constructor(p: Point & { id?: string }, index: number) {
    this.home = p.id ? resident(p.id) : residents[index]!
    this.zone = regions[this.home.species]
    this.index = index
    this.x = p.x
    this.z = p.z
    this.random = generator(431 + index * 16227)
    this.facing = this.yaw = Math.PI + index * 0.73 - 0.6
    this.duration = 1 + this.home.slot * 1.4
    this.nap = 55 + ((index * 39) % 149)
  }
  private set(mode: Mode, seconds = 0) {
    this.mode = mode
    this.elapsed = 0
    this.duration = seconds
    this.path = []
    this.best = Infinity
    this.stalled = 0
  }
  collect(active: boolean, eye?: Point) {
    if (active) {
      this.set('collect')
      this.facing = this.yaw
      if (eye) {
        // Present the nearer flank. Preserve the chosen ID and ground position.
        const toward = angle(this,eye)
        this.facing = toward + (Math.sin(this.yaw-toward) > .18 ? 1 : -1)*1.42
      }
      this.speed = 0
    }
    else if (this.mode === 'collect') this.set('idle', 1)
  }
  pet(eye: Pose) {
    this.set('pet', 2.4)
    this.speed = 0
    this.facing = angle(this, eye)
    this.attention = 9
  }
  private go(mode: Mode, p: Point, open: boolean) {
    this.set(mode)
    this.path = route(this, p, open, this.zone)
    if (!this.path.length) this.set('idle', 0.6)
  }
  private roam(open: boolean) {
    const k = this.home.species
    const pool = k === 'duck' && this.random() < 0.55
    const area =
      pool || ((k !== 'chicken' || open) && this.random() < 0.17) ? this.zone.grass : this.zone.roam
    this.go('wander', area[Math.floor(this.random() * area.length)]!, open)
  }
  private think(h: Herd, eye: Pose, sky: Conditions, others: Agent[]): Herd {
    const a = h.animals[this.index]!
    const spec = species[a.species]
    const { slot } = this.home
    if (this.mode === 'collect') return h
    const bed = this.zone.beds[slot]!
    const shelter = sky.rain || sky.night || this.nap <= 0
    const nearby = distance(this, eye)
    if (this.mode === 'pet' && this.elapsed < this.duration) return h
    if (this.mode === 'eat' || this.mode === 'drink') {
      if (this.elapsed < this.duration) return h
      const key = this.mode === 'eat' ? 'food' : 'water'
      this.set('idle', 1.5 + this.random())
      return consume(h, this.index, key)
    }
    if (shelter) {
      if (distance(this, bed) < 0.16) {
        const mode = sky.night || this.nap <= 0 ? 'sleep' : 'rest'
        if (this.mode !== mode) this.set(mode, 7 + this.random() * 6)
        this.facing = Math.PI + slot * 0.32 - 0.32
        if (this.elapsed >= this.duration && this.nap <= 0) this.nap = 105 + this.random() * 95
        return h
      }
      if (this.mode !== 'home' && this.mode !== 'wander') this.go('home', bed, h.open)
      if (this.mode === 'wander' && this.elapsed > 0.8) this.go('home', bed, h.open)
    } else {
      if (this.mode === 'sleep' || this.mode === 'home') this.set('idle', 0.6)
      const space = Math.max(.56, spec.radius + .25)
      if (this.mode === 'look' && this.elapsed < this.duration && nearby >= space) {
        this.facing = angle(this, eye)
        return h
      }
      const wants: Resource[] = a.thirst < a.hunger ? ['water', 'food'] : ['food', 'water']
      const key = wants.find(
        (k) => supplies(h, a.species)[k] && (k === 'food' ? a.hunger : a.thirst) <= care.seek,
      )
      if (key && this.mode !== key && !(this.failures && this.mode === 'wander' && this.elapsed < 1)) {
        this.go(key, this.zone[key][slot]!, h.open)
      } else if (!key && (this.mode === 'food' || this.mode === 'water')) this.set('idle', 0.5)
      if (!key && nearby < space && this.mode !== 'wander') {
        const away = this.zone.roam.reduce((best, p) => {
          const score = (q: Point) => distance(q, eye) - .8 * distance(q, this)
          return score(p) > score(best) ? p : best
        })
        this.go('wander', away, h.open)
        this.attention = 3
      } else if (!key && nearby < (a.species === 'goat' ? 4 : 2.4) && nearby >= space && this.attention <= 0) {
        this.set('look', 3.2 + this.random() * 2)
        this.facing = angle(this, eye)
        this.attention = 11 + this.random() * 6
        return h
      }
    }
    const target = this.path[0]
    if (target) {
      const d = distance(this, target)
      if (d < 0.075) {
        this.path.shift()
        this.best = Infinity
        this.stalled = this.failures = 0
        if (!this.path.length) {
          if (this.mode === 'food' || this.mode === 'water') {
            this.facing = a.species === 'chicken' && slot >= 3 ? Math.PI : 0
            if (this.mode === 'food') this.set('eat', spec.biteSeconds)
            else this.set('drink', spec.sipSeconds)
          } else if (this.mode === 'home') this.set('rest', 2)
          else if (a.species === 'duck' && this.zone.grass.includes(target))
            this.set('dabble', 4 + this.random() * 5)
          else if (a.species === 'goat') this.set('browse', 2 + this.random() * 3)
          else if (a.species === 'cow' || a.species === 'sheep') this.set('graze', 5 + this.random() * 6)
          else if (this.random() < 0.58) this.set('forage', 2 + this.random() * 3)
          else this.set('idle', 1 + this.random() * 3)
        }
      } else {
        if (d < this.best - 0.04) {
          this.best = d
          this.stalled = 0
        } else this.stalled += 1 / timing.animalHz
        if (this.stalled >= care.timeout || !allowed(target, h.open, this.zone)) {
          this.failures++
          this.roam(h.open)
        } else if (this.stalled === 0.5 && !clear(this, target, h.open, this.zone)) {
          // Steering around another animal may have put a doorpost in the path.
          const detour = route(this, this.path.at(-1)!, h.open, this.zone)
          if (detour.length) this.path = detour
        }
      }
    } else if (this.elapsed >= this.duration) {
      if (this.mode === 'graze' && a.species === 'cow') this.set('chew', 5 + this.random() * 6)
      else if (a.species === 'sheep' && slot && this.mode !== 'wander' && this.random() < 0.72) {
        const leader = others.find((o) => o.home.species === 'sheep' && !o.home.slot)
        const target = this.zone.roam
          .filter((p) => leader && distance(p, leader) > 1.2)
          .sort((p, q) => distance(p, leader!) - distance(q, leader!))[0]
        if (target) this.go('wander', target, h.open)
        else this.roam(h.open)
      } else if (this.mode === 'forage' && this.random() < 0.35) this.set('rest', 4 + this.random() * 6)
      else this.roam(h.open)
    }
    return h
  }

  step(herd: Herd, others: Agent[], eye: Pose, sky: Conditions, tick: number, dt: number, gate?: Body) {
    this.elapsed += dt
    this.nap -= dt
    this.attention -= dt
    if (tick % interval === Math.floor((this.index * interval) / others.length)) {
      if (this.mode !== 'collect' && this.mode !== 'pet' && this.failures >= care.retries && behind(this, eye)) {
        const safe = this.zone.roam.find(
          (p) =>
            behind(p, eye) && allowed(p, herd.open, this.zone, gate) && others.every((o) => distance(o, p) > 1),
        )
        if (safe) {
          this.x = safe.x
          this.z = safe.z
          this.failures = 0
          this.set('idle', 1)
        }
      }
      herd = this.think(herd, eye, sky, others)
    }
    const goal = this.path[0]
    const spec = species[herd.animals[this.index]!.species]
    let velocity = 0
    const remaining = goal ? distance(this, goal) : 0
    if (goal && remaining > 0.035) {
      const probe = Math.min(0.32, remaining)
      const direction = angle(this, goal)
      // Prefer the right shoulder when two animals meet head on.
      for (const offset of offsets) {
        const theta = direction + offset
        const next = { x: this.x + Math.sin(theta) * probe, z: this.z + Math.cos(theta) * probe }
        if (
          !allowed(next, herd.open, this.zone, gate) ||
          (within(next, eye, 0.52) && distance(next, eye) < distance(this, eye)) ||
          others.some((o) => {
            if (o === this) return false
            // At close range a clear probe endpoint can still cut across a neighbour.
            const closing = (o.x - this.x) * (next.x - this.x) + (o.z - this.z) * (next.z - this.z) > 0
            if (!closing) return false
            const radius = spec.radius + species[o.home.species].radius
            return within(o, next, radius) || within(o, this, radius)
          })
        )
          continue
        this.facing = theta
        velocity = spec.speed * this.home.pace
        break
      }
    }
    const delta = this.facing - this.yaw
    const turn = Math.atan2(Math.sin(delta), Math.cos(delta))
    const limit = dt * (this.mode === 'collect' ? 2.38 : 5)
    this.yaw += Math.max(-limit, Math.min(limit, turn))
    const step = Math.abs(turn) < 0.55 ? velocity * dt : 0
    this.speed = 0
    if (!step) return herd
    const next = { x: this.x + Math.sin(this.yaw) * step, z: this.z + Math.cos(this.yaw) * step }
    if (
      allowed(next, herd.open, this.zone, gate) &&
      others.every(
        (o) =>
          o === this ||
          !within(o, next, 0.89 * (spec.radius + species[o.home.species].radius)) ||
          distance(o, next) > distance(o, this),
      )
    ) {
      this.x = next.x
      this.z = next.z
      this.walked += step
      this.speed = velocity
    }
    return herd
  }
}
