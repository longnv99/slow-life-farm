import type { SaveRepository } from '../persistence/save'
import { act, advance, createFarm, slots, stage, type Action, type Farm } from './farm'
import { balance, type CropId, type Speed, type Weather } from './config'
import { Fishing } from '../fishing/fishing'
import { record, total } from '../fishing/journal'
import type { Water } from '../fishing/config'
import { Agent } from '../animals/ai'
import { tend } from '../animals/actions'
import type { Pose } from '../world/navigation'
import { yardGate, type Body } from '../world/layout'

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
  status: 'loading' | 'ready' | 'error' = 'loading'
  effect: Effect | undefined
  time = 0
  private revision: number | null = null
  private repository?: SaveRepository<Farm>
  private dirty = false
  private writing = false
  private lastSaved = 0
  private notify: () => void

  constructor(notify: () => void) {
    this.notify = notify
  }

  async load(open: () => Promise<SaveRepository<Farm>>) {
    try {
      this.repository = await open()
      const saved = await this.repository.load()
      if (saved) {
        this.farm = saved.data
        this.fishing.restore(this.farm.pendingCatch)
        this.agents = this.farm.herd.animals.map((a, i) => new Agent(a, i))
        this.time = this.lastSaved = this.farm.activeSeconds
        this.revision = saved.revision
      }
      this.status = 'ready'
    } catch {
      this.status = 'error'
    }
    this.notify()
  }

  get gate() {
    return yardGate(this.farm.herd.open)
  }

  targets(): Body[] {
    const animals = this.farm.herd.animals
    return [
      this.gate,
      ...this.agents.map(
        ({ x, z }, i): Body => ({
          kind: 'animal',
          x,
          z,
          w: 0.61,
          d: 0.61,
          h: 0.63,
          id: animals[i]!.id,
          label: animals[i]!.name,
        }),
      ),
    ]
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
    if (this.status !== 'ready') return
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
    this.changed(this.farm.activeSeconds - this.lastSaved >= 2)
  }

  angle(eye: Pose, dt: number, press: boolean, held: boolean, water?: Water) {
    if (this.status !== 'ready' || this.savingCatch) return
    const caught = this.fishing.step(eye, dt, press, held, total(this.farm.journal) + 1, water)
    if (!caught) return
    this.farm = { ...this.farm, pendingCatch: caught, journal: record(this.farm.journal, caught) }
    this.savingCatch = true
    this.changed(true)
  }

  decide(id: number, keep: boolean) {
    const c = this.farm.pendingCatch
    if (this.status !== 'ready' || this.savingCatch || !c || c.id !== id) return
    const inventory = { ...this.farm.inventory }
    const journal = { ...this.farm.journal }
    if (keep) {
      inventory[c.species] = inventory[c.species]! + 1
      if (slots(inventory) > balance.slots) return
      const e = journal[c.species]!
      journal[c.species] = { ...e, kept: e.kept + 1 }
    }
    this.beforeDecision = this.farm
    this.farm = { ...this.farm, pendingCatch: null, inventory, journal }
    this.savingCatch = true
    this.changed(true)
  }

  care(id: string, eye: Pose) {
    if (this.fishing.locked) return 'Hãy thu cần trước'
    if (this.status !== 'ready') return 'Chưa mở được bản lưu'
    const index = this.farm.herd.animals.findIndex((a) => a.id === id)
    if (index >= 0 && this.agents[index]!.mode === 'sleep') return 'Khẽ thôi, gà đang ngủ'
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
    if (this.status !== 'ready') return
    this.farm = { ...this.farm, speed }
    this.changed(true)
  }

  perform(id: string, action: Action, crop: CropId) {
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

  private changed(immediate: boolean) {
    this.dirty = true
    this.notify()
    if (immediate) void this.flush()
  }

  // Queue immutable snapshots. Never overwrite a newer tab or an unreadable save.
  async flush() {
    if (this.writing || !this.repository || this.status !== 'ready') return
    this.writing = true
    try {
      while (this.dirty) {
        this.dirty = false
        const snapshot = this.positions()
        const saved = await this.repository.commit(snapshot, this.revision)
        this.revision = saved.revision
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
      this.writing = false
    }
  }
}
