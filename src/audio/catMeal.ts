import type { CatAgent } from '../companion/ai'
import { biteInterval, bites, biteStart } from '../companion/voice'
import { groundAt } from '../world/ground'
import clips from './ginger-meal.mp3'

// One mono file: a handful landing, then five different small crunches.
// Each crunch has a soft lead-in while the jaw closes after picking up food.
const firstCrunch = biteStart + .012

export class CatMeal {
  private buffer?: AudioBuffer
  private loading = false
  private active?: { source: AudioBufferSourceNode; gain: GainNode }
  private previous = -1

  constructor(private ctx: AudioContext, private output: AudioNode) {}

  private async load() {
    this.loading = true
    try {
      const response = await fetch(clips)
      if (response.ok) this.buffer = await this.ctx.decodeAudioData(await response.arrayBuffer())
    } catch {
      // Leave this meal silent and try again at the next feeding.
    } finally {
      this.loading = false
    }
  }

  private play(offset: number, duration: number, level: number) {
    if (!this.buffer) return
    this.release()
    const source = this.ctx.createBufferSource(), gain = this.ctx.createGain()
    source.buffer = this.buffer
    gain.gain.value = level
    source.connect(gain).connect(this.output)
    this.active = {source,gain}
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      if (this.active?.source === source) delete this.active
    }
    source.start(this.ctx.currentTime,offset,duration)
  }

  private release() {
    if (!this.active) return
    const {source,gain} = this.active
    const now = this.ctx.currentTime
    gain.gain.setTargetAtTime(0,now,.006)
    source.stop(now+.03)
    delete this.active
  }

  stop() {
    this.previous = -1
    this.release()
  }

  update(cat: CatAgent, landing?: number) {
    // Only fire on a crossing in game time. Repeated draws, a late decode or
    // returning from pause mustn't replay old contacts or queue future bites.
    const prev = this.previous, now = cat.elapsed
    this.previous = now
    if (prev < 0 && !this.buffer && !this.loading) void this.load()
    if (prev < 0 || now <= prev || now-prev > .12) return
    if (landing !== undefined && prev < landing && now >= landing) {
      const {material} = groundAt(cat.x,cat.z)
      this.play(0,.24,material === 'wood' || material === 'stone' ? .17 : .045)
    }
    const bite = Math.floor((now-firstCrunch)/biteInterval)
    if (bite >= 0 && bite < bites && Math.floor((prev-firstCrunch)/biteInterval) < bite)
      this.play(.3 + .24*bite,.19,.116)
  }
}
