import { species } from '../animals/config'
import { pending } from '../animals/herd'
import { bank, sites, tools, type Body } from './layout'
import type { Intent } from './contact'
import { inCabin } from './cabin'
import { shelves } from './decor'
import { radioBody, teaTables } from './fixtures'
import { TargetPicker } from './target'
import { stage } from '../farm/farm'
import { nearby, type Pose } from './navigation'
import { isFarmTool, isPlotAction, nextSupply, type Command, type Supply } from '../input/input'
import { plotActions } from '../farm/plotActions'
import { balance, crops, seed, varieties } from '../farm/config'
import type { FarmSession } from '../farm/session'
import { hint } from '../animals/actions'
import { behavior } from '../animals/ai'
import { gesture } from '../animals/gesture'
import { clearCast, fishingSpot } from '../fishing/cast'
import { rod } from '../fishing/config'

export function location(p: Pose) {
  let nearest = sites[0]!,
    distance = Infinity
  for (const site of sites) {
    const d = Math.hypot(site.x - p.x, site.z - p.z)
    if (d < distance) {
      nearest = site
      distance = d
    }
  }
  if (inCabin(p)) return 'Nhà gỗ'
  if (p.x >= 19 && p.x <= 30 && p.z < 2.5 && p.z >= -3.7) return 'Vườn rau'
  if (p.x >= 31 && p.x < 41 && p.z >= 1 && p.z < 16) return 'Ao vịt'
  if (p.x > 19 && p.x < 31 && p.z >= -1 && p.z < 15) return 'Sân gà'
  if (p.x > -24 && p.x < -13 && p.z >= -6 && p.z < 11) return 'Kho dụng cụ'
  if (p.x >= -13 && p.x <= -7 && p.z >= -6 && p.z < 1) return 'Quầy ven đường'
  if (p.x > 8 && p.x <= 19 && p.z >= -6 && p.z < 7) return 'Vườn rau'
  if (distance < 6 || (p.x > -41 && p.x < -17 && p.z > 14 && p.z < 36)) {
    return distance < 6 ? nearest.name : 'Đồng cỏ'
  }
  if (bank(p.x, p.z) < 8) return 'Đường ven hồ'
  return Math.abs(p.x) < 34 && p.z > -12 && p.z < 22 ? 'Đường làng' : 'Rừng thông'
}

export const tips = [
  'Hướng tâm vào vật ở gần để xem.',
  'Cuốc dùng để xới ô đất trống.',
  'Gieo hạt trên đất đã xới.',
  'Bình tưới dùng để giữ ẩm cho luống.',
  'Giỏ tre đựng rau đến kỳ thu hoạch.',
  'Đứng ở đầu bến, nhìn ra mặt hồ.',
]

export class Interaction {
  slot = 0
  private outdoorSlot?: number
  supply: Supply = 'lettuce'
  private farm: FarmSession | undefined
  target: Body | undefined
  private readonly dynamic: Body[] = []
  private readonly picker = new TargetPicker()
  private noteId = ''
  private suggested = 0
  private shownSuggestion = 0
  private awaitingTool = false
  private row?: {
    action: 'water' | 'sow' | 'pick'
    supply: Supply
    slot: number
    visited: Set<string>
    total: number
  }
  private lastPress = 0
  private gathering?: { intent: Intent; id: string; index: number; produced: number; elapsed: number; duration: number }

  get collecting() {
    return !!this.gathering
  }

  interrupt(pose?: Pose) {
    if (pose && this.farm) {
      if (this.farm.fixtures.drink) this.target = undefined
      this.farm.fixtures.leave(pose, true)
      this.farm.fixtures.cancel()
      this.farm.decor.cancel()
      this.farm.cancelMeal()
    }
    if (this.gathering) {
      this.farm?.contacts.cancel(this.gathering.intent)
      this.farm?.agents[this.gathering.index]?.collect(false)
    }
    delete this.gathering
    delete this.row
  }

  constructor(farm?: FarmSession) {
    this.farm = farm
  }
  private readonly localOff = new Set<string>()
  get unlit() {
    if (!this.farm) return this.localOff
    return new Set([...this.farm.fixtures.lights].filter(([,mode]) => mode === 'off').map(([id]) => id))
  }
  lit(id: string) {
    return this.farm?.fixtures.lit(id) ?? !this.localOff.has(id)
  }
  private message = ''
  private remaining = 0

  private plotRequirement(id: string) {
    const farm = this.farm?.farm
    const p = farm?.plots[id]
    if (!p || !farm) return 'Mở rộng tại quầy ven đường'
    if (this.slot === 0 || this.slot === 5) return ''
    if (this.slot === 1) return p.cropId ? 'Đã có cây' : p.tilled ? 'Đã xới đất' : ''
    if (!p.tilled) return 'Cần xới đất trước'
    if (this.slot === 2) {
      if (this.supply !== 'fertilizer') {
        if (p.cropId) return 'Đã có cây'
        return farm.inventory[seed(this.supply)] ? '' : 'Hết hạt giống'
      }
      if (!p.cropId) return 'Chưa có cây'
      if (p.fertilized) return 'Đã bón phân'
      if (stage(p) === 'mature') return 'Cây đã chín'
      return farm.inventory.fertilizer ? '' : 'Hết phân bón'
    }
    if (this.slot === 3) return p.moisture >= 100 ? 'Đất đã đủ ẩm' : ''
    if (!p.cropId) return 'Chưa có cây'
    return stage(p) === 'mature' ? '' : 'Cây đang lớn'
  }

  private preferred = (body: Body) => {
    if (this.slot === 0) return true
    const farm = this.farm?.farm
    if (!farm) return false
    if (body.kind === 'animal' && this.slot === 4) {
      const a = farm.herd.animals.find(a => a.id === body.id)
      return !!a && !!species[a.species].hold && !!pending(a)
    }
    if (body.kind !== 'plot') return this.slot === 4 && body.kind === 'nest'
    return this.slot !== 5 && !this.plotRequirement(body.id)
  }

  private suggest(body: Body) {
    const farm = this.farm?.farm
    if (!farm || this.slot !== 0 || this.farm?.status !== 'ready') return 0
    if (body.kind === 'animal') {
      const i = farm.herd.animals.findIndex(a => a.id === body.id)
      const a = farm.herd.animals[i]
      return a && species[a.species].hold && pending(a) && this.farm.agents[i]?.mode !== 'sleep' ? 4 : 0
    }
    const p = farm.plots[body.id]
    if (!p) return 0
    if (!p.tilled) return 1
    if (!p.cropId) return 2
    if (stage(p) === 'mature') return 4
    return p.moisture < 100 ? 3 : 0
  }

  private resolve(pose: Pose, touch: boolean, help: boolean) {
    const previous = this.target?.id
    const line = this.farm?.fishing
    const session = this.farm
    this.target = undefined
    if (!session?.fixtures.rest && !session?.fixtures.preview && !session?.farm.pendingCatch &&
        (!line || (line.phase === 'Idle' && !(this.slot === 5 && fishingSpot(pose))))) {
      const moving = session?.targets(this.dynamic) ?? this.dynamic
      if (session && !this.slot && !session.creative && !session.serving && !session.decor.held &&
          pose.grounded && session.cat.canPet && !session.cat.onSeat &&
          Math.abs(session.cat.x - pose.x) < 2.5 && Math.abs(session.cat.z - pose.z) < 2.5)
        moving.push(session.catTarget())
      this.target = this.picker.pick(pose, nearby(pose.x, pose.z), moving,
        touch, previous, this.preferred, this.gathering?.id)
    }
    this.suggested = help && this.target ? this.suggest(this.target) : 0
    if (previous !== this.target?.id || this.suggested !== this.shownSuggestion) this.shownSuggestion = 0
    if (this.noteId && this.noteId !== this.target?.id) {
      this.noteId = ''
      this.remaining = 0
    }
  }

  update(pose: Pose, command: Command | undefined, dt: number, held = false, toggleUse = false,
    touch = false, help = false, aimId?: string, press?: number) {
    // The player can cross the sill after input was queued but before this tick.
    if (inCabin(pose)) {
      if (this.outdoorSlot === undefined) {
        this.outdoorSlot = this.slot
        this.interrupt()
        if (this.slot) this.remaining = 0
        this.slot = 0
      }
      if (isFarmTool(command)) command = undefined
    } else if (this.outdoorSlot !== undefined) {
      this.slot = this.outdoorSlot
      delete this.outdoorSlot
    }
    if ((command === 'act' || isPlotAction(command)) && press !== undefined) {
      if (press <= this.lastPress) command = undefined
      else this.lastPress = press
    }
    const objects = this.farm?.fixtures
    const session = this.farm
    if (session?.catNotice) {
      this.message = session.catNotice
      session.catNotice = this.noteId = ''
      this.remaining = 2.4
    }
    if (isPlotAction(command)) {
      // The camera may have moved since the click. Validate before changing
      // tools, then perform exactly one action in this same simulation tick.
      if (!session?.writable || session.inventoryPending || session.serving || session.decor.held ||
          this.slot !== 0 || !aimId) return
      this.resolve(pose, touch, help)
      const plot = session.farm.plots[aimId]
      if (this.target?.kind !== 'plot' || this.aimId !== aimId || !plot ||
          !plotActions(session.farm, plot, session.time)[command]) return
      if (command === 'plot:seeds') {
        const available = varieties.find(id => session.farm.inventory[seed(id)])
        if (!available) return
        const supply = this.supply !== 'fertilizer' && session.farm.inventory[seed(this.supply)]
          ? this.supply : available
        this.dispatch(pose, { supply }, dt, false, false, aimId)
      } else {
        const action = ({ 'plot:till': 'till', 'plot:feed': 'feed', 'plot:water': 'water', 'plot:pick': 'pick' } as const)[command]
        const tool = action === 'feed' ? { supply: 'fertilizer' as const } : action === 'till' ? 1 : action === 'water' ? 3 : 4
        this.dispatch(pose, tool, dt, false, false, aimId)
        this.workPlot(session, aimId, action)
      }
      this.resolve(pose, touch, help)
      return
    }
    if (session?.decor.held) {
      this.remaining = 0
      this.target = undefined
      if (command === 'cancel' || typeof command === 'number' || typeof command === 'object' ||
          (!session.writable && !session.creative)) {
        session.decor.cancel()
        if (!session.creative && (typeof command === 'number' || typeof command === 'object'))
          this.dispatch(pose,command,dt,false,false,aimId)
        return
      }
      if ((command === 'rotate' || command === 'putAway') && aimId !== undefined && aimId !== this.aimId) return
      const b = session.decor.aim(pose,session.layout,session.obstacles,command === 'rotate')
      if (b && command === 'rotate') session.contacts.local(b,'click',session.time,0)
      if (command === 'putAway' || (command === 'act' && (aimId === undefined || aimId === this.aimId))) {
        this.message = session.place(pose,command === 'putAway')
        this.remaining = this.message ? 1.4 : 0
      }
      return
    }
    if (command === 'putAway') return
    if (session?.serving) {
      this.resolve(pose, touch, false)
      const switching = typeof command === 'number' || typeof command === 'object'
      const seat = session.serving.seat
      const outOfReach = seat ? seat !== session.diningSeat : this.target?.id !== 'kitchen'
      if (command === 'cancel' || switching || outOfReach || !pose.grounded) {
        session.cancelMeal()
        if (seat && switching) objects?.leave(pose)
        if (switching) this.dispatch(pose, command, dt, false, false, aimId)
      } else {
        this.message = session.tickMeal(dt)
        this.remaining = this.message ? 2 : 0
      }
      return
    }
    if (objects?.relaxing) {
      this.target = undefined
      this.remaining = 0
      if (!session?.writable || command === 'stand' || command === 'cancel') objects.leave(pose,!session?.writable)
      else if (session.cat.petTime >= 2 && !objects.rest?.leaving) {
        if (command === 'tea' || command === 'coffee' || command === 'cocoa') objects.sip(command)
        else if (command === 'petCat' && !objects.drink && session.cat.onSeat && session.cat.canPet &&
            session.careForCat('pet').ok) session.cat.pet(pose)
      }
      return
    }
    if (command === 'stand' || command === 'petCat') return
    if (objects?.drink) {
      const cup = objects.drink
      this.resolve(pose, touch, false)
      this.remaining = 0
      if (cup.table !== this.target || !pose.grounded || !this.farm?.writable ||
          command === 'cancel' || typeof command === 'number' || typeof command === 'object') {
        delete objects.drink
        if (typeof command === 'number' || typeof command === 'object') this.dispatch(pose, command, dt, false, false, aimId)
      } else if (!cup.kind && (command === 'tea' || command === 'coffee')) {
        cup.kind = command
      } else if (cup.kind && command === 'act' && (aimId === undefined || aimId === this.aimId)) {
        delete objects.drink
      }
      return
    }
    if (command === 'tea' || command === 'coffee') return
    if (objects?.rest || objects?.preview) {
      this.target = undefined
      this.remaining = 0
      if (command === 'cancel' || typeof command === 'number' || typeof command === 'object' || !this.farm?.writable) {
        objects.leave(pose, !this.farm?.writable)
        objects.cancel()
        if (typeof command === 'number' || typeof command === 'object') this.dispatch(pose, command, dt, false, false, aimId)
      } else if (objects.rest) {
        if (command === 'act') objects.leave(pose)
      } else {
        objects.aim(pose, session?.cat)
        if (command === 'rotate' && (aimId === undefined || aimId === this.aimId)) objects.rotate(pose, session?.cat)
        if (command === 'act' && (aimId === undefined || aimId === this.aimId)) {
          this.message = objects.place(pose, this.lastPress, session?.cat)
          this.remaining = objects.preview ? 0 : 1.6
        }
      }
      return
    }
    if (command === 'rotate') return
    if (command === 'cancel') objects?.cancel()
    const gate = this.farm?.farm.herd.open
    const slot = this.slot
    const supply = this.supply
    const phase = this.farm?.fishing.phase
    this.resolve(pose, touch, help)
    if (session && (session.creative || shelves.includes(this.target!) || this.target?.id.startsWith('decor-'))) {
      this.remaining = Math.max(0,this.remaining-dt)
      if (typeof command === 'number' && !session.creative) this.dispatch(pose,command,dt,false,false,aimId)
      if (command !== 'act' || !this.target || (aimId !== undefined && aimId !== this.aimId)) return
      if ((!session.writable && !session.creative) || !pose.grounded || session.inventoryPending) return
      this.slot = this.remaining = 0
      const item = session.layout.find(p => 'decor-'+p.id === this.target?.id)
      if (item) {
        session.lift(item.id)
        this.target = undefined
      } else if (shelves.includes(this.target)) session.visit('decor')
      return
    }
    if (command === 'autoLight') {
      const lamp = this.target
      if (lamp?.kind === 'lamp' && this.farm?.writable && objects && aimId === lamp.id) {
        objects.setLight(lamp, 'auto', this.lastPress)
        this.message = lamp.label + ' · Tự động'
        this.remaining = 1.6
        this.slot = 0
      }
      return
    }
    this.dispatch(pose, command, dt, held, toggleUse, aimId)
    // A tool switch, gate movement or fishing transition invalidates this tick's result.
    if (gate !== this.farm?.farm.herd.open || slot !== this.slot || supply !== this.supply ||
        phase !== this.farm?.fishing.phase) this.resolve(pose, touch, help)
  }

  private dispatch(pose: Pose, command: Command | undefined, dt: number, held: boolean, toggleUse: boolean,
    aimId: string | undefined) {
    if (!this.farm?.inventoryPending) this.remaining -= dt
    if (command === 'cancel' || typeof command === 'number' || typeof command === 'object') {
      this.farm?.stopPresentation()
    }
    if (command !== undefined) this.noteId = ''
    const active = toggleUse && ((this.row && this.row.action !== 'sow') || this.gathering)
    if (command === 'stopTool' || (active && command === 'act')) {
      this.farm?.stopPresentation()
      this.interrupt()
      this.message = 'Đã dừng'
      this.remaining = 1
      return
    }
    if (active) held = true
    if (!held || command !== undefined) delete this.row
    const gathering = this.gathering
    if (gathering && this.farm) {
      const animal = this.farm.farm.herd.animals[gathering.index]
      if (!held || command !== undefined || this.target?.id !== gathering.id || !this.farm.writable ||
          this.slot !== gathering.intent.slot || animal?.id !== gathering.id || animal.produced !== gathering.produced ||
          !pending(animal) || this.farm.agents[gathering.index]?.mode === 'sleep') {
        this.interrupt()
        this.remaining = 1.1
        this.message = 'Đã dừng · Sản phẩm vẫn còn'
        if (command === 'act') return
      } else {
        gathering.elapsed += dt
        if (gathering.elapsed + 1e-8 >= gathering.duration) {
          this.message = this.farm.gather(gathering.id, gathering.produced, gathering.duration, gathering.intent)
          this.remaining = 2
          this.interrupt()
        }
        return
      }
    }
    const line = this.farm?.fishing
    if (
      line &&
      this.farm &&
      (line.phase !== 'Idle' || (this.slot === 5 && command === 'act' && fishingSpot(pose)))
    ) {
      this.remaining = 0
      if (command === 'cancel') {
        line.cancel()
        return
      }
      if (typeof command === 'number' || typeof command === 'object') {
        if (line.phase === 'Caught' || command === this.slot) return
        line.cancel()
      } else {
        this.farm.angle(pose, dt, command === 'act', held)
        return
      }
    }
    if (command === undefined && !this.row) return
    if (command === 'cancel') {
      this.slot = this.remaining = 0
      return
    }
    if (typeof command === 'number' || typeof command === 'object') {
      if (typeof command === 'object') {
        this.supply = command.supply
        this.slot = 2
      } else if (command === 2 && this.slot === 2) {
        this.supply = nextSupply(this.supply)
      } else if (Number.isInteger(command) && tools[command]) this.slot = command
      this.message = this.slot === 2 ? '' : tools[this.slot]!
      this.remaining = 1.1
      return
    }
    const body = this.target
    if (command === 'act' && aimId !== undefined && aimId !== (body?.id ?? '')) {
      this.remaining = 0
      return
    }
    if (command === 'act' && this.awaitingTool) return
    if (command === 'act' && this.suggested) {
      if (this.shownSuggestion !== this.suggested) return
      this.awaitingTool = true
      this.slot = this.suggested
      if (this.slot === 2 && this.supply === 'fertilizer') this.supply = 'lettuce'
      this.remaining = 0
      return
    }
    if (command === undefined) {
      const row = this.row
      if (!this.farm?.writable || !row || row.slot !== this.slot || row.supply !== this.supply) {
        this.interrupt()
        return
      }
      const plot = body?.kind === 'plot' && this.farm.farm.plots[body.id]
      if (!plot || !plot.tilled || row.visited.has(plot.id)) return
      if (row.action === 'water' && (plot.moisture >= 100 ||
          Math.round(this.farm.time * 1e6) / 1e6 - plot.wateredAt < balance.cooldown)) return
      if (row.action === 'sow' && plot.cropId) return
      if (row.action === 'pick' && stage(plot) !== 'mature') return
      this.workPlot(this.farm, plot.id, row.action)
      return
    }
    this.remaining = 2.8
    const session = this.farm
    if (session && body && !session.writable) {
      this.message = 'Chưa thể thao tác lúc này'
      return
    }
    const begin = (kind: Intent['action']) =>
      session!.contacts.begin(kind, body!.id, this.slot, session!.time, this.lastPress)
    const index = this.farm?.farm.herd.animals.findIndex((a) => a.id === body?.id) ?? -1
    const animal = this.farm?.farm.herd.animals[index]
    if (this.farm && animal && this.slot === 4 && species[animal.species].hold) {
      const duration = species[animal.species].hold
      if (!pending(animal)) this.message = 'Chưa có sản phẩm'
      else if (this.farm.agents[index]!.mode === 'sleep') this.message = 'Để ' + animal.name + ' ngủ'
      else if ((!held && !toggleUse) || this.farm.status !== 'ready') this.message = 'Giữ ' + duration + ' giây để thu'
      else {
        this.farm.agents[index]!.collect(true,pose)
        this.gathering = { intent: begin('gather'), id: animal.id, produced: animal.produced, elapsed: 0, duration, index }
        this.farm.caring = gesture(this.gathering.intent, this.farm.farm.herd)
        this.remaining = 0
      }
    } else if (session && body?.id === 'black-cat') {
      this.remaining = 0
      session.visit('cat')
    } else if (session && (body?.id === 'library' || body?.id === 'wall')) {
      session.visit(body.id)
    } else if (session && body?.id === 'aquarium') {
      this.remaining = 0
      session.visit('aquarium')
    } else if (session && body === radioBody) {
      session.visit('radio')
    } else if (session && body && (body.kind === 'fixture' || body.kind === 'bench' || body.kind === 'bed' || teaTables.includes(body))) {
      this.message = session.fixtures.use(body, pose, session.agents, this.lastPress)
      if ((!this.message && body !== session.fixtures.door.body) || body === session.fixtures.switch) this.slot = 0
      if (session.fixtures.preview || session.fixtures.rest) this.target = undefined
    } else if (this.farm && body?.id === 'valve') this.message = this.farm.irrigate(begin('irrigate'))
    else if (this.farm && body?.id === 'glass-door') {
      this.farm.contacts.local(body, 'latch', this.farm.time, this.lastPress)
      this.message = 'Mở nhà kính tại quầy ven đường'
    } else if (body && this.farm && hint(this.farm.farm.herd, body.id)) {
      const intent = begin('care')
      this.message = this.farm.care(body.id, pose, intent)
      if (body === this.farm.gate && intent.state === 'applied') {
        this.farm.fixtures.gesture = { body, start: this.farm.time }
      }
      this.remaining = 1.9
    } else if (session && body?.id === 'kitchen' && pose.grounded) {
      this.slot = this.remaining = 0
      session.visit('kitchen')
    } else if (this.farm && (body?.kind === 'stall' || body?.kind === 'crate')) {
      this.remaining = 0
      this.farm.visit(body.kind === 'stall' ? 'shop' : 'storage')
    } else if (body?.kind === 'lamp') {
      if (session) {
        session.fixtures.setLight(body, this.lit(body.id) ? 'off' : 'on', this.lastPress)
        this.slot = 0
      } else if (!this.localOff.delete(body.id)) this.localOff.add(body.id)
      this.message = this.lit(body.id) ? 'Đã thắp đèn' : 'Đã tắt đèn'
    } else if (body?.kind === 'plot') {
      const action = [null, 'till', this.supply === 'fertilizer' ? 'feed' : 'sow', 'water', 'pick'] as const
      const use = action[this.slot]
      if (use && session) {
        if ((held || (toggleUse && use !== 'sow')) && (use === 'water' || use === 'sow' || use === 'pick')) {
          this.row = { action: use, supply: this.supply, slot: this.slot, visited: new Set(), total: 0 }
        }
        this.workPlot(session, body.id, use)
      } else this.message = this.slot === 5 ? tips[5]! : 'Cuốc · Túi hạt · Bình tưới · Giỏ'
    } else {
      if (body?.note) this.noteId = body.id
      this.message = body?.note || tips[this.slot]!
    }
  }

  private workPlot(session: FarmSession, id: string, action: 'till' | 'sow' | 'feed' | 'water' | 'pick') {
    const row = this.row
    const crop = this.supply === 'fertilizer' ? 'lettuce' : this.supply
    const plot = session.farm.plots[id]
    const intent = session.contacts.begin(action, id, this.slot, session.time, this.lastPress)
    this.message = session.perform(id, action, crop, intent)
    this.remaining = 1.6
    if (!row || action === 'water') return
    if (intent.state === 'applied') {
      row.visited.add(id)
      if (action === 'pick' && plot?.cropId) {
        row.total += crops[plot.cropId].yield
        // The HUD gates the entire receipt on the committed inventory.
        if (row.visited.size > 1) this.message = '+' + row.total + ' nông sản vào túi · ' + row.visited.size + ' ô'
      }
    } else if (action === 'pick' && plot && stage(plot) === 'mature') {
      if (row.total) this.message = 'Túi đầy · Đã thu ' + row.total + ' · Cây vẫn trên luống'
      delete this.row
    }
    if (action === 'sow' && !session.farm.inventory[seed(crop)]) {
      if (intent.state === 'applied') this.message += ' · Hết hạt'
      delete this.row
    }
  }

  get aimId() {
    const objects = this.farm?.fixtures
    const held = this.farm?.decor.held
    if (held) return held.id + held.slot + held.rotation
    if (objects?.relaxing) return 'relax'
    if (objects?.drink) return objects.drink.kind ?? 'choose-drink'
    return objects?.preview ? 'snap-' + objects.slot + '-' + objects.angle : this.target?.id ?? ''
  }

  hud(pose: Pose) {
    this.shownSuggestion = this.suggested
    this.awaitingTool = false
    const line = this.farm?.fishing
    const ready = this.slot === 5 && fishingSpot(pose)
    const fishing =
      line && (ready || line.phase !== 'Idle')
        ? {
            phase: line.phase,
            cast: line.cast,
            elapsed: line.elapsed,
            distance: line.phase === 'Idle' ? rod.max : line.phase === 'Charging' ? line.cast : line.distance,
            valid:
              line.phase === 'Idle' || line.phase === 'Charging'
                ? clearCast(pose, line.phase === 'Idle' ? rod.max : line.cast)
                : line.valid,
            failure: line.failure,
            tension: line.tension,
            danger: line.danger,
            surge: line.surge,
            winding: line.winding,
            remaining: line.window - line.elapsed,
            locked: line.locked,
            nibble: line.phase === 'Waiting' && line.wait - line.elapsed < 1.4,
          }
        : null
    const receipt = this.farm?.inventoryPending
      ? this.farm.status === 'error'
        ? 'Chưa lưu được túi đồ'
        : 'Đang lưu túi đồ…'
      : this.farm?.status === 'error' ? 'Chưa lưu được thay đổi' : this.message
    const body = fishing ? undefined : this.target
    const animal =
      body?.kind === 'animal' ? this.farm?.farm.herd.animals.findIndex((a) => a.id === body.id) : undefined
    const activity = animal !== undefined ? this.farm?.agents[animal]?.mode : undefined
    const a = animal === undefined ? undefined : this.farm?.farm.herd.animals[animal]
    const product = a && species[a.species]
    const care =
      body?.id === 'valve'
        ? 'Tưới toàn bộ nhà kính'
        : product?.hold && this.slot === 4
          ? (a?.species === 'sheep' ? 'Xén len' : 'Vắt sữa') + ' · Giữ ' + product.hold + ' giây'
          : body && this.farm
            ? hint(this.farm.farm.herd, body.id)
            : ''
    const plotId = body?.kind === 'plot' ? body.id : ''
    const seed = this.supply === 'fertilizer' ? 'Bón phân' : 'Gieo ' + crops[this.supply].name.toLowerCase()
    const objects = this.farm?.fixtures
    const held = this.farm?.decor.held
    const action = body?.id === 'aquarium' ? 'Ngắm bể cá' : body && shelves.includes(body) ? 'Trang trí' : body?.id.startsWith('decor-') ? 'Nhấc' : (body && objects?.prompt(body)) || (
      body?.id === 'kitchen' ? 'Chọn món' : body?.kind === 'stall'
        ? 'Mua bán'
        : body?.kind === 'crate'
          ? 'Mở kho'
          : body?.kind === 'lamp'
            ? this.lit(body.id) ? 'Tắt' : 'Thắp'
            : plotId
              ? this.plotRequirement(plotId) || ['Xem', 'Xới đất', seed, 'Giữ để tưới', 'Thu hoạch', 'Xem'][this.slot]
              : body?.kind === 'sign' || body?.id === 'bench' ? 'Đọc' : 'Xem')
    return {
      resting: !!objects?.rest,
      seatCat: !!objects?.relaxing && !!this.farm?.cat.onSeat && !!this.farm.cat.canPet,
      stroking: !!objects?.relaxing && !!this.farm && this.farm.cat.petTime < 2,
      mealProgress: this.farm?.serving?.phase === 'active' ? this.farm.serving.elapsed / this.farm.serving.duration : 0,
      choosingDrink: !!objects?.drink && !objects.drink.kind,
      sipping: !!objects?.drink?.kind,
      manualLamp: !!objects && body?.kind === 'lamp' && (objects.lights.get(body.id) ?? 'auto') !== 'auto',
      placing: !!objects?.preview,
      decorating: !!held,
      usingTool: !!this.gathering || !!this.row,
      gathering: this.gathering ? this.gathering.elapsed / this.gathering.duration : 0,
      animal: animal ?? -1,
      fishing,
      activity:
        product?.hold && activity === 'eat'
          ? 'Ăn cỏ'
          : product?.hold && activity === 'food'
            ? 'Tìm cỏ'
            : activity
              ? behavior[activity]
              : '',
      aimId: this.aimId,
      plotId,
      supply: this.supply,
      slot: this.slot,
      inside: inCabin(pose),
      area: location(pose),
      message: objects?.blocked ? 'Lùi một bước để chừa lối' : fishing
        ? ''
        : this.remaining > 0
          ? receipt
          : this.slot === 5 && !body
            ? 'Đến đầu bến hoặc đứng sát bờ hồ'
            : '',
      prompt:
        this.farm?.inventoryPending || this.farm?.status === 'error' ? '' :
        held ? this.farm!.decor.reason || 'Đặt · Ô ' + held.slot.slice(-2) + ' · ' + held.rotation + '°' :
        this.farm?.creative && (!body || (!shelves.includes(body) && !body.id.startsWith('decor-'))) ? 'Đến kệ cạnh giường hoặc cửa sổ sau' :
        objects?.drink ? objects.drink.kind ? 'Dừng · ' + (objects.drink.kind === 'tea' ? 'Trà nóng' : objects.drink.kind === 'coffee' ? 'Cà phê' : 'Cacao') : '' :
        objects?.rest ? (objects.rest.body.kind === 'bed' ? 'Thức dậy' : 'Đứng lên') :
        objects?.preview ? objects.reason || 'Đặt khay hoa' :
        body?.id === 'black-cat' ? 'Gặp mèo' :
        body && this.suggested
          ? 'Cầm ' + tools[this.suggested]!.toLowerCase() + ' · ' + body.label
          : activity === 'sleep'
            ? 'Để ' + body?.label + ' ngủ'
            : care
              ? care + (body && !care.includes(body.label!) ? ' · ' + body.label : '')
              : body ? action + ' · ' + body.label : '',
    }
  }
}
