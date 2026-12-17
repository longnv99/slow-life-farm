import { worldVersion } from '../../src/persistence/world'
import { expect, it, vi } from 'vitest'
import { PerspectiveCamera, Vector3 } from 'three'
import { hands } from '../../src/render/hands'
import { land, player } from '../../src/world/layout'
import { FixedLoop } from '../../src/core/loop'
import { homePose } from '../../src/core/preview'
import { createFarm, type Farm } from '../../src/farm/farm'
import { FarmSession } from '../../src/farm/session'
import { Input } from '../../src/input/input'
import type { SaveRepository, Snapshot } from '../../src/persistence/save'
import { haptic, presentContacts } from '../../src/render/contact'
import { HoeStroke } from '../../src/render/hoeRig'
import { Contacts, impact } from '../../src/world/contact'
import { Interaction } from '../../src/world/interaction'
import { expanded } from '../fullFarm'

const dt = 1 / 60
it('PB-02 stops a hold even if capture ends before the browser delivers got/lost events', () => {
  const input = new Input()
  let captured = true
  input.hold(1, true, () => captured)
  input.checkHolds()
  expect(input.sample().command).toBe('act')
  expect(input.holding).toBe(true)
  captured = false
  input.checkHolds()
  expect(input.interrupted).toBe(true)
  expect(input.holding).toBe(false)
  input.interrupted = false
  input.hold(2, true, () => false)
  input.checkHolds()
  expect(input.sample().command).toBeUndefined()
  expect(input.interrupted).toBe(true)
})

const eye = { ...homePose(), x: 11.09, z: -.5, pitch: -.8 }
function ready() {
  const session = new FarmSession(() => {})
  session.status = 'ready'
  return session
}
function delayed(data: Farm) {
  let current: Snapshot<Farm> = { data, schemaVersion: worldVersion, savedAt: 1, revision: 1 }
  let finish: (fail?: boolean) => void
  const repo: SaveRepository<Farm> = {
    load: async () => current,
    backup: async () => null,
    commit: (data, expected) => new Promise((resolve, reject) => {
      expect(expected).toBe(current.revision)
      finish = fail => {
        if (fail) return reject(Error('quota'))
        current = { ...current, data, revision: current.revision + 1 }
        resolve(current)
      }
    }),
  }
  const load = async () => {
    const s = new FarmSession(() => {})
    await s.load(async () => repo)
    return s
  }
  return { load, finish: async (fail = false) => { finish(fail); await Promise.resolve() } }
}

it.each([1, 5])('PB-02 consumes a press and each marker once at %i tick(s) per frame with or without clips', n => {
  function replay(show: boolean) {
    const farm = ready(), input = new Input(), i = new Interaction(farm), loop = new FixedLoop()
    const sound = { play: vi.fn(), care: vi.fn() }, buzz = vi.fn()
    i.update(eye, 1, dt)
    input.aimId = 'plot-2'
    input.key('KeyE', true)
    input.key('KeyE', false)
    const frame = input.sample()
    const calls = vi.spyOn(farm, 'perform')
    const visuals = new HoeStroke()
    for (let k = 0; k < 60; k += n) {
      loop.advance(n * dt, (seconds, _, pulse) => {
        farm.step(seconds, pulse, 'normal')
        // Replay the exact same edge, including after the marker.
        i.update(eye, frame.command, seconds, false, false, false, false, frame.aimId, frame.press)
      })
      if (show) {
        const age = farm.time - farm.effect!.start
        visuals.frame(farm.effect, age, true, 0, dt * n)
        for (let r = 0; r < 2; r++) presentContacts(farm.contacts, farm.time, sound, buzz)
        expect(sound.play).toHaveBeenCalledTimes(age >= impact.till - 1e-8 ? 1 : 0)
        if (age >= impact.till && age <= .52) expect(visuals.strike).toBe(1)
      }
    }
    expect(calls).toHaveBeenCalledOnce()
    expect(farm.contacts.last).toMatchObject({ serial: 1, press: 1, slot: 1, action: 'till', id: 'plot-2' })
    expect(buzz).toHaveBeenCalledTimes(show ? 1 : 0)
    return farm.farm
  }
  expect(replay(true)).toEqual(replay(false))
})

it.each([30, 60, 90, 144])('PB-02 active contact at %i Hz is independent of farm speed and pause', async hz => {
  for (const speed of [1, 2, 4] as const) {
    const loop = new FixedLoop()
    const f = expanded()
    const goat = f.herd.animals.find(x => x.species === 'goat')!
    goat.produced = 1
    f.speed = speed
    const index = f.herd.animals.indexOf(goat)
    const s = await delayed(f).load(), i = new Interaction(s)
    const p = { ...eye, x: goat.x, z: goat.z + 1.65, pitch: -.65 }
    i.update(p, 4, dt)
    i.update(p, 'act', dt, true)
    const intent = s.contacts.last!
    expect(intent.state).toBe('started')
    for (let frame = 0; frame < hz * 2; frame++) {
      expect(s.farm.herd.animals[index]!.collected).toBe(0)
      expect(i.collecting).toBe(true)
      const tick = (seconds: number, _: boolean, pulse: boolean) => {
        s.step(seconds, pulse, 'normal')
        i.update(p, undefined, seconds, true)
      }
      loop.advance(0, tick)
      loop.advance(1 / hz, tick)
    }
    expect(i.collecting).toBe(false)
    expect(s.farm.herd.animals[index]!.collected).toBe(1)
    expect(s.contacts.take(s.time)).toMatchObject({ intent, material: 'animal', at: expect.closeTo(2, 6) })
    expect(s.contacts.take(s.time)).toBeUndefined()
    const after = s.farm
    s.gather(goat.id, 1, 2, intent)
    expect(s.farm).toBe(after)
  }
})

it.each(['release', 'slot', 'occluded', 'produced', 'pause', 'locked', 'full'])(
  'PB-02 interrupts or rejects a held action on %s without a reward', async reason => {
    const data = expanded()
    const a = data.herd.animals.find(a => a.species === 'goat')!
    a.produced = 1
    const s = await delayed(data).load(), i = new Interaction(s)
    const p = { ...eye, x: a.x, z: a.z + 1.65, pitch: -.65 }
    i.update(p, 4, dt)
    i.update(p, 'act', dt, true)
    const intent = s.contacts.last!
    for (let t = 1; t < 120; t++) i.update(p, undefined, dt, true)
    if (reason === 'pause') i.interrupt()
    if (reason === 'locked') s.status = 'locked'
    if (reason === 'produced') a.produced++
    if (reason === 'full') data.inventory.lettuce = 20 * 99
    i.update(reason === 'occluded' ? eye : p, reason === 'slot' ? 1 : undefined, dt, reason !== 'release')
    expect(intent.state).toBe(reason === 'full' ? 'denied' : 'cancelled')
    expect(i.collecting).toBe(false)
    expect(s.farm.herd.animals.find(x => x.id === a.id)!.collected).toBe(0)
    expect(s.contacts.take(10)).toBeUndefined()
  })

it.each([false, true])('PB-02 old writes cannot confirm later picks, reload before/after, failure=%s', async fail => {
  const data = createFarm()
  for (const id of ['plot-1', 'plot-2']) Object.assign(data.plots[id]!, {
    cropId: 'lettuce', growthMinutes: 8, tilled: true,
  })
  const disk = delayed(data)
  const s = await disk.load(), i = new Interaction(s)
  s.changeSpeed(2)
  i.update(eye, 4, dt)
  i.update(eye, 'act', dt, false, false, false, false, 'plot-2', 7)
  const pick = s.contacts.last!
  const cue = s.contacts.take(0)!
  expect(cue).toMatchObject({ x: 11.09, z: -2, intent: { serial: 1, press: 7, action: 'pick', state: 'applied' } })
  s.perform('plot-2', 'pick', 'lettuce', pick)
  s.perform('plot-1', 'pick', 'lettuce')
  expect(s.farm.inventory.lettuce).toBe(4)
  expect(s.contacts.take(0)?.intent.serial).toBe(2)
  expect(s.contacts.take(0)).toBeUndefined()
  await disk.finish()
  expect(i.hud(eye).message).toContain('Đang lưu')
  expect(s.inspection.inventory.lettuce).toBe(0)
  expect(s.contacts.takeHarvest()).toBeUndefined()
  expect((await disk.load()).farm.inventory.lettuce).toBe(0)
  expect(pick.state).toBe('applied')
  await disk.finish(fail)
  await s.flush()
  const reload = await disk.load()
  expect(reload.farm.inventory.lettuce).toBe(fail ? 0 : 4)
  expect(reload.farm.plots['plot-2']!.cropId).toBe(fail ? 'lettuce' : null)
  expect(reload.contacts.takeHarvest()).toBeUndefined()
  expect(reload.contacts.take(1)).toBeUndefined()
  expect(pick.state).toBe(fail ? 'failed' : 'saved')
  expect(pick.revision).toBe(fail ? undefined : 3)
  if (!fail) {
    expect(i.hud(eye).message).toContain('vào túi')
    expect(s.contacts.takeHarvest()?.id).toBe('plot-2')
    expect(s.contacts.takeHarvest()?.id).toBe('plot-1')
  } else {
    expect(i.hud(eye).message).toContain('Chưa lưu')
    // Rebinding input on a status change also interrupts local fixtures.
    i.interrupt(eye)
    expect(i.hud(eye).message).toContain('Chưa lưu được túi đồ')
    expect((await s.snapshot()).data.inventory.lettuce).toBe(4)
    expect(s.status).toBe('error')
  }
  expect(s.contacts.takeHarvest()).toBeUndefined()
  console.log('PB-02', JSON.stringify({ pick, at: cue.at, due: cue.due, reload: reload.farm.inventory.lettuce }))
})

it('PB-02 cues drain in one frame and never replay after cancel, mute or missing haptics', () => {
  const s = ready(), sound = { play: vi.fn(), care: vi.fn() }
  for (const id of ['plot-1', 'plot-2']) s.perform(id, 'till', 'lettuce')
  const farm = s.farm
  presentContacts(s.contacts, .47, sound)
  expect(sound.play).not.toHaveBeenCalled()
  presentContacts(s.contacts, .5, sound, haptic)
  presentContacts(s.contacts, .5, sound, haptic)
  expect(sound.play.mock.calls).toEqual(['plot-1','plot-2'].map(id => [
    'till',expect.objectContaining({intent:expect.objectContaining({id}),x:expect.any(Number),z:expect.any(Number)}),
  ]))
  expect(s.farm).toBe(farm)
  s.perform('plot-1', 'water', 'lettuce')
  s.stopPresentation()
  presentContacts(s.contacts, 3, sound)
  expect(sound.play).toHaveBeenCalledTimes(2)
  expect(s.farm.plots['plot-1']!.moisture).toBe(40)
})

it('PB-02 bounds presentation while preserving gameplay and skips duplicate settlements', () => {
  const c = new Contacts()
  for (let i = 0; i < 40; i++) {
    const intent = c.begin('pick', 'plot-2', 4, i)
    const effect = { id: intent.id, crop: 'lettuce', phase: 'mature', action: 'pick', start: i } as const
    expect(c.apply(intent, eye, i, effect)).toBe(true)
    expect(c.apply(intent, eye, i, effect)).toBe(false)
  }
  const batch = c.snapshot()
  expect(batch).toHaveLength(32)
  c.settle(batch, 3, 40)
  c.settle(batch, 4, 41)
  expect(batch[0]!.intent.revision).toBe(3)
  for (let n = 0; n < 8; n++) expect(c.takeHarvest()!.start).toBe(40)
  expect(c.takeHarvest()).toBeUndefined()
})

it.each([12, 30, 60, 90, 144])('PB-02 stroke and flow markers within a display frame at %i Hz', hz => {
  const p = { ...eye, z: -3.49, yaw: -Math.PI, pitch: -.834 }
  const rig = hands(), cam = new PerspectiveCamera(70, 1366 / 768, .04, 420)
  cam.position.set(p.x, land.level + player.eye, p.z)
  cam.rotation.set(p.pitch, p.yaw, 0, 'YXZ')
  cam.updateMatrixWorld()
  for (const slot of [1, 3]) {
    const farm = ready(), i = new Interaction(farm), loop = new FixedLoop()
    farm.farm.plots['plot-2']!.tilled = slot === 3
    i.update(p, slot, dt)
    rig.motion.reset(slot)
    rig.water.reset()
    const frame = () => rig.update(cam, p, farm, slot, 1 / hz, 0, false, 0)
    frame()
    let visual = 0, press = true
    const tip = new Vector3()
    const markers: number[] = []
    for (let f = 1; f <= hz; f++) {
      loop.advance(1 / hz, seconds => {
        farm.step(seconds, false, 'normal')
        i.update(p, press ? 'act' : undefined, seconds)
        press = false
      })
      frame()
      rig.edge.getWorldPosition(tip)
      if (!visual && (slot === 1 ? tip.y <= land.level + .1501 : rig.water.flow > 0)) visual = f
      presentContacts(farm.contacts, farm.time, { play: () => markers.push(f), care: vi.fn() })
    }
    expect(visual).toBeGreaterThan(0)
    expect(markers).toHaveLength(1)
    expect(Math.abs(visual - markers[0]!)).toBeLessThanOrEqual(1)
    console.log('PB-02 marker', { hz, slot, visual, sound: markers[0] })
  }
})
