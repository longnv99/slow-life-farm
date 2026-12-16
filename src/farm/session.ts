import { purchase, type Purchase } from './expansion'
import { species } from '../animals/config'
import type { SaveRepository } from '../persistence/save'
import { act, advance, irrigate, createFarm, stage, type Action, type Farm } from './farm'
import type { CropId, Speed, Weather } from './config'
import { adjust } from '../inventory/items'
import { trade, relief, type Order } from '../inventory/trade'
import { Fishing } from '../fishing/fishing'
import { record, total } from '../fishing/journal'
import type { Water } from '../fishing/config'
import { Agent } from '../animals/ai'
import { collect, tend } from '../animals/actions'
import type { Pose } from '../world/navigation'
import { glassDoor, yardGate, type Body } from '../world/layout'

export type Effect = {
  id: string
  action: Action
  crop: CropId
  phase: ReturnType<typeof stage>
  start: number
}
export class FarmSession {
  farm = createFarm()
  fishing = new Fishing()
  savingCatch = false
  private beforeDecision: Farm | undefined
  agents = this.farm.herd.animals.map((a, i) => new Agent(a, i))
  careSound: string | undefined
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
  private openPanel: (panel: 'shop' | 'storage') => void
  private lastSaved = 0
  private committed = this.farm
  private notify: () => void

  constructor(notify: () => void, openPanel: (panel: 'shop' | 'storage') => void = () => {}) {
    this.openPanel = openPanel
    this.notify = notify
  }

  async load(open: () => Promise<SaveRepository<Farm>>) {
    try {
      this.repository = await open()
      const saved = await this.repository.load()
      if (saved) {
        this.farm = saved.data
        if (!this.repository.readOnly) this.fishing.restore(this.farm.pendingCatch)
        this.agents = this.farm.herd.animals.map((a, i) => new Agent(a, i))
        this.time = this.lastSaved = this.farm.activeSeconds
        this.revision = saved.revision
      }
      this.committed = this.farm
      this.loaded = true
      this.status = this.repository.readOnly ? 'locked' : 'ready'
    } catch {
      this.status = this.repository?.readOnly ? 'locked' : 'error'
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

  private readonly gates = [yardGate(false), yardGate(true)] as const
  get gate() {
    return this.gates[this.farm.herd.open ? 1 : 0]
  }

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
    out.push(this.gate)
    if (!this.farm.unlocks.greenhouse) out.push(glassDoor)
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

  step(seconds: number, pulse: boolean, weather: Weather, eye?: Pose, night = false) {
    if (this.status !== 'ready' || this.trading) return
    this.time += seconds
    if (eye) {
      let herd = this.farm.herd
      const sky = { night, rain: weather === 'rain' }
      for (const agent of this.agents) herd = agent.step(herd, this.agents, eye, sky, this.tick, seconds)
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

  angle(eye: Pose, dt: number, press: boolean, held: boolean, water?: Water) {
    if (this.status !== 'ready' || this.savingCatch || this.trading) return
    const caught = this.fishing.step(eye, dt, press, held, total(this.farm.journal) + 1, water)
    if (!caught) return
    this.farm = { ...this.farm, pendingCatch: caught, journal: record(this.farm.journal, caught) }
    this.savingCatch = true
    this.changed(true)
  }

  decide(id: number, keep: boolean) {
    const c = this.farm.pendingCatch
    if (this.status !== 'ready' || this.savingCatch || !c || c.id !== id) return
    if (this.trading) return
    let inventory = this.farm.inventory
    const journal = { ...this.farm.journal }
    if (keep) {
      const next = adjust(inventory, { [c.species]: 1 })
      if (!next) return
      inventory = next
      const e = journal[c.species]!
      journal[c.species] = { ...e, kept: e.kept + 1 }
    }
    this.beforeDecision = this.farm
    this.farm = { ...this.farm, pendingCatch: null, inventory, journal }
    this.savingCatch = true
    this.changed(true)
  }

  irrigatedAt = -Infinity
  irrigate() {
    if (this.status !== 'ready' || this.trading || this.fishing.locked) return ''
    const result = irrigate(this.farm, Math.round(this.time * 1e6) / 1e6)
    if (result.ok) {
      this.farm = result.farm
      this.irrigatedAt = this.time
      this.careSound = 'pond'
      this.changed(true)
    }
    return result.message
  }
  gather(id: string, produced: number, held: number) {
    if (this.status !== 'ready' || this.trading || this.fishing.locked) return ''
    const result = collect(this.farm, id, produced, held)
    if (result.ok) {
      this.farm = result.farm
      this.careSound = 'nest'
      this.changed(true)
    }
    return result.message
  }

  care(id: string, eye: Pose) {
    if (this.trading) return 'Đang lưu giao dịch'
    if (this.fishing.locked) return 'Hãy thu cần trước'
    if (this.status !== 'ready') return 'Chưa mở được bản lưu'
    const index = this.farm.herd.animals.findIndex((a) => a.id === id)
    if (index >= 0 && this.agents[index]!.mode === 'sleep')
      return 'Khẽ thôi, ' + this.farm.herd.animals[index]!.name + ' đang ngủ'
    const result = tend(this.positions(), id, Math.round(this.time * 1e6) / 1e6, eye)
    if (result.ok) {
      this.farm = result.farm
      this.agents[index]?.pet(eye)
      this.careSound = id
      this.changed(true)
    }
    return result.message
  }

  changeSpeed(speed: Speed) {
    if (this.status !== 'ready' || this.trading) return
    this.farm = { ...this.farm, speed }
    this.changed(true)
  }

  perform(id: string, action: Action, crop: CropId) {
    if (this.trading) return 'Đang lưu giao dịch'
    if (this.fishing.locked) return 'Hãy thu cần trước'
    if (this.status !== 'ready') return 'Chưa mở được bản lưu'
    const previous = this.farm.plots[id]
    const result = act(this.farm, id, action, crop, Math.round(this.time * 1e6) / 1e6)
    if (result.ok) {
      this.farm = result.farm
      this.effect = { id, action, crop: previous?.cropId ?? crop, phase: stage(previous!), start: this.time }
      this.changed(true)
    }
    return result.message
  }

  visit(panel: 'shop' | 'storage') {
    if (this.status === 'ready' && !this.fishing.locked) this.openPanel(panel)
  }

  // The order references the exact preview. A second submit cannot reuse it.
  async exchange(preview: Farm, order: Order | Purchase | 'relief') {
    if (this.status !== 'ready' || this.trading || this.savingCatch || this.farm !== preview)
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
    this.trading = true
    this.farm = result.farm
    for (let i = this.agents.length; i < this.farm.herd.animals.length; i++)
      this.agents.push(new Agent(this.farm.herd.animals[i]!, i))
    this.dirty = true
    await this.flush()
    this.trading = false
    const saved = this.status === 'ready'
    if (!saved) {
      this.farm = preview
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
      !!this.repository?.replace && (this.status === 'ready' || (!this.loaded && this.status === 'error'))
    )
  }

  async backup(checkpoint = false) {
    await this.flush()
    return checkpoint ? this.repository?.checkpoint?.() : this.repository?.backup()
  }

  async manualSave() {
    if (this.status !== 'ready') return false
    this.dirty = true
    await this.flush()
    return this.status === 'ready'
  }

  async snapshot() {
    await this.flush()
    if (!this.loaded || this.trading) throw Error('No exportable farm')
    return { data: this.positions(), revision: this.revision ?? 1, savedAt: Date.now() }
  }

  async replace(data: Farm) {
    if (!this.canReplace || this.trading || this.savingCatch || !this.repository?.replace) return false
    await this.flush()
    if (!this.canReplace || this.status === 'replacing') return false
    const previous = this.status
    this.status = 'replacing'
    try {
      await this.repository.replace(data, this.revision)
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
    try {
      while (this.dirty) {
        this.dirty = false
        const snapshot = this.positions()
        const saved = await repository.commit(snapshot, this.revision)
        this.revision = saved.revision
        const inventoryChanged = this.committed.inventory !== snapshot.inventory
        this.committed = snapshot
        if (inventoryChanged) this.notify()
        this.lastSaved = saved.data.activeSeconds
        if (this.savingCatch && this.farm.journal === snapshot.journal) {
          this.savingCatch = false
          this.beforeDecision = undefined
          this.fishing.restore(snapshot.pendingCatch)
          this.notify()
        }
      }
    } catch {
      if (this.beforeDecision) this.farm = this.beforeDecision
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
