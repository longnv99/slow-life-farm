import type { CatAgent } from '../companion/ai'
import type { Point } from '../world/layout'
import type { Mixer } from './mixer'
import { direction } from './soundscape'
import clips from './ginger-bell.mp3'

// Two light strikes and a short double jingle, all from the same bell.
const cut = .44
export const bellRangeSq = 6 ** 2
type Listener = Point & { yaw: number }

export class CatBell {
  private buffer?: AudioBuffer
  private active?: { source: AudioBufferSourceNode; gain: GainNode }
  private retryAt = 0
  private previous = -1
  private travel = 0
  private jump = 0
  private runLeft = .32
  private walkLeft = 4.6
  private next = 0
  private variant = 0

  constructor(private ctx: AudioContext, private bus: Mixer) {}

  private async load() {
    this.retryAt = Infinity
    try {
      const response = await fetch(clips)
      if (response.ok) this.buffer = await this.ctx.decodeAudioData(await response.arrayBuffer())
    } catch {
      // Movement and other cat sounds stay independent of the bell.
    } finally {
      this.retryAt = this.ctx.currentTime + 15
    }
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

  update(cat: CatAgent, time: number, eye: Listener, distanceSq: number) {
    if (!this.buffer && this.ctx.currentTime >= this.retryAt) void this.load()
    if (time === this.previous) return
    const pose = cat.pose
    const progress = pose === 'jump' ? cat.jumpProgress : 0
    const step = cat.travel - this.travel
    const before = this.jump, last = this.previous
    this.previous = time
    this.travel = cat.travel
    this.jump = progress
    // Rebase on first hearing, pause or re-entry. Never replay unseen steps.
    if (last < 0 || time < last || time-last > .25 || step < 0) {
      this.runLeft = .32
      return
    }

    let cue: number, level: number
    if (pose === 'jump') {
      // The cat can spend a while pivoting at progress zero before pushing off.
      if (before < .15 && progress >= .15) {
        cue = 2
        level = .125
      } else if (before < .85 && progress >= .85) {
        cue = 1
        level = cat.mode === 'up' ? .068 : .09
      } else return
    } else if (pose === 'run') {
      this.runLeft -= step
      if (step <= 0 || this.runLeft > 0 || time < this.next) return
      // About two galloping strides, with a slightly longer gap after a double.
      cue = this.variant % 3
      this.runLeft = cue === 2 ? 2.03 : 1.62
      level = .11
    } else {
      this.runLeft = .32
      if (pose !== 'walk' || step <= 0) return
      this.walkLeft -= step
      if (this.walkLeft > 0 || time < this.next) return
      cue = this.variant % 2
      this.walkLeft = 4.6 + (this.variant % 4)*.83
      level = .045
    }
    this.next = time + .52
    if (!this.buffer) return
    this.release()
    const source = this.ctx.createBufferSource(), gain = this.ctx.createGain()
    const pan = this.ctx.createStereoPanner()
    source.buffer = this.buffer
    source.playbackRate.value = 1 + .025*Math.sin(++this.variant*1.7)
    gain.gain.value = level * (1-distanceSq/bellRangeSq)**2
    pan.pan.value = .65*direction(eye,cat.x-eye.x,cat.z-eye.z)
    source.connect(gain).connect(pan).connect(cat.onSeat || cat.indoors ? this.bus.sfx : this.bus.herd)
    this.active = {source,gain}
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      pan.disconnect()
      if (this.active?.source === source) delete this.active
    }
    source.start(this.ctx.currentTime,cue*cut,.395)
  }
}
