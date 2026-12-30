import type { EnvironmentSnapshot } from '../core/environment'
import type { Atmosphere } from './atmosphere'
import { generator } from './layout'

const clamp = (x: number) => Math.max(0,Math.min(1,x))
function smooth(x: number) {
  const t = clamp(x)
  return t*t*(3-2*t)
}
function approach(value: number, goal: number, step: number) {
  return value + Math.max(-step,Math.min(step,goal-value))
}

// Active seconds only. No timers, saved state, or random draws from the farm.
// Each rain spell gets one chance, even if cloud cover fluctuates around the threshold.
export class Moments {
  private readonly random
  private rainFor = 0
  private clearing = 0
  private bowLeft = 0
  private nextBow = 0
  private dampNight = false
  private swarmLeft = 0
  private nextSwarm = 0
  private nextStreak: number
  private streaksLeft = 0
  private streakAge = Infinity
  private streakLight = 0
  private dawn = 0
  time = 0
  birds = 0
  butterflies = 0
  fireflies = 0
  mist = 0
  rainbow = 0
  bowOffset = 0
  meteor = 0
  progress = 0
  startX = 0
  startY = 0
  slope = 0

  constructor(readonly seed: number) {
    this.random = generator(seed)
    this.nextStreak = 40 + this.random()*130
    this.nextSwarm = 1 + this.random()*6
  }

  advance(dt: number, sample: EnvironmentSnapshot, weather: Atmosphere, reduced: boolean) {
    if (dt <= 0) return
    this.time += dt
    const { day, cloud, rain, mist, elevation } = weather.value
    const dry = !sample.rain && rain < .15
    const morning = (sample.localMinute - (sample.rise ?? 360) + 2160)%1440 - 720
    if (day < .5 && (sample.rain || sample.fog || cloud > .77)) this.dampNight = true
    if (day > .96 && (morning > 90 || morning < -90)) this.dampNight = false
    const moisture = this.dampNight ? 1 : Math.max(weather.wetness,mist,.24+.43*cloud)
    const sunrise = smooth((morning+38)/34)*smooth((85-morning)/67)
    this.dawn = approach(this.dawn, sunrise*moisture*(1-rain), dt/9)
    this.mist = smooth(this.dawn)

    if (sample.rain) {
      this.rainFor += dt
      this.clearing = 0
    } else {
      if (this.rainFor >= 5 - 1e-9) this.clearing = 150
      this.rainFor = 0
      this.clearing = Math.max(0,this.clearing-dt)
    }
    if (this.clearing && dry && !sample.fog && day > .85 && elevation > .08 && cloud < .57 && mist < .3) {
      this.clearing = 0
      if (this.time >= this.nextBow && this.random() < .55) {
        this.bowLeft = 68+this.random()*32
        this.bowOffset = (this.random()-.5)*.46
        this.nextBow = this.time+300
      }
    }
    if (sample.rain || cloud > .77 || day < .6 || mist > .6) this.bowLeft = 0
    this.bowLeft = Math.max(0,this.bowLeft-dt)
    this.rainbow = approach(this.rainbow,Math.min(1,this.bowLeft/12),dt/(this.bowLeft ? 7 : 3))

    // A fixed twilight reading must not keep animals half transparent.
    // Fade only through the transition. Let the sky and water take priority.
    const birds = Number(dry && day > .65)
    const butterflies = Number(dry && day > .86 && mist < .5 && !this.bowLeft && this.mist < .22)
    this.birds = approach(this.birds,birds,dt/3)
    this.butterflies = approach(this.butterflies,butterflies,dt/3.5)
    // The same twilight brightness occurs twice. End the last colony
    // before the first lake mist, even when Creative holds the sunrise.
    const beforeDawn = morning > 85 ? 1 : smooth((-38-morning)/25)
    const evening = beforeDawn*smooth((.64-day)/.45)
    if (dry && evening > 0 && this.time >= this.nextSwarm) {
      this.swarmLeft = 65+this.random()*95
      this.nextSwarm = this.time+this.swarmLeft+12+this.random()*32
    }
    this.swarmLeft = Math.max(0,this.swarmLeft-dt)
    this.fireflies = approach(this.fireflies,dry ? evening*Math.min(1,this.swarmLeft/8) : 0,dt/5)

    // Count only clear night seconds towards the next opportunity. Keep a
    // cluster close in direction so a player can frame the next streak.
    const clear = dry && sample.night && !sample.fog && (sample.cloud ?? 20) < 38 &&
      day < .08 && cloud < .38 && mist < .12
    if (clear) {
      this.nextStreak -= dt
      if (this.nextStreak <= 0) {
        if (!this.streaksLeft) {
          this.streaksLeft = this.random() < .33 ? 2+Math.floor(this.random()*2) : 1
          this.startX = (this.random()-.5)*1.15
        }
        this.streaksLeft--
        this.streakAge = 0
        this.startY = .48+this.random()*.34
        this.slope = -.26-this.random()*.35
        this.nextStreak = this.streaksLeft ? 3+this.random()*5 : 190+this.random()*340
      }
    } else if (this.streaksLeft) {
      this.streaksLeft = 0
      this.nextStreak = 190+this.random()*340
    }
    this.streakAge += dt
    const t = this.streakAge
    this.streakLight = approach(this.streakLight,Number(clear),dt*3)
    this.progress = reduced ? .52 : smooth(t/1.02)
    this.meteor = this.streakLight*smooth(t/(reduced ? .65 : .14))*smooth((1.85-t)/.95)
  }
}
