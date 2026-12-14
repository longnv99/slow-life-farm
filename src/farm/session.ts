import type { SaveRepository } from '../persistence/save'
import { act, advance, createFarm, stage, type Action, type Farm } from './farm'
import type { CropId, Speed, Weather } from './config'

export type Effect = {
  id: string
  action: Action
  crop: CropId
  phase: ReturnType<typeof stage>
  start: number
}
export class FarmSession {
  farm = createFarm()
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
        this.time = this.lastSaved = this.farm.activeSeconds
        this.revision = saved.revision
      }
      this.status = 'ready'
    } catch {
      this.status = 'error'
    }
    this.notify()
  }

  step(seconds: number, pulse: boolean, weather: Weather) {
    if (this.status !== 'ready') return
    this.time += seconds
    if (!pulse) return
    this.farm = advance(this.farm, this.farm.speed, weather)
    this.changed(this.farm.activeSeconds - this.lastSaved >= 2)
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
        const saved = await this.repository.commit(this.farm, this.revision)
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
