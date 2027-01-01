import { CatAgent } from '../companion/ai'
import { purchase, type Purchase } from './expansion'
import { knownAnimal } from '../animals/herd'
import { species } from '../animals/config'
import type { SaveRepository } from '../persistence/save'
import { act, advance, irrigate, createFarm, stage, type Action, type Farm, type Plot, type Result } from './farm'
import type { CropId, Speed, Weather } from './config'
import { adjust } from '../inventory/items'
import { trade, relief, type Order } from '../inventory/trade'
import { Fishing } from '../fishing/fishing'
import { actOnFish, releaseLegacy, type FishAction, type FishPlace } from '../fishing/specimens'
import { fishHistory, journalAction, record, total } from '../fishing/journal'
import type { FishId, Water } from '../fishing/config'
import type { EnvironmentSnapshot } from '../core/environment'
import { Agent } from '../animals/ai'
import { gesture, type Gesture } from '../animals/gesture'
import { collect, tend } from '../animals/actions'
import { befriend, catCare, type CatAction } from '../companion/bond'
import type { Pose } from '../world/navigation'
import { Contacts, type Intent } from '../world/contact'
import { bodies, generator, type Body } from '../world/layout'
import { diningChairs } from '../world/cabin'
import { Fixtures, radioBody, windowTea, memoryWall } from '../world/fixtures'
import { prepare, type Serving, type MealOrder } from './cooking'
import { Decor, type Ornament } from '../world/decor'
import { meals } from './homestead'

type Panel = 'library' | 'wall' | 'aquarium' | 'cat' | 'radio' | 'shop' | 'storage' | 'kitchen' | 'decor'

export type Effect = {
  id: string
  action: Action
  crop: CropId
  phase: ReturnType<typeof stage>
  start: number
  before?: Plot
  intent?: Intent
}
export class FarmSession {
  cat = new CatAgent()
  viewingTank = false
  managingTank = false
  setManagingTank(managing: boolean) {
    this.managingTank = managing
    this.notify()
  }
  pickFish?: (x: number, y: number) => string | undefined
  selectedFish = ''
  followFish = false
  tankGesture?: 'feed' | 'tap'
  trueSize = false
  tankLight: 'auto' | 'day' | 'night' = 'auto'
  catNotice = ''
  callCat(eye: Pose) {
    if (!this.writable || !this.farm.cat.bond) return
    const answer = this.cat.call(eye, this.fixtures, this.obstacles)
    this.catNotice = answer === 'called' ? 'Mèo đang tới' :
      answer === 'door' ? 'Hãy mở cửa cho mèo' : 'Mèo chưa tìm được đường tới đây'
  }

  private readonly bobber = { x: 0, z: 0 }
  private readonly catBody: Body = { kind: 'animal', id: 'black-cat', label: 'Mèo mướp cam',
    x: 0, z: 0, w: .32, d: .54, h: .4 }

  // Pickable only with a free hand. Never part of the player's collision set.
  catTarget() {
    const b = this.catBody, cat = this.cat
    b.x = cat.x
    b.z = cat.z
    b.base = cat.y
    b.yaw = cat.yaw
    const resting = cat.pose === 'sleep' || cat.pose === 'curl'
    b.w = resting ? .4 : .32
    b.h = resting ? .23 : .4
    return b
  }

  readonly contacts = new Contacts()
  farm = createFarm()
  // Seed once before the scene mounts. Renderer UUIDs and audio variations
  // must not advance the rolls for species, waiting time or catch size.
  fishing = new Fishing(generator(Math.floor(Math.random() * 0x100000000)))
  savingCatch = false
  private beforeDecision: Farm | undefined
  agents = this.farm.herd.animals.map((a, i) => new Agent(a, i))
  careSound: string | undefined
  caring: Gesture | undefined
  private tick = 0
  status: 'loading' | 'ready' | 'error' | 'locked' | 'replacing' = 'loading'
  effect: Effect | undefined
  time = 0
  private revision: number | null = null
  private repository?: SaveRepository<Farm>
  private dirty = false
  private writing: Promise<void> | undefined
  private loaded = false
  private trading = false
  private openPanel: (panel: Panel) => void
  savedAt = 0
  albumId = ''
  private lastSaved = 0
  private committed = this.farm
  private notify: () => void

  constructor(notify: () => void, openPanel: (panel: Panel) => void = () => {}) {
    this.openPanel = openPanel
    this.notify = notify
  }

  get savedRevision() { return this.revision }
  get hasSave() { return this.revision !== null }

  // Only before entering the scene. Keep the same writer lock through the
  // checkpoint transaction and re-read the committed world before H17.
  async createBeforePlay() {
    if (!this.writable || this.writing || this.dirty || !this.repository) return false
    if (!this.hasSave) return this.manualSave()
    const writer = this.repository
    if (!await this.replace(createFarm())) return false
    await this.load(async () => writer)
    return this.status === 'ready'
  }

  async load(open: () => Promise<SaveRepository<Farm>>) {
    try {
      this.repository = await open()
      const saved = await this.repository.load()
      this.fishing.resetWeather()
      if (saved) {
        this.farm = saved.data
        if (!this.repository.readOnly) this.fishing.restore(this.farm.pendingCatch)
        this.agents = this.farm.herd.animals.map((a, i) => new Agent(a, i))
        this.time = this.lastSaved = this.farm.activeSeconds
        this.savedAt = saved.savedAt
        this.albumId = saved.albumId ?? ''
        this.revision = saved.revision
      }
      this.fixtures.gate.reset(this.farm.herd.open)
      this.cat = new CatAgent(this.farm.cat)
      this.nextCatCare.feed = this.nextCatCare.pet = 0
      this.committed = this.farm
      this.loaded = true
      this.status = this.repository.readOnly ? 'locked' : 'ready'
    } catch {
      this.status = this.repository?.readOnly ? 'locked' : 'error'
    }
    this.notify()
  }

  // pagehide releases the Web Lock. Never replace in-memory state during
  // a persisted restore or let a stale page write over another tab.
  async reacquire(open: () => Promise<SaveRepository<Farm>>) {
    await this.flush()
    if (this.status !== 'ready' && this.status !== 'locked') return
    try {
      const repository = await open()
      if (repository.readOnly) this.status = 'locked'
      else {
        const current = await repository.load()
        if (!this.loaded || (current?.revision ?? null) !== this.revision) throw Error('Revision conflict')
        this.repository = repository
        this.status = 'ready'
      }
    } catch {
      this.status = 'error'
    }
    this.notify()
  }

  // Stock changes are immutable. An older in-flight save cannot confirm a newer pickup.
  get inventoryPending() {
    return this.loaded && this.committed.inventory !== this.farm.inventory
  }

  get inspection() {
    return this.inventoryPending ? this.committed : this.farm
  }

  newEntry = false
  get journalFarm() { return this.loaded ? this.committed : this.farm }

  readonly decor = new Decor()
  get layout() { return this.decor.layout(this.farm.homestead.decorations) }
  get creative() { return !!this.decor.draft }

  tryLayout() {
    if (!this.writable || this.decor.held || this.serving || this.inventoryPending) return
    this.decor.draft = this.layout.map(p => ({ ...p }))
    this.notify()
  }

  discardLayout() {
    this.decor.cancel()
    delete this.decor.draft
    this.notify()
  }

  lift(id: Ornament) {
    if ((!this.creative && !this.writable) || this.inventoryPending || this.serving) return false
    if (!this.decor.lift(id,this.layout)) return false
    this.contacts.local(this.decor.targets.find(b => b.id === 'decor-'+id) ?? bodies.find(b => b.id === 'shelf-front')!,
      'lift', this.time, 0)
    return true
  }

  place(pose: Pose, putAway = false) {
    if (!this.creative && !this.writable) return ''
    const next = this.decor.confirm(pose,this.layout,this.obstacles,putAway)
    if (!next) return ''
    this.contacts.local({ ...pose, id:'shelf' },'wood',this.time,0)
    if (this.creative) {
      this.decor.draft = next
      return 'Đã thay đổi bản nháp'
    }
    const farm = { ...this.farm, homestead:{ ...this.farm.homestead, decorations:next } }
    void this.commitExchange(this.farm,{ ok:true, farm, message:'' })
    return putAway ? 'Cất vào bộ trang trí' : 'Đặt lên kệ'
  }

  readonly fixtures = new Fixtures(this.contacts)
  get gate() { return this.fixtures.gate.body }
  get obstacles() { return this.fixtures.obstacles(this.farm.unlocks.greenhouse) }

  // The live picker supplies scratch storage. Other callers still get a fresh snapshot.
  targets(out: Body[] = []): Body[] {
    const animals = this.farm.herd.animals
    for (let i = 0; i < this.agents.length; i++) {
      const { x, z } = this.agents[i]!
      const a = animals[i]!
      const spec = species[a.species]
      const body = out[i]
      if (body?.kind === 'animal' && body.id === a.id) {
        body.x = x
        body.z = z
        body.label = a.name
      } else {
        out[i] = { kind: 'animal', x, z, w: spec.radius * 1.91, d: spec.radius * 1.91,
          h: spec.height, id: a.id, label: a.name }
      }
    }
    out.length = this.agents.length
    this.decor.layout(this.farm.homestead.decorations)
    for (const b of this.decor.targets) out.push(b)
    for (const b of this.obstacles) out.push(b)
    // Pickable above the floor without adding obstacles to the walking capsule.
    const f = this.fixtures
    out.push(radioBody, windowTea, memoryWall, f.pictureLatch, f.leftCurtain, f.rightCurtain, f.roomSwitch)
    return out
  }

  private positions() {
    const herd = this.farm.herd
    const animals = herd.animals.map((a, i) => {
      const { x, z } = this.agents[i]!
      return { ...a, x, z }
    })
    return { ...this.farm, herd: { ...herd, animals } }
  }

  private residentSource?: Farm['specimens']
  private occupied = false
  private hasResidents() {
    if (this.residentSource !== this.farm.specimens) {
      this.residentSource = this.farm.specimens
      this.occupied = this.farm.specimens.some(s => s.location === 'tank')
    }
    return this.occupied
  }

  // Interaction can call angle later in this same tick, after movement and AI.
  private tickWater: Water | undefined

  step(seconds: number, pulse: boolean, sample: Weather | EnvironmentSnapshot, eye?: Pose, night = false) {
    if (this.status !== 'ready' || this.trading) return
    if (this.decor.held) {
      this.decor.elapsed += seconds
      this.decor.turn = Math.max(0, this.decor.turn-seconds)
    }
    if (this.creative) return
    this.tickWater = typeof sample === 'string' ? undefined : sample.water
    this.fishing.observe(sample, seconds)
    const weather = typeof sample === 'string' ? sample : sample.weather
    this.time += seconds
    if (this.caring && this.time - this.caring.intent.start > this.caring.duration + .48)
      this.caring = undefined
    if (eye) {
      this.fixtures.step(seconds, this.time, eye, this.agents, this.farm.herd.open, this.cat)
      let herd = this.farm.herd
      const sky = typeof sample === 'string' ? { night, rain: weather === 'rain' } : sample
      for (const agent of this.agents) herd = agent.step(herd, this.agents, eye, sky, this.tick, seconds, this.gate)
      const f = this.fishing
      const afloat = f.phase === 'Waiting' || f.phase === 'Bite' || f.phase === 'Reeling'
      if (afloat) {
        const s = Math.sin(f.origin.yaw), c = Math.cos(f.origin.yaw)
        const reach = 1.75 + (f.cast - 1.75) * f.distance / f.cast
        this.bobber.x = f.origin.x - reach*s + f.side*c
        this.bobber.z = f.origin.z - reach*c - f.side*s
      }
      this.cat.step(seconds, eye, sky, this.farm.cat, this.fixtures, this.obstacles, this.agents,
        afloat ? this.bobber : undefined, this.hasResidents())
      this.tick++
      if (herd !== this.farm.herd) {
        this.farm = { ...this.farm, herd }
        this.changed(true)
      }
    }
    if (!pulse) return
    this.farm = advance(this.farm, this.farm.speed, weather)
    const active = this.farm.activeSeconds
    this.changed(active - this.lastSaved >= 2 || active % 30 === 0)
  }

  angle(eye: Pose, dt: number, press: boolean, held: boolean, water = this.tickWater) {
    if (this.creative || this.status !== 'ready' || this.savingCatch || this.trading) return
    const caught = this.fishing.step(eye, dt, press, held, total(this.farm.journal) + 1, water, this.farm.activeSeconds)
    if (!caught) return
    this.farm = { ...this.farm, pendingCatch: caught, journal: record(this.farm.journal, caught),
      fishHistory: caught.specimen ? fishHistory(this.farm.fishHistory, caught.specimen) : this.farm.fishHistory }
    this.savingCatch = true
    this.changed(true)
  }

  decide(id: number, keep: boolean) {
    const c = this.farm.pendingCatch
    if (this.status !== 'ready' || this.savingCatch || !c || c.id !== id) return
    if (this.trading) return
    let inventory = this.farm.inventory
    let journal = this.farm.journal
    if (keep) {
      const next = adjust(inventory, { [c.species]: 1 })
      if (!next) return
      inventory = next
    }
    let specimens = this.farm.specimens
    let recent = this.farm.fishHistory
    if (c.specimen) {
      const location = keep ? 'bag' as const : 'releasedAtCatch' as const
      const next = { ...c.specimen, location }
      journal = journalAction(journal, c.specimen, location)
      if (keep) specimens = [...specimens, next]
      recent = fishHistory(recent, next)
    } else if (keep) {
      const e = journal[c.species]!
      journal = { ...journal, [c.species]: { ...e, kept: e.kept + 1 } }
    }
    this.beforeDecision = this.farm
    this.farm = { ...this.farm, pendingCatch: null, inventory, journal, specimens, fishHistory: recent }
    this.savingCatch = true
    this.changed(true)
  }

  stopPresentation() {
    this.caring = undefined
    this.contacts.stop()
    this.effect = undefined
    this.careSound = undefined
  }

  get writable() {
    return !this.creative && this.status === 'ready' && !this.trading && !this.savingCatch &&
      !this.farm.pendingCatch && !this.fishing.locked
  }

  private guard(intent: Intent, action: Intent['action'], id: string) {
    if (!this.contacts.accepts(intent, action, id)) return ''
    if (this.writable) return undefined
    this.contacts.cancel(intent, 'denied')
    if (this.trading) return 'Đang lưu giao dịch'
    if (this.fishing.locked) return 'Hãy thu cần trước'
    return 'Chưa mở được bản lưu'
  }

  // Commands have already passed the current tick's targeting and domain guards.
  // Consume the token before changing state, notifying listeners or starting a save.
  private apply(intent: Intent, result: Result, effect?: Effect, eye?: Pose) {
    if (!result.ok) {
      this.contacts.cancel(intent, 'denied')
      return result.message
    }
    const id = intent.id
    const index = this.farm.herd.animals.findIndex(a => a.id === id)
    const point = this.agents[index] ?? (id === 'gate' ? this.gate : bodies.find(b => b.id === id))
    if (!point) {
      this.contacts.cancel(intent, 'denied')
      return 'Không tìm thấy mục tiêu'
    }
    if (!this.contacts.apply(intent, point, this.time, effect, index >= 0)) return ''
    if (intent.action === 'care') this.caring = gesture(intent, this.farm.herd)
    else if (intent.action !== 'gather') this.caring = undefined
    this.farm = result.farm
    if (effect) this.effect = effect
    else this.careSound = intent.action === 'gather' ? 'nest' : intent.action === 'irrigate' ? 'pond' : id
    if (intent.action === 'irrigate') this.irrigatedAt = Math.round(this.time * 1e6) / 1e6
    if (eye) this.agents[index]?.pet(eye)
    this.changed(true)
    return result.message
  }

  // Standalone scenes without a repository can preview the current pick.
  get previewEffect() {
    return this.loaded ? undefined : this.effect
  }

  irrigatedAt = -Infinity
  irrigate(intent = this.contacts.begin('irrigate', 'valve', 0, this.time)) {
    const blocked = this.guard(intent, 'irrigate', 'valve')
    if (blocked !== undefined) return blocked
    const result = irrigate(this.farm, Math.round(this.time * 1e6) / 1e6)
    return this.apply(intent, result)
  }
  gather(id: string, produced: number, held: number, intent = this.contacts.begin('gather', id, 4, this.time)) {
    const blocked = this.guard(intent, 'gather', id)
    if (blocked !== undefined) return blocked
    const index = this.farm.herd.animals.findIndex(a => a.id === id)
    if (this.agents[index]?.mode === 'sleep') {
      this.contacts.cancel(intent, 'denied')
      return 'Để vật nuôi ngủ'
    }
    const result = collect(this.farm, id, produced, held)
    return this.apply(intent, result)
  }

  care(id: string, eye: Pose, intent = this.contacts.begin('care', id, 0, this.time)) {
    const blocked = this.guard(intent, 'care', id)
    if (blocked !== undefined) return blocked
    const index = this.farm.herd.animals.findIndex((a) => a.id === id)
    if (index >= 0 && this.agents[index]!.mode === 'sleep') {
      this.contacts.cancel(intent, 'denied')
      return 'Khẽ thôi, ' + this.farm.herd.animals[index]!.name + ' đang ngủ'
    }
    if (id === 'gate' && this.fixtures.gate.moving) {
      this.contacts.cancel(intent, 'denied')
      return 'Chờ cổng trượt hết'
    }
    const result = tend(this.positions(), id, Math.round(this.time * 1e6) / 1e6, eye)
    if (id === 'gate' && result.ok && !this.fixtures.gate.toggle(eye, this.agents)) {
      this.contacts.cancel(intent, 'denied')
      return 'Chừa lối cho cổng trượt'
    }
    return this.apply(intent, result, undefined, eye)
  }

  // Ignore duplicate taps using active time only. A full bond still allows
  // gestures and sounds, without an unnecessary write for every stroke.
  private nextCatCare = { feed: 0, pet: 0 }
  careForCat(action: CatAction, name = ''): Result {
    if (!this.writable || this.serving || this.decor.held)
      return { ok: false, message: 'Giao dịch đã thay đổi' }
    if (action !== 'adopt' && this.time < this.nextCatCare[action])
      return { ok: false, message: action === 'feed' ? 'Mèo vẫn còn no' : 'Mèo đang rừ rừ' }
    const result = befriend(this.farm, action, name)
    if (!result.ok) return result
    if (action !== 'adopt') this.nextCatCare[action] = this.time + catCare[action].cooldown
    if (result.farm !== this.farm) {
      this.farm = result.farm
      this.changed(true)
    }
    return result
  }

  changeSpeed(speed: Speed) {
    if (this.creative || this.status !== 'ready' || this.trading) return
    this.farm = { ...this.farm, speed }
    this.changed(true)
  }

  perform(id: string, action: Action, crop: CropId, intent = this.contacts.begin(action, id, 0, this.time)) {
    const blocked = this.guard(intent, action, id)
    if (blocked !== undefined) return blocked
    const previous = this.farm.plots[id]
    const result = act(this.farm, id, action, crop, Math.round(this.time * 1e6) / 1e6)
    const effect: Effect | undefined = previous && {
      id, action, crop: previous.cropId ?? crop, phase: stage(previous), start: this.time, before: previous, intent,
    }
    return this.apply(intent, result, effect)
  }

  visit(panel: Panel) {
    if ((panel === 'decor' || !this.creative) && this.status === 'ready' && !this.fishing.locked) this.openPanel(panel)
  }

  serving?: Serving

  get diningSeat() {
    const rest = this.fixtures.rest
    if (!rest || rest.leaving || this.fixtures.drink) return
    if (rest.body.id === 'woven' || diningChairs.some(chair => chair.id === rest.body.id)) return rest.body
  }

  startMeal(preview: Farm, order: MealOrder) {
    const seat = this.diningSeat
    if (this.fixtures.rest && (!seat || order.kind !== 'enjoy')) return false
    const fromDish = this.serving?.phase === 'served' && this.serving.order.kind === 'cook' &&
      order.kind === 'enjoy' && this.serving.order.id === order.id
    if (!this.writable || this.inventoryPending || preview !== this.farm || (this.serving && !fromDish) ||
        !prepare(preview, order).ok) return false
    this.serving = { order: { ...order }, ...(seat && {seat}), fromDish, elapsed: 0, phase: 'active',
      duration: order.kind === 'cook' ? meals[order.id].seconds : 2.4 }
    this.notify()
    return true
  }

  cancelMeal() {
    if (this.serving && this.serving.phase !== 'saving') {
      delete this.serving
      this.notify()
    }
  }

  // Interaction checks aim and cancellation before advancing even the last active tick.
  tickMeal(seconds: number) {
    const current = this.serving
    if (!current || current.phase === 'saving') return ''
    if (!this.writable) {
      this.cancelMeal()
      return 'Đã dừng'
    }
    current.elapsed += seconds
    if (current.phase === 'served') {
      if (current.elapsed >= 2.8) this.cancelMeal()
      return ''
    }
    if (current.elapsed + 1e-8 < current.duration) return ''
    const result = prepare(this.farm, current.order)
    if (!result.ok) {
      this.cancelMeal()
      return result.message
    }
    current.phase = 'saving'
    void this.commitExchange(this.farm, result).then(() => {
      if (this.status !== 'ready') delete this.serving
      else {
        current.phase = 'served'
        current.elapsed = 0
      }
      this.notify()
    })
    return ''
  }

  private get canManageFish() {
    return !this.serving && !this.creative && !this.trading && !this.savingCatch && this.status === 'ready' &&
      (!this.fishing.locked || !!this.farm.pendingCatch)
  }

  async fishAction(uid: string, from: FishPlace, action: FishAction, confirmed = false) {
    if (!this.canManageFish || (this.farm.pendingCatch && (from !== 'bag' ||
        !['protect','unprotect','release','deposit'].includes(action))) ||
        ((action === 'stock' || action === 'retrieve') && !this.viewingTank))
      return 'Giao dịch đã thay đổi'
    const result = actOnFish(this.farm, uid, from, action, confirmed)
    return result.ok ? this.commitExchange(this.farm, result) : result.message
  }

  async releaseLegacy(id: FishId, confirmed: boolean) {
    if (!this.canManageFish) return 'Giao dịch đã thay đổi'
    const result = releaseLegacy(this.farm, id, confirmed)
    return result.ok ? this.commitExchange(this.farm, result) : result.message
  }

  // The order references the exact preview. A second submit cannot reuse it.
  async exchange(preview: Farm, order: Order | Purchase | 'relief') {
    if (this.creative || this.status !== 'ready' || this.trading || this.savingCatch || this.serving || this.farm !== preview)
      return 'Giao dịch đã thay đổi'
    if (this.fishing.locked && (!preview.pendingCatch || order === 'relief' || order.kind !== 'deposit'))
      return 'Hãy thu cần trước'
    const result =
      order === 'relief'
        ? relief(preview)
        : order.kind === 'expand'
          ? purchase(this.positions(), order.id)
          : trade(preview, order)
    if (!result.ok) return result.message
    return this.commitExchange(preview, result)
  }

  // A transaction preview can include cat care queued behind an earlier write.
  // Every rollback must use the last relationship that actually reached storage.
  private withCommittedCat(farm: Farm): Farm {
    return farm.cat === this.committed.cat ? farm : { ...farm, cat: this.committed.cat }
  }

  private async commitExchange(preview: Farm, result: Extract<Result, { ok: true }>) {
    this.trading = true
    this.farm = result.farm
    for (let i = this.agents.length; i < this.farm.herd.animals.length; i++)
      this.agents.push(new Agent(this.farm.herd.animals[i]!, i))
    this.dirty = true
    await this.flush()
    this.trading = false
    const saved = this.status === 'ready'
    if (!saved) {
      this.farm = this.withCommittedCat(preview)
      this.agents.length = preview.herd.animals.length
    }
    this.notify()
    return saved ? result.message : 'Không lưu được giao dịch'
  }

  get exchanging() {
    return this.trading
  }

  get damaged() {
    return this.repository?.damaged
  }

  get canReplace() {
    return (
      !this.creative && !this.farm.pendingCatch && !this.savingCatch && !!this.repository?.replace && (this.status === 'ready' || (!this.loaded && this.status === 'error'))
    )
  }

  async backup(checkpoint = false) {
    await this.flush()
    return checkpoint ? this.repository?.checkpoint?.() : this.repository?.backup()
  }

  async manualSave() {
    if (this.creative || this.status !== 'ready' || this.trading) return false
    this.dirty = true
    await this.flush()
    return this.status === 'ready'
  }

  async snapshot() {
    await this.flush()
    if (!this.loaded || this.trading) throw Error('No exportable farm')
    return { data: this.positions(), revision: this.revision ?? 1, savedAt: Date.now(),
      ...(this.albumId && { albumId: this.albumId }) }
  }

  async replace(data: Farm, albumId?: string) {
    if (!this.canReplace || this.trading || this.savingCatch || !this.repository?.replace) return false
    await this.flush()
    if (!this.canReplace || this.status === 'replacing') return false
    const previous = this.status
    this.status = 'replacing'
    try {
      await this.repository.replace(data, this.revision, albumId)
      return true
    } catch {
      this.status = previous
      this.notify()
      return false
    }
  }

  private changed(immediate: boolean) {
    this.dirty = true
    this.notify()
    if (immediate) void this.flush()
  }

  // Queue immutable snapshots. Never overwrite a newer tab or an unreadable save.
  flush() {
    if (this.writing) return this.writing
    if (!this.repository || this.status !== 'ready' || !this.dirty) return Promise.resolve()
    this.writing = this.drain(this.repository)
    return this.writing
  }

  private async drain(repository: SaveRepository<Farm>) {
    let batch: ReturnType<Contacts['snapshot']> = []
    try {
      while (this.dirty) {
        this.dirty = false
        const snapshot = this.positions()
        batch = this.contacts.snapshot()
        const saved = await repository.commit(snapshot, this.revision)
        this.contacts.settle(batch, saved.revision, this.time)
        this.savedAt = saved.savedAt
        this.albumId = saved.albumId ?? this.albumId
        this.revision = saved.revision
        const inventoryChanged = this.committed.inventory !== snapshot.inventory
        const previous = this.committed
        if (snapshot.homestead.crops.length > previous.homestead.crops.length ||
            snapshot.homestead.recipes.length > previous.homestead.recipes.length ||
            (snapshot.journal !== previous.journal && Object.entries(snapshot.journal).some(([key, entry]) => {
              const old = previous.journal[key as FishId]
              return !old || (entry !== old && Object.keys(entry.byForm ?? {}).length > Object.keys(old.byForm ?? {}).length)
            })) ||
            snapshot.herd.animals.some((a,i) => knownAnimal(a) &&
              (!previous.herd.animals[i] || !knownAnimal(previous.herd.animals[i]!)))) {
          this.newEntry = true
          this.notify()
        }
        this.committed = snapshot
        if (inventoryChanged) this.notify()
        this.lastSaved = saved.data.activeSeconds
        // A release leaves the journal unchanged. A save already in flight
        // must not acknowledge the later decision and re-lock the rod.
        if (this.savingCatch && this.farm.journal === snapshot.journal &&
            this.farm.pendingCatch === snapshot.pendingCatch) {
          this.savingCatch = false
          this.beforeDecision = undefined
          this.fishing.restore(snapshot.pendingCatch)
          this.notify()
        }
      }
    } catch {
      this.contacts.settle(batch, null, this.time)
      this.contacts.settle(this.contacts.snapshot(), null, this.time)
      this.stopPresentation()
      this.farm = this.withCommittedCat(this.beforeDecision ?? this.farm)
      this.beforeDecision = undefined
      this.savingCatch = false
      this.fishing.restore(this.farm.pendingCatch)
      this.status = 'error'
      this.notify()
    } finally {
      this.writing = undefined
    }
  }
}
