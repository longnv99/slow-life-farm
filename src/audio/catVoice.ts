import type { CatAgent } from '../companion/ai'
import { breathPhase, meowMouth } from '../companion/voice'
import clips from './ginger-voice.mp3'

// One short mono recording. The second cue starts at 1.20 s with a
// silent guard on both sides, including on decoders with MP3 delay.
export class CatVoice {
  private buffer?: AudioBuffer
  private active?: { source: AudioBufferSourceNode; gain: GainNode; at: number; rate: number; sleep: boolean }
  private nextBreath = 0
  private nextReply = 0

  constructor(private ctx: AudioContext, private output: AudioNode) {
    void fetch(clips).then(response => response.arrayBuffer())
      .then(data => ctx.decodeAudioData(data))
      .then(buffer => { this.buffer = buffer })
      .catch(() => {}) // Keep the visual greeting if sound is unavailable.
  }

  private play(sleep: boolean, rate: number) {
    if (!this.buffer) return
    const ctx = this.ctx
    const source = ctx.createBufferSource(), gain = ctx.createGain()
    const at = ctx.currentTime
    source.buffer = this.buffer
    source.playbackRate.value = rate
    gain.gain.value = sleep ? .047 : .18
    source.connect(gain).connect(this.output)
    this.active = {source,gain,at,rate,sleep}
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      if (this.active?.source === source) delete this.active
    }
    source.start(at, sleep ? 1.2 : 0, sleep ? 1.43 : 1.1)
  }

  stop() {
    if (!this.active) return
    const {source,gain} = this.active
    const at = this.ctx.currentTime
    gain.gain.setTargetAtTime(0,at,.018)
    source.stop(at+.09)
    delete this.active
  }

  update(cat: CatAgent, time: number) {
    const asleep = cat.mode === 'sleep' && cat.elapsed > 1.8 && cat.petTime > 3.5
    const reply = cat.mode === 'watch' && cat.replyTime < 2
    if (this.active && !(this.active.sleep ? asleep : reply)) this.stop()
    if (!this.active && this.buffer) {
      if (reply && cat.replyTime >= .28 && cat.replyTime < .64 && time >= this.nextReply) {
        this.play(false,1+.048*Math.sin(time))
        this.nextReply = time+6
      } else if (asleep && time >= this.nextBreath) {
        // Start near the bottom of the chest movement. Skip several
        // breaths between snores so they never form a continuous loop.
        const phase = breathPhase(time) % (2*Math.PI)
        if (phase >= 4.65 && phase < 5.33) {
          this.play(true,1+.075*Math.sin(time*.66))
          this.nextBreath = time+7+3*Math.sin(time*.34)
        }
      }
    }
    const clip = this.active
    if (clip && !clip.sleep) return meowMouth((this.ctx.currentTime-clip.at)*clip.rate)
    return !this.buffer && reply ? meowMouth(cat.replyTime-.28) : 0
  }
}
