import type { Mixer } from './mixer'

// The title screen owns one stream. It never loads or changes the farm radio.
export class MenuMusic {
  private media?: HTMLAudioElement
  private source?: MediaElementAudioSourceNode
  private gain?: GainNode
  private state: 'off' | 'loading' | 'playing' | 'error' = 'off'
  private listeners = new Set<() => void>()
  private generation = 0

  constructor(private connect: () => Mixer | undefined) {}

  snapshot = () => this.state
  subscribe = (listener: () => void) => {
    this.listeners.add(listener)
    return () => { this.listeners.delete(listener) }
  }
  private set(state: typeof this.state) {
    if (state === this.state) return
    this.state = state
    this.listeners.forEach(listener => listener())
  }

  toggle() {
    if (this.state === 'playing' || this.state === 'loading') return this.pause()
    const request = ++this.generation
    const fail = () => {
      // A previous play() may reject after pause, retry or farm entry.
      if (request !== this.generation) return
      this.dispose()
      this.set('error')
    }
    try {
      const bus = this.connect()
      if (!bus) return fail()
      if (!this.media) {
        const media = this.media = new Audio()
        const ctx = bus.master.context as AudioContext
        media.loop = true
        this.source = ctx.createMediaElementSource(media)
        this.gain = ctx.createGain()
        // The shared master already applies 3× gain for procedural sounds.
        this.gain.gain.value = .24
        this.source.connect(this.gain).connect(bus.master)
        media.src = '/audio/the-last-tram.mp3'
      }
      this.media.onerror = fail
      this.media.onpause = () => {
        // A queued pause from an earlier tap can arrive after the next play().
        if (request === this.generation && this.media?.paused && !this.media.error) this.pause()
      }
      this.set('loading')
      void this.media.play().then(() => {
        if (request === this.generation && !this.media?.paused) this.set('playing')
      }, fail)
    } catch {
      fail()
    }
  }

  pause() {
    ++this.generation
    this.media?.pause()
    this.set('off')
  }

  dispose() {
    this.pause()
    if (this.media) {
      this.media.onpause = null
      this.media.onerror = null
      this.media.removeAttribute('src')
      this.media.load()
    }
    this.source?.disconnect()
    this.gain?.disconnect()
    delete this.media
    delete this.source
    delete this.gain
  }
}
