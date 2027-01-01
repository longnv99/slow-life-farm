import type { Agent, Conditions } from '../animals/ai'
import { species } from '../animals/config'
import { aquariumAnchor, bedside, chimney, mattress, windowEye } from '../world/cabin'
import type { Fixtures, Panel } from '../world/fixtures'
import { groundAt } from '../world/ground'
import { generator, type Body, type Point } from '../world/layout'
import type { Pose } from '../world/navigation'
import { ButterflyPlay, playSeconds } from './play'
import { habits, type Habit } from './habits'
import type { CatBond } from './bond'
import { catGround, clear, distance, escapePanel, indoors, route, type Blocker } from './navigation'

export const catSeat = { x:-1.465, z:2.475, y:.641, yaw:-3.34 }
const launches = [{ x:catSeat.x, z:3.79 }, { x:-1.11, z:3.86 }, { x:-2.35, z:4.11 }, { x:-.76, z:4.07 }]
// The far foot of the quilt stays clear of the hands, pillow and folding cuff.
// Launch from the aisle between bed and sofa, never through a bedside table.
const quilt={x:mattress.x+.34,z:mattress.z-.73,y:mattress.top+.11,yaw:-.93}
const footSpots=[{x:quilt.x,z:6.96},{x:2.21,z:6.96},{x:3.63,z:6.98}]
const hearthSpot={x:3.38,z:4.05}
const rugSpot={x:2.024,z:4.114}
const kitchenSpot={x:-3.27,z:4.51}
const sillSpot={x:-2.54,z:4.05}
// A fully open door occupies the space closest to the fire.
const openDoorSpot={x:2.625,z:4.17}
const byFire=(f:Fixtures)=>f.door.open ? openDoorSpot : hearthSpot
const tankPerch = { x: aquariumAnchor.x - .72, z: aquariumAnchor.z + .32 }
const porch = { x:-1.65, z:.77 }, inside = { x:-.26, z:4.04 }
const threshold = { x:1.15, z:.96 }, hallway = { x:1.17, z:3.69 }
const porchSpots = [porch, threshold, { x:-.72, z:-.71 }, { x:2.85, z:-.12 }]
const houseSpots = [inside, hallway, { x:-2.75, z:4.08 }, { x:.1, z:6.91 }]
export const outings = [
  ...porchSpots, { x:2, z:-4.55 }, { x:-9.35, z:-4.06 }, // front walk, shop
  { x:14, z:.7 }, { x:24.87, z:3.36 }, // garden aisle, chicken yard
  { x:-3.48, z:-10.37 }, { x:.55, z:-17.53 }, // lakeshore, pier
]
const facing = (a: Point, b: Point) => Math.atan2(b.x-a.x, b.z-a.z)
const turn = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))
const seated = (f: Fixtures) => f.relaxing && !f.rest?.leaving
const jumpSeconds = .78
const exits = [0, .6, -.6, 1.18, -1.18, 1.53, -1.53]
const offsets = [0, .87, -.87, 1.72, -1.72, 2.45, -2.45, Math.PI]

type Journey = 'bed' | 'warm' | 'rug' | 'stove' | 'sill' | 'wander' | 'greet' | 'call' | 'door' | 'shelter' | 'seat' | 'pier' | 'aquarium' | 'yield'
type Activity = Journey | Habit | 'sniff' | 'listen' | 'play' | 'watch' | 'sit' | 'sun' | 'rest' | 'sleep' | 'fish' |
  'eat' | 'rub' | 'up' | 'down' | 'settle' | 'curl' | 'wait'
type Bond = Pick<CatBond, 'adopted' | 'bond'>

// One live actor per session. Only the relationship persists. No offline
// catch-up, farm RNG, movement collider or camera control belongs to the cat.
export class CatAgent {
  x = threshold.x
  z = threshold.z
  y = 0
  yaw = .78
  speed = 0
  travel = 0 // Ground distance only. Jumps and turns do not advance the foot cycle.
  mode: Activity = 'sit'
  elapsed = 0
  petTime = Infinity
  replyTime = Infinity
  jumpProgress = 0
  onSeat = false
  readonly play = new ButterflyPlay()
  private started = false
  private random = generator(13107)
  private path: Point[] = []
  private facing = this.yaw
  private duration = 16
  private seatTime = 0
  private seatBlocked = false
  private perch=catSeat
  private bedTime=0
  private bedTried=false
  private exploreAgain=0
  private warmBlocked=false
  private away = false
  private wakeOnLanding = false
  private sitAgain = 0
  private quietTime = 5
  private washAgain = 0
  private tankAgain = 0
  private calling = 0
  private greeting: 'call' | 'greet' | undefined
  private decision = 0
  private stalled = 0
  private blocker: Blocker = { x:0, z:0, radius:0 }
  private launch = launches[0]!
  private retry = 0

  constructor(bond?: Bond) {
    if (bond) this.spawn(bond)
  }

  private spawn(bond: Bond) {
    if (bond.adopted) {
      this.x = inside.x
      this.z = inside.z
    }
    this.started = true
  }

  get indoors() { return indoors(this) }
  get jumping() { return this.mode === 'up' || this.mode === 'down' }
  get canPet() { return !this.jumping && (!this.onSeat || (this.perch===catSeat && this.mode === 'sleep')) }
  get feedYaw() { return this.facing }
  get greetingTime() { return this.greeting ? this.elapsed : Infinity }
  get pose() {
    if (this.jumping) return 'jump'
    if (this.mode === 'play' && (this.play.stage === 'follow' || this.play.reduced)) return 'sit'
    if (this.onSeat && this.petTime < 2) return 'snuggle'
    if (this.greetingTime < 2.2) return 'idle'
    if (this.speed > .01) return this.speed > 1.35 ? 'run' : 'walk'
    switch (this.mode) {
      case 'sniff': case 'listen': case 'yawn': case 'stretch': case 'groom': case 'knead':
      case 'eat': case 'rub': case 'sleep': return this.mode
      case 'rest': case 'sun': case 'curl': return 'curl'
      case 'sit': case 'watch': case 'wait': case 'fish': case 'settle': return 'sit'
      default: return 'idle'
    }
  }

  private set(mode: Activity, seconds = 0) {
    if (this.mode === 'play' && mode !== 'play') this.play.enter('idle')
    this.mode = mode
    this.greeting = undefined
    this.elapsed = this.speed = this.stalled = 0
    this.duration = seconds
    this.path.length = 0
    this.blocker.radius = 0
  }

  private pauseFor(habit: Habit) {
    // An idle gesture fits into the existing pause, including the first
    // long stay by the porch. Preserve time to approach the stray.
    this.sitAgain = this.mode === 'sit' ? Math.max(2, this.duration - this.elapsed - habits[habit]) : 2
    this.set(habit, habits[habit])
    if (habit === 'groom') this.washAgain = 35
    if (habit === 'groom' || habit === 'yawn') this.quietTime = 25 + this.random()*22
  }

  pet(eye?: Point) {
    if (!this.canPet) return
    this.calling = 0
    this.petTime = 0
    if (!this.onSeat) {
      this.set('rub', 2)
      if (eye) this.facing = facing(this, eye)
    }
  }

  feed(eye?: Point) {
    if (this.jumping || this.onSeat) return
    this.calling = 0
    this.set('eat', 2.6)
    if (eye) this.facing = facing(this, eye)
  }

  private go(mode: Journey, where: Point, bodies: readonly Body[], avoid?: Blocker,
    alternatives?: readonly Point[]) {
    const path = route(this, where, bodies, avoid, alternatives)
    if (!path.length) {
      this.set('sit', 3)
      this.retry = 3
      return false
    }
    this.set(mode)
    this.path = path
    return true
  }

  private closed(p: Point, f: Fixtures) {
    return indoors(p) !== indoors(this) && (!f.door.open || f.door.moving)
  }

  private approach(eye: Pose, mode: 'greet' | 'call', bodies: readonly Body[]) {
    // Stop to the side, in view and within reach. Never target the feet.
    const spots: Point[] = []
    for (const offset of offsets) {
      const a = eye.yaw + offset
      const p = { x:eye.x-1.08*Math.sin(a), z:eye.z-1.08*Math.cos(a) }
      if (clear(eye, p, bodies)) spots.push(p)
    }
    const first = spots.shift()
    return !!first && this.go(mode, first, bodies, { x:eye.x, z:eye.z, radius:.59 }, spots)
  }

  private join(bodies: readonly Body[]) {
    const spots = launches.filter(p => catGround(p.x, p.z, bodies))
    const first = spots.shift()
    this.seatBlocked = !first || !this.go('seat', first, bodies, undefined, spots)
    if (this.seatBlocked) return false
    this.launch = this.path[0]!
    return true
  }

  call(eye: Pose, f: Fixtures, bodies: readonly Body[]) {
    if (this.onSeat || this.jumping) {
      // Never steer mid-air. Honour a call as soon as all four paws land.
      if (!seated(f)) this.calling = 50
      return 'called'
    }
    this.calling = 50
    this.retry = 0
    if (this.closed(eye, f)) {
      this.go('door', indoors(this) ? hallway : threshold, bodies)
      return 'door'
    }
    if (seated(f) ? this.join(bodies) : this.approach(eye, 'call', bodies)) return 'called'
    this.calling = 0
    return 'blocked'
  }

  private arrive(eye: Pose, sky: Conditions) {
    switch (this.mode) {
      case 'play':
        this.speed = 0
        this.play.enter('crouch')
        break
      case 'warm':
        this.facing=facing(this,chimney)
        this.set('sun',12)
        break
      case 'rug':
        this.facing=facing(this,eye)
        this.pauseFor('knead')
        break
      case 'stove':
        this.facing=-Math.PI/2
        this.set('sniff',5)
        break
      case 'sill':
        this.facing=facing(this,windowEye)
        this.set('listen',8)
        break
      case 'bed': case 'seat':
        this.perch=this.mode==='bed' ? quilt : catSeat
        this.calling = 0
        this.facing = facing(this, this.perch)
        this.set('up')
        break
      case 'door': this.set('wait', 3); break
      case 'shelter': this.set(sky.night ? 'sleep' : 'rest', Infinity); break
      case 'aquarium':
        this.facing = facing(this, aquariumAnchor)
        this.set('fish', 8)
        break
      case 'pier': this.set('fish', 7); break
      case 'call': case 'greet': {
        const greeting = this.mode
        if (this.replyTime > 6) this.replyTime = 0
        this.calling = 0
        this.facing = facing(this, eye)
        this.set('watch', 8)
        this.greeting = greeting
        break
      }
      default:
        this.set(indoors(this) || this.random() < .56 ? 'sit' : 'sun', 5 + this.random()*13)
    }
  }

  private yieldTo(away: number, eye: Point, bodies: readonly Body[], panel?: Panel) {
    const avoid = { x:eye.x, z:eye.z, radius:Math.min(.59, distance(this, eye)) }
    for (const offset of panel ? exits : offsets) {
      const p = { x:this.x + 1.12*Math.sin(away+offset), z:this.z + 1.12*Math.cos(away+offset) }
      if (distance(p, eye) > .62 && clear(this, p, bodies, avoid) && (!panel || panel.clearExit(p))) {
        this.set('yield')
        this.path.push(p)
        return true
      }
    }
    if (panel) {
      const escape = escapePanel(this, panel, bodies, avoid)
      if (escape.length) {
        this.set('yield')
        this.path = escape
        return true
      }
    }
    return false
  }

  private think(eye: Pose, sky: Conditions, bond: Bond, f: Fixtures, bodies: readonly Body[], bobber?: Point, residents = false) {
    const near = distance(this, eye)
    const home = Math.hypot(eye.x, eye.z)
    if (home > 11) this.away = true
    if (this.onSeat) {
      const atBed=this.perch===quilt
      if (atBed ? !this.bedTime || this.calling>0 : !seated(f)) {
        const landing = (atBed ? footSpots : launches).find(p => catGround(p.x, p.z, bodies) && distance(p, eye) > .65)
        if (landing && this.petTime >= 2) {
          this.launch = landing
          this.facing = facing(this, landing)
          this.wakeOnLanding = this.mode === 'sleep'
          this.onSeat = false
          this.set('down')
        }
      } else if (this.mode === 'settle' && this.elapsed > .95) {
        this.pauseFor('knead')
      } else if (this.mode === 'knead' && this.elapsed >= this.duration) {
        this.facing = this.perch.yaw
        this.set('curl')
      } else if (this.mode === 'curl' && this.elapsed > 1.45) this.set('sleep')
      return
    }
    if (this.mode === 'rub' || this.mode === 'eat') {
      if (this.elapsed < this.duration) return
      if (this.mode === 'eat' && this.washAgain <= 0 && !sky.night && (!sky.rain || indoors(this)))
        this.pauseFor('groom')
      else this.set('watch', 7)
    }
    if (this.mode === 'yield' && this.stalled < .65) return
    for (const panel of f.panels) {
      if (!panel.waitingForCat) continue
      if (this.mode === 'wait' && this.retry > 0) return
      const b = panel.body, yaw = b.yaw ?? 0
      const side = (this.x-b.x)*Math.sin(yaw) + (this.z-b.z)*Math.cos(yaw)
      if (this.yieldTo(yaw + (side > 0 ? 0 : Math.PI), eye, bodies, panel)) {
        panel.allowCatExit()
      } else {
        // The only exit can be occupied. Wait for space instead of
        // following a stale path back into the moving panel.
        this.set('wait', .65)
        this.retry = .65
      }
      return
    }
    if (!seated(f) && near < .54 && this.yieldTo(facing(eye, this), eye, bodies)) return
    if (this.retry > 0) return
    if (this.mode === 'play' && this.stalled > .2) this.set('sit', 2)
    if (this.stalled > .65) {
      const goal = this.path[0]!
      this.go(this.mode as Journey, goal, bodies, this.blocker)
      this.retry = 1.5
      return
    }
    if (this.calling > 0 || (bond.adopted && this.seatTime > 3.2)) {
      const closed = this.closed(eye, f)
      const visit = seated(f)
      // A seated player stays put. Once the approach fails, let shelter
      // finish instead of spending another search on the same blocked seat.
      const exposed = visit && (sky.rain || sky.night)
      const shelterFirst = exposed && (closed || this.seatBlocked)
      if (!shelterFirst) {
        if (closed) {
          if (this.mode !== 'door' && this.mode !== 'wait')
            this.go('door', indoors(this) ? hallway : threshold, bodies)
        } else if (this.mode !== (visit ? 'seat' : 'call')) {
          // Plan the fallback on the next decision, never two searches here.
          const answer = this.call(eye, f, bodies)
          if (exposed && answer === 'blocked') this.retry = 0
        }
        return
      }
    }
    // An adopted companion can join a voluntary rest without waking the
    // player. Do one bounded path search per stay, including alternate spots.
    if (this.mode==='bed') return
    if (bond.adopted && this.indoors && this.bedTime>3.2 && !this.bedTried) {
      this.bedTried=true
      const avoid={x:eye.x,z:eye.z,radius:Math.min(.62,near)}
      const options=footSpots.filter(p=>catGround(p.x,p.z,bodies,avoid))
      const first=options.shift()
      if (first && this.go('bed',first,bodies,avoid,options)) {
        this.launch=this.path[0]!
        return
      }
    }
    const canPlay = !sky.night && !sky.rain && !bobber && !seated(f)
    if (this.mode === 'play') {
      if (canPlay) return
      this.set('sit', 1)
    }
    // Finish greeting the caller before noticing a nearby butterfly.
    const curious = this.mode === 'watch' ? this.elapsed > 2.6 && this.elapsed < this.duration :
      (this.mode === 'sit' || this.mode === 'sun' || this.mode === 'wander') && this.elapsed > .65
    if (canPlay && curious && this.play.available && !this.indoors && near > .68 && near < 7 &&
        (bond.adopted || (this.elapsed > 5 && distance(this.play,porch) < 4)) &&
        this.play.start(this,eye,bodies)) {
      this.set('play')
      this.facing = facing(this, this.play)
      return
    }
    if (this.mode === 'watch') {
      this.facing = facing(this, eye)
      // A downpour cuts a long greeting short, even on the way home.
      if (this.elapsed < (sky.night || sky.rain ? 1.2 : this.duration)) return
    }
    // The cushion is too small for a full stretch. Wake on the floor
    // after the dismount, or in place at dawn. Calls and yielding win.
    if (this.mode === 'sleep' && !sky.night) {
      this.pauseFor('stretch')
      return
    }
    if (this.mode === 'stretch' && this.elapsed < this.duration) return
    if (this.mode === 'groom' && this.elapsed < this.duration && !sky.night && indoors(this)) return
    if (sky.night || sky.rain) {
      const spots = indoors(this) ? houseSpots : porchSpots
      const warm=byFire(f)
      const nearFire = bond.adopted && this.indoors && f.fire && !f.door.moving && !this.warmBlocked &&
        distance(warm,eye)>1 && catGround(warm.x,warm.z,bodies)
      const nest = nearFire ? warm : spots.find(spot=>distance(spot,eye)>1) ?? spots[0]!
      if (this.mode === 'shelter' && this.path[0] === nest) return
      if (distance(this, nest) < .05) {
        const rest = sky.night ? 'sleep' : 'rest'
        if (this.mode !== rest) this.set(rest, Infinity)
      } else {
        // Plan around the person at the outset rather than walking straight
        // into them on the return from the greeting.
        if (!this.go('shelter', nest, bodies, { x:eye.x, z:eye.z, radius:Math.min(.67, near) }) && nearFire)
          this.warmBlocked=true
      }
      return
    }
    if (this.mode === 'rest') this.set('sit', 1)
    if (this.mode==='knead' && this.elapsed>=this.duration) {
      this.set('sun',9)
      return
    }
    if (bond.adopted && bobber && eye.z < -11 && Math.abs(eye.x) < 1.25 && !this.closed(eye, f)) {
      if (this.mode === 'fish') this.facing = facing(this, bobber)
      else if (this.mode !== 'pier') {
        const perch = { x:eye.x > 0 ? -.69 : .69, z:Math.max(-18.35, eye.z-.8) }
        this.go('pier', perch, bodies, { x:eye.x, z:eye.z, radius:.58 })
      }
      return
    }
    // Only a voluntary indoor visit. Use the same body and person checks
    // as a greeting and let calls, a closing door or a blocked aisle win.
    if (this.mode === 'aquarium' && (!residents || distance(eye, tankPerch) < .72))
      this.set('sit', 1)
    if (residents && bond.adopted && this.indoors && indoors(eye) && !seated(f) &&
        this.tankAgain <= 0 && !this.path.length && this.elapsed > 3 && distance(eye, tankPerch) >= .72) {
      this.tankAgain = 45
      const avoid = { x: eye.x, z: eye.z, radius: .62 }
      if (catGround(tankPerch.x, tankPerch.z, bodies, avoid) && this.go('aquarium', tankPerch, bodies, avoid)) return
    }
    if (this.away && home < 6.5 && bond.adopted && !this.closed(eye, f)) {
      this.away = false
      if (this.approach(eye, 'greet', bodies)) return
    }
    // Look for the person in the room, keeping the same clearance and
    // door priorities as a tank visit. No repeated searches in a blocked aisle.
    if (bond.adopted && this.indoors && indoors(eye) && !this.path.length &&
        this.mode==='sit' && this.elapsed>3.5 && !f.door.moving && !seated(f) && this.exploreAgain<=0) {
      const avoid={x:eye.x,z:eye.z,radius:Math.min(.62,near)}
      const rest=f.rest?.body.id
      const choice=rest==='sofa' ? 'rug' : eye.x< -2.65 && eye.z>4.33 ? 'stove' :
        f.fire ? 'warm' : f.glassOpen || (eye.x<0 && eye.z<4.36) ? 'sill' : undefined
      if (choice) {
        const spot={rug:rugSpot,stove:kitchenSpot,sill:sillSpot,warm:byFire(f)}[choice]
        this.exploreAgain=24
        if (distance(eye,spot)>.72 && catGround(spot.x,spot.z,bodies) && this.go(choice,spot,bodies,avoid)) return
      }
    }
    if (this.mode === 'sit' && this.elapsed > 2 && this.quietTime <= 0) {
      this.pauseFor(this.washAgain <= 0 && this.random() > .55 ? 'groom' : 'yawn')
      return
    }
    if (this.path.length || this.elapsed < this.duration) return
    if (this.mode === 'groom' || this.mode === 'yawn') {
      this.set('sit', this.sitAgain)
      return
    }
    // At neutral affinity roughly three decisions in ten are social. An
    // unadopted stray stays near the porch long enough to be discovered.
    if (near < 14 && !this.closed(eye, f) && this.random() < .20 + bond.bond*.002) {
      if (near > 3 && bond.adopted && this.approach(eye, 'greet', bodies)) return
      this.set('watch', 4 + this.random()*4)
      return
    }
    const spots = !bond.adopted ? porchSpots
      : indoors(this) && (!f.door.open || this.random() < .57) ? houseSpots : outings
    this.go('wander', spots[Math.floor(this.random()*spots.length)]!, bodies)
  }

  private playWithButterfly() {
    const p = this.play
    // Do not pursue a stale slot if a flower disappears or the player
    // startles the butterfly. After the swipe keep watching it escape.
    if (p.stage === 'follow') {
      if (p.time >= playSeconds.follow) this.set('sit', 2)
    } else if (p.stage === 'swat') {
      if (p.time >= playSeconds.swat) p.enter('follow')
    } else if (!p.available || (p.reduced && p.stage !== 'watch')) {
      this.set('sit', 2)
    } else if (p.stage === 'watch') {
      this.facing = facing(this,p)
      if (p.reduced) {
        if (p.time >= playSeconds.follow) this.set('sit', 2)
      } else if (p.time >= playSeconds.watch) {
        if (distance(this,p.stop) < .05) p.enter('crouch')
        else {
          p.enter('stalk')
          this.path.push(p.stop)
        }
      }
    } else if (p.stage === 'stalk') {
      if (p.time >= playSeconds.stalk || distance(p,p.stop) > 1) this.set('sit', 2)
    } else if (p.stage === 'crouch' && p.time >= playSeconds.crouch) {
      p.enter('swat')
    }
  }

  private jump() {
    const up = this.mode === 'up'
    // Uncurl and pivot on the support before pushing off. Keep the spine
    // aligned with the jump throughout flight and clear of the tea tray.
    if (Math.abs(turn(this.facing-this.yaw)) > .001) this.elapsed = 0
    this.jumpProgress = Math.min(1, this.elapsed/jumpSeconds)
    const t = Math.min(1, Math.max(0, (this.jumpProgress-.15)/.7))
    const s = up ? t : 1-t
    this.x = this.launch.x + (this.perch.x-this.launch.x)*s
    this.z = this.launch.z + (this.perch.z-this.launch.z)*s
    // Parabolic flight, same physical arc in reverse on the way down.
    this.y = this.perch.y*s + 1.56*s*(1-s)
    if (this.jumpProgress === 1) {
      this.onSeat = up
      if (!up && this.wakeOnLanding && this.calling <= 0) this.pauseFor('stretch')
      else this.set(up ? 'settle' : 'sit', 2)
      this.wakeOnLanding = false
      if (up) this.facing = facing(this, this.perch===quilt ? bedside.pillow : windowEye)
    }
  }

  private avoid(other: Point, radius: number, x: number, z: number) {
    const d = (x-other.x)**2+(z-other.z)**2
    if (d < radius**2 && d < (this.x-other.x)**2+(this.z-other.z)**2) {
      this.blocker.x = other.x
      this.blocker.z = other.z
      this.blocker.radius = radius
    }
  }

  private walk(dt: number, eye: Pose, sky: Conditions, seatedNow: boolean, bodies: readonly Body[], agents: readonly Agent[]) {
    const goal = this.path[this.path.length-1]!
    const remaining = distance(this, goal)
    if (remaining < .0001) {
      this.path.pop()
      if (!this.path.length) this.arrive(eye, sky)
      return
    }
    this.facing = facing(this, goal)
    const run = this.mode !== 'wander' && this.mode !== 'yield' && (remaining > .85 || this.path.length > 1)
    // Brake through the last approach instead of snapping to walk speed.
    const pace = this.mode === 'play' ? .68 : run ? 2.52 : Math.max(.83, this.speed - 4.5*dt)
    const velocity = Math.abs(turn(this.facing-this.yaw)) > .22 ? 0
      : Math.min(pace, this.speed + dt*5, Math.sqrt(remaining*9))
    const step = Math.min(remaining, velocity*dt)/remaining
    const x = this.x+(goal.x-this.x)*step, z = this.z+(goal.z-this.z)*step
    this.blocker.radius = 0
    if (!seatedNow) this.avoid(eye, .58, x, z)
    for (const a of agents) {
      if (Math.abs(a.x-x) > 1.3 || Math.abs(a.z-z) > 1.3) continue
      this.avoid(a, species[a.home.species].radius+.27, x, z)
    }
    if (this.blocker.radius || !catGround(x, z, bodies)) {
      this.speed = 0
      this.stalled += dt
      return
    }
    this.travel += remaining * step
    this.x = x
    this.z = z
    this.y = groundAt(x, z).height
    this.stalled = 0
    this.speed = velocity
  }

  step(dt: number, eye: Pose, sky: Conditions, bond: Bond, f: Fixtures, bodies: readonly Body[],
    agents: readonly Agent[], bobber?: Point, residents = false) {
    if (!this.started) this.spawn(bond)
    this.play.tick(dt)
    this.elapsed += dt
    this.petTime += dt
    this.replyTime += dt
    this.quietTime -= dt
    this.washAgain -= dt
    this.tankAgain -= dt
    this.exploreAgain -= dt
    if (!f.fire || f.door.moving || !(sky.night || sky.rain)) this.warmBlocked=false
    this.bedTime=f.rest?.body.kind==='bed' && !f.rest.leaving ? this.bedTime+dt : 0
    if (!this.bedTime) {
      this.bedTried=false
      if (this.mode==='bed') this.set('sit',1)
    }
    this.retry -= dt
    this.calling -= dt
    this.decision -= dt
    const relaxing = seated(f)
    // Reconsider a call on the first seated tick, before walk() can finish
    // the old approach. Door safety still takes priority in think().
    if (relaxing && !this.seatTime && (this.mode === 'call' || this.greeting === 'call')) {
      this.calling = 50
      this.retry = this.stalled = this.decision = 0
    }
    // Reconsider a failed visit when the door moves or a new visit starts.
    // An explicit call also tries join() immediately.
    if (!relaxing || !f.door.open || f.door.moving) this.seatBlocked = false
    this.seatTime = relaxing ? this.seatTime+dt : 0
    // A player can get up between two decisions, even on the last step.
    if (this.mode === 'seat' && !relaxing) {
      this.calling = 0
      this.set('sit', 1)
    }
    if (this.mode === 'play' && (sky.rain || sky.night || bobber || relaxing)) this.decision = 0
    if (!this.jumping && this.decision <= 0) {
      this.think(eye, sky, bond, f, bodies, bobber, residents)
      const far = distance(this, eye) > 14
      const behind = (this.x-eye.x)*Math.sin(eye.yaw) + (this.z-eye.z)*Math.cos(eye.yaw) > 2
      this.decision = far ? .65 : behind ? .4 : .15
    }
    if (this.mode === 'play') this.playWithButterfly()
    if (this.jumping) this.jump()
    else if (this.path.length) this.walk(dt, eye, sky, relaxing, bodies, agents)
    else this.jumpProgress = 0
    // Freeze yaw after alignment, including the ±2π floating point residue.
    if (this.jumping && this.jumpProgress > 0) return
    const limit = dt*(this.onSeat ? 1.4 : 6.5)
    this.yaw += Math.max(-limit, Math.min(limit, turn(this.facing-this.yaw)))
  }
}
