import type { SaveRepository } from '../persistence/save'
import { act, advance, createFarm, stage, type Action, type Farm } from './farm'
import type { CropId, Speed, Weather } from './config'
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

  care(id: string, eye: Pose) {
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
        const saved = await this.repository.commit(this.positions(), this.revision)
        this.revision = saved.revision
        this.lastSaved = saved.data.activeSeconds
      }
    } catch {
      this.status = 'error'
      this.notify()
    } finally {
      this.writing = false
    }
  }
}
