import { expect, it } from 'vitest'
import { CatAgent, catSeat, outings } from '../../src/companion/ai'
import { catGround, clear, distance, route } from '../../src/companion/navigation'
import { homePose } from '../../src/core/preview'
import { FarmSession } from '../../src/farm/session'
import { windowTray } from '../../src/world/cabin'
import { Contacts } from '../../src/world/contact'
import { Fixtures } from '../../src/world/fixtures'
import { Interaction } from '../../src/world/interaction'
import { bodies, type Point } from '../../src/world/layout'
import { gap } from '../../src/world/navigation'

const dt = 1/60
function scene(adopted = true) {
  const bond = { adopted, bond:adopted ? 70 : 0 }
  const cat = new CatAgent(bond)
  const eye = { ...homePose(), x:1.3, z:4 }
  const sky = { night:false, rain:false }
  const f = new Fixtures(new Contacts())
  const obstacles = f.obstacles(false)
  let now = 0
  function advance(seconds: number, bobber?: Point) {
    for (let i = 0; i < seconds*60; i++) {
      now += dt
      f.step(dt, now, eye, [], true, cat)
      cat.step(dt, eye, sky, bond, f, obstacles, [], bobber)
    }
  }
  return { cat, eye, sky, f, bond, obstacles, advance }
}

it('13.1 cat keeps the flower tray from being placed over a companion in the hallway', () => {
  const session = new FarmSession(() => {})
  session.status = 'ready'
  const hand = new Interaction(session)
  const { fixtures, cat } = session
  const origin = { ...fixtures.flowers }
  const eye = { ...homePose(), x:-1.36, z:3.61, yaw:1.416, pitch:-.739 }
  hand.update(eye, 'act', dt)
  Object.assign(eye, { x:.35, z:4.16, pitch:-1.016, yaw:-.644 })
  Object.assign(cat, { x:1.17, z:3.69 })
  hand.update(eye, 'rotate', dt)
  expect(fixtures.reason).toBe('Vị trí đã có vật')
  hand.update(eye, 'act', dt)
  expect(fixtures.flowers).toEqual(origin)
  expect(fixtures.preview).toBeDefined()
  Object.assign(cat, { x:-.26, z:4.04 })
  hand.update(eye, 'act', dt)
  expect(fixtures.flowers).toMatchObject({ x:.86, z:3.48, yaw:Math.PI/2 })
  expect(fixtures.preview).toBeUndefined()
})

it('13.1 cat routes every outing through clear segments, rejecting water, crops and solid objects', () => {
  const { cat, obstacles } = scene(false)
  for (const goal of outings) {
    const path = route(cat, goal, obstacles)
    expect(path[0]).toEqual(goal)
    let p: Point = cat
    for (const next of path.reverse()) {
      expect(clear(p, next, obstacles)).toBe(true)
      p = next
    }
  }
  for (const p of [{ x:2, z:-18 }, { x:0, z:-37 }, { x:-10, z:-2.35 }, { x:12.55, z:-2 }])
    expect(catGround(p.x, p.z, obstacles)).toBe(false)
})

it('13.1 cat waits outside a closed door, comes when opened and responds to feeding and petting', () => {
  const { cat, eye, f, obstacles, advance } = scene(false)
  advance(8)
  expect(cat.z).toBeLessThan(2)
  expect(cat.call(eye, f, obstacles)).toBe('door')
  advance(3)
  expect(cat.mode).toBe('wait')
  expect(cat.replyTime).toBe(Infinity)
  f.door.reset(true)
  advance(6)
  expect(cat.replyTime).toBeLessThan(6)
  expect(distance(eye, cat)).toBeCloseTo(1.08)
  cat.feed(eye)
  expect(cat.pose).toBe('eat')
  cat.pet(eye)
  expect(cat.pose).toBe('rub')
  advance(3)
  expect(cat.pose).toBe('sit')
})

it('13.1 cat yields to a swinging door without clipping the leaf or blocking the doorway', () => {
  const { cat, f, advance, eye } = scene()
  Object.assign(cat, { x:2.17, z:3.06 })
  expect(f.door.toggle(eye, [])).toBe(true)
  let paused = false
  for (let i = 0; i < 360; i++) {
    advance(dt)
    paused ||= f.door.blocked
    expect(gap(cat.x, cat.z, f.door.body)).toBeGreaterThanOrEqual(.32**2-1e-8)
  }
  expect(paused).toBe(true)
  expect(f.door.progress).toBe(1)
})

it('13.1 hotfix cat escapes the hearth corner when the cabin door reaches 58 percent', () => {
  const { cat, eye, f, advance, obstacles } = scene()
  // The leaf pushes towards the hearth and coffee table. No single long
  // sidestep clears both the furniture and the rest of the swing.
  Object.assign(cat, { x:2.805, z:3.37 })
  expect(catGround(cat.x, cat.z, obstacles)).toBe(true)
  expect(f.door.toggle(eye, [])).toBe(true)
  let pausedAt = 0
  for (let i = 0; i < 6*60; i++) {
    const { x, z } = cat
    advance(dt)
    if (!pausedAt && f.door.waitingForCat) pausedAt = f.door.progress
    expect(Math.hypot(cat.x-x, cat.z-z)).toBeLessThan(.05)
    expect(catGround(cat.x, cat.z, obstacles)).toBe(true)
    expect(distance(cat, eye)).toBeGreaterThanOrEqual(.58)
  }
  expect(pausedAt).toBeCloseTo(.5787, 4)
  expect(f.door.progress).toBe(1)
  expect(f.door.blocked).toBe(false)
  // Clearing the swing by entering the pocket behind the leaf strands
  // the cat there until the door closes again.
  expect(cat.call(eye, f, obstacles)).toBe('called')
  advance(4)
  expect(cat.mode).toBe('watch')
  expect(distance(cat, eye)).toBeCloseTo(1.08)
})

it('13.1 hotfix cat escapes beside the table when the cabin door reaches 62.5 percent', () => {
  const { cat, eye, f, advance, obstacles } = scene()
  Object.assign(eye, { x:1.94, z:3.12, yaw:-3*Math.PI/4 })
  expect(f.door.progress).toBe(0)
  expect(cat.call(eye, f, obstacles)).toBe('called')
  advance(4.5)
  expect(cat.mode).toBe('watch')
  Object.assign(eye, { x:1.10, z:3.65 })
  expect(f.door.toggle(eye, [])).toBe(true)
  let pausedAt = 0, openedAt = Infinity
  for (let i = 1; i <= 120*60; i++) {
    if (i <= 30) eye.z += .02
    const { x, z } = cat
    advance(dt)
    if (!pausedAt && f.door.waitingForCat) pausedAt = f.door.progress
    expect(Math.hypot(cat.x-x, cat.z-z)).toBeLessThan(.05)
    expect(catGround(cat.x, cat.z, obstacles)).toBe(true)
    expect(distance(cat, eye)).toBeGreaterThanOrEqual(.58)
    if (f.door.progress === 1) {
      openedAt = i*dt
      break
    }
  }
  expect(pausedAt).toBeCloseTo(.625, 5)
  expect(f.door.progress).toBe(1)
  expect(openedAt).toBeLessThan(6)
  expect(f.door.blocked).toBe(false)
})

it.each([2, 4.6])('13.1 hotfix cat waits when the player occupies the exit for %s seconds then moves', seconds => {
  const { cat, eye, f, advance, obstacles } = scene()
  Object.assign(cat, { x:2.805, z:3.37 })
  Object.assign(eye, { x:2.02, z:4.16 })
  expect(catGround(eye.x, eye.z, obstacles)).toBe(true)
  expect(f.door.toggle(eye, [])).toBe(true)
  advance(seconds)
  expect(f.door.waitingForCat).toBe(true)
  expect(f.door.open).toBe(true)
  expect(distance(cat, eye)).toBeGreaterThanOrEqual(.58)
  Object.assign(eye, { x:1.3, z:4 })
  advance(5)
  expect(f.door.progress).toBe(1)
  expect(f.door.waitingForCat).toBe(false)
  expect(catGround(cat.x, cat.z, obstacles)).toBe(true)
})

it('13.1 cabin door leaves an exit for a cat deeper in the swing', () => {
  const { cat, eye, f, advance, obstacles } = scene()
  Object.assign(cat, { x:2.95, z:3.88 })
  expect(catGround(cat.x, cat.z, obstacles)).toBe(true)
  expect(f.door.toggle(eye, [])).toBe(true)
  let yielded = false
  for (let i = 0; i < 6*60; i++) {
    advance(dt)
    yielded ||= cat.mode === 'yield'
    expect(catGround(cat.x, cat.z, obstacles)).toBe(true)
  }
  expect(yielded).toBe(true)
  expect(f.door.progress).toBe(1)
})

it('13.1 cabin door backs out safely when the player keeps the only cat exit blocked', () => {
  const { cat, eye, f, advance, obstacles } = scene()
  Object.assign(cat, { x:2.805, z:3.37 })
  Object.assign(eye, { x:2.02, z:4.16 })
  expect(f.door.toggle(eye, [])).toBe(true)
  let waited = false
  for (let i = 0; i < 7*60; i++) {
    const previous = f.door.progress
    advance(dt)
    waited ||= f.door.waitingForCat
    expect(Math.abs(f.door.progress-previous)).toBeLessThan(.025)
    expect(catGround(cat.x, cat.z, obstacles)).toBe(true)
    expect(distance(cat, eye)).toBeGreaterThanOrEqual(.58)
  }
  expect(waited).toBe(true)
  expect(f.door).toMatchObject({progress:0, moving:false, blocked:false, waitingForCat:false})
  Object.assign(eye, { x:1.3, z:4 })
  expect(f.door.toggle(eye, [])).toBe(true)
  advance(6)
  expect(f.door.progress).toBe(1)
})

function porchCall(x: number) {
  const s = scene()
  Object.assign(s.cat, { x, z:-1.62 })
  Object.assign(s.eye, { x:-.66, z:3.79, yaw:-.34, pitch:-.39 })
  s.f.door.reset(true)
  expect(catGround(s.cat.x, s.cat.z, s.obstacles)).toBe(true)
  expect(s.cat.call(s.eye, s.f, s.obstacles)).toBe('called')
  return s
}

it('13.1 porch call clears the lamp, greets the caller and settles', () => {
  const { cat, eye, advance, obstacles } = porchCall(.735)
  const lamp = bodies.find(b => b.id === 'porch-light')!
  let ran = false
  for (let i = 0; i < 8*60 && cat.mode !== 'watch'; i++) {
    const { x, z } = cat
    advance(dt)
    ran ||= cat.pose === 'run'
    expect(Math.hypot(cat.x-x, cat.z-z)).toBeLessThan(.05)
    expect(gap(cat.x, cat.z, lamp)).toBeGreaterThanOrEqual(.32**2)
    expect(catGround(cat.x, cat.z, obstacles)).toBe(true)
  }
  expect(cat.mode).toBe('watch')
  expect(ran).toBe(true)
  expect(distance(cat, eye)).toBeCloseTo(1.08)
  expect(cat.greetingTime).toBe(0)
  expect(cat.pose).toBe('idle')
  advance(2.5)
  expect(cat.pose).toBe('sit')
})

it.each([.735, .73])('13.1 porch call redirects to the window seat when the player sits near the radio (x=%s)', x => {
  const { cat, eye, f, advance, obstacles } = porchCall(x)
  advance(.5)
  expect(cat.mode).toBe('call')
  f.use(bodies.find(b => b.id === 'window-seat')!, eye, [], 1)
  advance(.25)
  expect(cat.mode).toBe('seat')
  let ran = false, jumped = false
  for (let i = 0; i < 18*60 && cat.mode !== 'sleep'; i++) {
    const before = { x:cat.x, z:cat.z }
    advance(dt)
    ran ||= cat.pose === 'run'
    jumped ||= cat.mode === 'up'
    expect(distance(before, cat)).toBeLessThan(.08)
    if (!jumped) expect(catGround(cat.x, cat.z, obstacles)).toBe(true)
  }
  expect(ran && jumped).toBe(true)
  expect(cat).toMatchObject({ x:catSeat.x, z:catSeat.z, mode:'sleep', onSeat:true })
})

it.each([0, .72])('13.1 porch call checks between samples at a fixture corner with yaw %s', yaw => {
  const fixture = { ...bodies.find(b => b.id === 'porch-light')!, x:0, z:0, yaw }
  // Both ends of this 14 cm chord are safe. Only the middle of the
  // shorter-radius pass clips the rounded corner of the footprint.
  function point(r: number, along: number) {
    const x = -fixture.w/2 + (along-r)*Math.SQRT1_2
    const z = fixture.d/2 + (along+r)*Math.SQRT1_2
    return { x:x*Math.cos(yaw)+z*Math.sin(yaw), z:z*Math.cos(yaw)-x*Math.sin(yaw) }
  }
  for (const r of [.318, .322]) {
    const a = point(r, -.07), b = point(r, .07)
    expect(catGround(a.x, a.z, [fixture])).toBe(true)
    expect(catGround(b.x, b.z, [fixture])).toBe(true)
    expect(clear(a, b, [fixture])).toBe(r > .32)
    expect(clear(b, a, [fixture])).toBe(r > .32)
  }
})

it('13.1 porch recovery can take a fresh call from the exact stalled lamp position', () => {
  const { cat, eye, f, advance, obstacles } = scene()
  Object.assign(cat, { x:.7571303130806222, z:-1.5425439042178226 })
  Object.assign(eye, { x:-.66, z:3.79, yaw:-.34 })
  f.door.reset(true)
  expect(cat.call(eye, f, obstacles)).toBe('called')
  advance(8)
  expect(cat.mode).toBe('watch')
  expect(distance(cat, eye)).toBeCloseTo(1.08)
  f.use(bodies.find(b => b.id === 'window-seat')!, eye, [], 1)
  advance(dt)
  expect(cat.mode).toBe('seat')
  advance(12)
  expect(cat.onSeat).toBe(true)
})

it('13.1 porch recovery keeps a call through sitting and opening the cabin door', () => {
  const { cat, eye, f, advance, obstacles } = scene()
  Object.assign(cat, { x:.735, z:-1.62 })
  Object.assign(eye, { x:-.66, z:3.79, yaw:-.34 })
  expect(cat.call(eye, f, obstacles)).toBe('door')
  f.use(bodies.find(b => b.id === 'window-seat')!, eye, [], 1)
  advance(6)
  expect(cat.mode).toBe('wait')
  expect(cat.z).toBeLessThan(2)
  expect(f.door.toggle(eye, [])).toBe(true)
  advance(16)
  expect(cat.onSeat).toBe(true)
  expect(cat.pose).toBe('sleep')
})

it('13.1 hotfix cat tries another call approach when the player blocks the route along the pier', () => {
  const { cat, eye, f, advance, obstacles } = scene()
  Object.assign(cat, { x:0, z:-12.8 })
  Object.assign(eye, { x:0, z:-15, yaw:0 })
  // The player can see the spot in front but the cat needs to stop on
  // the near side. The rope rails limit the space to go around.
  const ahead = { x:0, z:-16.08 }
  expect(clear(eye, ahead, obstacles)).toBe(true)
  expect(cat.call(eye, f, obstacles)).toBe('called')
  for (let i = 0; i < 4*60; i++) {
    advance(dt)
    expect(distance(cat, eye)).toBeGreaterThanOrEqual(.58)
    expect(catGround(cat.x, cat.z, obstacles)).toBe(true)
  }
  expect(cat.mode).toBe('watch')
  expect(distance(cat, eye)).toBeCloseTo(1.08)
})

it('13.1 cat runs to greet a homecoming, takes shelter in rain and sleeps at night', () => {
  const { cat, eye, f, sky, advance } = scene()
  f.door.reset(true)
  Object.assign(eye, { x:14, z:1 })
  advance(1)
  Object.assign(eye, { x:0, z:-4 })
  advance(1.5)
  expect(cat.mode).toBe('greet')
  // Greeting includes turns and a detour around the returning player.
  for (let i = 0; i < 600 && cat.mode === 'greet'; i++) advance(dt)
  expect(cat.mode).toBe('watch')
  expect(cat.replyTime).toBe(0)
  expect(distance(eye, cat)).toBeCloseTo(1.08)
  sky.rain = true
  let clearance = Infinity
  for (let i = 0; i < 13*60; i++) {
    advance(dt)
    clearance = Math.min(clearance, distance(cat, eye))
  }
  expect(clearance).toBeGreaterThan(.58)
  expect(cat.pose).toBe('curl')
  expect(cat.z).toBeGreaterThan(0)
  sky.night = true
  advance(1)
  expect(cat.pose).toBe('sleep')
})

it('13.1 cat approaches the pier, keeps to one side and watches the fishing float', () => {
  const { cat, eye, f, advance } = scene()
  f.door.reset(true)
  Object.assign(eye, { x:0, z:-17.9 })
  const bobber = { x:4, z:-27 }
  advance(18, bobber)
  expect(cat.mode).toBe('fish')
  expect(Math.abs(cat.x)).toBeGreaterThan(.5)
  expect(cat.z).toBeGreaterThan(-19)
  expect(Math.sin(cat.yaw)).toBeCloseTo((bobber.x-cat.x)/distance(cat, bobber))
})

it('13.1 cat waits before joining the window seat, jumps continuously, curls, sleeps and jumps down', () => {
  const { cat, eye, f, advance, obstacles } = scene()
  Object.assign(eye, { x:-1.43, z:3.79 })
  f.use(bodies.find(b => b.id === 'window-seat')!, eye, [], 1)
  advance(2)
  expect(cat.onSeat).toBe(false)
  const poses = new Set<string>()
  let apex = 0, maxTravel = 0, inAirTurn = 0
  function follow() {
    const { x, y, z, yaw } = cat
    advance(dt)
    poses.add(cat.pose)
    if (cat.pose === 'knead') {
      expect(cat.canPet).toBe(false)
      expect(cat.y).toBeCloseTo(catSeat.y)
    }
    if (cat.pose === 'stretch') expect(cat.y).toBe(0)
    apex = Math.max(apex, cat.y)
    maxTravel = Math.max(maxTravel, Math.hypot(cat.x-x, cat.z-z, cat.y-y))
    if (cat.jumpProgress > .15 && cat.jumpProgress < .85)
      inAirTurn = Math.max(inAirTurn, Math.abs(cat.yaw-yaw))
    if (cat.z < windowTray.z+windowTray.depth/2)
      expect(cat.x+.18).toBeLessThan(windowTray.x-windowTray.width/2)
  }
  for (let i = 0; i < 600; i++) follow()
  expect(maxTravel).toBeLessThan(.1)
  expect(apex).toBeGreaterThan(catSeat.y+.09)
  expect(poses).toContain('jump')
  expect(poses).toContain('knead')
  expect(poses).toContain('curl')
  expect(poses).not.toContain('stretch')
  expect(cat).toMatchObject({ x:catSeat.x, z:catSeat.z, pose:'sleep', onSeat:true })
  cat.pet(eye)
  expect(cat.pose).toBe('snuggle')
  advance(2.1)
  expect(cat.pose).toBe('sleep')
  f.leave(eye)
  for (let i = 0; i < 180; i++) follow()
  expect(inAirTurn).toBe(0)
  expect(cat.pose).toBe('stretch')
  expect(cat.onSeat).toBe(false)
  expect(cat.y).toBe(0)
  expect(distance(eye, cat)).toBeGreaterThan(.55)
  expect(catGround(cat.x, cat.z, obstacles)).toBe(true)
})

it('13.1 cat habits keep a yawning stray by the porch and allow touch to interrupt washing', () => {
  const { cat, eye, advance } = scene(false)
  const start = { x:cat.x, z:cat.z }
  advance(5.5)
  expect(cat.pose).toBe('yawn')
  advance(9.5)
  expect(cat.pose).toBe('sit')
  expect(distance(cat, start)).toBe(0)
  cat.feed(eye)
  advance(3)
  expect(cat.pose).toBe('groom')
  cat.pet(eye)
  expect(cat.pose).toBe('rub')
})

it('13.1 cat habits let a sheltered cat wash once after a meal and answer a call', () => {
  const { cat, eye, advance, sky, f, obstacles } = scene()
  sky.rain = true
  cat.feed(eye)
  advance(4)
  expect(cat.pose).toBe('groom')
  expect(cat.call(eye, f, obstacles)).toBe('called')
  expect(cat.mode).toBe('call')
  sky.rain = false
  cat.feed(eye)
  advance(3)
  expect(cat.mode).toBe('watch')
  sky.night = true
  advance(3)
  expect(cat.pose).toBe('sleep')
  sky.night = false
  advance(1)
  expect(cat.pose).toBe('stretch')
  advance(3)
  expect(cat.pose).not.toBe('stretch')
})

it('13.1 cat habits cancel a visit before takeoff and leave mid-knead without a waking stretch', () => {
  for (const mode of ['seat', 'knead'] as const) {
    const { cat, eye, f, advance } = scene()
    Object.assign(eye, { x:-1.43, z:3.79 })
    f.use(bodies.find(b => b.id === 'window-seat')!, eye, [], 1)
    for (let i = 0; i < 720 && cat.mode !== mode; i++) advance(dt)
    expect(cat.mode).toBe(mode)
    f.leave(eye)
    advance(dt)
    expect(cat.mode).not.toBe('seat')
    advance(2)
    expect(cat.onSeat || cat.jumping).toBe(false)
    expect(cat.pose).not.toBe('stretch')
  }
})

it('13.1 cat habits honour a call made during dismount without steering in flight', () => {
  const { cat, eye, f, advance, obstacles } = scene()
  Object.assign(eye, { x:-1.43, z:3.79 })
  f.use(bodies.find(b => b.id === 'window-seat')!, eye, [], 1)
  advance(12)
  expect(cat.pose).toBe('sleep')
  f.leave(eye)
  for (let i = 0; i < 120 && cat.jumpProgress < .3; i++) advance(dt)
  expect(cat.mode).toBe('down')
  const yaw = cat.yaw
  expect(cat.call(eye, f, obstacles)).toBe('called')
  advance(.1)
  expect(cat.yaw).toBe(yaw)
  advance(.75)
  expect(cat.mode).toBe('call')
})

// A daisy in the meadow. Keep the observer off to one side of the approach.
function meadow() {
  const s = scene()
  Object.assign(s.eye, { x:-20.3, z:18.7, yaw:0 })
  Object.assign(s.cat, { x:-21.2, z:16.29, yaw:Math.PI/2 })
  const bloom = { x:-19.51, z:16.29, y:.23 }
  function observe(seconds:number, reduced=false, available=true) {
    const p = s.cat.play
    for (let i=0; i<Math.round(seconds*60); i++) {
      p.beginFrame(reduced,s.cat,53)
      p.observe(1,bloom,available)
      s.advance(dt)
    }
  }
  return { ...s, bloom, observe }
}

it('Bug butterfly follows one live perch, stalks, swipes and rests without another roll', () => {
  const { cat, bloom, observe, obstacles, bond } = meadow()
  const p = cat.play
  const stages = new Set<string>()
  let peak = 0
  for (let i=0; i<8*60; i++) {
    const before = cat.x
    observe(dt,false,p.stage !== 'swat' && p.stage !== 'follow')
    if (p.stage !== 'idle') {
      stages.add(p.stage)
      expect(p.target).toBe(1)
      expect(catGround(cat.x,cat.z,obstacles)).toBe(true)
    }
    peak = Math.max(peak,cat.speed)
    expect(Math.abs(cat.x-before)).toBeLessThanOrEqual(.68*dt+1e-8)
  }
  expect([...stages]).toEqual(['watch','stalk','crouch','swat','follow'])
  expect(peak).toBeCloseTo(.68)
  expect(distance(cat,bloom)).toBeCloseTo(.65)
  expect(p.target).toBe(-1)
  expect(cat.pose).toBe('sit')
  expect(bond).toEqual({adopted:true,bond:70})
  observe(1)
  expect(p.stage).toBe('idle')
})

it('Bug butterfly respects a blocked approach, a stale observation and a changed flower', () => {
  const { cat, bloom, eye, obstacles, observe, advance } = meadow()
  const p=cat.play
  p.beginFrame(false,cat,53)
  p.observe(0,bloom,true)
  expect(p.start(cat,eye,[...obstacles,{ kind:'stone', id:'stone', x:-20.4, z:16.29, w:.2,d:.3,h:.4 }])).toBe(false)
  advance(2.5)
  expect(p.stage).toBe('idle')
  observe(1.4)
  expect(p.stage).toBe('stalk')
  const x=cat.x
  p.beginFrame(false,cat,53)
  p.observe(2,bloom,true) // A different butterfly cannot inherit this approach.
  advance(dt)
  expect(p.stage).toBe('idle')
  expect(cat.x).toBe(x)
})

it('Bug butterfly only watches with reduced motion and never follows through the player', () => {
  const { cat, eye, bloom, observe } = meadow()
  const origin = { x:cat.x,z:cat.z }
  Object.assign(eye,{ x:(cat.x+bloom.x)/2,z:bloom.z })
  observe(1.2)
  expect(cat.play.stage).toBe('idle')
  eye.z=18.7
  observe(2.1,true)
  expect(cat.play.stage).toBe('watch')
  expect(cat.pose).toBe('sit')
  observe(2,true)
  expect(cat.play.stage).toBe('idle')
  expect(distance(cat,origin)).toBe(0)
})

it.each(['call','feed','pet','rain','night','lost'] as const)('Bug butterfly gives priority to %s', interruption => {
  const { cat, observe, advance, f, eye, sky, obstacles, bloom } = meadow()
  // Use the open lawn for an unobstructed route back to the porch.
  Object.assign(cat,{ x:-5, z:-4.3 })
  Object.assign(bloom,{ x:-3.31, z:-4.3 })
  Object.assign(eye,{ x:-4.1, z:-6.7 })
  observe(2.3)
  expect(cat.play.stage).toBe('stalk')
  switch (interruption) {
    case 'call': cat.call(eye,f,obstacles); break
    case 'feed': cat.feed(eye); break
    case 'pet': cat.pet(eye); break
    case 'rain': sky.rain = true; break
    case 'night': sky.night = true; break
    case 'lost': advance(.25)
  }
  advance(dt)
  expect(cat.play.target).toBe(-1)
  expect(cat.play.stage).toBe('idle')
  const mode = { call:'call', feed:'eat', pet:'rub', rain:'shelter', night:'shelter', lost:'sit' }
  expect(cat.mode).toBe(mode[interruption])
})

it.each(['rain','night'] as const)('Bug meadow return passes through the gap to the porch in %s', weather => {
  const { cat, sky, observe, advance, obstacles, eye }=meadow()
  observe(2.3)
  expect(cat.play.stage).toBe('stalk')
  sky[weather]=true
  let crossed=false, safe=true
  const resting=weather==='rain' ? 'rest' : 'sleep'
  for (let i=0;i<45*60 && cat.mode!==resting;i++) {
    const x=cat.x, z=cat.z
    advance(dt)
    if (z>=14 && cat.z<14) {
      crossed=true
      expect(Math.abs(cat.x+29)).toBeLessThan(1.1)
    }
    safe &&= Math.hypot(cat.x-x,cat.z-z)<=2.52*dt+1e-7 &&
      catGround(cat.x,cat.z,obstacles) && distance(cat,eye)>.58
  }
  expect(cat.play.stage).toBe('idle')
  expect(safe).toBe(true)
  expect(crossed).toBe(true)
  expect(cat.mode).toBe(resting)
  expect(distance(cat,{ x:-1.65,z:.77 })).toBeLessThan(.05)
})

it('Bug butterfly waits for the outdoor call and greeting before approaching a flower', () => {
  const { cat, f, eye, obstacles, advance }=scene()
  Object.assign(eye,{ x:-2,z:-5,yaw:Math.PI/2 })
  f.door.reset(true)
  expect(cat.call(eye,f,obstacles)).toBe('called')
  const bloom={ x:-4.7, z:-5, y:.21 }
  const p=cat.play
  let greeting=0, reached=false
  for (let i=0;i<20*60;i++) {
    p.beginFrame(false,cat,53)
    p.observe(0,bloom,true)
    advance(dt)
    if (cat.mode==='watch') greeting+=dt
    if (p.stage==='watch') {
      expect(greeting).toBeGreaterThanOrEqual(2.6-dt)
      expect(distance(cat,eye)).toBeCloseTo(1.08,2)
    }
    if (p.stage==='crouch') { reached=true; break }
  }
  expect(reached).toBe(true)
  expect(distance(cat,bloom)).toBeCloseTo(.65)
})

it('Bug butterfly lets a missed roll pass without polling for another chance each tick', () => {
  const { cat, advance, bloom }=meadow()
  const p=cat.play
  for (let i=0;i<4*60;i++) {
    p.beginFrame(false,cat,554) // The first eligible roll is above .68.
    p.observe(0,bloom,true)
    advance(dt)
    expect(p.stage).toBe('idle')
  }
  expect(p.available).toBe(false)
  expect(cat.travel).toBe(0)
})

it('Bug meadow routes from either side, the far pens and the opening are clear', () => {
  const { obstacles }=scene()
  const porch={ x:-1.65, z:.77 }
  const starts = [
    [-20.89,16.29], [-18,15], [-39.8,15.2], [-31,16], [-38.7,27.4],
    [-21,32], [-29,32], [-37,32], [-29,14.1], [-29,13], [-14,11.2], [-7.5,8.3],
  ] as const
  for (const [x,z] of starts) {
    let from: Point = { x, z }
    expect(catGround(x,z,obstacles)).toBe(true)
    const path=route(from,porch,obstacles)
    expect(path[0], `return from ${x}, ${z}`).toBe(porch)
    for (const next of path.reverse()) {
      expect(clear(from,next,obstacles)).toBe(true)
      from=next
    }
  }
})

it('Bug meadow return switches spots when the player occupies the bed', () => {
  const { cat, eye, sky, advance } = meadow()
  sky.rain = true
  advance(6)
  expect(cat.mode).toBe('shelter')
  Object.assign(eye,{ x:-1.65, z:.77 })
  advance(36)
  expect(cat.mode).toBe('rest')
  expect(distance(cat,{ x:1.15, z:.96 })).toBeLessThan(.05)
})

it('Bug meadow route avoids the player at the gate and respects a fully blocked opening', () => {
  const { obstacles }=scene()
  const porch={ x:-1.65,z:.77 }, player={ x:-29,z:14,radius:.67 }
  const start={ x:-20.89,z:16.29 }
  const path=route(start,porch,obstacles,player)
  expect(path[0]).toBe(porch)
  let from=start
  for (const next of path.reverse()) {
    expect(clear(from,next,obstacles,player)).toBe(true)
    from=next
  }
  const closed=[...obstacles,{ kind:'gate' as const,id:'temporary',x:-29,z:14,w:3,d:.32,h:1 }]
  expect(route(start,porch,closed)).toEqual([])
})

it('Bug meadow return responds to a call back to the porch in fair weather', () => {
  const { cat, eye, f, obstacles, advance } = meadow()
  Object.assign(eye,{ x:-1.65, z:.77, yaw:0 })
  expect(cat.call(eye,f,obstacles)).toBe('called')
  for (let i=0;i<45*60 && cat.mode!=='watch';i++) advance(dt)
  expect(cat.mode).toBe('watch')
  expect(distance(cat,eye)).toBeCloseTo(1.08,2)
  expect(clear(eye,cat,obstacles)).toBe(true)
})

it('Bug meadow visit completes a round trip from the porch when called into the meadow before rain', () => {
  const { cat, eye, f, sky, obstacles, advance } = meadow()
  const home = { x:-1.65, z:.77 }
  Object.assign(cat,home)
  expect(cat.call(eye,f,obstacles)).toBe('called')
  for (let i=0;i<45*60 && cat.mode!=='watch';i++) advance(dt)
  expect(cat.mode).toBe('watch')
  expect(distance(cat,eye)).toBeCloseTo(1.08,2)
  sky.rain = true
  advance(45)
  expect(cat.mode).toBe('rest')
  expect(distance(cat,home)).toBeLessThan(.05)
})

function meadowToWindow(open: boolean) {
  const s = scene()
  const { cat, eye, f, obstacles, advance } = s
  f.door.reset(true)
  Object.assign(eye, { x:-20.3, z:18.7, yaw:0 })
  expect(cat.call(eye, f, obstacles)).toBe('called')
  for (let i = 0; i < 45*60 && cat.mode !== 'watch'; i++) advance(dt)
  expect(cat.mode).toBe('watch')
  expect(distance(cat, eye)).toBeCloseTo(1.08, 2)
  // Move only the player. The window camera and radio do not move the
  // standing collision pose used by the agent during a seated visit.
  Object.assign(eye, { x:-.66, z:3.79, yaw:-.34, pitch:-.39 })
  if (!open) expect(f.door.toggle(eye, [])).toBe(true)
  f.use(bodies.find(b => b.id === 'window-seat')!, eye, [], 1)
  advance(1)
  expect(f.relaxing).toBe(true)
  expect(f.door.moving).toBe(false)
  return s
}

it.each([
  ['rain', true], ['night', true], ['rain', false], ['night', false],
] as const)('Bug meadow to window in %s with door open=%s', (weather, open) => {
  const { cat, sky, f, obstacles, advance } = meadowToWindow(open)
  sky[weather] = true
  let gate = false, doorway = false, jumped = false, safe = true
  for (let i = 0; i < 60*60; i++) {
    const from = { x:cat.x, z:cat.z }
    advance(dt)
    if (from.z >= 14 && cat.z < 14) gate = Math.abs(cat.x+29) < 1.1
    if (from.z <= 2 && cat.z > 2) doorway = true
    jumped ||= cat.jumping
    if (cat.onSeat || cat.jumping) continue
    safe &&= distance(from, cat) <= 2.52*dt + 1e-7 && clear(from, cat, obstacles)
  }
  expect(f.door.open).toBe(open)
  expect(safe).toBe(true)
  expect(gate).toBe(true)
  expect(doorway).toBe(open)
  expect(jumped).toBe(open)
  if (open) expect(cat).toMatchObject({ x:catSeat.x, z:catSeat.z, onSeat:true, mode:'sleep' })
  else {
    expect(cat.mode).toBe(weather === 'night' ? 'sleep' : 'rest')
    expect(distance(cat, { x:-1.65, z:.77 })).toBeLessThan(.05)
  }
})

it('Bug meadow to window rests on the porch when the open doorway is obstructed', () => {
  const { cat, f, eye, advance, sky, obstacles } = meadowToWindow(true)
  // A fixture blocks the passage even though the door panel is fully open.
  obstacles.push({ id:'barrier', kind:'fixture', x:2.18, z:2, w:2, d:.25, h:1 })
  sky.rain = true
  advance(45)
  expect(f.door.open).toBe(true)
  expect(cat.mode).toBe('rest')
  expect(distance(cat, { x:-1.65, z:.77 })).toBeLessThan(.05)
  const rested = cat.elapsed
  advance(15)
  expect(cat.mode).toBe('rest')
  expect(cat.elapsed - rested).toBeCloseTo(15)
  obstacles.pop()
  expect(cat.call(eye, f, obstacles)).toBe('called')
  advance(15)
  expect(cat.onSeat).toBe(true)
})

it('Bug meadow to window resumes a seated visit when the door reopens during rain', () => {
  const { cat, f, eye, advance, sky } = meadowToWindow(false)
  sky.rain = true
  advance(40)
  expect(cat.mode).toBe('rest')
  expect(f.door.toggle(eye, [])).toBe(true)
  advance(18)
  expect(cat).toMatchObject({ x:catSeat.x, z:catSeat.z, onSeat:true, mode:'sleep' })
})

it('Aquarium C Ginger only visits a populated tank when the aisle is clear', () => {
  for (const state of ['empty','blocked','clear']) {
    const {cat,eye,sky,bond,f,obstacles} = scene()
    Object.assign(eye, state==='blocked' ? {x:3.87,z:6.97} : {x:1.35,z:8.51})
    let visited = false
    for (let i=0; i<18*60; i++) {
      cat.step(dt,eye,sky,bond,f,obstacles,[],undefined,state!=='empty')
      if (cat.mode === 'fish') {
        expect(distance(cat,{x:3.87,z:6.97})).toBeLessThan(.1)
        visited = true
      }
    }
    expect(visited,state).toBe(state==='clear')
  }
})

it.each([
  ['kitchen','sniff',-3.3,5.72],
  ['window','listen',-1.18,3.85],
  ['sofa','knead',2.61,6.97],
  ['hearth','sun',1.92,3.83],
] as const)('Cabin 14 cat visits the %s and yields on a call', (area,mode,x,z) => {
  const {cat,eye,f,obstacles,advance}=scene()
  Object.assign(eye,{x,z})
  if (area==='sofa') f.use(bodies.find(b=>b.id==='sofa')!,eye,[],1)
  f.fire=area==='hearth'
  f.glassOpen=area==='window'
  for (let i=0;i<15*60 && cat.mode!==mode;i++) {
    advance(dt)
    expect(catGround(cat.x,cat.z,obstacles)).toBe(true)
    expect(distance(cat,eye)).toBeGreaterThanOrEqual(.58)
  }
  expect(cat.mode).toBe(mode)
  if (area==='sofa') {
    advance(3)
    expect(cat.pose).toBe('curl')
  }
  expect(cat.call(eye,f,obstacles)).toBe('called')
  expect(cat.mode).toBe('call')
})

it('Cabin 14 cat lands on the far foot of the bed and returns to the aisle after rest',()=>{
  const {cat,eye,f,sky,obstacles,advance}=scene()
  Object.assign(eye,{x:1.32,z:8.37})
  sky.night=true
  f.use(bodies.find(b=>b.id==='bed')!,eye,[],1)
  const poses=new Set<string>()
  for (let i=0;i<18*60;i++) {
    const {x,y,z}=cat
    advance(dt)
    poses.add(cat.pose)
    expect(Math.hypot(x-cat.x,y-cat.y,z-cat.z)).toBeLessThan(.1)
    if (!cat.onSeat && !cat.jumping) expect(catGround(cat.x,cat.z,obstacles)).toBe(true)
  }
  expect(poses).toContain('jump')
  expect(poses).toContain('knead')
  expect(cat.pose).toBe('sleep')
  expect(cat.canPet).toBe(false)
  expect(cat.y).toBeCloseTo(.72)
  expect(cat.x).toBeCloseTo(2.96)
  f.leave(eye)
  advance(3)
  expect(cat.onSeat || cat.jumping).toBe(false)
  expect(catGround(cat.x,cat.z,obstacles)).toBe(true)
})

it('Cabin 14 keeps a sleeping cat clear of the open door by a lit fire',()=>{
  const {cat,eye,f,sky,advance,obstacles}=scene()
  Object.assign(eye,{x:1.32,z:8.37})
  f.door.reset(true)
  f.fire=true
  sky.night=true
  advance(8)
  expect(cat.pose).toBe('sleep')
  expect(cat.x).toBeGreaterThan(2.5)
  expect(catGround(cat.x,cat.z,obstacles)).toBe(true)
  expect(gap(cat.x,cat.z,f.door.body)).toBeGreaterThan(.32**2)
})
