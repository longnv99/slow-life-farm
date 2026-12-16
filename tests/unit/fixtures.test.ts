import { expect, it, vi } from 'vitest'
import { homePose } from '../../src/core/preview'
import { FixedLoop } from '../../src/core/loop'
import { FarmSession } from '../../src/farm/session'
import { createFarm } from '../../src/farm/farm'
import { allowed } from '../../src/animals/ai'
import { Interaction } from '../../src/world/interaction'
import { gap, targetAt, travel, walkable } from '../../src/world/navigation'
import { bodies, glassDoor, player } from '../../src/world/layout'
import { furniture } from '../../src/render/fixtures'
import { presentContacts } from '../../src/render/contact'
import { expanded } from '../fullFarm'

const dt = 1/60
function scene() {
  const s = new FarmSession(() => {})
  s.status = 'ready'
  return { s, f: s.fixtures, i: new Interaction(s) }
}
const front = () => ({ ...homePose(), yaw: Math.PI, pitch: 0 })
it.each([12, 30, 60, 90, 144])('PB-03 H01 at %i Hz matches model, collider, sight and stop cue, independent of farm speed', hz => {
  const { s, f, i } = scene()
  s.changeSpeed(4)
  const p = front(), model = furniture(), loop = new FixedLoop()
  const sound = { play: vi.fn(), care: vi.fn() }
  i.update(p, 'act', dt, false, false, false, false, 'door', 1)
  i.update(p, 'act', dt, false, false, false, false, 'door', 1)
  expect(f.door.open).toBe(true)
  expect(travel(p, 0, 5, s.obstacles).z).toBeLessThan(2)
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
  expect(sound.play.mock.calls).toEqual([['latch'], ['wood']])
  expect(targetAt(p, s.targets())).toBeUndefined()
  expect(targetAt({ ...p, z: 3, yaw: Math.PI/2 }, s.targets())).toBe(f.door.body)
  expect(travel(p, 0, 5, s.obstacles).z).toBeCloseTo(5)
  expect(s.contacts.snapshot()).toEqual([])
})

it('H01 refuses the swept arc and pauses for late entrants, then releases both sides', () => {
  const { s, f } = scene(), p = front(), mid = { ...p, x: .1, z: 3.16 }
  expect(f.door.toggle(mid, [])).toBe(false)
  expect(f.door.toggle(p, [mid])).toBe(false)
  expect(f.door.toggle(p, [])).toBe(true)
  for (let t = 0; t < 60; t++) {
    s.step(dt, false, 'normal', mid)
    expect(gap(mid.x, mid.z, f.door.body)).toBeGreaterThan(player.radius**2)
  }
  expect(f.door.blocked).toBe(true)
  expect(travel(mid, 0, 2, s.obstacles).z).toBeGreaterThan(5)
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
      load: async () => ({ data, schemaVersion: 5, revision: 1, savedAt: 1 }),
      backup: async () => null,
      commit: async next => {
        if (fail) throw Error('quota')
        data = next
        return { data, schemaVersion: 5, revision: 2, savedAt: 2 }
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
    load: async () => ({ data: expanded(), schemaVersion: 5, revision: 1, savedAt: 1 }),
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
  expect(b.x).toBeCloseTo(id === 'window' ? -.96 : .92)
  expect(b.d).toBeCloseTo(id === 'window' ? .14 : .68)
  expect(panel.progress).toBe(1)
})

it('H04 requires write access, follows the visible switch and keeps manual until reset', () => {
  const { s, f, i } = scene()
  const p = { ...homePose(), x: 1.6, z: 3.6, pitch: -.2 }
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
  const p = { ...homePose(), x: b.x, z: b.z - b.d/2 - .65 }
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
  const p = { ...homePose(), x: 1.72, z: 4.25, yaw: -Math.PI/2, pitch: -.69 }
  const origin = { ...f.flowers }
  i.update(p, 'act', dt)
  expect(f.preview).toBeDefined()
  p.x = 1.24
  p.z = 4.8
  p.yaw = 0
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
  if (op === 'place') expect(f.flowers).toMatchObject({ x: 1.24, z: 3.12, yaw: Math.PI/2 })
  else expect(f.flowers).toEqual(origin)
  expect(s.targets().filter(b => b.id === 'flowers')).toEqual([f.flowers])
  expect(s.contacts.snapshot()).toEqual([])
})
