import { Comfort } from './comfort'
import { bedExit } from './wake'
import { bedside, CurtainPanel, diningChairs, dresser, entry, inCabin, roomSwitchRise, windowEye, radioPosition, teacup, sash, traySlots } from './cabin'
import { land, bodies, glassDoor, player, yardGate, type Body, type Point } from './layout'
import { gap, nearby, walkable, type Pose } from './navigation'
import { clearPlacement } from './target'
import { groundAt } from './ground'
import type { Contacts, ObjectSound } from './contact'

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const smooth = (n: number) => n*n*(3 - 2*n)
const seatPan = (angle:number) => Math.max(-1.38, Math.min(1.28, angle))
const seatTilt = (angle:number) => Math.max(-1.30, Math.min(.7, angle))
const fixture = (id: string, label: string, x: number, z: number, w: number, d: number, h: number, base = 0): Body =>
  ({ kind: 'fixture', id, label, x, z, w, d, h, base })

function hinge(b: Body, t: number) {
  b.yaw = t * Math.PI/2
  b.x = entry.x + (1-Math.cos(b.yaw))*b.w/2
  b.z = entry.z + Math.sin(b.yaw)*b.w/2
}

// The useful width of the passage changes as the outer corner swings
// towards the table. Both the cat and the door use the same live geometry.
const coffeeTable = bodies.find(b => b.id === 'coffee-table')!
const tableEdge = coffeeTable.z - coffeeTable.d/2
function tipZ(b: Body) {
  const yaw = b.yaw ?? 0
  return b.z + (b.w*Math.sin(yaw) + b.d*Math.cos(yaw))/2
}

const catWaitSeconds = 5, exitSeconds = 3

export class Panel {
  readonly body: Body
  private sample: Body
  private duration: number
  private place: (b: Body, t: number) => void
  private settled = false
  private catWait = 0
  private waitLimit = catWaitSeconds
  progress = 0
  open = false
  blocked = false
  waitingForCat = false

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
    this.blocked = this.waitingForCat = false
  }

  cancel() {
    this.open = this.settled
    this.blocked = this.waitingForCat = false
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
    this.blocked = this.waitingForCat = false
    return true
  }

  // A companion in the sweep needs a clear exit from the whole arc. Moving
  // behind it a step at a time can pin it against the hearth.
  sweeps(cat: Point, end = Number(this.open)) {
    const samples = Math.ceil(Math.abs(end-this.progress)*96)
    const clearance = Math.min(gap(cat.x, cat.z, this.body), (player.radius+.025)**2)
    for (let i = 1; i <= samples; i++) {
      this.place(this.sample, smooth(this.progress + (end-this.progress)*i/samples))
      if (gap(cat.x, cat.z, this.sample) < clearance - 1e-10) return true
    }
    return false
  }

  // Behind a fully open cabin door the hearth and coffee table form a
  // pocket too narrow to walk out of. Leave towards the room, not the hinge.
  clearExit(p: Point) {
    if (this.body.id === 'door' && this.open && p.x > entry.x + entry.leaf/2 && p.z > entry.z) return false
    return !this.sweeps(p)
  }

  get escapeLaneZ() {
    if (this.body.id !== 'door' || !this.open) return
    const edge = tipZ(this.body)
    if (tableEdge - edge > 2*player.radius) return (edge + tableEdge)/2
  }

  // If the player steps aside late, give the cat time to turn and walk
  // around the leaf. Repeated replans cannot extend the wait indefinitely.
  allowCatExit() {
    if (this.body.id !== 'door') return
    this.waitLimit = Math.min(catWaitSeconds + exitSeconds, Math.max(this.waitLimit, this.catWait + exitSeconds))
  }

  step(dt: number, eye: Point, agents: readonly Point[], cat?: Point) {
    if (!this.moving) return false
    const next = clamp(this.progress + (this.open ? dt : -dt)/this.duration)
    const wasWaiting = this.waitingForCat
    let end = wasWaiting ? Number(this.open) : next
    if (cat && !wasWaiting && this.body.id === 'door' && this.open) {
      // Check the remaining swing once, just before the passage gets too
      // narrow. Waiting for contact here could seal the cat behind the leaf.
      const limit = tableEdge - 2*(player.radius + .025)
      if (tipZ(this.body) < limit) {
        this.place(this.sample, smooth(next))
        if (tipZ(this.sample) >= limit) end = 1
      }
    }
    this.waitingForCat = !!cat && this.sweeps(cat, end)
    if (this.waitingForCat && this.body.id === 'door' && this.open !== this.settled) {
      if (!wasWaiting) {
        this.catWait = 0
        this.waitLimit = catWaitSeconds
      }
      this.catWait += dt
      // A completely occupied exit must not wedge the door indefinitely.
      // Cancel only once. The normal sweep checks also apply on the way back.
      if (this.catWait >= this.waitLimit) {
        this.cancel()
        return false
      }
    }
    this.blocked = this.waitingForCat || this.obstructed(next, eye, agents)
    if (this.blocked) return false
    this.progress = next
    if (!this.moving) this.settled = this.open
    this.place(this.body, smooth(next))
    return true
  }
}

export const slots = traySlots

type Rest = {
  body: Body; entry: Point; yaw: number; pitch: number; amount: number; leaving: boolean
  exitLook?: { yaw:number; pitch:number }
}

function storeLeaf(side: number) {
  return new Panel(fixture('store-door' + side, 'Cửa kho', -18, 1.69, 1.93, .14, 2.5), .8, (b,t) => {
    b.yaw = side*t*Math.PI/2
    b.x = -18 + side*(1.94 - Math.cos(b.yaw)*b.w/2)
    b.z = 1.69 + side*Math.sin(b.yaw)*b.w/2
  })
}

export const radioBody = { ...fixture('radio','Radio ven hồ',radioPosition.x,radioPosition.z,
  .645*radioPosition.scale,.28*radioPosition.scale,.415*radioPosition.scale,radioPosition.base), yaw:radioPosition.yaw }
export const windowTea = fixture('window-tea','Trà nóng',teacup.x,teacup.z,.24,.23,.17,teacup.base)
export const teaTables = bodies.filter(b => b.id === 'tea' || b.id === 'coffee-table' || b.id === 'dining')
export const hearth = bodies.find(b => b.id === 'hearth')!
export const serving = { pour: .72, filled: 1.56, stir: 2, lift: 2.72, sip: 3.54, down: 4.53, end: 4.93 }
type Mode = 'auto' | 'on' | 'off'
type Drink = 'tea' | 'coffee' | 'cocoa'
export const memoryWall = fixture('wall','Tường kỷ niệm',.83,9.76,1.66,.12,1.12,1.60)


export class Fixtures extends Comfort {
  readonly leftCurtain = new CurtainPanel(-1)
  readonly rightCurtain = new CurtainPanel(1)
  readonly pictureLatch = fixture('picture-latch','Cửa sổ',-2.26,2.15,1.26,.08,1.96,.72)
  readonly gate = new Panel(yardGate(false), .5, (b, t) => { b.x = 25 - 2*t })
  readonly door = new Panel(fixture('door', 'Cửa nhà', entry.x, entry.z, entry.leaf, .15, 2.5), .72, hinge)
  readonly window = new Panel(fixture('window', 'Cửa sổ', sash.x, sash.z, 1.62, .14, 1.3, 1), .52,
    (b, t) => { b.x = sash.x + sash.travel*t })
  readonly drawer = new Panel(fixture('drawer', 'Ngăn kéo', dresser.x, dresser.z-.45, 1.38, .12, .32, .62), .44,
    (b, t) => { b.d = .12 + .56*t; b.z = dresser.z-.39 - b.d/2 })
  readonly store = [storeLeaf(-1), storeLeaf(1)]
  readonly panels = [this.gate, this.door, this.window, this.drawer, ...this.store]
  readonly switch = fixture('switch', 'Công tắc hiên', 1, 2.18, .26, .14, .37, 1.18)
  readonly roomSwitch = fixture('room-light', 'Đèn phòng', this.switch.x, this.switch.z,
    this.switch.w, this.switch.d, this.switch.h, this.switch.base! + roomSwitchRise)
  readonly flowers = fixture('flowers', 'Khay hoa', slots[0]!.x, slots[0]!.z, .78, .38, .56)
  private readonly bodies = [...this.panels.map(p => p.body), this.switch, this.flowers]
  private readonly locked = [...this.bodies, glassDoor]
  obstacles(unlocked: boolean) { return unlocked ? this.bodies : this.locked }
  readonly lights = new Map<string, Mode>()
  get light() { return this.lights.get('porch-light') ?? 'auto' }
  rockerAngle(b: Body) {
    const mode = b === this.switch ? this.light : this.lights.get(b.id) ?? 'auto'
    return mode === 'auto' ? 0 : mode === 'on' ? -.41 : .41
  }
  automatic = 1
  brightness(id: string) {
    const mode = this.lights.get(id) ?? 'auto'
    return mode === 'auto' ? this.automatic : Number(mode === 'on')
  }
  lit(id: string, automatic = this.automatic >= .5) {
    const mode = this.lights.get(id) ?? 'auto'
    return mode === 'auto' ? automatic : mode === 'on'
  }
  setLight(b: Body, mode: Mode, press: number) {
    this.lights.set(b === this.switch ? 'porch-light' : b.id, mode)
    this.cue(b, 'click', press)
  }
  draft = 0
  crackle = 0
  drink?: { table: Body; kind?: Drink; elapsed: number }
  get clock() { return this.time }
  rest?: Rest
  get relaxing() { return this.rest?.body.id === 'window-seat' }
  sip(kind:Drink='tea') {
    if (!this.drink && !this.rest?.leaving) this.drink = {table:windowTea,kind,elapsed:2.27}
  }
  preview?: Body
  reason = ''
  slot = 0
  private turning = 0
  get angle() { return this.turning }
  private contacts: Contacts
  private time = 0
  gesture?: { body: Body; start: number }

  constructor(contacts: Contacts) {
    super()
    this.contacts = contacts
    this.gate.reset(true)
  }

  private cue(body: Body, sound: ObjectSound, press = 0) {
    this.contacts.local(body, sound, this.time, press)
    if (sound !== 'wood' && sound !== 'cloth') this.gesture = { body, start: this.time }
  }

  // The mesh, glass cutout, lights and hit target share a single opening,
  // even when the player switches motion off halfway through a slide.
  alignWindow(instant: boolean) {
    if (instant) {
      this.draw=Number(this.curtains)
      this.slide=Number(this.glassOpen)
    }
    this.leftCurtain.draw = this.rightCurtain.draw = this.draw
    this.pictureLatch.x=-2.26+1.26*this.slide
  }

  room(dt: number, eye: Point) {
    this.settleRoom(dt)
    this.alignWindow(false)
    const inside = inCabin(eye)
    this.draft = inside ? Math.max(this.window.progress*clamp(1-Math.hypot(eye.x-sash.x,eye.z-10)/5),
      this.slide*clamp(1-Math.hypot(eye.x+2.26,eye.z-2)/5)) : 0
    this.crackle = inside && this.fire ? clamp(1-Math.hypot(eye.x-hearth.x,eye.z-hearth.z)/7) : 0
  }

  step(dt: number, time: number, eye: Pose, agents: readonly Point[], open: boolean, cat?: Point) {
    this.time = time
    this.room(dt,eye)
    const cup = this.drink
    if (cup?.kind) {
      const before = cup.elapsed
      cup.elapsed += dt
      const crossed = (t: number) => before < t && cup.elapsed >= t
      if (crossed(serving.pour)) this.contacts.local(cup.table,'pour',time,0)
      if (crossed(serving.stir) || crossed(serving.down)) this.contacts.local(cup.table,'china',time,0)
      if (crossed(serving.sip)) this.contacts.local(cup.table,'sip',time,0)
      if (cup.elapsed >= serving.end) delete this.drink
    }

    this.gate.open = open
    for (const panel of this.panels) {
      if (panel.step(dt, eye, agents, cat) && !panel.moving) this.cue(panel.body, 'wood')
    }
    if (this.gesture && time - this.gesture.start > .48 &&
        !this.panels.some(p => p.body === this.gesture?.body && p.moving && !p.blocked)) delete this.gesture
    if (this.rest) {
      const r = this.rest
      if (this.relaxing && !r.leaving) {
        eye.yaw = r.yaw + seatPan(eye.yaw-r.yaw)
        eye.pitch = seatTilt(eye.pitch)
      } else {
        eye.yaw = r.yaw + Math.max(-1.1, Math.min(1.1, eye.yaw-r.yaw))
        eye.pitch = r.pitch + Math.max(-.58, Math.min(.58, eye.pitch-r.pitch))
      }
      const duration = r.body.kind === 'bed' ? .52 : this.relaxing && !r.leaving ? .72 : .46
      r.amount = clamp(r.amount + (r.leaving ? -dt : dt)/duration)
      if (r.leaving && !r.amount) delete this.rest
    }
  }

  get blocked() { return this.panels.find(p => p.blocked) }

  prompt(b: Body) {
    if (b === this.pictureLatch) return this.glassOpen ? 'Khép' : 'Mở'
    if (b instanceof CurtainPanel) return this.curtains ? 'Mở' : 'Khép'
    if (b === this.roomSwitch || b.id === 'nightstand') return this.lit(b.id) ? 'Tắt' : 'Bật'
    if (b === memoryWall) return 'Mở'
    if (b.id === 'library') return 'Đọc'
    if (b === radioBody) return 'Mở'
    if (b === windowTea) return 'Uống'
    const panel = this.panels.find(p => p.body === b)
    if (panel) {
      if (panel.blocked) return 'Lùi khỏi lối đi'
      if (b === this.gate.body) return panel.open ? 'Đóng cổng' : 'Mở cổng'
      if (b === this.drawer.body) return panel.open ? 'Đẩy' : 'Kéo'
      return panel.open ? 'Khép' : 'Mở'
    }
    if (b === this.switch) return this.light === 'auto' ? 'Tắt' : this.light === 'off' ? 'Bật' : 'Tự động'
    if (b === this.flowers) return 'Nâng'
    if (b === hearth) return this.fire ? 'Tắt' : 'Nhóm lửa'
    if (teaTables.includes(b)) return 'Pha đồ uống'
    if (b.kind === 'bed') return 'Nằm nghỉ'
    if (b.kind === 'bench') return 'Ngồi'
    return ''
  }

  use(b: Body, pose: Pose, agents: readonly Point[], press: number) {
    const panel = this.panels.find(p => p.body === b)
    if (panel) {
      if (!panel.toggle(pose, agents)) return 'Lùi một bước để chừa lối'
      this.cue(b, panel === this.door || this.store.includes(panel) ? 'latch' : 'slide', press)
      return ''
    }
    if (b === this.switch) {
      this.setLight(b, this.light === 'auto' ? 'off' : this.light === 'off' ? 'on' : 'auto', press)
      return 'Đèn hiên · ' + (this.light === 'auto' ? 'Tự động' : this.light === 'on' ? 'Bật' : 'Tắt')
    }
    if (!pose.grounded || !walkable(pose.x, pose.z, this.bodies)) return 'Hãy đứng trên nền trống'
    if (b === this.pictureLatch) {
      this.glassOpen = !this.glassOpen
      this.cue(b,'slide',press)
      return ''
    }
    if (b instanceof CurtainPanel) {
      this.curtains = !this.curtains
      this.cue(b, 'cloth', press)
      return ''
    }
    if (b === this.roomSwitch || b.id === 'nightstand') {
      this.setLight(b,this.lit(b.id) ? 'off' : 'on',press)
      return ''
    }
    if (b === hearth) {
      this.fire = !this.fire
      this.cue(b, 'click', press)
      return ''
    }
    if (b === windowTea) {
      this.sip()
      return ''
    }
    if (teaTables.includes(b)) {
      this.drink = { table: b, elapsed: 0 }
      return ''
    }
    if (b === this.flowers) {
      this.preview = { ...b }
      this.turning = b.yaw ?? 0
      this.aim(pose)
      this.cue(b, 'lift', press)
      return ''
    }
    if (b.kind !== 'bed' && b.kind !== 'bench') return ''
    this.rest = { body: b, entry: { x: pose.x, z: pose.z }, yaw: pose.yaw, pitch: pose.pitch, amount: 0, leaving: false }
    // The downward aim used to select the cushion must not consume the seated look range.
    if (this.relaxing) pose.pitch = 0
    this.cue(b, b.kind === 'bed' ? 'cloth' : 'wood', press)
    return ''
  }

  leave(pose: Pose, instant = false) {
    const r = this.rest
    if (!r) return
    if (this.drink?.table === windowTea) delete this.drink
    const b = r.body
    const exits = [r.entry, { x: b.x, z: b.z - b.d/2 - .6 }, { x: b.x, z: b.z + b.d/2 + .6 },
      { x: b.x - b.w/2 - .6, z: b.z }, { x: b.x + b.w/2 + .6, z: b.z }, { x: 0, z: 0 }]
    const exit = b.kind === 'bed' ? bedExit(this.bodies,r.entry) : exits.find(p => walkable(p.x, p.z, this.bodies))
    if (!exit) return
    Object.assign(pose, exit, { surface: groundAt(exit.x, exit.z), vx: 0, vz: 0 })
    if (!r.leaving && !instant) this.cue(b, b.kind === 'bed' ? 'cloth' : 'wood')
    if (this.relaxing && !r.leaving) {
      r.exitLook = { yaw: pose.yaw, pitch: pose.pitch }
      pose.yaw = r.yaw
      pose.pitch = r.pitch
    }
    this.reclined = this.blanket = false
    r.leaving = true
    if (instant) delete this.rest
  }

  view(eye: { x: number; y: number; z: number; yaw: number; pitch: number }, steady: boolean) {
    const r = this.rest
    if (!r) return
    const b = r.body, bed = b.kind === 'bed'
    const progress = steady ? Number(!r.leaving) : r.amount
    const t = smooth(progress)
    const delta = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
    if (this.relaxing) {
      // Cross the front lip, load the cushion, then lean back against the
      // pillows. The same path runs backwards from the last head pose.
      const approach = smooth(clamp(progress/.72))
      const sit = smooth(clamp((progress-.18)/.62))
      const lean = smooth(clamp((progress-.62)/.38))
      const look = r.exitLook ?? eye
      const turn = delta(windowEye.yaw-r.yaw)
      eye.x += (windowEye.x+.115-eye.x)*approach - .115*lean
      eye.z += (windowEye.z+.05-eye.z)*approach - .05*lean
      eye.y += (land.level+windowEye.y+.056-eye.y)*sit - .056*lean
      eye.yaw = r.yaw + (turn+seatPan(look.yaw-r.yaw))*t
      eye.pitch = r.pitch + (windowEye.pitch+seatTilt(look.pitch)-r.pitch)*t
      return sit
    }
    const dining = diningChairs.some(chair => b.id === chair.id)
    const facing = bed ? bedside.lying.yaw
      : b.id === 'sofa' ? -.43 : dining ? -Math.PI/2 : b.id === 'woven' ? Math.PI/2
      : b.id === 'fireside' ? Math.atan2(b.x-hearth.x,b.z-hearth.z)
      : b.kind === 'bench' && b.id !== 'porch-seat' ? Math.PI : 0
    const turn = delta(facing - r.yaw)
    const pan = Math.max(-1.1, Math.min(1.1, eye.yaw - r.yaw))
    if (bed) {
      // Pass through the seated posture before settling onto the pillow.
      const side = (r.leaving ? eye.x : r.entry.x) > b.x ? 1 : -1
      const sit = bedside.sitting, lie = bedside.lying
      const up = smooth(Math.min(1,progress*2)), down = smooth(Math.max(0,progress*2-1))
      eye.x += (b.x+side*(b.x-sit.x)-eye.x)*up
      eye.z += (sit.z-eye.z)*up
      eye.y += (land.level+sit.y-eye.y)*up
      eye.x += (lie.x-eye.x)*down
      eye.z += (lie.z-eye.z)*down
      eye.y += (land.level+lie.y-eye.y)*down + .05*Math.sin(Math.PI*down)
    } else {
      // Approach the nearer cushion from either end of a long seat.
      const dx = b.id === 'sofa' ? (r.entry.x<b.x ? -.375 : .375) : 0
      const dz = b.id === 'woven' ? Math.max(-.59,Math.min(.59,r.entry.z-b.z)) : 0
      eye.x += (b.x + dx - eye.x)*t
      eye.z += (b.z + dz - eye.z)*t
      eye.y -= .42*t
      if (b.id==='sofa') {
        const lean = (steady ? Number(this.reclined) : this.lean)*t
        eye.y -= .194*lean
        eye.z += .122*lean
        eye.pitch += .15*lean
      }
    }
    eye.yaw = r.yaw + pan + turn*t
    const pitch = bed ? bedside.lying.pitch + (bedside.sitting.pitch-bedside.lying.pitch)*(1-t)
      : dining ? -.24 : -.08
    eye.pitch += (pitch + Math.max(-.58, Math.min(.58, eye.pitch-r.pitch)) - eye.pitch)*t
  }

  aim(pose: Pose, cat?: Point) {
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
      : b.x+w > entry.x-entry.width/2 && b.x-w < entry.x+entry.width/2 && b.z-d < entry.z+entry.leaf+.1 ? 'Vướng lối cửa'
      : !clearPlacement(pose, b, nearby(pose.x, pose.z), this.bodies, this.flowers) ? 'Có vật che vị trí đặt'
      : gap(pose.x, pose.z, b) < (player.radius+.08)**2 ? 'Lùi khỏi vị trí đặt'
      : (cat && gap(cat.x, cat.z, b) < player.radius**2) ||
        nearby(b.x, b.z).some(o => Math.abs(o.x-b.x) < w+o.w/2 && Math.abs(o.z-b.z) < d+o.d/2)
        ? 'Vị trí đã có vật' : ''
  }

  rotate(pose: Pose, cat?: Point) {
    this.turning = (this.turning + Math.PI/2) % (2*Math.PI)
    this.aim(pose, cat)
    this.contacts.local(this.preview!, 'click', this.time, 0)
  }

  place(pose: Pose, press: number, cat?: Point) {
    this.aim(pose, cat)
    if (!this.preview || this.reason) return this.reason
    Object.assign(this.flowers, this.preview)
    delete this.preview
    this.cue(this.flowers, 'wood', press)
    return 'Đã đặt khay hoa'
  }

  cancel() {
    delete this.drink
    delete this.preview
    delete this.gesture
    for (const p of this.panels) {
      if (p !== this.gate && p.moving) p.cancel()
    }
  }
}
