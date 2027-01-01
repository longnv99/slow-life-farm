import { bedExit, Wake } from '../../src/world/wake'
import { bedside, diningChairs, nightstandTop, picture, traySlots } from '../../src/world/cabin'
import { nearPlane } from '../../src/core/camera'
import { worldVersion } from '../../src/persistence/world'
import { expect, it, vi } from 'vitest'
import { homePose } from '../../src/core/preview'
import { FixedLoop } from '../../src/core/loop'
import { FarmSession } from '../../src/farm/session'
import { createFarm } from '../../src/farm/farm'
import { allowed } from '../../src/animals/ai'
import { Interaction } from '../../src/world/interaction'
import { gap, targetAt, travel, walkable } from '../../src/world/navigation'
import { bodies, glassDoor, land, player } from '../../src/world/layout'
import { focusMark } from '../../src/render/focus'
import { furniture } from '../../src/render/fixtures'
import { presentContacts } from '../../src/render/contact'
import { expanded } from '../fullFarm'

const dt = 1/60
function scene() {
  const s = new FarmSession(() => {})
  s.status = 'ready'
  return { s, f: s.fixtures, i: new Interaction(s) }
}
const front = () => ({ ...homePose(), x:2.18, yaw: Math.PI, pitch: 0 })
it.each([12, 30, 60, 90, 144])('PB-03 H01 at %i Hz matches model, collider, sight and stop cue, independent of farm speed', hz => {
  const { s, f, i } = scene()
  s.changeSpeed(4)
  const p = front(), model = furniture(), loop = new FixedLoop()
  const sound = { play: vi.fn(), care: vi.fn() }
  i.update(p, 'act', dt, false, false, false, false, 'door', 1)
  i.update(p, 'act', dt, false, false, false, false, 'door', 1)
  expect(f.door.open).toBe(true)
  expect(travel(p, 0, 4, s.obstacles).z).toBeLessThan(2)
  for (let frame = 0; frame < hz; frame++) {
    loop.advance(1/hz, () => s.step(dt, false, 'normal', p))
    model.update(f)
    const b = f.door.body
    expect(model.door.position.x).toBe(b.x)
    expect(model.door.position.z).toBe(b.z)
    expect(model.door.rotation.y).toBe(b.yaw)
    expect(walkable(b.x, b.z, s.obstacles)).toBe(false)
    expect(walkable(0, 0, s.obstacles)).toBe(true)
    presentContacts(s.contacts, s.time, sound)
    expect(sound.play.mock.calls.length).toBe(f.door.moving ? 1 : 2)
  }
  expect(sound.play.mock.calls).toEqual([
    ['latch',expect.objectContaining({x:2.18,z:2.15})],
    ['wood',expect.objectContaining({x:f.door.body.x,z:f.door.body.z})],
  ])
  expect(targetAt(p, s.targets())).toBeUndefined()
  expect(targetAt({ ...p, z: 3, yaw: -Math.PI/2 }, s.targets())).toBe(f.door.body)
  expect(travel(p, 0, 4, s.obstacles).z).toBeCloseTo(4)
  expect(s.contacts.snapshot()).toEqual([])
})

it('H01 refuses the swept arc and pauses for late entrants, then releases both sides', () => {
  const { s, f } = scene(), p = front(), mid = { ...p, x: 2.08, z: 3.16 }
  expect(f.door.toggle(mid, [])).toBe(false)
  expect(f.door.toggle(p, [mid])).toBe(false)
  expect(f.door.toggle(p, [])).toBe(true)
  for (let t = 0; t < 60; t++) {
    s.step(dt, false, 'normal', mid)
    expect(gap(mid.x, mid.z, f.door.body)).toBeGreaterThan(player.radius**2)
  }
  expect(f.door.blocked).toBe(true)
  expect(travel(mid, 0, 1.12, s.obstacles).z).toBeGreaterThan(4.25)
  for (let t = 0; t < 60; t++) s.step(dt, false, 'normal', p)
  expect(f.door.moving).toBe(false)
  expect(f.door.toggle(p, [])).toBe(true)
  s.step(dt, false, 'normal', p)
  f.cancel()
  s.step(dt, false, 'normal', p)
  expect(f.door.progress).toBe(1)
})

it('A01 guards the entire slide and keeps the moving rail shared by agents, player and picker', () => {
  const { s } = scene()
  expect(s.care('gate', { ...front(), x: 22.6, z: 4.93 })).toContain('Chừa lối')
  expect(s.farm.herd.open).toBe(true)
  expect(s.care('gate', front())).toContain('khép')
  expect(s.care('gate', front())).toContain('Chờ')
  for (let n = 0; n < 15; n++) s.step(dt, false, 'normal', front())
  expect(s.gate.x).toBeCloseTo(24)
  expect(s.targets()).toContain(s.gate)
  expect(allowed({ x: 24.7, z: 4.5 }, true, undefined, s.gate)).toBe(false)
  expect(walkable(24.7, 4.5, s.obstacles)).toBe(false)
  for (let n = 0; n < 32; n++) s.step(dt, false, 'normal', front())
  expect(s.gate.x).toBe(25)
})

it.each([false, true])('A01 reload uses only persisted open, even mid-slide or on write failure %s', async fail => {
  let data = createFarm()
  const load = async () => {
    const s = new FarmSession(() => {})
    await s.load(async () => ({
      load: async () => ({ data, schemaVersion: worldVersion, revision: 1, savedAt: 1 }),
      backup: async () => null,
      commit: async next => {
        if (fail) throw Error('quota')
        data = next
        return { data, schemaVersion: worldVersion, revision: 2, savedAt: 2 }
      },
    }))
    return s
  }
  const s = await load()
  s.care('gate', front())
  const intent = s.contacts.last!
  await s.flush()
  expect(intent.state).toBe(fail ? 'failed' : 'saved')
  expect(s.gate.x).toBe(23)
  expect((await load()).gate.x).toBe(fail ? 23 : 25)
  console.log('A01', intent)
})

it.each([true, false])('F11 locked glass door shares LOS and movement, disappears after unlock, touch %s', async touch => {
  const { s, i } = scene()
  const p = { ...front(), x: 14, z: 8.5 }
  i.update(p, 'act', dt, false, false, touch)
  expect(i.target).toBe(glassDoor)
  expect(i.hud(p).message).toContain('quầy')
  expect(travel(p, 0, 3, s.obstacles).z).toBeLessThan(10)
  await s.load(async () => ({
    load: async () => ({ data: expanded(), schemaVersion: worldVersion, revision: 1, savedAt: 1 }),
    backup: async () => null,
    commit: async () => { throw Error('No write expected') },
  }))
  i.update(p, undefined, dt)
  expect(i.target).toBeUndefined()
  expect(travel(p, 0, 3, s.obstacles).z).toBeCloseTo(11.5)
  const scratch = s.targets(), refs = scratch.slice()
  expect(scratch.filter(b => b.kind === 'animal')).toHaveLength(16)
  for (let n = 0; n < 60; n++) {
    s.step(dt, false, 'normal', p)
    expect(s.targets(scratch).every((b, index) => b === refs[index])).toBe(true)
  }
})

it.each(['drawer','window'] as const)('H02 H03 %s stops on its rail and can reverse or cancel halfway', id => {
  const { f, s, i } = scene()
  const panel = f[id], b = panel.body, start = { ...b }
  const p = { ...front(), x: b.x, z: b.z - 1.55, pitch: id === 'window' ? 0 : -.5 }
  i.update(p, 'act', dt)
  expect(i.target).toBe(b)
  for (let n = 0; n < 10; n++) s.step(dt, false, 'normal', p)
  expect(panel.progress).toBeGreaterThan(0)
  expect(panel.toggle(p, [])).toBe(true)
  for (let n = 0; n < 20; n++) s.step(dt, false, 'normal', p)
  expect(b).toEqual(start)
  expect(panel.toggle(p, [])).toBe(true)
  for (let n = 0; n < 60; n++) s.step(dt, false, 'normal', p)
  expect(b.x).toBeCloseTo(id === 'window' ? -.96 : .12)
  expect(b.d).toBeCloseTo(id === 'window' ? .14 : .68)
  expect(panel.progress).toBe(1)
})

it('H04 requires write access, follows the visible switch and keeps manual until reset', () => {
  const { s, f, i } = scene()
  const p = { ...homePose(), x: 1, z: 3.6, pitch: -.2 }
  s.status = 'locked'
  i.update(p, 'act', dt)
  expect(f.light).toBe('auto')
  s.status = 'ready'
  for (const mode of ['off', 'on', 'auto']) {
    i.update(p, 'act', dt)
    s.step(dt, false, 'normal', p, true)
    expect(f.light).toBe(mode)
    expect(i.unlit.has('porch-light')).toBe(mode === 'off')
  }
})

it.each(['porch-seat','east','north','bed'])('H05 H06 %s exits even if entry is obstructed, no farm time skip', id => {
  const { f, s } = scene()
  const b = bodies.find(b => b.id === id)!
  const p = { ...homePose(), x: b.x, z: id==='bed' ? 7.1 : b.z - b.d/2 - .65 }
  f.use(b, p, [], 1)
  expect(f.rest).toBeDefined()
  const eye = { ...p, y: player.eye }
  f.view(eye, true)
  expect(eye.y).toBeLessThan(player.eye)
  Object.assign(f.flowers, { x: p.x, z: p.z })
  f.leave(p, true)
  expect(f.rest).toBeUndefined()
  expect(walkable(p.x, p.z, s.obstacles)).toBe(true)
  expect(s.farm.activeSeconds).toBe(0)
})

it.each(['cancel', 'interrupt', 'place'])('H12–14 %s reserves origin, checks rotated footprint at doorway and keeps a single object', op => {
  const { f, s, i } = scene()
  const p = { ...homePose(), x: -1.36, z: 3.61, yaw: 1.416, pitch: -.739 }
  const origin = { ...f.flowers }
  i.update(p, 'act', dt)
  expect(f.preview).toBeDefined()
  p.x = .35
  p.z = 4.16
  p.pitch = -1.016
  p.yaw = -.644
  i.update(p, 'act', dt)
  expect(f.reason).toContain('cửa')
  expect(f.flowers).toEqual(origin)
  const oldId = i.aimId
  i.update(p, 'rotate', dt)
  expect(f.reason).toBe('')
  i.update(p, 'act', dt, false, false, false, false, oldId)
  expect(f.flowers).toEqual(origin)
  if (op === 'interrupt') i.interrupt(p)
  else i.update(p, op === 'place' ? 'act' : 'cancel', dt)
  expect(f.preview).toBeUndefined()
  if (op === 'place') expect(f.flowers).toMatchObject({ x: .86, z: 3.48, yaw: Math.PI/2 })
  else expect(f.flowers).toEqual(origin)
  expect(s.targets().filter(b => b.id === 'flowers')).toEqual([f.flowers])
  expect(s.contacts.snapshot()).toEqual([])
})

it('07A H01 both store leaves hinge independently, reject a blocked sweep and clear the route', () => {
  const { s, f } = scene()
  const p = { ...front(), x:-18, z:.25 }
  const model = furniture()
  expect(travel(p,0,4,s.obstacles).z).toBeLessThan(1.69)
  for (const leaf of f.store) {
    expect(leaf.toggle(p,[{x:leaf.body.x,z:2.4}])).toBe(false)
    expect(f.use(leaf.body,p,[],1)).toBe('')
  }
  for (let n=0; n<60; n++) s.step(dt,false,'normal',p)
  model.update(f)
  f.store.forEach((leaf,i) => {
    expect(Math.abs(leaf.body.yaw!)).toBeCloseTo(Math.PI/2)
    expect(model.store[i]!.position.x).toBeCloseTo(leaf.body.x)
  })
  expect(travel(p,0,4,s.obstacles).z).toBeCloseTo(4.25)
})

it('07A H04 each lamp keeps its manual state when the ambient request changes', () => {
  const { f } = scene()
  for (const b of bodies.filter(b => b.kind==='lamp')) {
    f.setLight(b,'off',1)
    expect(f.lit(b.id,true)).toBe(false)
    f.setLight(b,'on',2)
    expect(f.lit(b.id,false)).toBe(true)
    f.setLight(b,'auto',3)
    expect(f.lit(b.id,false)).toBe(false)
    expect(f.lit(b.id,true)).toBe(true)
  }
})

it.each([false,true])('13.4 H04 shares the trail switch between oil bowl and post, touch %s', touch => {
  const {s,f,i} = scene()
  const post = bodies.find(b => b.id==='trail-light')!
  const p = {...homePose(), x:1.255, z:-9.05, yaw:0, pitch:Math.atan2(.99-player.eye,1.45)}
  f.automatic = 0
  i.update(p,undefined,dt,false,false,touch)
  expect(i.aimId).toBe(post.id)
  expect(i.target?.x).toBeCloseTo(1.255)
  i.update(p,'act',dt,false,false,touch,false,i.aimId,1)
  expect(f.gesture?.body).toBe(i.target)
  expect(f.lit(post.id)).toBe(true)
  expect(i.hud(p).manualLamp).toBe(true)
  const upright = {...p,x:post.x,pitch:0}
  i.update(upright,'act',dt,false,false,touch,false,i.aimId,2)
  expect(i.target).toBe(post)
  expect([...f.lights]).toEqual([[post.id,'off']])
  i.update(p,'autoLight',dt,false,false,touch,false,post.id,3)
  expect(f.lights.get(post.id)).toBe('auto')

  // Both sway extremes are selectable, but the gap underneath remains clear.
  for (const dx of [-.09,.09])
    expect(targetAt({...p,x:p.x+dx},s.targets(),touch)?.id).toBe(post.id)
  expect(targetAt({...p,pitch:-.8},s.targets(),touch)).toBeUndefined()
  const wall = {kind:'wall' as const,id:'cover',x:p.x,z:-9.85,w:.5,d:.1,h:2}
  expect(targetAt(p,[wall],touch)).toBeUndefined()
  expect(targetAt({...p,z:-7.3,pitch:-.2},s.targets(),touch)).toBeUndefined()
  expect(walkable(1.1,post.z,s.obstacles)).toBe(true)
  expect(walkable(post.x,post.z,s.obstacles)).toBe(false)
})

it.each(['tea','coffee'] as const)('07A LIFE-05 H07 %s uses active seconds, returns cup once and costs nothing', kind => {
  const { f,s,i } = scene()
  const p = { ...homePose(),x:-1.91,z:.32,yaw:Math.PI/2,pitch:-.58 }
  const model = furniture(), tray = model.trays[0]!
  model.update(f)
  const start = tray.cup.position.clone()
  const inventory = structuredClone(s.farm.inventory)
  i.update(p,'act',dt)
  expect(i.hud(p).choosingDrink).toBe(true)
  i.update(p,kind,dt)
  i.update(p,kind === 'tea' ? 'coffee' : 'tea',dt)
  expect(f.drink?.kind).toBe(kind)
  const audio = {play:vi.fn(), care:vi.fn()}
  for (let n=1;n<=300;n++) {
    s.step(dt,false,'normal',p)
    i.update(p,undefined,dt)
    presentContacts(s.contacts,s.time,audio)
    if (n===60) {
      expect(model.update(f)?.weight).toBe(1)
      expect(tray.stream.visible).toBe(true)
      expect(tray.cup.position).toEqual(start)
    }
  }
  model.update(f)
  expect(f.drink).toBeUndefined()
  expect(tray.stream.visible).toBe(false)
  expect(tray.cup.position).toEqual(start)
  expect(audio.play.mock.calls.map(([cue])=>cue)).toEqual(['pour','china','sip','china'])
  expect(s.farm.inventory).toEqual(inventory)
  expect(s.farm.activeSeconds).toBe(0)
  expect(s.contacts.snapshot()).toEqual([])
})

it.each(['cancel','blur','turn','tool','locked'] as const)('07A H07 %s during a pour does not resume or grant anything', how => {
  const { s,f,i } = scene()
  const p = { ...homePose(),x:2.16,z:4.08,yaw:Math.atan2(-.7,-.98),pitch:-.82 }
  i.update(p,'act',dt)
  i.update(p,'coffee',dt)
  for (let j=0;j<60;j++) s.step(dt,false,'normal',p)
  expect(f.drink?.kind).toBe('coffee')
  if (how==='blur') i.interrupt(p)
  if (how==='turn') p.yaw = 0
  if (how==='locked') s.status = 'locked'
  if (how==='tool') {
    i.update(p,3,dt)
    expect(i.slot).toBe(0)
    expect(f.drink?.kind).toBe('coffee')
  }
  i.update(p,how==='tool' || how==='cancel' ? 'cancel' : undefined,dt)
  expect(f.drink).toBeUndefined()
  expect(i.slot).toBe(0)
  expect(s.contacts.snapshot()).toEqual([])
})

it('07A H02 H05 H08 window and fire respond locally, seat leaves on safe ground', () => {
  const { s,f,i } = scene()
  const p = { ...homePose(),x:2.47,z:4.22,pitch:-.42 }
  const b = bodies.find(b => b.id==='hearth')!
  f.use(b,p,[],1)
  s.step(dt,false,'normal',p)
  expect(f.crackle).toBeGreaterThan(.7)
  f.window.reset(true)
  Object.assign(p,{x:-2.6,z:8.55})
  s.step(dt,false,'normal',p)
  expect(f.draft).toBeGreaterThan(.7)
  Object.assign(p,{x:1.23,z:4.02})
  f.use(bodies.find(b => b.id==='fireside')!,p,[],2)
  expect(f.rest).toBeDefined()
  i.interrupt(p)
  expect(f.rest).toBeUndefined()
  expect(walkable(p.x,p.z,s.obstacles)).toBe(true)
  Object.assign(p,{x:0,z:0})
  s.step(dt,false,'normal',p)
  expect(f.draft+f.crackle).toBe(0)
  expect(f.fire).toBe(true)
})

it.each([false,true])('VA-08A picture glass blocks reach and movement in both directions, touch %s',touch=>{
  const {s,f,i}=scene()
  f.door.reset(true)
  for (const sign of [-1,1]) {
    const p={...homePose(),x:.04,z:2+sign*1.6,yaw:sign===1 ? 0 : Math.PI,pitch:-.12}
    Object.assign(f.flowers,{x:p.x,z:2-sign*.56,base:1.1})
    i.update(p,'act',dt,false,false,touch)
    expect(f.preview).toBeUndefined()
    expect(targetAt(p,s.targets(),touch)).toBeUndefined()
    expect((travel(p,0,-sign*3,s.obstacles).z-2)*sign).toBeGreaterThan(.4)
  }
})

it.each([65,90])('VA-08A H06 reaches the pillow at FOV %i, exits either side with drawer open',fov=>{
  const bed=bodies.find(b=>b.id==='bed')!
  for(const [i,point] of bedside.exits.entries()) {
    const {s,f}=scene()
    f.drawer.reset(true)
    const p={...homePose(),...point,yaw:i ? Math.PI/2 : -Math.PI/2,pitch:-.75}
    expect(targetAt(p,s.targets())).toBe(bed)
    f.use(bed,p,[],1)
    expect(f.rest).toBeDefined()
    const view=()=>{
      const eye={...p,y:land.level+player.eye}
      f.view(eye,false)
      // Stand-in for the entire near rectangle, even on wide phones.
      const margin=nearPlane(fov,844/390)*Math.hypot(1,Math.tan(fov*Math.PI/360)*Math.hypot(1,844/390))
      expect(eye.y-land.level-margin).toBeGreaterThan(.89)
      expect(eye.z+margin).toBeLessThan(9.65)
      expect(eye.x-margin).toBeGreaterThan(.97)
      expect(eye.x+margin).toBeLessThan(4.33)
      return eye
    }
    for(let n=0;n<32;n++){ f.step(dt,n*dt,p,[],false);view() }
    const eye=view(), run=eye.z-picture.z
    const x=eye.x-run*Math.tan(eye.yaw)
    const y=eye.y-land.level+run*Math.tan(eye.pitch)/Math.cos(eye.yaw)
    expect(x).toBeGreaterThan(picture.left)
    expect(x).toBeLessThan(picture.right)
    expect(y).toBeGreaterThan(picture.sill)
    expect(y).toBeLessThan(picture.head)
    Object.assign(f.flowers,point)
    f.leave(p)
    expect(p).toMatchObject(bedside.exits[1-i]!)
    for(let n=0;n<32;n++){ f.step(dt,1+n*dt,p,[],false);view() }
    expect(f.rest).toBeUndefined()
    expect(walkable(p.x,p.z,s.obstacles)).toBe(true)
    expect(s.farm.activeSeconds).toBe(0)
  }
})

it.each(['window-seat','sofa','spindle','woven'])('VA-08A H05 %s has a usable seat and keeps its return point',id=>{
  const {s,f}=scene()
  const seat=bodies.find(b=>b.id===id)!
  const point=id==='window-seat' ? {x:-.8,z:4.05} : id==='spindle' ? {x:-3.37,z:5.84}
    : id==='woven' ? {x:0,z:5.84} : {x:2.5,z:7.09}
  const p={...homePose(),...point,yaw:Math.atan2(point.x-seat.x,point.z-seat.z),
    pitch:Math.atan2(seat.h*.78-player.eye,Math.hypot(point.x-seat.x,point.z-seat.z))}
  expect(targetAt(p,s.targets())).toBe(seat)
  f.use(seat,p,[],1)
  expect(f.rest?.body).toBe(seat)
  if(id==='window-seat') {
    const eye={...p,y:land.level+player.eye}
    f.view(eye,true)
    const dock=Math.atan2(eye.x,eye.z-land.dockEnd)
    const halfWidth=Math.atan(Math.tan(player.fov*Math.PI/360)*16/9)
    expect(Math.abs(eye.yaw-dock)).toBeLessThan(halfWidth)
    expect(eye.x).toBeLessThan(seat.x-seat.w/6)
  }
  f.leave(p,true)
  expect(p).toMatchObject(point)
  expect(walkable(p.x,p.z,s.obstacles)).toBe(true)
})

it('VA-08A H12–14 checks the flower tray in all 16 positions and keeps the door clear',()=>{
  for (const [i,slot] of traySlots.entries()) for(let turn=0;turn<4;turn++) {
    const {s,f}=scene()
    const dx=i===3 ? 1.12 : i===2 ? -.51 : .91
    const dz=i===3 ? .61 : .68
    const p={...homePose(),x:slot.x+dx,z:slot.z+dz,yaw:Math.atan2(dx,dz),
      pitch:Math.atan2(f.flowers.h/2-player.eye,Math.hypot(dx,dz))}
    expect(walkable(p.x,p.z,s.obstacles)).toBe(true)
    f.use(f.flowers,p,[],1)
    for(let j=0;j<turn;j++)f.rotate(p)
    expect(f.preview).toMatchObject(slot)
    if(i===2 && turn%2===0) {
      expect(f.place(p,2)).toContain('cửa')
      expect(f.flowers).toMatchObject(traySlots[0]!)
    } else {
      expect(f.place(p,2)).toContain('Đã đặt')
      expect(f.flowers).toMatchObject({...slot,yaw:turn*Math.PI/2})
    }
    f.door.reset(true)
    expect(walkable(2.18,3.41,s.obstacles)).toBe(true)
  }
})

it.each([false,true])('VA-08A sight lines along the interior journey with the door open, touch %s',touch=>{
  const {s,f}=scene()
  const aim=(id:string,x:number,z:number,tx:number,tz:number,h:number)=>{
    const p={...homePose(),x,z,yaw:Math.atan2(x-tx,z-tz),pitch:Math.atan2(h-player.eye,Math.hypot(x-tx,z-tz))}
    expect(walkable(x,z,s.obstacles),id).toBe(true)
    expect(targetAt(p,s.targets(),touch)?.id,id).toBe(id)
  }
  aim('porch-seat',1.74,0,3.7,1.28,.6)
  aim('door',2.18,0,2.18,2.15,1.25)
  f.door.reset(true)
  aim('switch',2.18,3.54,1,2.18,1.34)
  aim('hearth',2.18,4.1,3.88,4.4,.97)
  aim('fireside',2.18,4.1,1.23,5,.58)
  aim('coffee-table',2.18,4.1,2.86,5.06,.48)
  aim('flowers',-1.14,4.04,-2.84,3.38,.3)
  aim('kitchen',-3.36,5.36,-4.25,5.36,.89)
  aim('dining',0,5.84,-1.73,5.84,.78)
  aim('drawer',.12,7.61,.12,9.04,.8)
  f.drawer.reset(true)
  aim('drawer',.12,7.61,.12,8.48,.79)
  aim('window',-2.51,8.12,-2.6,9.77,1.62)
  f.window.reset(true)
  aim('window',-2.51,8.12,-1.34,9.77,1.6)
})

it.each([false,true])('VA-08A H05 selects each spindle chair separately, touch %s',touch=>{
  for(const {id,z} of diningChairs){
    const {s,f,i}=scene()
    const seat=bodies.find(b=>b.id===id)!
    const p={...homePose(),x:-3.36,z:z+.084,yaw:Math.atan2(-3.36-seat.x,.084),
      pitch:Math.atan2(.56-player.eye,Math.hypot(-3.36-seat.x,.084))}
    expect(walkable(p.x,p.z,s.obstacles)).toBe(true)
    expect(targetAt(p,s.targets(),touch)).toBe(seat)
    const entry={x:p.x,z:p.z}
    for(let pass=0;pass<2;pass++){
      i.update(p,'act',dt,false,false,touch)
      expect(f.rest?.body).toBe(seat)
      let eye={...p,y:land.level+player.eye}
      for(let n=0;n<30;n++){
        f.step(dt,dt*n,p,[],false)
        const next={...p,y:land.level+player.eye}
        f.view(next,false)
        expect(Math.hypot(eye.x-next.x,eye.y-next.y,eye.z-next.z)).toBeLessThan(.065)
        expect(next.y-land.level).toBeGreaterThan(seat.h+.1)
        eye=next
      }
      expect(eye.x).toBeCloseTo(seat.x)
      expect(eye.z).toBeCloseTo(z)
      expect(eye.yaw).toBeCloseTo(-Math.PI/2)
      expect(eye.pitch).toBeLessThan(0)
      i.update(p,'act',dt,false,false,touch)
      for(let n=0;n<30;n++)f.step(dt,1+n*dt,p,[],false)
      expect(f.rest).toBeUndefined()
      expect(p).toMatchObject(entry)
    }
  }
})

it('VA-08A H06 H03 walks both bedside aisles and behind the sofa with the drawer out',()=>{
  const {s,f}=scene()
  f.drawer.reset(true)
  for(const {x,z} of bedside.exits){
    const from=travel({x:.18,z:7.11},x-.18,0,s.obstacles)
    expect(from.x).toBeCloseTo(x)
    const foot=travel(from,0,z-from.z,s.obstacles)
    expect(foot.z).toBeCloseTo(z)
    expect(foot.x).toBeCloseTo(x)
    expect(walkable(foot.x,foot.z,s.obstacles)).toBe(true)
  }
})

it('VA-08A anchors the cuff on the separate quilt and keeps contact positions in metres',async()=>{
  const {Mesh}=await import('three')
  const room=furniture().group.getObjectByName('cabin interior')!
  const quilt=room.getObjectByName('bed quilt')
  if(!(quilt instanceof Mesh)) throw Error('missing quilt')
  const attr=quilt.geometry.attributes
  expect(attr.position.array).toBeInstanceOf(Float32Array)
  expect(attr.normal.normalized).toBe(true)
  expect(attr.normal.array).toBeInstanceOf(Int8Array)
  const {x,y,z}=bedside.hem
  let dist=Infinity
  for(let i=0;i<attr.position.count;i++){
    const p=attr.position
    dist=Math.min(dist,Math.hypot(p.getX(i)-x,p.getY(i)-y,p.getZ(i)-z))
    expect(Number.isFinite(attr.uv.getY(i)+attr.color.getX(i))).toBe(true)
  }
  expect(dist).toBeLessThan(.001)
})

it('VA-08A H05 H06 keeps the central ray between glazing bars and porch posts',()=>{
  for(const id of ['bed','window-seat','standing']){
    const {f}=scene()
    const p={...homePose(),yaw:0,pitch:-.085,x:-.36,z:8.22}
    if(id!=='standing'){
      Object.assign(p,id==='bed' ? bedside.exits[0] : {x:-1.07,z:4.04})
      f.use(bodies.find(b=>b.id===id)!,p,[],1)
      expect(f.rest?.body.id).toBe(id)
    }
    const eye={...p,y:land.level+player.eye}
    f.view(eye,true)
    const at=(z:number)=>eye.x-(eye.z-z)*Math.tan(eye.yaw)
    const pane=id==='window-seat' ? 0 : 1
    expect(at(2)).toBeGreaterThan(picture.bars[pane]!+.15)
    expect(at(2)).toBeLessThan(picture.bars[pane+1]!-.15)
    expect(Math.abs(at(-1.45))).toBeLessThan(1.89)
    const sofa=bodies.find(b=>b.id==='sofa')!
    if(id==='bed')expect(eye.y-land.level).toBeGreaterThan(sofa.h+.2)
  }
})

it('VA-08A H07 H08 shares static porcelain while joints, heat and motion stay local',()=>{
  const {f}=scene(), model=furniture()
  const [one,two]=model.trays
  const a=one!.pot.children[0]!, b=two!.pot.children[0]!
  expect(one!.pot).not.toBe(two!.pot)
  expect(a).not.toBe(b)
  expect(a).toHaveProperty('geometry')
  expect(Reflect.get(a,'geometry')).toBe(Reflect.get(b,'geometry'))
  expect(one!.liquid.material).not.toBe(two!.liquid.material)
  const flame=model.group.getObjectByName('cabin flame')!
  const p=homePose()
  f.warmth=1
  f.fire=true
  model.update(f,undefined,true)
  expect(flame.visible).toBe(true)
  const material=Reflect.get(flame,'material')
  const steady=material.uniforms.time.value
  f.step(dt,4,p,[],false)
  model.update(f,undefined,true)
  expect(material.uniforms.time.value).toBe(steady)
  model.update(f)
  expect(material.uniforms.time.value).toBe(4)
  model.group.position.z=32
  model.update(f,model.group)
  for (const name of ['cabin interior','cabin stone','cabin flame'])
    expect(model.group.getObjectByName(name)?.visible).toBe(false)
})

it.each([30,60,120])('VA-08C H17 continuous camera, no simulation at %i Hz', hz => {
  const {s} = scene(), wake = new Wake()
  const before = structuredClone(s.farm)
  let handovers = 0, cues = 0
  let previous = {...wake.view(70)}
  for(let i=0;i<=5*hz;i++){
    if (i === hz || i === 2*hz || i === 3*hz || i === 4*hz) {
      wake.freeze()
      const t = wake.elapsed
      wake.advance(s,800,true,false)
      expect(wake.elapsed).toBe(t)
    }
    handovers += Number(wake.advance(s,1/hz,true,false))
    cues += Number(wake.contact)
    const eye = wake.view(70)
    expect(eye.y-land.level).toBeGreaterThan(1.11)
    expect(eye.z).toBeLessThan(9.5)
    expect(Math.hypot(eye.x-previous.x,eye.y-previous.y,eye.z-previous.z)*hz).toBeLessThan(1.8)
    expect(Math.hypot(eye.yaw-previous.yaw,eye.pitch-previous.pitch)*hz).toBeLessThan(1.6)
    previous = {...eye}
  }
  expect(cues).toBe(1)
  expect(handovers).toBe(1)
  expect(wake.elapsed).toBeCloseTo(5,7)
  expect(wake.pose.current).toMatchObject({...bedside.exits[0],grounded:true,surface:{support:'cabin'}})
  expect(previous.y).toBeCloseTo(land.level+player.eye,8)
  expect(previous.pitch).toBeCloseTo(wake.pose.current.pitch,8)
  expect(previous.yaw).toBeCloseTo(wake.pose.current.yaw,8)
  expect(s.farm).toEqual(before)
  expect(s.time).toBe(0)
})

it('VA-08C H17 rechecks both exits, dynamic obstruction, aisle, porch and no safe support',()=>{
  const obstacle = (x:number,z:number,w=.1,d=.1) => ({...bodies[0]!,x,z,w,d})
  const left = obstacle(1.35,8.51), right = obstacle(3.89,8.51)
  expect(bedExit([left])).toEqual(bedside.exits[1])
  expect(bedExit([obstacle(1.35,7.9)])).toEqual(bedside.exits[1])
  expect(bedExit([left,right])?.z).toBeCloseTo(7.1)
  expect(bedExit([obstacle(2,7.1,5)])).toEqual({x:0,z:0})
  expect(bedExit([obstacle(0,4,12,12)])).toBeUndefined()
  const {s,f}=scene(), wake = new Wake()
  wake.advance(s,0,true,false)
  Object.assign(f.flowers,bedside.exits[0])
  wake.skip = true
  expect(wake.advance(s,dt,true,false)).toBe(true)
  expect(wake.pose.current).toMatchObject(bedside.exits[1]!)
})

it('VA-08C H06 and P07 never consume or recreate a request',()=>{
  const {s,f,i}=scene(), wake = new Wake()
  const p = {...homePose(),...bedside.exits[0]}
  f.use(bodies.find(b=>b.id==='bed')!,p,[],1)
  expect(f.rest).toBeDefined()
  i.update(p,'cancel',dt)
  expect(f.rest?.leaving).toBe(true)
  expect(wake.started).toBe(false)
  i.interrupt(p)
  expect(wake.advance(s,0,false,false)).toBe(true)
  wake.pose.current = homePose()
  expect(wake.advance(s,1,true,false)).toBe(false)
  expect(wake.pose.current).toEqual(homePose())
})

it('VA-08C OFF draws the final view before binding, with a fresh support and writer check',()=>{
  const {s} = scene(), wake = new Wake()
  const before = structuredClone(s.farm)
  s.status = 'locked'
  expect(wake.prepare(s,true)).toBe(false)
  s.status = 'ready'
  expect(wake.prepare(s,true)).toBe(true)
  expect(wake.started).toBe(false)
  expect(wake.time).toBe(5)
  const first = {...wake.view(73)}
  wake.suspended = true
  expect(wake.advance(s,3,false,false,true)).toBe(false)
  wake.suspended = false
  expect(wake.advance(s,3,false,false,true)).toBe(true)
  expect(wake.view(73)).toEqual(first)
  expect(wake.contact).toBe(false)
  expect(wake.elapsed).toBe(0)
  expect(s.farm).toEqual(before)
})

it('VA-08C late presentation samples the push, respects freeze, and yields to Skip immediately',()=>{
  const {s} = scene()
  for (const skip of [false,true]) {
    const wake = new Wake()
    wake.present(s,60,true,false)
    expect(wake.present(s,5,true,false)).toBe(false)
    expect(wake.contact).toBe(true)
    expect(wake.time).toBeCloseTo(2.57)
    wake.freeze()
    expect(wake.present(s,90,true,false)).toBe(false)
    expect(wake.time).toBeCloseTo(2.57)
    wake.skip = skip
    expect(wake.present(s,.1,true,false)).toBe(skip)
    if (!skip) {
      expect(wake.time).toBeCloseTo(3.96)
      expect(wake.present(s,.1,true,false)).toBe(true)
    }
    expect(wake.contact).toBe(false)
    expect(s.time).toBe(0)
  }
})

it('VA-08C cuff only yields after touch, travels with both hands and stays folded after release', async()=>{
  const {Mesh}=await import('three')
  const room=furniture()
  const quilt=room.group.getObjectByName('bed quilt')
  if (!(quilt instanceof Mesh)) throw Error('missing quilt')
  const p=quilt.geometry.attributes.position
  for (const x of [bedside.hem.x,2*bedside.lying.x-bedside.hem.x]) {
    room.drape(0,true)
    const {y,z}=bedside.hem
    let pin=-1
    for(let i=0;i<p.count;i++){
      if(Math.hypot(p.getX(i)-x,p.getY(i)-y,p.getZ(i)-z)<.001) pin=i
    }
    expect(pin).toBeGreaterThan(-1)
    room.drape(2.31,true)
    expect(p.getY(pin)).toBeCloseTo(y,4)
    room.drape(2.38,true)
    expect(p.getY(pin)).toBeCloseTo(y-.0055,4)
    expect(p.getZ(pin)).toBeCloseTo(z,4)
    room.drape(2.635,true)
    expect(p.getZ(pin)).toBeCloseTo(z-.09,4)
    expect(p.getY(pin)).toBeGreaterThan(y+.04)
    room.drape(2.94,true)
    expect(p.getZ(pin)).toBeCloseTo(z-.18,4)
    expect(p.getY(pin)).toBeGreaterThan(y)
    room.drape(5)
    expect(p.getZ(pin)).toBeCloseTo(z-.18,4)
    expect(p.getY(pin)).toBeCloseTo(y,4)
  }
})

it('VA-09 H12–14 the movable flower tray rests on the floor at each D120 socket', () => {
  const { f } = scene()
  const room = furniture()
  const g = room.flowers.geometry
  g.computeBoundingBox()
  expect(g.index!.count / 3).toBeLessThanOrEqual(1612)
  for (const slot of traySlots) for (const yaw of [0,Math.PI/2]) {
    Object.assign(f.flowers, slot, {yaw})
    room.update(f)
    expect(room.flowers.position.y + g.boundingBox!.min.y).toBeCloseTo(0,6)
    expect(g.boundingBox!.max.y).toBeLessThanOrEqual(f.flowers.h)
    expect(g.boundingBox!.max.x).toBeLessThanOrEqual(f.flowers.w / 2)
    expect(g.boundingBox!.max.z).toBeLessThanOrEqual(f.flowers.d / 2)
    expect(room.flowers.rotation.y).toBe(yaw)
  }
})

it('Cabin 14 isolates lamp switches, steadies the sash and cools embers after the fire goes out',()=>{
  const {f}=scene(), p=front()
  f.automatic=0
  f.lights.set('room-light','on')
  expect(f.brightness('porch-light')).toBe(0)
  expect(f.brightness('nightstand')).toBe(0)
  f.glassOpen=f.curtains=true
  f.stoke()
  for(let i=0;i<5;i++) f.stoke()
  expect(f.logs).toBe(3)
  f.room(1,{x:-2.25,z:2.5})
  expect(f.draft).toBeGreaterThan(.8)
  expect(f.draw).toBeGreaterThan(.95)
  f.fire=false
  f.room(2,p)
  expect(f.warmth).toBeLessThan(.01)
  expect(f.embers).toBeGreaterThan(.5)
  f.room(90,p)
  expect(f.logs).toBe(0)
})

it('Cabin 14 has reachable shelf, wall, glass and nightstand targets with the original capsule',()=>{
  const {s}=scene()
  for(const [id,x,z,yaw,pitch] of [
    ['library',-3.16,4.13,.54,.04],['wall',1.35,8.64,2.707,.4],
    ['picture-latch',-2.15,4.4,0,.01],['nightstand',3.95,8.2,-2.92,-.44],
  ] as const){
    const p={...homePose(),x,z,yaw,pitch}
    expect(walkable(x,z,s.obstacles),id).toBe(true)
    for(const touch of [true,false]) expect(targetAt(p,s.targets(),touch)?.id,id).toBe(id)
  }
})

it('Cabin 14 sofa lean and blanket release on a safe exit, preferences reject corrupt indices',()=>{
  const {f,s}=scene(),p={...homePose(),x:2.49,z:7.03,yaw:0,pitch:-.82}
  const b=bodies.find(b=>b.id==='sofa')!
  expect(f.use(b,p,[],1)).toBe('')
  f.blanket=f.reclined=true
  f.step(1,1,p,[],true)
  const eye={...p,y:land.level+player.eye}
  f.view(eye,false)
  expect(eye.z).toBeGreaterThan(b.z)
  expect(f.cover).toBeGreaterThan(.95)
  f.leave(p,true)
  expect(f.blanket || f.reclined).toBe(false)
  expect(walkable(p.x,p.z,s.obstacles)).toBe(true)
  for (const n of [-1,4,NaN,.3]) expect(f.customize('sofa',n)).toBe(false)
  expect(f.style.sofa).toBe(0)
})

it('Cabin 14 opens both hems clear of the picture window and closes them without a centre gap',()=>{
  const {f}=scene(), model=furniture()
  const mesh=model.group.getObjectByName('picture curtains') as import('three').Mesh
  const pos=mesh.geometry.getAttribute('position')
  const centre=(picture.left+picture.right)/2
  const gap=()=>Math.min(...Array.from({length:pos.count},(_,i)=>Math.abs(pos.getX(i)-centre)))
  model.update(f,undefined,true)
  expect(gap()).toBeGreaterThan(1.5)
  f.curtains=true
  model.update(f,undefined,true)
  expect(gap()).toBeLessThan(.025)
  f.curtains=false
  f.room(2,front())
  model.update(f)
  expect(gap()).toBeGreaterThan(1.5)
})

it('Cabin 14 HUD distinguishes the room from the porch and both sides of the outside walls',()=>{
  const {i}=scene()
  const at=(x:number,z:number)=>i.hud({...front(),x,z}).inside
  expect(at(2.18,1.94)).toBe(false)
  expect(at(2.18,2.1)).toBe(true)
  expect(at(-5.3,5)).toBe(false)
  expect(at(5.3,5)).toBe(false)
  expect(at(0,10.4)).toBe(false)
  expect(at(.1,8.2)).toBe(true)
})

it.each([false,true])('Cabin direct H04 keeps room, porch and bedside switches independent, touch %s', touch => {
  const {s,f,i} = scene()
  const room = {...homePose(), x:1, z:3.6, yaw:0, pitch:.085}
  const porch = {...room, pitch:-.2}
  const night = {...room, x:3.95, z:8.2, yaw:-2.92, pitch:-.44}
  expect(walkable(room.x,room.z,s.obstacles)).toBe(true)
  expect(targetAt({...porch,x:2.18},s.targets(),touch)).toBe(f.door.body)
  f.automatic = 0
  s.status = 'locked'
  i.update(room,'act',dt,false,false,touch)
  expect(f.lights.size).toBe(0)
  s.status = 'ready'
  i.update(room,undefined,dt,false,false,touch)
  expect(i.hud(room).prompt).toBe('Bật · Đèn phòng')
  i.update(room,'act',dt,false,false,touch,false,'room-light',1)
  i.update(room,'act',dt,false,false,touch,false,'room-light',1)
  expect(f.brightness('room-light')).toBe(1)
  expect(f.light).toBe('auto')
  expect(f.brightness('nightstand')).toBe(0)
  expect(f.gesture?.body).toBe(f.roomSwitch)
  i.update(porch,'act',dt,false,false,touch,false,'switch',2)
  expect(f.light).toBe('off')
  f.automatic = 1
  i.update(night,undefined,dt,false,false,touch)
  expect(i.hud(night).prompt).toBe('Tắt · Đèn đầu giường')
  const mark = focusMark()
  mark.update(i.target,night)
  const frame = mark.group.children[0]!
  expect(mark.group.position.y - land.level - frame.scale.y/2).toBeGreaterThan(nightstandTop)
  expect(frame.scale.y).toBeLessThan(.65)
  expect(targetAt({...night,pitch:-.9},s.targets(),touch)).toBeUndefined()
  i.update(night,'act',dt,false,false,touch,false,'nightstand',3)
  expect(f.brightness('nightstand')).toBe(0)
  expect(f.brightness('room-light')).toBe(1)
  i.update(room,'act',dt,false,false,touch,false,'room-light',4)
  i.update(night,'act',dt,false,false,touch,false,'nightstand',5)
  expect(f.brightness('nightstand')).toBe(1)
  expect(f.brightness('room-light')).toBe(0)
  expect(f.brightness('porch-light')).toBe(0)
})

it.each([false,true])('Cabin direct follows both curtain hems and shields only the covered glass, touch %s', touch => {
  const {s,f,i} = scene()
  const left = {...homePose(), x:-1.85, z:4.1, yaw:.69, pitch:.025}
  const right = {...left, x:.66, z:4.04, yaw:0, pitch:.015}
  const pane = {...right, x:-2.15, z:4.4, pitch:.01}
  const sight = (p: typeof left) => targetAt(p,s.targets(),touch)
  expect(sight(pane)).toBe(f.pictureLatch)
  expect(sight({...right,x:.45,pitch:-.22})).toBeUndefined()
  expect(sight({...right,x:.45,pitch:.19})).toBe(f.rightCurtain)
  i.update(left,undefined,dt,false,false,touch)
  expect(i.hud(left).prompt).toBe('Khép · Rèm cửa')
  i.update(left,'act',dt,false,false,touch,false,'curtain-left',1)
  expect(f.curtains).toBe(true)
  f.room(2,left)
  expect(sight(pane)).toBe(f.leftCurtain)
  const mark = focusMark()
  mark.update(sight(pane),pane)
  expect(mark.group.visible).toBe(false)
  i.update(pane,'act',dt,false,false,touch,false,'picture-latch',2)
  expect(f.glassOpen).toBe(false)
  expect(i.hud(pane).prompt).toBe('Mở · Rèm cửa')
  expect(sight({...right,x:-.535,pitch:-.45})?.id).toBe('radio')
  expect(sight({...right,x:-1,z:4.05,pitch:-.49})?.id).toBe('window-tea')
  expect(sight({...right,x:-1.91,z:4.07,pitch:-.75})?.id).toBe('window-seat')
  i.update(right,'act',dt,false,false,touch,false,'curtain-right',3)
  expect(f.curtains).toBe(false)
  f.alignWindow(true)
  i.update(pane,'act',dt,false,false,touch,false,'picture-latch',4)
  expect(f.glassOpen).toBe(true)
  mark.update(i.target,pane)
  expect(mark.group.visible).toBe(true)
  f.alignWindow(true)
  expect(sight({...pane,x:-1})).toBe(f.pictureLatch)
  f.door.reset(true)
  for (const x of [1,.66,-1]) {
    const outside = {...right,x,z:.65,yaw:Math.PI}
    expect(walkable(x,outside.z,s.obstacles)).toBe(true)
    expect(sight(outside)).toBeUndefined()
  }
})
