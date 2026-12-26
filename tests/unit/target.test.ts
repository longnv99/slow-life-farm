import { worldVersion } from '../../src/persistence/world'
import { describe, expect, it, vi } from 'vitest'
import { FixedLoop } from '../../src/core/loop'
import { homePose } from '../../src/core/preview'
import { FarmSession } from '../../src/farm/session'
import { plotActions } from '../../src/farm/plotActions'
import { createFarm } from '../../src/farm/farm'
import { crops } from '../../src/farm/config'
import { choiceIndex, Input } from '../../src/input/input'
import { defaultControls, validControls } from '../../src/input/controls'
import { Interaction } from '../../src/world/interaction'
import { bodies, glassDoor, player, type Body } from '../../src/world/layout'
import { TargetPicker } from '../../src/world/target'
import { focusMark } from '../../src/render/focus'
import { expanded } from '../fullFarm'

it('UI-02 follows the selected action through ripening, feeding and watering cooldown', () => {
  const farm = createFarm()
  farm.inventory.fertilizer = 1
  const plot = farm.plots['plot-2']!
  plot.tilled = true
  plot.cropId = 'lettuce'
  const options = (time:number) => [...Object.entries(plotActions(farm,plot,time))
    .filter(([,available]) => available).map(([id]) => [id,true] as const), ['inspect',true] as const] as const
  const selected = (id:string, time = 0) => {
    const rows = options(time)
    return rows[choiceIndex(rows, id)]![0]
  }
  expect(selected('plot:feed')).toBe('plot:feed')
  plot.fertilized = true
  expect(selected('plot:feed')).toBe('plot:water')
  plot.growthMinutes = crops.lettuce.minutes
  expect(options(0)[0]![0]).toBe('plot:pick')
  expect(selected('plot:water')).toBe('plot:water')
  plot.wateredAt = 0
  expect(selected('plot:water')).toBe('plot:pick')
  expect(selected('inspect')).toBe('inspect')
  expect(selected('inspect',2)).toBe('inspect')
})

const eye = { ...homePose(), pitch: 0 }
const dt = 1 / 60
const box = (id: string, x: number, z: number): Body =>
  ({ id, label: id, kind: 'sign', x, z, w: .2, d: .2, h: 2 })
const picker = new TargetPicker()

for (const touch of [false, true]) describe('PB-01 ' + (touch ? 'touch' : 'mouse'), () => {
  const cone = touch ? 4 : 2
  it('P09 tests a grid on either side of the horizontal and vertical cone limits', () => {
    for (const sign of [-1, 1]) for (const delta of [-1, -.05, 0, .05, 1]) {
      const offset = Math.tan((cone + delta) * Math.PI / 180) * 2
      const side = box('side', sign * (.1 + offset), -1.9)
      const low = { ...box('low', 0, -1.9), h: player.eye - offset }
      for (const b of [side, low]) {
        expect(picker.pick(eye, [b], [], touch)).toBe(delta <= 0 ? b : undefined)
      }
    }
  })

  it('P09 includes the reachable face at exactly 2.5 m, never a point beyond it', () => {
    for (const diff of [-.001, 0, .001]) for (const off of [0, .04]) {
      const z = Math.sqrt((player.reach + diff) ** 2 - off ** 2)
      const b = box('bench', off + .1, -z - .1)
      expect(picker.pick(eye, [b], [], touch, b.id)).toBe(diff <= 0 ? b : undefined)
    }
    const beyond = box('edge', .3, -2.5)
    expect(picker.pick(eye, [beyond], [], touch)).toBeUndefined()
  })

  it('P09 checks LOS on the assisted ray and rechecks a moving occluder', () => {
    const target = box('grain', .15, -1.9)
    const edge = { ...box('wall', .027, -.9), w: .014, label: '', kind: 'wall' as const }
    expect(picker.pick(eye, [target], [], touch)).toBe(target)
    expect(picker.pick(eye, [target, edge], [], touch, target.id)).toBeUndefined()
    const bird = { ...box('hen', 0, -.8), kind: 'animal' as const }
    target.x = 0
    expect(picker.pick(eye, [target], [bird], touch, target.id, b => b === target)).toBe(bird)
    expect(picker.pick(eye, [target], [bird], touch, target.id, undefined, target.id)).toBeUndefined()
    bird.x = .6
    expect(picker.pick(eye, [target], [bird], touch)).toBe(target)
    const doorEye = { ...eye, x: 14, z: 9, yaw: Math.PI }
    const behind = box('behind', 14, 11)
    expect(picker.pick(doorEye, [behind], [glassDoor], touch)).toBe(glassDoor)
    expect(picker.pick(doorEye, [behind], [], touch)).toBe(behind)
  })

  it('P09 prefers valid tools on misses, breaks ties by ID and retains only a visible near tie', () => {
    const a = box('a', -.15, -1.9), b = box('b', .15, -1.9)
    expect(picker.pick(eye, [b, a], [], touch)).toBe(a)
    expect(picker.pick(eye, [a, b], [], touch, b.id)).toBe(b)
    b.x += .005
    expect(picker.pick(eye, [a, b], [], touch, b.id)).toBe(b)
    expect(picker.pick(eye, [a, b], [], touch, a.id, v => v === b)).toBe(b)
    a.x = 0
    expect(picker.pick(eye, [a, b], [], touch, b.id, v => v === b)).toBe(a)
    b.z = -3
    expect(picker.pick(eye, [b], [], touch, b.id)).toBeUndefined()
  })

  it('P09 shares a plot across HUD, frame and action, rejects an obsolete press on the adjacent bed', () => {
    const farm = new FarmSession(() => {})
    farm.status = 'ready'
    const state = new Interaction(farm)
    const p = { ...eye, x: 10.36, z: -.5, pitch: -.8 }
    farm.farm.plots['plot-1']!.tilled = true
    state.update(p, 1, dt, false, false, touch)
    expect(state.hud(p).plotId).toBe('plot-2')
    const mark = focusMark()
    mark.update(state.target, p)
    expect(mark.group.position.x).toBeCloseTo(11.09)
    const input = new Input()
    input.aimId = state.target!.id
    if (touch) input.hold(7, true)
    else input.key('KeyE', true)
    const frame = input.sample()
    farm.farm.plots['plot-1']!.tilled = false
    const left = { ...p, x: 9.63 }
    state.update(left, frame.command, dt, false, false, touch, false, frame.aimId)
    expect(state.hud(left).prompt).toContain('Ô đất 01')
    expect(farm.farm.plots['plot-1']!.tilled).toBe(false)
    expect(farm.farm.plots['plot-2']!.tilled).toBe(false)
    state.update(left, 'act', dt, false, false, touch, false, 'plot-1')
    expect(farm.effect?.id).toBe('plot-1')
    expect(farm.farm.plots['plot-2']!.tilled).toBe(false)
  })

  it('P10 previews a tool, equips without using, blocks another action until shown and cancels', () => {
    const farm = new FarmSession(() => {})
    farm.status = 'ready'
    const state = new Interaction(farm)
    const p = { ...eye, x: 11.09, z: -.5, pitch: -.8 }
    const act = () => state.update(p, 'act', dt, true, false, touch, true)
    state.update(p, undefined, dt, false, false, touch)
    expect(state.hud(p).prompt).toContain('Xem')
    state.update(p, undefined, dt, false, false, touch, true)
    expect(state.hud(p).prompt).toContain('Cầm cuốc')
    const before = farm.farm
    act()
    act()
    expect(state.hud(p).slot).toBe(1)
    state.update(p, 'cancel', dt, false, false, touch, true)
    expect(state.hud(p).slot).toBe(0)
    expect(farm.farm).toBe(before)
    act()
    expect(state.hud(p).prompt).toContain('Xới đất')
    act()
    expect(farm.farm.plots['plot-2']!.tilled).toBe(true)
    expect(farm.farm.money).toBe(before.money)
  })

  it('P11 reads each sign and tool bench, clears the note on leaving, never trades', () => {
    const visit = vi.fn()
    const farm = new FarmSession(() => {}, visit)
    farm.status = 'ready'
    const state = new Interaction(farm)
    const before = farm.farm
    for (const id of ['garden', 'barn', 'lake', 'bench']) {
      const b = bodies.find(b => b.id === id)!
      const p = { ...eye, x: b.x, z: b.z - 1.2, yaw: Math.PI, pitch: -.17 }
      state.update(p, 'act', dt, false, false, touch, true)
      expect(state.hud(p).prompt).toContain('Đọc · ' + b.label)
      expect(state.hud(p).message).toBe(b.note)
      state.update(eye, undefined, dt, false, false, touch)
      expect(state.hud(eye).message).toBe('')
    }
    expect(farm.farm).toBe(before)
    expect(visit).not.toHaveBeenCalled()
  })
})

it('P10 keeps help off for legacy controls and rejects a malformed setting', () => {
  expect(defaultControls.toolHelp).toBe(false)
  const old: Partial<typeof defaultControls> = { ...defaultControls }
  delete old.toolHelp
  expect(validControls(old)).toBe(true)
  expect(validControls({ ...old, toolHelp: 1 })).toBe(false)
})

it('P12 reuses 16 proxies and cancels on another animal without resuming', async () => {
  const farm = new FarmSession(() => {})
  const data = expanded()
  const i = data.herd.animals.findIndex(a => a.species === 'goat')
  data.herd.animals[i]!.produced = 1
  await farm.load(async () => ({
    load: async () => ({ data, revision: 1, schemaVersion: worldVersion, savedAt: 1 }),
    backup: async () => null,
    commit: async () => { throw Error('unexpected commit') },
  }))
  const scratch = farm.targets()
  const refs = [...scratch]
  expect(farm.agents).toHaveLength(16)
  const p = { ...eye, x: -37, z: 21, pitch: -.64 }
  const agent = farm.agents[i]!
  agent.x = -37
  agent.z = 19.5
  const other = farm.agents[i+1]!
  other.x = -34
  const state = new Interaction(farm)
  state.update(p, 4, dt)
  state.update(p, 'act', dt, true)
  state.update(p, undefined, dt, true)
  expect(state.hud(p).gathering).toBeGreaterThan(0)
  other.x = -37
  other.z = 19.5
  agent.x = -34
  state.update(p, undefined, dt, true)
  expect(state.hud(p).usingTool).toBe(false)
  agent.x = -37
  other.x = -34
  for (let t = 0; t < 190; t++) state.update(p, undefined, dt, true)
  expect(data.herd.animals[i]!.collected).toBe(0)
  expect(farm.farm).toBe(data)
  expect(farm.targets(scratch).every((body, index) => body === refs[index])).toBe(true)
})

it.each([30, 60, 90, 144])('PB-01 at %i Hz shares a single pick per normal tick with the HUD, even after a stall', hz => {
  const farm = new FarmSession(() => {})
  farm.status = 'ready'
  const state = new Interaction(farm)
  const loop = new FixedLoop()
  const targets = vi.spyOn(farm, 'targets')
  const p = { ...eye, x: 9.63, z: -.5, pitch: -.8 }
  state.update(p, 1, dt)
  targets.mockClear()
  const input = new Input()
  input.aimId = 'plot-1'
  input.send('act')
  const perform = vi.spyOn(farm, 'perform')
  const tick = () => {
    const frame = input.sample()
    state.update(p, frame.command, dt, false, false, false, false, frame.aimId)
  }
  expect(loop.advance(.25, tick)).toEqual({ alpha: 0, dropped: 10 })
  for (let i = 0; i < hz; i++) {
    loop.advance(1 / hz, tick)
    expect(state.hud(p).plotId).toBe('plot-1')
  }
  expect(targets).toHaveBeenCalledTimes(65)
  expect(perform).toHaveBeenCalledTimes(1)
  expect(farm.effect?.id).toBe('plot-1')
})

it('P10 never removes a crop and cannot buy when help is on', () => {
  const visit = vi.fn()
  const farm = new FarmSession(() => {}, visit)
  farm.status = 'ready'
  const state = new Interaction(farm)
  const p = { ...eye, x: 9.63, z: -.5, pitch: -.8 }
  Object.assign(farm.farm.plots['plot-1']!, { tilled: true, cropId: 'lettuce' })
  state.update(p, undefined, dt, false, false, true, true)
  expect(state.hud(p).prompt).toContain('Cầm bình tưới')
  const perform = vi.spyOn(farm, 'perform')
  state.update(p, 'act', dt, true, false, true, true)
  expect(state.hud(p).slot).toBe(3)
  state.update(p, 'cancel', dt)
  const shop = { ...eye, x: -10, z: 0 }
  state.update(shop, undefined, dt, false, false, true, true)
  expect(state.hud(shop).prompt).toContain('Mua bán')
  expect(visit).not.toHaveBeenCalled()
  expect(perform).not.toHaveBeenCalled()
  expect(farm.farm.plots['plot-1']!.cropId).toBe('lettuce')
})

for (const help of [false, true]) {
  it('P10 commits one contextual action against the current plot only, toolHelp=' + help, () => {
    const session = new FarmSession(() => {})
    session.status = 'ready'
    const interaction = new Interaction(session)
    const input = new Input()
    const p = { ...eye, x: 9.63, z: -.5, pitch: -.8 }
    const act = (pose = p) => {
      const frame = input.sample()
      interaction.update(pose, frame.command, dt, false, false, false, help, frame.aimId, frame.press)
      return interaction.hud(pose)
    }
    const perform = vi.spyOn(session, 'perform')
    input.aimId = act().plotId
    expect(input.aimId).toBe('plot-1')
    input.send('plot:till')
    expect(act({ ...p, x: 11.09 }).slot).toBe(0)
    expect(perform).not.toHaveBeenCalled()
    input.aimId = act().plotId
    input.send('plot:water')
    expect(act().slot).toBe(0)
    expect(perform).not.toHaveBeenCalled()
    input.send('plot:till')
    expect(act().slot).toBe(1)
    expect(perform).toHaveBeenCalledTimes(1)
    expect(session.farm.plots['plot-1']!.tilled).toBe(true)
    expect(session.farm.plots['plot-2']!.tilled).toBe(false)
    input.send('cancel')
    act()
    input.send('plot:seeds')
    expect(act().slot).toBe(2)
    expect(perform).toHaveBeenCalledTimes(1)
    expect(session.farm.plots['plot-1']!.cropId).toBeNull()
  })
}

it('P10 rechecks crop, moisture, supply, harvest capacity and repeated presses at dispatch', () => {
  const session = new FarmSession(() => {})
  session.status = 'ready'
  const here = { ...eye, x: 9.63, z: -.5, pitch: -.8 }
  const interaction = new Interaction(session)
  const plot = session.farm.plots['plot-1']!
  Object.assign(plot, { tilled: true, cropId: 'lettuce', moisture: 100 })
  const run = (command: 'plot:water' | 'plot:feed' | 'plot:pick', press: number) =>
    interaction.update(here, command, dt, false, false, false, true, plot.id, press)
  const perform = vi.spyOn(session, 'perform')
  run('plot:water', 1)
  run('plot:pick', 2)
  session.farm.inventory.fertilizer = 0
  run('plot:feed', 3)
  expect(perform).not.toHaveBeenCalled()
  session.farm.inventory.fertilizer = 1
  run('plot:feed', 4)
  run('plot:feed', 4)
  expect(perform).toHaveBeenCalledTimes(1)
  expect(perform).toHaveBeenCalledWith(plot.id, 'feed', expect.any(String), expect.any(Object))
  expect(session.farm.inventory.fertilizer).toBe(0)
  interaction.update(here, 'cancel', dt)
  session.farm.plots[plot.id]!.growthMinutes = 8
  session.farm.inventory.lettuce = 21 * 99
  run('plot:pick', 5)
  expect(perform).toHaveBeenCalledTimes(1)
  expect(interaction.slot).toBe(0)
  session.farm.inventory.lettuce = 0
  run('plot:pick', 6)
  expect(perform).toHaveBeenCalledTimes(2)
  expect(session.farm.inventory.lettuce).toBe(2)
})
