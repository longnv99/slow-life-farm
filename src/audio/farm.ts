import { createPurrBuffer, purr } from './purr'
import { CatVoice } from './catVoice'
import { CatMeal } from './catMeal'
import { bellRangeSq, CatBell } from './catBell'
import type { CatAgent } from '../companion/ai'
import { meowMouth } from '../companion/voice'
import { MenuMusic } from './menuMusic'
import { Radio } from './radio'
import { defaultMix, Mixer, type Mix } from './mixer'
import { Soundscape, direction } from './soundscape'
import type { Fixtures } from '../world/fixtures'
import type { Pose } from '../world/navigation'
import type { Point } from '../world/layout'
import { Footsteps } from './footsteps'
import type { Footfall, Surroundings } from '../world/surroundings'
import { resident, type Species } from '../animals/config'
const sounds = {
  shutter: [4150, .047, .26, 2],
  roller: [730, .14, .046, 12],
  paper: [2600, .22, .06, 3],
  tape: [4600, .069, .082, 2],
  pen: [3650, .095, .023, 5],
  sizzle: [3950, .17, .042, 6],
  turn: [2180, .21, .085, 4],
  simmer: [630, .21, .095, 6],
  toss: [2400, .15, .058, 3],
  pour: [1730, .18, .083, 12],
  sip: [1160, .21, .055, 3],
  china: [3800, .052, .068, 1],
  milk: [950, .14, .09, 2],
  fleece: [2600, .19, .058, 2],
  straw: [1580, .24, .087, 3],
  sweep: [1180, .31, .12, 3],
  latch: [1750, .085, .23, 1],
  slide: [690, .24, .12, 2],
  wood: [410, .145, .37, 1],
  cloth: [1200, .29, .095, 2],
  click: [3200, .048, .17, 1],
  lift: [850, .16, .15, 1],
  equip: [1500, 0.045, 0.065, 1],
  Casting: [3400, 0.31, 0.115, 3],
  Waiting: [1080, 0.26, 0.21, 5],
  Bite: [1650, 0.17, 0.25, 3],
  Reeling: [2850, 0.042, 0.063, 2],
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
  private catOutput?: GainNode
  private catInside = false
  private rumbleBuffer?: AudioBuffer
  private rumble?: ReturnType<typeof purr>
  private catVoice?: CatVoice
  private meal?: CatMeal
  private bell?: CatBell

  // Carry a little further than a purr, including when Bug runs in from the porch.
  collar(cat: CatAgent | undefined, time: number, eye: Point & {yaw: number}) {
    const distanceSq = cat ? (cat.x-eye.x)**2 + (cat.z-eye.z)**2 : Infinity
    if (!cat || distanceSq >= bellRangeSq || this.muted || !this.mix.sfx ||
        !this.bus || this.context?.state !== 'running') {
      this.bell?.stop()
      return
    }
    this.bell ??= new CatBell(this.context,this.bus)
    this.bell.update(cat,time,eye,distanceSq)
  }

  catSound(volume: number, cat?: CatAgent, time = 0, landing?: number) {
    if (!cat || this.muted || !this.mix.sfx || !this.bus || this.context?.state !== 'running') {
      this.rumble?.(0)
      delete this.rumble
      this.catVoice?.stop()
      this.meal?.stop()
      return cat?.mode === 'watch' ? meowMouth(cat.replyTime-.28) : 0
    }
    // The herd bus follows outdoor exposure at the listener. Switch only
    // the cat when crossing the threshold, including any voice already playing.
    const inside = cat.onSeat || cat.indoors
    if (!this.catOutput || this.catInside !== inside) {
      if (this.catOutput) this.catOutput.disconnect()
      else this.catOutput = this.context.createGain()
      this.catOutput.connect(inside ? this.bus.sfx : this.bus.herd)
      this.catInside = inside
    }
    if (volume) {
      this.rumbleBuffer ??= createPurrBuffer(this.context)
      this.rumble ??= purr(this.context,this.catOutput,this.rumbleBuffer)
      this.rumble(volume)
    } else if (this.rumble) {
      this.rumble(0)
      delete this.rumble
    }
    if (cat.mode === 'eat') {
      this.meal ??= new CatMeal(this.context,this.catOutput)
      this.meal.update(cat,landing)
    } else this.meal?.stop()
    this.catVoice ??= new CatVoice(this.context,this.catOutput)
    return this.catVoice.update(cat,time)
  }
  private prepared?: AudioContext
  private context?: AudioContext
  private noise?: AudioBuffer
  private feet?: Footsteps
  private serving?: GainNode
  private blanket: StereoPannerNode | undefined
  stopBlanket() {
    this.blanket?.disconnect()
    this.blanket = undefined
  }
  rustle() {
    if (this.context?.state === 'running') this.blanket = this.emit('cloth')
  }
  stopServing() {
    this.serving?.disconnect()
    delete this.serving
  }
  private mix: Mix = defaultMix
  private bus?: Mixer
  readonly menuMusic = new MenuMusic(() => {
    if (this.muted || document.hidden) return
    this.unlock()
    return this.bus
  })
  readonly radio = new Radio(() => {
    this.unlock(true)
    return this.bus
  })
  private scene?: Soundscape
  perchedBird(point: Point | undefined) {
    if (this.scene) this.scene.perch = point
  }
  private listener?: Pose
  private nextCall = 0
  private nextStep = 0
  private nextReel = 0

  private unlockFailed = false
  get blocked() { return this.unlockFailed || !window.AudioContext }
  get muted() { return this.mix.muted || !this.mix.master }
  configure(mix: Mix) {
    this.mix = mix
    if (this.muted) this.menuMusic.pause()
    if (this.muted || !mix.sfx) {this.stopServing();this.catSound(0);this.bell?.stop()}
    this.bus?.apply(mix)
  }

  outdoor(air: Surroundings, contact: Footfall | undefined, rustle: boolean, eye: Pose, fixtures: Fixtures) {
    if (this.muted || !this.context || !this.noise || !this.bus) return
    this.listener = eye
    this.scene ??= new Soundscape(this.context,this.noise,this.bus)
    this.scene.update(air,eye,fixtures)
    if (!this.mix.sfx) return
    this.feet ??= new Footsteps(this.context,this.noise,this.bus.sfx)
    const side = eye.step === 'left' ? -1 : eye.step === 'right' ? 1 : 0
    if (contact) this.feet.play(contact,side)
    if (rustle) this.feet.play('rustle',side)
  }

  // Opening the audio device can block the first input for several simulation ticks.
  // Keep this silent context separate until a user gesture unlocks playback.
  prepare() {
    if (this.muted || this.context || this.prepared || !window.AudioContext) return
    try {
      const ctx = new AudioContext()
      this.prepared = ctx
      if (ctx.state === 'running') void ctx.suspend()
    } catch {
      // Some browsers require a gesture even for construction. Retry in unlock().
    }
  }

  unlock(forRadio = false) {
    if (document.hidden || (this.muted && !forRadio) || !window.AudioContext) return
    if (!this.context) {
      let ctx: AudioContext
      try {
        ctx = this.prepared ?? new AudioContext()
      } catch {
        this.unlockFailed = true
        return // Unavailable audio must not prevent gameplay.
      }
      delete this.prepared
      this.context = ctx
      this.bus = new Mixer(ctx,this.mix)
      this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
      const data = this.noise.getChannelData(0)
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    }
    const ctx = this.context
    if (!forRadio) this.radio.resume()
    if (ctx.state === 'running') this.unlockFailed = false
    else void ctx.resume().then(
      () => { if (this.context === ctx) this.unlockFailed = false },
      () => { if (this.context === ctx) this.unlockFailed = true },
    )
  }

  pause() {
    this.bell?.stop()
    this.catSound(0)
    this.menuMusic.pause()
    this.radio.suspend()
    this.stopServing()
    if (this.context) void this.context.suspend().catch(() => {})
  }

  dispose() {
    this.bell?.stop()
    delete this.bell
    this.catSound(0)
    this.menuMusic.dispose()
    this.radio.dispose()
    this.stopBlanket()
    this.stopServing()
    this.catOutput?.disconnect()
    delete this.catOutput
    delete this.rumbleBuffer
    void (this.context ?? this.prepared)?.close()
    delete this.context
    delete this.prepared
    delete this.catVoice
    delete this.meal
    delete this.noise
    delete this.feet
    delete this.bus
    delete this.scene
    delete this.listener
    this.nextCall = this.nextStep = this.nextReel = 0
  }

  care(id: string, point?: Point) {
    const eye = this.listener
    const pan = point && eye ? .74*direction(eye,point.x-eye.x,point.z-eye.z) : 0
    const home = resident(id)
    if (home && home.species !== 'chicken') this.voice(home.species, 0.71, pan)
    else if (id.startsWith('hen-')) this.hen('purr', 0.72, pan, 1)
    else if (id.startsWith('nest')) this.play('straw',point)
    else if (id === 'pond' || id.endsWith('-water')) this.play('water',point)
    else if (id === 'grain' || id === 'duck-food') this.play('sow',point)
    else if (id.endsWith('-food')) this.play('straw',point)
    else if (id.endsWith('broom')) this.play('sweep',point)
    else this.play(id === 'gate' ? 'slide' : 'remove',point)
  }

  voice(k: Species, level: number, pan: number) {
    const ctx = this.context
    if (!ctx || ctx.state !== 'running' || this.muted || !this.mix.sfx || !this.bus || k === 'chicken') return
    if (ctx.currentTime < this.nextCall && level < .7) return
    this.nextCall = ctx.currentTime + 2.2+Math.random()*2
    // Pitch, duration, vowel formant, tremolo rate and number of syllables.
    const [hz, length, formant, rate, count] = (
      {
        duck: [289, 0.17, 1420, 0, 2],
        goat: [352, 0.57, 1260, 13, 1],
        sheep: [227, 0.81, 885, 8, 1],
        cow: [112, 1.37, 423, 3, 1],
      } as const
    )[k]
    const output = ctx.createStereoPanner()
    output.pan.value = Math.max(-1, Math.min(1, pan))
    output.connect(this.bus.herd)
    const base = hz * (0.93 + Math.random() * 0.14)
    for (let j = 0; j < count; j++) {
      const start = ctx.currentTime + j * 0.237
      const amp = ctx.createGain()
      const throat = ctx.createBiquadFilter()
      throat.type = 'lowpass'
      throat.frequency.value = formant
      throat.Q.value = 4
      throat.connect(amp).connect(output)
      const tone = ctx.createOscillator()
      tone.type = k === 'cow' ? 'triangle' : 'sawtooth'
      for (let i = 0; i <= 48; i++) {
        const u = i / 48,
          t = start + length * u,
          wobble = Math.sin(6.28 * rate * length * u)
        const pitch =
          k === 'duck' ? 1.26 - 0.56 * u - 0.12 * j : 0.86 + 0.27 * Math.sin(u * 3.83) + wobble * 0.048
        tone.frequency.linearRampToValueAtTime(base * pitch, t)
        amp.gain.linearRampToValueAtTime(
          level * (k === 'cow' ? 0.14 : 0.058) * Math.sin(Math.PI * u) ** 0.61 * (1 + 0.24 * wobble),
          t,
        )
      }
      tone.connect(throat)
      tone.start(start)
      tone.stop(start + length)
    }
  }

  hen(voice: 'step' | 'peck' | 'sip' | 'cluck' | 'purr', level: number, pan: number, index: number) {
    const ctx = this.context
    if (!ctx || this.muted || !this.noise || !this.bus || !this.mix.sfx || ctx.state !== 'running') return
    if (voice === 'cluck') {
      if (ctx.currentTime < this.nextCall) return
      this.nextCall = ctx.currentTime+1.5+Math.random()
    } else if (voice !== 'purr') {
      if (ctx.currentTime < this.nextStep) return
      this.nextStep = ctx.currentTime+.093
    }
    const output = ctx.createStereoPanner()
    output.pan.value = Math.max(-1, Math.min(1, pan))
    output.connect(this.bus.herd)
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

  alarm() {
    const ctx=this.context
    if (!ctx || !this.bus || this.muted || !this.mix.sfx || ctx.state!=='running') return
    for (let i=0;i<3;i++) {
      const oscillator=ctx.createOscillator(), gain=ctx.createGain(), start=ctx.currentTime+i*.42
      oscillator.frequency.value=880
      gain.gain.setValueAtTime(0,start)
      gain.gain.linearRampToValueAtTime(.072,start+.015)
      gain.gain.exponentialRampToValueAtTime(.0001,start+.38)
      oscillator.connect(gain).connect(this.bus.sfx)
      oscillator.start(start)
      oscillator.stop(start+.39)
    }
  }

  play(action: keyof typeof sounds, point?: Point) {
    this.emit(action,point)
  }

  private emit(action: keyof typeof sounds, point?: Point) {
    const ctx = this.context
    if (this.muted || !ctx || !this.noise || !this.bus || !this.mix.sfx) return
    if (action === 'Reeling') {
      if (ctx.currentTime < this.nextReel) return
      this.nextReel = ctx.currentTime+.09
    }
    const [hz, duration, volume, count] = sounds[action]
    const drink = action === 'pour' || action === 'sip' || action === 'china' ||
      action === 'sizzle' || action === 'turn' || action === 'simmer' || action === 'toss'
    if (drink && !this.serving) {
      this.serving = ctx.createGain()
      this.serving.connect(this.bus.sfx)
    }
    const output = ctx.createStereoPanner()
    const eye = this.listener
    let distance = 1
    if (point && eye) {
      const x = point.x-eye.x, z = point.z-eye.z
      output.pan.value = .74*direction(eye,x,z)
      distance = 1/(1+.1*Math.max(0,Math.hypot(x,z)-1))
    } else if (action === 'Reeling' || action === 'Casting') output.pan.value = .21
    output.connect(drink ? this.serving! : this.bus.sfx)
    for (let i = 0; i < count; i++) {
      const t = ctx.currentTime + i * .056 + (i ? Math.random()*.031 : 0)
      const source = ctx.createBufferSource()
      source.buffer = this.noise
      const filter = ctx.createBiquadFilter()
      filter.frequency.value = hz * (0.8 + Math.random() * 0.4)
      const gain = ctx.createGain()
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(volume*distance*(.68+Math.random()*.32), t + 0.012)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)
      source.connect(filter).connect(gain).connect(output)
      source.start(t, Math.random() * 0.6, duration)
    }
    if (action === 'latch' || action === 'wood') {
      // A short strike followed by the lower resonance of the panel.
      const body = ctx.createOscillator(), ring = ctx.createGain()
      const t = ctx.currentTime + (action === 'wood' ? 0 : .048)
      const hz = action === 'wood' ? 142 : 470
      body.frequency.setValueAtTime(hz,t)
      body.frequency.exponentialRampToValueAtTime(.72*hz,t+.097)
      ring.gain.setValueAtTime(0,t)
      ring.gain.linearRampToValueAtTime(.064*distance,t+.004)
      ring.gain.exponentialRampToValueAtTime(.00001,t+.16)
      body.connect(ring).connect(output)
      body.start(t)
      body.stop(t+.17)
    }
    if (action === 'china') {
      const chime = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime
      chime.frequency.value = 1480
      gain.gain.setValueAtTime(.016, t)
      gain.gain.exponentialRampToValueAtTime(.0001, t+.22)
      chime.connect(gain).connect(output)
      chime.start(t)
      chime.stop(t+.23)
    }
    if (action === 'milk') {
      const tone = ctx.createOscillator(), gain = ctx.createGain(), t = ctx.currentTime
      tone.frequency.setValueAtTime(340, t)
      tone.frequency.exponentialRampToValueAtTime(680, t + .09)
      gain.gain.setValueAtTime(.024, t)
      gain.gain.exponentialRampToValueAtTime(.0001, t + .12)
      tone.connect(gain).connect(output)
      tone.start(t)
      tone.stop(t + .13)
    }
    if (action === 'pick' || action === 'till' || action === 'Bite' || action === 'Caught') {
      const tone = ctx.createOscillator()
      const gain = ctx.createGain()
      const t = ctx.currentTime + (action === 'till' ? 0 : 0.16)
      const note = action === 'Bite' ? 880 : action === 'Caught' ? 660 : 490
      tone.frequency.setValueAtTime(action === 'till' ? 145 : note, t)
      tone.frequency.exponentialRampToValueAtTime(action === 'till' ? 70 : note * 1.337, t + 0.08)
      gain.gain.setValueAtTime(0, t)
      gain.gain.linearRampToValueAtTime(action === 'till' ? .055 : .029, t + 0.01)
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.35)
      tone.connect(gain).connect(output)
      tone.start(t)
      tone.stop(t + 0.36)
    }
    return output
  }
}
