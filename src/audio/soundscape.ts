import { entry } from '../world/cabin'
import type { Surroundings } from '../world/surroundings'
import { bank, land, type Point } from '../world/layout'
import { pond } from '../world/ground'
import { hearth, type Fixtures } from '../world/fixtures'
import type { Mixer } from './mixer'

type Listener = Point & { yaw: number }
type Room = Pick<Fixtures, 'draft' | 'crackle'> & { door: { progress: number } }

export function direction(eye: Listener, x: number, z: number) {
  return (x*Math.cos(eye.yaw)-z*Math.sin(eye.yaw))/Math.max(1,Math.hypot(x,z))
}

// Read only the displayed atmosphere and physical scene, never the farm clock.
export function soundField(air: Surroundings, eye: Listener, room: Room) {
  const { x,z } = eye
  const { day, elevation, windX, windZ } = air.sky.value
  const roof = air.shelter.roofAt(x,z)
  const glass = roof === 'glass'
  const cabin = roof === 'cabin'
  const doorway = cabin ? room.door.progress*Math.max(0,1-Math.hypot(x-entry.x,z-entry.z)/4) : 0
  const exposure = 1-air.cover*(cabin ? .86-.46*doorway-.52*room.draft : glass ? .62 : .36)
  const lake = Math.max(0,1-Math.max(0,bank(x,z))/14)
  const pool = Math.max(0,1-Math.hypot(x-pond.x,z-pond.z)/8)
  return {
    glass, cabin, exposure,
    breeze: air.wind*exposure,
    windPan: direction(eye,-windX,-windZ),
    rain: air.rain*exposure,
    roof: air.rain*air.cover,
    water: Math.max(lake,.6*pool)*exposure,
    waterPan: pool > lake ? direction(eye,pond.x-x,pond.z-z) : direction(eye,-x,land.lakeZ-z),
    birds: day*(1-.52*elevation)*(1-.94*air.rain)*exposure,
    crickets: (1-day)*(1-air.rain)*exposure,
    fire: room.crackle,
    firePan: direction(eye,hearth.x-x,hearth.z-z),
  }
}

const random = (lo: number, hi: number) => lo + Math.random()*(hi-lo)

// Offset stock noise at independent, drifting rates. Each layer has its own
// filter and stereo position, so the one-second action buffer never loops in sync.
function layer(ctx: AudioContext, noise: AudioBuffer, out: AudioNode, rate: number) {
  const source = ctx.createBufferSource()
  source.buffer = noise
  source.loop = true
  source.playbackRate.value = rate
  const filter = ctx.createBiquadFilter()
  const gain = ctx.createGain()
  gain.gain.value = 0
  const stereo = ctx.createStereoPanner()
  source.connect(filter).connect(gain).connect(stereo).connect(out)
  source.start(0,Math.random()*.9)
  let drift = 0
  return (t: number, level: number, hz: number, pan: number) => {
    if (t >= drift) {
      source.playbackRate.setTargetAtTime(rate*random(.86,1.12),t,.88)
      drift = t+random(1.2,3.5)
    }
    gain.gain.setTargetAtTime(level,t,.18)
    filter.frequency.setTargetAtTime(hz,t,.16)
    stereo.pan.setTargetAtTime(pan,t,.12)
  }
}

export class Soundscape {
  perch: Point | undefined
  private wind
  private leaves
  private lake
  private shore
  private rain
  private eaves
  private flame
  private next = 0
  private bird = random(1.2,3)
  private insect = random(.6,2)
  private drop = 0
  private lap = 0
  private pop = 0
  private swell = 0
  private wave = .6
  private gust = .8

  constructor(private ctx: AudioContext, private noise: AudioBuffer, private bus: Mixer) {
    const bed = (rate:number) => layer(ctx,noise,bus.ambient,rate)
    this.wind = bed(.633)
    this.leaves = bed(.938)
    this.lake = bed(.794)
    this.shore = bed(.523)
    this.rain = bed(1.061)
    this.eaves = bed(.869)
    this.flame = bed(.719)
  }

  update(air: Surroundings, eye: Listener, room: Room) {
    const t = this.ctx.currentTime
    if (t < this.next) return
    this.next = t+.08
    const field = soundField(air,eye,room)
    const { breeze, windPan, rain, roof, glass, cabin, water, waterPan, fire, firePan } = field
    if (t >= this.swell) {
      this.wave = random(.32,1)
      this.gust = random(.58,1)
      this.swell = t+random(.45,2.3)
    }
    this.bus.herd.gain.setTargetAtTime(field.exposure,t,.15)
    this.wind(t,.115*breeze*this.gust,145+150*this.gust,.46*windPan)
    this.leaves(t,.021*breeze*this.gust,1150+850*this.gust,-.38*windPan-.2)
    // A low swell and a finer wash straddle the bearing to the water.
    const width = .47*(1-Math.abs(waterPan))
    this.lake(t,.078*water*this.wave,440+1080*this.wave,.8*waterPan-width)
    this.shore(t,.071*water*(1.12-.6*this.wave),410+580*this.gust,.8*waterPan+width)
    this.rain(t,.068*rain,3650,-.32)
    this.eaves(t,.044*rain+roof*(glass ? .053 : .09),roof ? (glass ? 2750 : cabin ? 680 : 1080) : 2750,.46-.27*roof)
    this.flame(t,.134*fire,610+200*this.wave,.85*firePan)
    // No catch-up bursts on slow frames. Waits run on the suspendable audio clock.
    if (roof > .04 && t >= this.drop) {
      this.tap(roof*random(.037,.104),glass ? random(1830,3750) : random(420,1020),random(-.82,.82),glass ? 7 : 2)
      this.drop = t+random(.087,.38)/roof
    }
    if (water > .15 && t >= this.lap) {
      // Soft, irregular ripples break across the width of the shore.
      const pan = .56*waterPan+random(-.42,.42)
      this.tap(water*.048,random(490,980),pan,2,.32)
      this.tap(water*.023,random(1300,2150),pan*.9,4,.18)
      this.lap = t+random(.76,3.7)
    }
    if (fire && t >= this.pop) {
      this.tap(fire*random(.065,.25),random(900,2800),.84*firePan,1)
      this.pop = t+random(.14,1.05)
    }
    if (field.birds > .072 && t >= this.bird) {
      // A nearby sparrow takes the place of a background call, keeping the
      // same quiet intervals, roof attenuation and ambient volume controls.
      if (this.perch) {
        const dx = this.perch.x-eye.x, dz = this.perch.z-eye.z
        const near = Math.max(0,1-Math.hypot(dx,dz)/9)
        this.call((.023+.012*near)*field.birds,false,.8*direction(eye,dx,dz))
      } else this.call(.023*field.birds,false)
      this.bird = t+random(6,18)
    }
    if (field.crickets > .1 && t >= this.insect) {
      this.call(.006*field.crickets,true)
      this.insect = t+random(3,9)
    }
  }

  private tap(level: number, hz: number, pan: number, q: number, length = random(.024,.095)) {
    const ctx = this.ctx, t = ctx.currentTime
    const source = ctx.createBufferSource()
    source.buffer = this.noise
    const filter = ctx.createBiquadFilter()
    filter.type = 'bandpass'
    filter.frequency.value = hz
    filter.Q.value = q
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = pan
    const amp = ctx.createGain()
    amp.gain.setValueAtTime(0,t)
    amp.gain.linearRampToValueAtTime(level,t+length*.095)
    amp.gain.exponentialRampToValueAtTime(.00001,t+length)
    source.connect(filter).connect(amp).connect(stereo).connect(this.bus.ambient)
    source.start(t,random(0,.64),length)
  }

  private call(level: number, night: boolean, pan?: number) {
    const ctx = this.ctx
    const stereo = ctx.createStereoPanner()
    stereo.pan.value = pan ?? random(-.77,.77)
    stereo.connect(this.bus.ambient)
    const sparrow = pan !== undefined
    const base = night ? random(3100,3950) : sparrow ? random(2390,2910) : random(1420,2560)
    const count = Math.floor(night ? random(4,9) : sparrow ? random(1,4) : random(2,5))
    let t = ctx.currentTime
    const pace = random(.053,.087)
    if (!night) this.tap(level*.9,base,stereo.pan.value,3,.19)
    for (let i=0; i<count; i++) {
      const voice = ctx.createOscillator(), amp = ctx.createGain()
      const length = night ? pace*.63 : sparrow ? random(.078,.133) : random(.08,.214)
      const hz = base*(night ? random(.996,1.004) : random(.84,1.13))
      voice.frequency.setValueAtTime(hz*(night ? .99 : random(.63,1.1)),t)
      voice.frequency.exponentialRampToValueAtTime(hz*(night ? 1.01 : random(1,1.39)),t+length*.37)
      if (sparrow) {
        voice.frequency.exponentialRampToValueAtTime(hz*.91,t+length*.58)
        voice.frequency.exponentialRampToValueAtTime(hz*1.07,t+length*.7)
      }
      voice.frequency.exponentialRampToValueAtTime(hz*(night ? 1 : random(.58,1.05)),t+length)
      amp.gain.setValueAtTime(0,t)
      amp.gain.linearRampToValueAtTime(level*random(.45,1),t+.013)
      amp.gain.linearRampToValueAtTime(level*.39,t+length*.61)
      amp.gain.exponentialRampToValueAtTime(.00001,t+length)
      voice.connect(amp).connect(stereo)
      voice.start(t)
      voice.stop(t+length)
      t += night ? pace : length+random(.036,.186)
    }
  }
}
