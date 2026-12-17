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
  private voices = 0

  constructor(private ctx: AudioContext, noise: AudioBuffer, private bus: GainNode) {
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

  play(key: Footfall | 'rustle', side: number) {
    // Also bound queued voices if the platform delays audio unlock.
    if (this.voices >= 4 || (this.ctx.state !== 'running' && this.voices > 0)) return
    const source = this.ctx.createBufferSource()
    this.voices++
    source.onended = () => { this.voices-- }
    source.buffer = this.clips.get(key)!
    source.playbackRate.value = .94+Math.random()*.12
    const pan = this.ctx.createStereoPanner()
    pan.pan.value = side*.17
    const weight = this.ctx.createGain()
    weight.gain.value = .82+Math.random()*.25
    source.connect(weight).connect(pan).connect(this.bus)
    source.start()
  }
}
