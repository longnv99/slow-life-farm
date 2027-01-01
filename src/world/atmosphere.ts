import type { EnvironmentSnapshot } from '../core/environment'

export const weatherTiming = { blend: 14, wet: 18, dry: 26 }
function smooth(t: number) {
  const x = Math.min(1,Math.max(0,t))
  return x*x*(3-2*x)
}

// Signed minutes around a local solar event, including regions spanning midnight.
const since = (now: number, event: number) => (now-event+2160)%1440-720

function lighting(s: EnvironmentSnapshot) {
  const rise = s.rise ?? 360, set = s.set ?? 1080
  const morning = since(s.localMinute,rise), evening = since(set,s.localMinute)
  const daylight = (set-rise+1440)%1440
  const elapsed = (s.localMinute-rise+1440)%1440
  const elevation = elapsed < daylight ? Math.sin(Math.PI*elapsed/daylight) : 0
  const nearest = Math.min(Math.abs(morning),Math.abs(evening))
  const day = smooth(.5 + (elapsed < daylight ? nearest : -nearest)/128)
  const angle = (s.direction ?? 290)*Math.PI/180
  const strength = Math.min(1.4,Math.sqrt(s.windMps/7))
  return {
    day, elevation,
    west: elapsed < daylight ? -Math.cos(Math.PI*elapsed/daylight) : Math.cos(Math.PI*(elapsed-daylight)/(1440-daylight)),
    lamps: 1-smooth((day-.28)/.47),
    mist: Number(s.fog),
    cloud: Math.max((s.cloud ?? 20)/100,s.rain ? .89 : s.fog ? .55 : 0),
    windMps: s.windMps, windX: -Math.sin(angle)*strength, windZ: Math.cos(angle)*strength,
    rain: Number(s.rain), storm: Number(!!s.storm),
  }
}
type Light = ReturnType<typeof lighting>
const keys = Object.keys(lightingDefaults()) as (keyof Light)[]
function lightingDefaults(): Light {
  return { day:1, elevation:.86, west:-.5, lamps:0, mist:0, cloud:.2, windMps:2, windX:.5, windZ:.2, rain:0, storm:0 }
}

// Presentation only. Retarget from the displayed values, never from the previous forecast.
export class Atmosphere {
  readonly value = lightingDefaults()
  private from = lightingDefaults()
  private goal = lightingDefaults()
  private sample?: EnvironmentSnapshot
  private readonly started = lightingDefaults()
  private time = 0
  private surfaceTime = 0
  private surfaceStart = 0
  wetness = 0
  driftX = 0
  driftZ = 0

  advance(sample: EnvironmentSnapshot, dt: number) {
    if (this.sample !== sample) {
      const next = lighting(sample)
      if (!this.sample) {
        Object.assign(this.value,next)
        this.wetness = this.surfaceStart = next.rain
      }
      if (next.rain !== this.goal.rain) {
        this.surfaceTime = 0
        this.surfaceStart = this.wetness
      }
      for (const k of keys) if (next[k] !== this.goal[k]) {
        this.from[k] = this.value[k]
        this.started[k] = this.time
      }
      this.goal = next
      this.sample = sample
    }
    this.time += dt
    this.surfaceTime += dt
    for (const k of keys) {
      if (this.value[k] === this.goal[k]) continue
      const t = smooth((this.time-this.started[k])/weatherTiming.blend)
      this.value[k] = this.from[k]*(1-t) + this.goal[k]*t
    }
    const wet = smooth(this.surfaceTime/(this.goal.rain ? weatherTiming.wet : weatherTiming.dry))
    this.wetness = this.surfaceStart*(1-wet) + this.goal.rain*wet
    this.driftX += dt*this.value.windX
    this.driftZ += dt*this.value.windZ
  }
}
