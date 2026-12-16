import { glassDoor, player, yardGate, type Body, type Point } from './layout'
import { gap, nearby, walkable, type Pose } from './navigation'
import { clearPlacement } from './target'
import { groundAt } from './ground'
import type { Contacts, ObjectSound } from './contact'

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const smooth = (n: number) => n*n*(3 - 2*n)
const fixture = (id: string, label: string, x: number, z: number, w: number, d: number, h: number, base = 0): Body =>
  ({ kind: 'fixture', id, label, x, z, w, d, h, base })

function hinge(b: Body, t: number) {
  b.yaw = -t * Math.PI/2
  b.x = -.92 + Math.cos(b.yaw)*b.w/2
  b.z = 2.15 - Math.sin(b.yaw)*b.w/2
}

export class Panel {
  readonly body: Body
  private sample: Body
  private duration: number
  private place: (b: Body, t: number) => void
  private settled = false
  progress = 0
  open = false
  blocked = false

  constructor(body: Body, seconds: number, place: (b: Body, t: number) => void) {
    this.body = body
    this.sample = { ...body }
    this.duration = seconds
    this.place = place
    this.reset(false)
  }

  reset(open: boolean) {
    this.open = this.settled = open
    this.progress = Number(open)
    this.place(this.body, this.progress)
    this.blocked = false
  }

  cancel() {
    this.open = this.settled
    this.blocked = false
  }

  get moving() { return this.progress !== Number(this.open) }

  // Include a margin larger than half the maximum travel of the outer
  // corner between samples. Check both the initial sweep and late entrants.
  private obstructed(end: number, eye: Point, agents: readonly Point[]) {
    const count = Math.ceil(Math.abs(end - this.progress)*96)
    // At a hard stop the player may be flush against the handle. Allow a
    // receding panel without requiring extra clearance on the safe side.
    const clearance = Math.max(player.radius**2, Math.min(gap(eye.x, eye.z, this.body), (player.radius + .025)**2))
    for (let i = 1; i <= count; i++) {
      this.place(this.sample, smooth(this.progress + (end - this.progress)*i/count))
      if (gap(eye.x, eye.z, this.sample) < clearance - 1e-10) return true
      for (const a of agents) {
        if (Math.abs(a.x - this.sample.x) < 2 && gap(a.x, a.z, this.sample) < (player.radius + .025)**2)
          return true
      }
    }
    return false
  }

  toggle(eye: Point, agents: readonly Point[]) {
    if (this.obstructed(Number(!this.open), eye, agents)) return false
    this.open = !this.open
    this.blocked = false
    return true
  }

  step(dt: number, eye: Point, agents: readonly Point[]) {
    if (!this.moving) return false
    const next = clamp(this.progress + (this.open ? dt : -dt)/this.duration)
    this.blocked = this.obstructed(next, eye, agents)
    if (this.blocked) return false
    this.progress = next
    if (!this.moving) this.settled = this.open
    this.place(this.body, smooth(next))
    return true
  }
}

export const slots = [
  { x: 3.35, z: 4.25 }, { x: 2.18, z: 4.25 },
  { x: 1.24, z: 3.12 }, { x: 3.35, z: 5.52 },
]

type Rest = {
  body: Body; entry: Point; yaw: number; pitch: number; amount: number; leaving: boolean
}

export class Fixtures {
  readonly gate = new Panel(yardGate(false), .5, (b, t) => { b.x = 25 - 2*t })
  readonly door = new Panel(fixture('door', 'Cửa nhà', 0, 2.15, 1.84, .15, 2.5), .72, hinge)
  readonly window = new Panel(fixture('window', 'Cửa sổ', -2.6, 9.77, 1.62, .14, 1.3, 1), .52,
    (b, t) => { b.x = -2.6 + 1.64*t })
  readonly drawer = new Panel(fixture('drawer', 'Ngăn kéo', .92, 9.05, 1.38, .12, .32, .62), .44,
    (b, t) => { b.d = .12 + .56*t; b.z = 9.11 - b.d/2 })
  readonly panels = [this.gate, this.door, this.window, this.drawer]
  readonly switch = fixture('switch', 'Công tắc hiên', 1.6, 2.18, .26, .14, .37, 1.18)
  readonly flowers = fixture('flowers', 'Khay hoa', slots[0]!.x, slots[0]!.z, .78, .38, .56)
  private readonly bodies = [...this.panels.map(p => p.body), this.switch, this.flowers]
  private readonly locked = [...this.bodies, glassDoor]
  obstacles(unlocked: boolean) { return unlocked ? this.bodies : this.locked }
  light: 'auto' | 'on' | 'off' = 'auto'
  rest?: Rest
  preview?: Body
  reason = ''
  slot = 0
  private turning = 0
  get angle() { return this.turning }
  private contacts: Contacts
  private time = 0
  gesture?: { body: Body; start: number }

  constructor(contacts: Contacts) {
    this.contacts = contacts
    this.gate.reset(true)
  }

  private cue(body: Body, sound: ObjectSound, press = 0) {
    this.contacts.local(body, sound, this.time, press)
    if (sound !== 'wood' && sound !== 'cloth') this.gesture = { body, start: this.time }
  }

  step(dt: number, time: number, eye: Pose, agents: readonly Point[], open: boolean) {
    this.time = time
    this.gate.open = open
    for (const panel of this.panels) {
      if (panel.step(dt, eye, agents) && !panel.moving) this.cue(panel.body, 'wood')
    }
    if (this.gesture && time - this.gesture.start > .48) delete this.gesture
    if (this.rest) {
      const r = this.rest
      eye.yaw = r.yaw + Math.max(-1.1, Math.min(1.1, eye.yaw-r.yaw))
      eye.pitch = r.pitch + Math.max(-.58, Math.min(.58, eye.pitch-r.pitch))
      r.amount = clamp(r.amount + (r.leaving ? -dt : dt)/.46)
      if (r.leaving && !r.amount) delete this.rest
    }
  }

  get blocked() { return this.panels.find(p => p.blocked) }

  prompt(b: Body) {
    const panel = this.panels.find(p => p.body === b)
    if (panel) {
      if (panel.blocked) return 'Lùi khỏi lối đi'
      if (b === this.gate.body) return panel.open ? 'Đóng cổng' : 'Mở cổng'
      if (b === this.drawer.body) return panel.open ? 'Đẩy' : 'Kéo'
      return panel.open ? 'Khép' : 'Mở'
    }
    if (b === this.switch) return this.light === 'auto' ? 'Tắt' : this.light === 'off' ? 'Bật' : 'Tự động'
    if (b === this.flowers) return 'Nâng'
    if (b.kind === 'bed') return 'Nằm nghỉ'
    if (b.kind === 'bench') return 'Ngồi'
    return ''
  }

  use(b: Body, pose: Pose, agents: readonly Point[], press: number) {
    const panel = this.panels.find(p => p.body === b)
    if (panel) {
      if (!panel.toggle(pose, agents)) return 'Lùi một bước để chừa lối'
      this.cue(b, b === this.door.body ? 'latch' : 'slide', press)
      return ''
    }
    if (b === this.switch) {
      this.light = this.light === 'auto' ? 'off' : this.light === 'off' ? 'on' : 'auto'
      this.cue(b, 'click', press)
      return 'Đèn hiên · ' + (this.light === 'auto' ? 'Tự động' : this.light === 'on' ? 'Bật' : 'Tắt')
    }
    if (!pose.grounded || !walkable(pose.x, pose.z, this.bodies)) return 'Hãy đứng trên nền trống'
    if (b === this.flowers) {
      this.preview = { ...b }
      this.turning = b.yaw ?? 0
      this.aim(pose)
      this.cue(b, 'lift', press)
      return ''
    }
    if (b.kind !== 'bed' && b.kind !== 'bench') return ''
    this.rest = { body: b, entry: { x: pose.x, z: pose.z }, yaw: pose.yaw, pitch: pose.pitch, amount: 0, leaving: false }
    this.cue(b, b.kind === 'bed' ? 'cloth' : 'wood', press)
    return ''
  }

  leave(pose: Pose, instant = false) {
    const r = this.rest
    if (!r) return
    const b = r.body
    const exits = [r.entry, { x: b.x, z: b.z - b.d/2 - .6 }, { x: b.x, z: b.z + b.d/2 + .6 },
      { x: b.x - b.w/2 - .6, z: b.z }, { x: b.x + b.w/2 + .6, z: b.z }, { x: 0, z: 0 }]
    const exit = exits.find(p => walkable(p.x, p.z, this.bodies))!
    Object.assign(pose, exit, { surface: groundAt(exit.x, exit.z), vx: 0, vz: 0 })
    if (!r.leaving && !instant) this.cue(b, b.kind === 'bed' ? 'cloth' : 'wood')
    r.leaving = true
    if (instant) delete this.rest
  }

  view(eye: { x: number; y: number; z: number; yaw: number; pitch: number }, steady: boolean) {
    const r = this.rest
    if (!r) return
    const b = r.body, bed = b.kind === 'bed'
    const t = steady ? Number(!r.leaving) : smooth(r.amount)
    const delta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
    const facing = b.kind === 'bench' && b.id !== 'porch-seat' ? Math.PI : 0
    const turn = delta(facing - r.yaw)
    const pan = Math.max(-1.1, Math.min(1.1, eye.yaw - r.yaw))
    eye.x += (b.x - eye.x)*t
    eye.z += (b.z + (bed ? .95 : 0) - eye.z)*t
    eye.y -= (bed ? .55 : .42)*t
    eye.yaw = r.yaw + pan + turn*t
    eye.pitch += ((bed ? .28 : -.08) + Math.max(-.58, Math.min(.58, eye.pitch-r.pitch)) - eye.pitch)*t
  }

  aim(pose: Pose) {
    const b = this.preview
    if (!b) return
    const distance = Math.min(player.reach, (player.eye + pose.lift - b.h/2) / Math.max(.01, -Math.tan(pose.pitch)))
    const x = pose.x - Math.sin(pose.yaw)*distance, z = pose.z - Math.cos(pose.yaw)*distance
    let best = Infinity
    for (let i = 0; i < slots.length; i++) {
      const p = slots[i]!
      const error = (p.x-x)**2 + (p.z-z)**2
      if (error < best) { this.slot = i; best = error }
    }
    Object.assign(b, slots[this.slot], { yaw: this.turning })
    const side = Math.abs(Math.sin(this.turning)) > .5
    const w = (side ? b.d : b.w)/2, d = (side ? b.w : b.d)/2
    this.reason = best > .85**2 || pose.pitch > -.22 ? 'Nhắm vào một khung trên sàn'
      : !pose.grounded || Math.hypot(pose.x-b.x, pose.z-b.z, player.eye-b.h/2) > player.reach
        || pose.z < 2.45 || pose.z > 9.55 || Math.abs(pose.x) > 4.55 ? 'Ngoài tầm đặt'
      : b.x-w < 1 && b.z-d < 4.5 ? 'Vướng lối cửa'
      : !clearPlacement(pose, b, nearby(pose.x, pose.z), this.bodies, this.flowers) ? 'Có vật che vị trí đặt'
      : gap(pose.x, pose.z, b) < (player.radius+.08)**2 ? 'Lùi khỏi vị trí đặt'
      : nearby(b.x, b.z).some(o => Math.abs(o.x-b.x) < w+o.w/2 && Math.abs(o.z-b.z) < d+o.d/2)
        ? 'Vị trí đã có vật' : ''
  }

  rotate(pose: Pose) {
    this.turning = (this.turning + Math.PI/2) % (2*Math.PI)
    this.aim(pose)
    this.contacts.local(this.preview!, 'click', this.time, 0)
  }

  place(pose: Pose, press: number) {
    this.aim(pose)
    if (!this.preview || this.reason) return this.reason
    Object.assign(this.flowers, this.preview)
    delete this.preview
    this.cue(this.flowers, 'wood', press)
    return 'Đã đặt khay hoa'
  }

  cancel() {
    delete this.preview
    delete this.gesture
    for (const p of this.panels) {
      if (p !== this.gate && p.moving) p.cancel()
    }
  }
}
