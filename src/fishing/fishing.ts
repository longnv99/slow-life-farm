import type { Pose } from '../world/navigation'
import { timing } from '../config'
import type { EnvironmentSnapshot } from '../core/environment'
import type { Weather } from '../farm/config'
import { fightSpec, makeSpecimen, measure, species } from './catalog'
import { daylight, fish, rod, scene, type FishId, type Water } from './config'
import { clearCast, fishingSpot, flightTime } from './cast'
import type { Catch } from './journal'

export type Phase = 'Idle' | 'Charging' | 'Casting' | 'Waiting' | 'Bite' | 'Reeling' | 'Caught' | 'Failed'
const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))
const reached = (elapsed: number, duration: number) => elapsed >= duration - 1e-9
const lerp = ([a, b]: readonly [number, number], t: number) => a + (b - a) * t

function weighted<T>(items: T[], roll: number, probability: (item: T) => number) {
  for (const item of items) {
    roll -= probability(item)
    if (roll < 0) return item
  }
  return items[items.length - 1]!
}

function wave(pattern: ReturnType<typeof fightSpec>['pattern'], phase: number) {
  for (const pulse of pattern.pulses) {
    const t = (phase - pulse.start) / pulse.duration
    if (t >= 0 && t <= 1) return pulse.amplitude * Math.sin(Math.PI * t) ** 2
  }
  return 0
}

export class Fishing {
  phase: Phase = 'Idle'
  elapsed = 0
  origin!: Pose
  distance = 0
  cast = rod.min
  valid = false
  wait = 0
  species: FishId = 'tilapia'
  formId = ''
  cm = 0
  grams = 0
  force = 0
  tension = 50
  private highTicks = 0
  private lowTicks = 0
  winding = false
  surge = 0
  side = 0
  failure = ''
  assist = false
  water = daylight
  private awaitingPress = false
  private context = scene(daylight, rod.min)
  private fight!: ReturnType<typeof fightSpec>
  private tick = 0
  private minute: number | undefined
  private mode: EnvironmentSnapshot['mode'] | undefined
  private raining = false
  private afterRain = 0
  private rhythm = 0
  private random: () => number

  constructor(random = Math.random) {
    this.random = random
  }

  get speciesId() {
    return fish[this.species].speciesId
  }
  get high() {
    return this.highTicks / timing.hz
  }
  get low() {
    return this.lowTicks / timing.hz
  }
  get locked() {
    return this.phase !== 'Idle' && this.phase !== 'Failed'
  }
  get window() {
    return this.assist ? rod.assistBite : rod.bite
  }
  get danger() {
    return Math.max(this.high / rod.snap, this.low / rod.slip) / (this.assist ? 2 : 1)
  }
  private enter(phase: Phase) {
    this.awaitingPress = false
    this.phase = phase
    this.elapsed = 0
    this.winding = false
  }
  private fail(message: string) {
    this.failure = message
    this.enter('Failed')
  }
  cancel() {
    if (this.phase !== 'Caught') this.enter('Idle')
  }
  // Rotation releases every finger. A lost release must neither cast nor
  // cancel a charged rod. Continue at the same power on the next press.
  suspendCharge() {
    this.awaitingPress = this.phase === 'Charging'
  }
  interrupt() {
    if (this.phase === 'Charging') this.cancel()
    this.winding = false
  }
  restore(pending: Catch | null) {
    if (pending) {
      this.species = pending.species
      this.formId = pending.specimen?.formId ?? ''
      this.cm = pending.cm
      this.grams = pending.specimen?.grams ?? pending.kg * 1000
    }
    this.enter(pending ? 'Caught' : 'Idle')
  }

  resetWeather() {
    this.mode = this.minute = undefined
    this.raining = false
    this.afterRain = 0
  }

  // Called on active play ticks, even without a rod equipped. An environment
  // change or a new session starts with no observed rain transition.
  observe(sample: EnvironmentSnapshot | Weather, seconds: number) {
    if (typeof sample === 'string') return this.resetWeather()
    if (this.mode !== sample.mode) this.resetWeather()
    this.mode = sample.mode
    this.minute = sample.localMinute
    if (sample.rain) this.afterRain = 0
    else if (this.raining) this.afterRain = 1800
    else this.afterRain = Math.max(0, this.afterRain - seconds)
    this.raining = sample.rain
  }

  private settle(water: Water) {
    this.water = { ...water }
    if (this.minute !== undefined) this.water.localMinute = this.minute
    if (water.weather === 'clear' && this.afterRain > 1e-8) this.water.afterRain = true
    this.context = scene(this.water, this.cast)
    const j = this.context.index
    const s = weighted(species, this.random(), row => row.p[j]!)
    this.species = s.key
    this.formId = weighted(s.forms, this.random(), form => form.conditionalAtSpecies[j]!).formId
    this.wait = lerp(fish[this.species].wait, this.random())
    this.cm = this.grams = this.force = 0
    this.enter('Waiting')
  }

  private bite() {
    const { cm, grams } = measure(this.speciesId, this.random)
    this.cm = cm
    this.grams = grams
    this.fight = fightSpec(this.speciesId, cm, grams)
    this.force = this.fight.force
    this.rhythm = this.random()
    this.enter('Bite')
  }

  // Only the fixed simulation step advances a cast. Farm speed and wall time never enter here.
  step(
    p: Pose,
    dt: number,
    press: boolean,
    held: boolean,
    nextId: number,
    water = daylight,
    activeSeconds = 0,
  ): Catch | undefined {
    if (this.awaitingPress && !press) return
    this.awaitingPress = false
    this.elapsed += dt
    switch (this.phase) {
      case 'Idle':
        if (press && fishingSpot(p)) {
          this.origin = { ...p }
          this.cast = rod.min
          this.enter('Charging')
        }
        break
      case 'Charging':
        this.origin = { ...p }
        if (held) this.cast = lerp([rod.min, rod.max], Math.min(1, this.elapsed / rod.charge))
        if (!held) {
          this.valid = clearCast(p, this.cast)
          this.distance = this.cast
          this.enter('Casting')
        }
        break
      case 'Casting':
        if (reached(this.elapsed, flightTime(this.cast))) {
          if (this.valid) this.settle(water)
          else this.fail('Vướng bờ hoặc vật cản · Đổi hướng ném')
        }
        break
      case 'Waiting':
        if (reached(this.elapsed, this.wait)) this.bite()
        break
      case 'Bite':
        if (reached(this.elapsed, this.window)) this.fail('Cá đã nhả mồi')
        else if (press) {
          this.tension = 50
          this.tick = this.highTicks = this.lowTicks = this.side = this.surge = 0
          this.enter('Reeling')
          this.winding = held
        }
        break
      case 'Reeling': {
        if (press) this.winding = true
        if (!held) this.winding = false
        const { period, life, burst, pattern } = this.fight
        const t = ++this.tick / timing.hz
        const stamina = Math.max(.48, 1 - t / life)
        const strength = stamina * this.force / 100
        const phase = (this.rhythm + t / period) % 1
        this.surge = burst * stamina * wave(pattern, phase)
        this.side = Math.sin(t / period * 2 * Math.PI * .52) * (.35 + this.surge) * Math.min(1, this.distance / 6)
        const stress = (this.winding ? rod.wind : -rod.ease) + strength * (9 + 26 * this.surge)
        this.tension = clamp(this.tension + stress / timing.hz, 0, 100)
        this.highTicks = this.tension > rod.high ? this.highTicks + 1 : 0
        this.lowTicks = this.tension < rod.low ? this.lowTicks + 1 : 0
        if (this.danger >= 1) {
          this.fail(this.high ? 'Dây quá căng · Đã đứt dây' : 'Dây chùng · Cá đã tuột')
          break
        }
        const stroke = Math.min(1, this.cast / rod.fightRange)
        const pull = this.winding ? rod.pull * (1 - .45 * strength) : 0
        this.distance = clamp(this.distance + (this.surge * rod.run - pull) * stroke / timing.hz, 0, this.cast)
        if (this.distance <= 1e-9) {
          this.distance = 0
          this.enter('Caught')
          const { timeSlot, weatherKey } = this.context
          const specimen = makeSpecimen(nextId, this.formId, this.cm, this.grams,
            this.cast, timeSlot, weatherKey, activeSeconds)
          return { id: nextId, species: this.species, cm: this.cm, kg: this.grams / 1000, specimen }
        }
        break
      }
      case 'Failed':
        if (press || reached(this.elapsed, rod.recovery)) this.cancel()
        break
    }
  }
}
