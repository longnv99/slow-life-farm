import type { Action } from '../farm/farm'

const sounds = {
  till: [540, 0.28, 0.65, 1],
  sow: [3400, 0.06, 0.1, 5],
  water: [1950, 0.21, 0.105, 9],
  feed: [1120, 0.1, 0.24, 4],
  pick: [2600, 0.14, 0.18, 3],
  remove: [1260, 0.18, 0.18, 2],
} as const

export class FarmAudio {
  private context?: AudioContext
  private noise?: AudioBuffer
  muted = false

  unlock() {
    if (this.muted || !window.AudioContext) return
    if (!this.context) {
      const ctx = (this.context = new AudioContext())
      this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = this.noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    if (this.context.state === 'suspended') void this.context.resume()
  }

  pause() {
    if (this.context?.state === 'running') void this.context.suspend()
  }

  play(action: Action) {
    const ctx = this.context
    if (this.muted || !ctx || !this.noise) return
    const [hz, duration, volume, count] = sounds[action]
    for (let i = 0; i < count; i++) {
      const t = ctx.currentTime + i * 0.056 + (action === 'till' ? 0.16 : 0)
      const source = ctx.createBufferSource()
      source.buffer = this.noise
      const filter = ctx.createBiquadFilter()
      filter.frequency.value = hz * (0.8 + Math.random() * 0.4)
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(volume, t + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
      source.connect(filter).connect(gain).connect(ctx.destination)
      source.start(t, Math.random() * 0.6, duration)
    }
    if (action === 'pick' || action === 'till') {
      const tone = ctx.createOscillator()
      const gain = ctx.createGain()
      const t = ctx.currentTime + 0.16
      tone.frequency.setValueAtTime(action === 'pick' ? 490 : 145, t)
      tone.frequency.exponentialRampToValueAtTime(action === 'pick' ? 655 : 70, t + 0.08)
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.055, t + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
      tone.connect(gain).connect(ctx.destination)
      tone.start(t)
      tone.stop(t + 0.36)
    }
  }
}
