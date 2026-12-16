import type { Footfall } from '../world/surroundings'

// Heel transient, weight transfer and a quieter, later scuff. One mono voice
// per contact, rendered once per material from the scene's own noise buffer.
const profiles = {
  wood:   [.17, 540, .42, 148, .062],
  stone:  [.125, 2450, .16, 315, .034],
  soil:   [.19, 850, .35, 87, .032],
  grass:  [.24, 3500, .105, 102, .017],
  mud:    [.23, 650, .36, 113, .035],
  splash: [.32, 2900, .17, 480, .023],
  rustle: [.39, 4900, .067, 0, 0],
} as const
type Cue = keyof typeof profiles

export class Footsteps {
  private clips = new Map<Cue,AudioBuffer>()
  private bus: GainNode
  private breeze: GainNode
  private shower: GainNode
  private hearth: GainNode
  private roof: BiquadFilterNode
  private nextMix = 0
  private voices = 0

  constructor(private ctx: AudioContext, noise: AudioBuffer) {
    this.bus = ctx.createGain()
    this.bus.connect(ctx.destination)
    const bed = ctx.createBufferSource()
    bed.buffer = noise
    bed.loop = true
    const wind = ctx.createBiquadFilter()
    wind.frequency.value = 305
    this.roof = ctx.createBiquadFilter()
    this.breeze = ctx.createGain()
    this.shower = ctx.createGain()
    this.breeze.gain.value = this.shower.gain.value = 0
    bed.connect(wind).connect(this.breeze).connect(this.bus)
    bed.connect(this.roof).connect(this.shower).connect(this.bus)
    // The fire shares the existing noise source. Switching it on never starts another loop.
    this.hearth = ctx.createGain()
    this.hearth.gain.value = 0
    const flame = ctx.createBiquadFilter()
    flame.frequency.value = 860
    bed.connect(flame).connect(this.hearth).connect(this.bus)
    bed.start()
    const raw = noise.getChannelData(0)
    for (const key of Object.keys(profiles) as Cue[]) {
      const [length,cutoff,volume,hz,tone] = profiles[key]
      const buffer = ctx.createBuffer(1,Math.ceil(length*ctx.sampleRate),ctx.sampleRate)
      const data = buffer.getChannelData(0)
      const k = 1 - Math.exp(-2*Math.PI*cutoff/ctx.sampleRate)
      let low = 0, rumble = 0
      for (let i=0; i<data.length; i++) {
        const t = i/ctx.sampleRate, u = t/length
        low += k*(raw[i]!-low)
        rumble += .062*(low-rumble)
        const brush = key === 'grass' || key === 'rustle'
        const scuff = Math.exp(-((u-.42)**2)*42)
        const attack = 1-Math.exp(-t*210)
        const envelope = attack * (1-u)**2 * (Math.exp(-u*5) + (brush ? 1.85 : .82)*scuff)
        const pitch = key === 'mud' || key === 'splash' ? hz*(1+.54*u) : hz*(1-.24*u)
        const air = brush ? low-rumble : low
        data[i] = envelope * (air*volume + tone*Math.sin(2*Math.PI*pitch*t))
      }
      this.clips.set(key,buffer)
    }
  }

  mute(value: boolean) {
    this.bus.gain.setTargetAtTime(value ? 0 : 1,this.ctx.currentTime,.009)
  }

  mix(wind: number, rain: number, cover: number, fire = 0) {
    const t = this.ctx.currentTime
    if (t < this.nextMix) return
    this.nextMix = t + .083
    this.breeze.gain.setTargetAtTime(.036*wind*(1-cover),t,.13)
    this.shower.gain.setTargetAtTime(.046*rain*(1-.24*cover),t,.12)
    this.roof.frequency.setTargetAtTime(3750-2940*cover,t,.11)
    if (fire > 0 && Math.random() < .19) {
      this.hearth.gain.setTargetAtTime(.25*fire,t,.002)
      this.hearth.gain.setTargetAtTime(.063*fire,t+.008,.012)
    } else this.hearth.gain.setTargetAtTime(.052*fire,t,.065)
  }

  play(key: Footfall | 'rustle') {
    // Also bound queued voices if the platform delays audio unlock.
    if (this.voices >= 4 || (this.ctx.state !== 'running' && this.voices > 0)) return
    const source = this.ctx.createBufferSource()
    this.voices++
    source.onended = () => { this.voices-- }
    source.buffer = this.clips.get(key)!
    source.playbackRate.value = .94+Math.random()*.12
    source.connect(this.bus)
    source.start()
  }
}
