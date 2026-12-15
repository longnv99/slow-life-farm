const sounds = {
  Casting: [3400, 0.31, 0.115, 3],
  Waiting: [1080, 0.26, 0.21, 5],
  Bite: [1650, 0.17, 0.25, 3],
  Reeling: [4200, 0.042, 0.09, 2],
  struggle: [1030, 0.16, 0.14, 4],
  Failed: [370, 0.2, 0.12, 2],
  Caught: [2050, 0.23, 0.13, 4],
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

  care(id: string) {
    if (id.startsWith('hen-')) this.hen('purr', 0.72, 0, 1)
    else if (id.startsWith('nest')) this.play('pick')
    else if (id === 'pond') this.play('water')
    else if (id === 'grain') this.play('sow')
    else this.play(id === 'gate' ? 'till' : 'remove')
  }

  hen(voice: 'step' | 'peck' | 'sip' | 'cluck' | 'purr', level: number, pan: number, index: number) {
    const ctx = this.context
    if (!ctx || this.muted || !this.noise || ctx.state !== 'running') return
    const output = ctx.createStereoPanner()
    output.pan.value = Math.max(-1, Math.min(1, pan))
    output.connect(ctx.destination)
    const call = voice === 'cluck' || voice === 'purr'
    const count = voice === 'purr' ? 4 : voice === 'cluck' ? 2 : 1
    const pitch = (0.94 + index * 0.08) * (0.92 + Math.random() * 0.16)
    for (let j = 0; j < count; j++) {
      const t = ctx.currentTime + j * (voice === 'purr' ? 0.097 : 0.173)
      const duration = call ? 0.122 : voice === 'sip' ? 0.084 : 0.045
      const gain = ctx.createGain()
      const volume = voice === 'step' ? 0.027 : voice === 'peck' ? 0.095 : voice === 'sip' ? 0.025 : 0.042
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(level * volume, t + 0.008)
      gain.gain.exponentialRampToValueAtTime(0.00001, t + duration)
      gain.connect(output)
      const noise = ctx.createBufferSource()
      noise.buffer = this.noise
      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = (voice === 'peck' ? 1900 : voice === 'step' ? 670 : 1250) * pitch
      noise.connect(filter).connect(gain)
      noise.start(t, Math.random() * 0.7, duration)
      if (call || voice === 'sip') {
        const tone = ctx.createOscillator()
        const hz = (voice === 'purr' ? 306 : voice === 'sip' ? 630 : 482) * pitch * (1 - 0.06 * j)
        tone.type = call ? 'triangle' : 'sine'
        tone.frequency.setValueAtTime(hz * 0.72, t)
        tone.frequency.exponentialRampToValueAtTime(hz * 1.23, t + 0.022)
        tone.frequency.exponentialRampToValueAtTime(hz * (call ? 0.59 : 1.8), t + duration * 0.78)
        tone.connect(gain)
        tone.start(t)
        tone.stop(t + duration)
      }
    }
  }

  play(action: keyof typeof sounds) {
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
    if (action === 'pick' || action === 'till' || action === 'Bite' || action === 'Caught') {
      const tone = ctx.createOscillator()
      const gain = ctx.createGain()
      const t = ctx.currentTime + 0.16
      const note = action === 'Bite' ? 880 : action === 'Caught' ? 660 : 490
      tone.frequency.setValueAtTime(action === 'till' ? 145 : note, t)
      tone.frequency.exponentialRampToValueAtTime(action === 'till' ? 70 : note * 1.337, t + 0.08)
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(0.055, t + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
      tone.connect(gain).connect(ctx.destination)
      tone.start(t)
      tone.stop(t + 0.36)
    }
  }
}
