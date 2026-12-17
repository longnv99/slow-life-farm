export const defaultMix = { master: 80, ambient: 75, sfx: 70, muted: false }
// Leave transient headroom above the quiet filtered beds at the default mix.
const outputTrim = 3
export type Mix = typeof defaultMix

export function validMix(data: unknown): data is Mix {
  if (!data || typeof data !== 'object' || !('muted' in data) || typeof data.muted !== 'boolean') return false
  return (['master','ambient','sfx'] as const).every(key => {
    const value = (data as Partial<Mix>)[key]
    return typeof value === 'number' && value >= 0 && value <= 100 && Number.isInteger(value)
  })
}

export class Mixer {
  readonly master: GainNode
  readonly ambient: GainNode
  readonly sfx: GainNode
  readonly herd: GainNode

  constructor(ctx: AudioContext, mix: Mix) {
    this.master = ctx.createGain()
    this.ambient = ctx.createGain()
    this.sfx = ctx.createGain()
    this.herd = ctx.createGain()
    this.herd.connect(this.sfx)
    this.ambient.connect(this.master)
    this.sfx.connect(this.master)
    this.master.connect(ctx.destination)
    this.master.gain.value = 0
    this.apply(mix)
  }

  apply(mix: Mix) {
    const t = this.master.context.currentTime
    for (const key of ['master','ambient','sfx'] as const) {
      const param = this[key].gain
      const level = key === 'master' && mix.muted ? 0 : (mix[key]/100)**1.5
      param.cancelScheduledValues(t)
      param.setTargetAtTime(key === 'master' ? outputTrim*level : level,t,.012)
    }
  }
}
