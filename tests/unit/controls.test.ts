import { bindInput } from '../../src/input/browser'
import { PointerLook } from '../../src/input/pointerLock'
import { afterEach, describe, expect, it, vi } from 'vitest'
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

it('UI-01A reads pre-mode controls as Drag, persists only the preference and keeps independent settings', () => {
  const old = { ...defaultControls, touchSensitivity: 1.8, leftHanded: true }
  Reflect.deleteProperty(old, 'mouseLook')
  let raw = JSON.stringify({ schemaVersion:1, savedAt:1, revision:7,
    data:{ sensitivity:.7, wake:false, cameraStill:true, nature:true, controls:old } })
  vi.stubGlobal('localStorage', { getItem: () => raw, setItem: (_: string, value: string) => { raw = value } })
  try {
    const loaded = loadSettings()
    expect(loaded.controls).toMatchObject({ mouseLook:false, leftHanded:true })
    expect(validControls({ ...old, mouseLook:1 })).toBe(false)
    const next = { ...loaded, controls:{ ...loaded.controls, mouseLook:true } }
    expect(saveSettings(.7, false, false, 7, next)).toBe(true)
    expect(loadSettings()).toMatchObject({ revision:8, sensitivity:.7, wake:false, cameraStill:true, nature:true,
      controls:{ mouseLook:true, touchSensitivity:1.8, leftHanded:true } })
    expect(raw).not.toContain('locked')
  } finally { vi.unstubAllGlobals() }
})

it('UI-01A P03 slow, fast, reversing, 90/180/360 degrees and pitch limits consume one delta per frame', () => {
  for (const fps of [30,60,90,144]) {
    const input = new Input()
    let pose = homePose()
    for (const degrees of [90,180,-180,360,-360]) {
      const yaw = pose.yaw
      const dx = degrees * Math.PI / 180 / .003
      for (let n=0; n<fps; n++) {
        input.look(.01,0)
        input.look(dx/fps - .01,0)
        pose = move(pose,input.sample(),1/fps,1)
      }
      expect(pose.yaw).toBeCloseTo(yaw - degrees*Math.PI/180, 8)
      expect(move(pose,input.sample(),1/fps,1).yaw).toBe(pose.yaw)
    }
    for (const sign of [-1,1]) {
      input.look(0,sign*3000)
      expect(move(pose,input.sample(),1/fps,1).pitch).toBe(-sign*1.42)
    }
  }
})

describe('UI-01A P13 simulated pointer lock', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  function setup(request: (() => Promise<void> | void) | null = () => {}) {
    const scene = Object.assign(new EventTarget(), {
      requestPointerLock: request && vi.fn(request), hasAttribute: () => false,
      setPointerCapture: vi.fn(), hasPointerCapture: vi.fn(() => true), releasePointerCapture: vi.fn(),
    })
    const doc = Object.assign(new EventTarget(), {
      pointerLockElement: null as EventTarget | null, hidden:false, exitPointerLock:vi.fn(),
    })
    const win = Object.assign(new EventTarget(), {setTimeout})
    vi.stubGlobal('document',doc)
    vi.stubGlobal('window',win)
    vi.stubGlobal('screen',{})
    vi.stubGlobal('Element',EventTarget)
    vi.stubGlobal('innerWidth',1280)
    vi.stubGlobal('innerHeight',720)
    const area = scene as unknown as HTMLElement
    const knob = {style:{},parentElement:{contains:()=>false}} as unknown as HTMLElement
    const state = vi.fn()
    const look = new PointerLook(area,state)
    const input = new Input()
    input.controls = {...defaultControls, mouseLook:true}
    const bind = () => bindInput(area,knob,input,look)
    const unbind = bind()
    const emit = (name:string, fields = {}) => {
      const e = Object.assign(new Event(name), {pointerType:'mouse',pointerId:1,button:0,clientX:20,clientY:20}, fields)
      Object.defineProperty(e,'isTrusted',{value:true})
      scene.dispatchEvent(e)
    }
    function change(locked:boolean) {
      doc.pointerLockElement = locked ? scene : null
      doc.dispatchEvent(new Event('pointerlockchange'))
    }
    function activate() {
      emit('pointerdown')
      change(true)
      emit('pointerup')
      expect(input.sample().command).toBeUndefined()
      expect(input.holding).toBe(false)
    }
    return {scene,doc,win,input,look,state,bind,unbind,emit,change,activate}
  }

  it('ignores the activation even for a ready rod, applies movement once and cancels a held cast on native unlock', () => {
    const {scene,emit,change,input,activate} = setup()
    input.canFish = input.rodSelected = true
    activate()
    emit('pointermove',{movementX:10,movementY:3})
    emit('mousemove',{movementX:10,movementY:3})
    emit('pointerdown')
    input.checkHolds()
    expect(input.holding).toBe(true)
    expect(input.sample()).toMatchObject({lookX:10,lookY:3,command:'act'})
    expect(input.sample().command).toBeUndefined()
    expect(scene.hasPointerCapture).not.toHaveBeenCalled()
    expect(scene.setPointerCapture).not.toHaveBeenCalled()
    input.key('KeyW',true)
    input.key('ShiftLeft',true)
    emit('pointermove',{movementX:40,movementY:20})
    change(false)
    emit('pointerup')
    expect(input.interrupted).toBe('pointer')
    expect(input.holding).toBe(false)
    expect(input.sample()).toEqual(new Input().sample())
  })

  it('rejects stale aims and secondary-button chords and emits exactly one valid click or sweep', () => {
    vi.useFakeTimers()
    const {emit,input,activate,change} = setup()
    input.canSweep = true
    input.aimId = 'plot-1'
    activate()
    emit('pointerdown')
    input.aimId = 'plot-2'
    vi.advanceTimersByTime(200)
    emit('pointerup')
    expect(input.sample().command).toBeUndefined()
    emit('pointerdown')
    emit('mousedown',{button:2,buttons:3})
    emit('pointerup')
    expect(input.sample().command).toBe('cancel')
    expect(input.sample().command).toBeUndefined()
    for (const duration of [20,200]) {
      emit('pointerdown')
      vi.advanceTimersByTime(duration)
      expect(input.holding).toBe(duration>=160)
      emit('pointerup')
      expect(input.sample()).toMatchObject({command:'act',aimId:'plot-2'})
      expect(input.sample().command).toBeUndefined()
    }
    emit('pointerdown')
    change(false)
    vi.advanceTimersByTime(200)
    emit('pointerup')
    expect(input.sample().command).toBeUndefined()
    expect(vi.getTimerCount()).toBe(0)
  })

  it.each(['unsupported','throw','reject','error'])('falls back to Drag after %s without a retry loop', async kind => {
    const {emit,state,doc,input,scene} = setup(kind === 'unsupported' ? null : () => {
      if (kind === 'throw') throw Error('blocked')
      if (kind === 'reject') return Promise.reject(Error('blocked'))
    })
    if (kind !== 'unsupported') {
      emit('pointerdown')
      emit('pointerup')
      if (kind === 'error') doc.dispatchEvent(new Event('pointerlockerror'))
      await Promise.resolve()
      expect(input.sample().command).toBeUndefined()
    }
    expect(state).toHaveBeenLastCalledWith(kind === 'unsupported' ? 'unsupported' : 'denied')
    emit('pointerdown')
    emit('pointermove',{clientX:40})
    emit('pointerup')
    expect(input.sample()).toMatchObject({lookX:20,command:undefined})
    if (scene.requestPointerLock) expect(scene.requestPointerLock).toHaveBeenCalledTimes(1)
  })

  it('drops late grants after a panel, repeated binding and disposal', async () => {
    let grant!: () => void
    const {look,doc,scene,change,emit,unbind,bind,input} = setup(() => new Promise<void>(resolve => { grant=resolve }))
    emit('pointerdown')
    unbind()
    for (let i=0;i<8;i++) bind()()
    const stop = bind()
    change(true)
    expect(doc.exitPointerLock).toHaveBeenCalledTimes(1)
    change(false)
    grant()
    await Promise.resolve()
    expect(look.locked).toBe(false)
    expect(scene.requestPointerLock).toHaveBeenCalledTimes(1)
    emit('pointerdown')
    stop()
    look.dispose()
    doc.pointerLockElement = scene
    grant()
    await Promise.resolve()
    expect(doc.exitPointerLock).toHaveBeenCalledTimes(2)
    change(true)
    emit('pointermove',{movementX:5,movementY:8})
    expect(input.sample().lookX).toBe(0)
    expect(doc.exitPointerLock).toHaveBeenCalledTimes(2)
  })

  it.each(['blur','visibilitychange','webglcontextlost','touch'])('stops watering on %s with no release action', kind => {
    const {win,scene,doc,input,emit,activate,change} = setup()
    input.canPour = true
    activate()
    emit('pointerdown')
    expect(input.holding).toBe(true)
    if (kind === 'touch') win.dispatchEvent(Object.assign(new Event('pointerdown'),{pointerType:'touch'}))
    else if (kind === 'visibilitychange') {
      doc.hidden = true
      doc.dispatchEvent(new Event(kind))
    } else (kind === 'blur' ? win : scene).dispatchEvent(new Event(kind))
    expect(doc.exitPointerLock).toHaveBeenCalledTimes(1)
    change(false)
    emit('pointerup')
    expect(input.sample().command).toBeUndefined()
    expect(input.holding).toBe(false)
    expect(scene.requestPointerLock).toHaveBeenCalledTimes(1)
  })
})
