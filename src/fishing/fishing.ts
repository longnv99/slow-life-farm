import type { Pose } from '../world/navigation'
import { activity, daylight, fish, ids, odds, rod, type FishId, type Water } from './config'
import { clearCast, fishingSpot, flightTime } from './cast'
import type { Catch } from './journal'

export type Phase = 'Idle' | 'Charging' | 'Casting' | 'Waiting' | 'Bite' | 'Reeling' | 'Caught' | 'Failed'
const clamp = (x: number, min: number, max: number) => Math.min(max, Math.max(min, x))
const reached = (elapsed: number, duration: number) => elapsed >= duration - 1e-9
const lerp = ([a, b]: readonly [number, number], t: number) => a + (b - a) * t

export class Fishing {
  phase: Phase = 'Idle'
  elapsed = 0
  origin!: Pose
  distance = 0
  cast = rod.min
  valid = false
  wait = 0
  species: FishId = 'tilapia'
  force = 0
  tension = 50
  high = 0
  low = 0
  winding = false
  surge = 0
  side = 0
  failure = ''
  assist = false
  water = daylight
  private awaitingPress = false
  private size = 0
  private rhythm = 0
  private random: () => number

  constructor(random = Math.random) {
    this.random = random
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
    this.enter(pending ? 'Caught' : 'Idle')
  }

  private settle(water: Water) {
    let roll = this.random()
    const weights = odds(water, this.cast)
    const index = weights.findIndex((w) => (roll -= w) <= 0)
    this.species = ids[index] ?? ids[ids.length - 1]!
    const range = fish[this.species].wait
    const factor = activity(this.species, water, this.cast)
    this.wait = lerp(range, this.random() ** clamp(factor, 0.7, 1.6))
    this.enter('Waiting')
  }

  private bite(water: Water) {
    this.water = { ...water }
    this.size = this.random()
    const f = fish[this.species]
    const effort = (this.size + this.random()) / 2
    this.force = lerp(f.force, clamp(effort + (activity(this.species, water, this.cast) - 1) * 0.1, 0, 1))
    this.rhythm = this.random() * Math.PI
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
        if (reached(this.elapsed, this.wait)) this.bite(water)
        break
      case 'Bite':
        if (reached(this.elapsed, this.window)) this.fail('Cá đã nhả mồi')
        else if (press) {
          this.tension = 50
          this.high = this.low = this.side = this.surge = 0
          this.enter('Reeling')
          this.winding = held
        }
        break
      case 'Reeling': {
        if (press) this.winding = true
        if (!held) this.winding = false
        const f = fish[this.species]
        const a = (this.elapsed * 2 * Math.PI) / f.period
        const strength = this.force / 100
        const fatigue = Math.max(0.48, 1 - this.elapsed / 45)
        this.surge = f.burst * fatigue * Math.max(0, Math.sin(a + this.rhythm)) ** 2
        this.side = Math.sin(a * 0.52) * (0.35 + this.surge) * Math.min(1, this.distance / 6)
        const stress = (this.winding ? rod.wind : -rod.ease) + strength * (9 + 26 * this.surge)
        this.tension = clamp(this.tension + stress * dt, 0, 100)
        this.high = this.tension > rod.high ? this.high + dt : 0
        this.low = this.tension < rod.low ? this.low + dt : 0
        if (reached(this.danger, 1)) {
          this.fail(this.high ? 'Dây quá căng · Đã đứt dây' : 'Dây chùng · Cá đã tuột')
          break
        }
        // Near the bank, use short strokes so even a short cast needs tension control.
        const stroke = Math.min(1, this.cast / rod.fightRange)
        const pull = this.winding ? rod.pull * (1 - 0.45 * strength) : 0
        this.distance = clamp(this.distance + (this.surge * rod.run - pull) * stroke * dt, 0, this.cast)
        if (this.distance === 0) {
          this.enter('Caught')
          return {
            id: nextId,
            species: this.species,
            cm: +lerp(f.cm, this.size).toFixed(1),
            kg: +lerp(f.kg, this.size ** 2).toFixed(2),
          }
        }
        break
      }
      case 'Failed':
        if (press || reached(this.elapsed, rod.recovery)) this.cancel()
        break
    }
  }
}
