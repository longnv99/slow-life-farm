import { expect, it, vi } from 'vitest'
import { Input } from '../../src/input/input'
import { defaultControls, defaultKeys, validControls } from '../../src/input/controls'
import { homePose, move } from '../../src/core/preview'
import { FixedLoop } from '../../src/core/loop'
import { loadSettings, saveSettings } from '../../src/persistence/settings'
import { FarmSession } from '../../src/farm/session'
import { FarmAudio } from '../../src/audio/farm'
import { Interaction } from '../../src/world/interaction'

it.each([true, false])('PA-03 prepares silent audio and retries gesture-only browsers (allowed %s)', allowed => {
  let gesture = false
  const created = vi.fn(), resume = vi.fn(async () => {}), close = vi.fn(), buffer = vi.fn(() => ({
    getChannelData: () => new Float32Array(1),
  }))
  const route = vi.fn()
  const visibility = { hidden:true }
  vi.stubGlobal('document', visibility)
  class Context {
    state = 'suspended'
    currentTime = 0
    destination = {}
    createGain() {
      return {
        context:this, connect:route,
        gain:{value:1,cancelScheduledValues:vi.fn(),setTargetAtTime:vi.fn()},
      }
    }
    createBuffer = buffer
    resume = resume
    close = close
    constructor() {
      if (!allowed && !gesture) throw new Error('gesture required')
      created()
    }
  }
  vi.stubGlobal('window', { AudioContext: Context })
  vi.stubGlobal('AudioContext', Context)
  try {
    const sound = new FarmAudio()
    sound.prepare()
    sound.prepare()
    expect(created).toHaveBeenCalledTimes(allowed ? 1 : 0)
    expect(buffer).not.toHaveBeenCalled()
    expect(resume).not.toHaveBeenCalled()
    gesture = true
    sound.unlock()
    expect(route).not.toHaveBeenCalled()
    expect(resume).not.toHaveBeenCalled()
    visibility.hidden = false
    sound.unlock()
    expect(route).toHaveBeenCalledTimes(4)
    expect(created).toHaveBeenCalledTimes(1)
    expect(buffer).toHaveBeenCalledTimes(1)
    expect(resume).toHaveBeenCalledOnce()
    sound.dispose()
    expect(close).toHaveBeenCalledOnce()
  } finally { vi.unstubAllGlobals() }
})

it.each(['KeyW', 'KeyA', 'KeyS', 'KeyD'])('PA-03a %s down/up during drag reaches first tick exactly once', code => {
  const input = new Input()
  input.look(40, 0)
  input.key(code, true)
  input.key('ShiftLeft', true)
  input.key('Space', true)
  input.look(70, 5)
  input.key('KeyE', true)
  input.key(code, false)
  input.key('ShiftLeft', false)
  const loop = new FixedLoop()
  const frames = [] as ReturnType<Input['sample']>[]
  const tick = () => { frames.push(input.sample()) }
  loop.advance(1/144, tick)
  expect(frames).toHaveLength(0)
  expect(loop.advance(.25, tick).dropped).toBe(10)
  const first = frames[0]!
  expect(first).toMatchObject({ lookX: 110, lookY: 5, jump: true, run: true, command: 'act',
    right: code === 'KeyA' ? -1 : code === 'KeyD' ? 1 : 0,
    forward: code === 'KeyW' ? 1 : code === 'KeyS' ? -1 : 0 })
  const p = move(homePose(), first, 1/60, 1)
  expect(p.yaw).toBeCloseTo(-.33)
  expect(Math.hypot(p.x, p.z)).toBeGreaterThan(.003)
  expect(p.lift).toBeGreaterThan(0)
  expect(p.distance).toBe(0) // No footsteps in midair.
  for (const f of frames.slice(1)) expect(f).toEqual(new Input().sample())
})

it('PA-03a held movement survives pointer loss, opposing keys and switching input devices', () => {
  const i = new Input()
  i.sensitivity = .5
  i.controls = { ...defaultControls, touchSensitivity: 2 }
  i.key('KeyW', true)
  i.key('KeyS', true)
  expect(i.sample().forward).toBe(0)
  i.key('KeyS', false)
  i.hold(7, true)
  i.look(10, 10)
  i.look(-4, 12, true)
  i.run(5, true)
  i.abortHold(7)
  expect(i.sample()).toMatchObject({ forward: 1, run: true, command: undefined, lookX: -3, lookY: 29 })
  i.run(5, false, true)
  expect(i.sample()).toMatchObject({ forward: 1, run: false })
  i.key('KeyW', false)
  expect(i.sample().forward).toBe(0)
})

it('PA-03 buffers only descending jumps, bounded by both time and steps, drops stale context', () => {
  for (const reason of ['land','time','ticks','clear','lock','up','switch']) {
    const i = new Input()
    i.jump(100)
    expect(i.sample(false, reason !== 'up', 100).jump).toBe(false)
    if (reason === 'clear') i.clear()
    if (reason === 'switch') i.send(3)
    if (reason === 'ticks') for (let n=0; n<6; n++) i.sample(false, true, 100)
    if (reason === 'lock') {
      i.setLocked(true)
      i.jump()
      i.key('KeyW', true)
      i.run(4, true)
      i.setLocked(false)
    }
    expect(i.sample(true, false, reason === 'time' ? 201 : 180)).toMatchObject({
      jump: reason === 'land', forward: 0, run: false })
    expect(i.sample().jump).toBe(false)
  }
})

it('PA-03 shares run toggle, ignores repeat and clears on pause or fishing lock', () => {
  const i = new Input()
  i.controls = { ...defaultControls, toggleRun: true }
  i.key('ShiftRight', true)
  i.key('ShiftRight', true)
  i.key('ShiftRight', false)
  expect(i.sample().run).toBe(true)
  i.run(8, true)
  i.run(8, false)
  expect(i.sample().run).toBe(false)
  i.run(9, true)
  i.clear()
  expect(i.sample().run).toBe(false)
  i.run(1, true)
  i.hold(2, true)
  i.setLocked(true)
  expect(i.holding).toBe(true)
  i.setLocked(false)
  expect(i.sample().run).toBe(false)
})

it('PA-03 a cancelled pointer cannot erase the keyboard action in the same tick', () => {
  const i = new Input()
  i.hold(9, true)
  i.key('KeyE', true)
  i.key('KeyE', false)
  i.abortHold(9)
  expect(i.sample().command).toBe('act')
  expect(i.sample().command).toBeUndefined()
  i.jump(100)
  i.sample(false, true, 350)
  expect(i.sample(true, false, 366).jump).toBe(false)
})

it('PA-03 toggle use never supplies a fishing press or keeps a cast held', () => {
  const session = new FarmSession(() => {})
  const state = new Interaction(session)
  const dock = { ...homePose(), z: -18.2 }
  const step = (cmd?: number | 'act') => state.update(dock, cmd, 1/60, false, true)
  step(5)
  step()
  expect(session.fishing.phase).toBe('Idle')
  session.status = 'ready'
  step('act')
  expect(session.fishing.phase).toBe('Charging')
  step()
  expect(session.fishing.phase).toBe('Casting')
})

it('PA-03 migrates legacy settings on write, validates conflicts and keeps the previous revision', () => {
  const legacy = { sensitivity: 1.6, assist: true, steady: true, dynamicFov: true, fov: 84 }
  let raw = JSON.stringify({ schemaVersion: 1, savedAt: 1, revision: 3, data: legacy })
  vi.stubGlobal('localStorage', { getItem: () => raw, setItem: (_: string, s: string) => { raw = s } })
  try {
    const saved = loadSettings()
    expect(saved).toMatchObject({ ...legacy, controls: { touchSensitivity: 1.6 } })
    const controls = { ...defaultControls, bindings: { ...defaultKeys, forward: 'ArrowUp' } }
    expect(saveSettings(.8, true, true, 3, { controls })).toBe(true)
    expect(loadSettings()).toMatchObject({ ...legacy, sensitivity: .8, controls, revision: 4 })
    const previous = raw
    for (const forward of ['Escape', 'ShiftRight', 'KeyH', 'KeyS', '']) {
      const conflict = { ...controls, bindings: { ...defaultKeys, forward } }
      expect(validControls(conflict)).toBe(false)
      expect(saveSettings(1, false, false, 4, { controls: conflict })).toBe(false)
    }
    expect(saveSettings(1, false, false, 3)).toBe(false)
    expect(raw).toBe(previous)
  } finally { vi.unstubAllGlobals() }
})

it('PA-03 toggle watering continues across beds, second press, interrupt and tool change stop it', () => {
  const session = new FarmSession(() => {})
  session.status = 'ready'
  const state = new Interaction(session)
  const bed = { ...homePose(), x: 9.63, z: -.5, pitch: -.8 }
  const next = { ...bed, x: 11.09 }
  for (const id of ['plot-1','plot-2']) session.farm.plots[id]!.tilled = true
  const step = (p: typeof bed, cmd?: 'act' | number) => state.update(p, cmd, 1/60, false, true)
  step(bed, 3)
  step(bed, 'act')
  expect(state.hud(bed).usingTool).toBe(true)
  expect(session.farm.plots['plot-1']!.moisture).toBe(40)
  step(next)
  expect(session.farm.plots['plot-2']!.moisture).toBe(40)
  session.time += 2
  step(next, 'act')
  step(next)
  expect(state.hud(next).usingTool).toBe(false)
  expect(session.farm.plots['plot-2']!.moisture).toBe(40)
  step(bed, 'act')
  state.interrupt()
  expect(state.hud(bed).usingTool).toBe(false)
  step(bed, 'act')
  step(bed, 4)
  expect(state.hud(bed).usingTool).toBe(false)
  state.update(bed, 'stopTool', 1/60, false, true)
  expect(state.hud(bed).usingTool).toBe(false)
  expect(state.slot).toBe(4)
})
