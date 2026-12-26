import { getEventListeners } from 'node:events'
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

  function fakeDocument() {
    return Object.assign(new EventTarget(), {
      pointerLockElement: null as EventTarget | null, hidden:false, exitPointerLock:vi.fn(),
    })
  }

  function setup(request: (() => Promise<void> | void) | null = () => {}, doc = fakeDocument()) {
    const scene = Object.assign(new EventTarget(), {
      requestPointerLock: request && vi.fn(request), hasAttribute: () => false,
      setPointerCapture: vi.fn(), hasPointerCapture: vi.fn(() => true), releasePointerCapture: vi.fn(),
    })
    const win = Object.assign(new EventTarget(), {setTimeout})
    vi.stubGlobal('document',doc)
    vi.stubGlobal('window',win)
    vi.stubGlobal('screen',{})
    vi.stubGlobal('Element',EventTarget)
    vi.stubGlobal('innerWidth',1280)
    vi.stubGlobal('innerHeight',720)
    const area = scene as unknown as HTMLElement
    const knob = {style:{},parentElement:{contains:()=>false,getBoundingClientRect:()=>({left:0,top:0,width:100,height:100})}} as unknown as HTMLElement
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
    return {scene,doc,win,input,look,state,bind,unbind,emit,change,activate,knob}
  }


  it('UI-04 silently released stick and drag capture do not cancel another owner', () => {
    const {input,scene,emit,knob,unbind}=setup()
    const captured=new Set([2,3])
    scene.hasPointerCapture.mockImplementation((...args:unknown[])=>captured.has(Number(args[0])))
    vi.spyOn(knob.parentElement!,'contains').mockReturnValueOnce(true)
    emit('pointerdown',{pointerType:'touch',pointerId:2,clientX:50,clientY:10})
    emit('pointerdown',{pointerType:'touch',pointerId:3})
    input.hold(4,true)
    input.checkHolds()
    expect(input.sample()).toMatchObject({forward:1,command:'act'})
    captured.delete(2)
    input.checkHolds()
    emit('pointermove',{pointerType:'touch',pointerId:3,clientX:40})
    expect(input.sample()).toMatchObject({forward:0,lookX:20})
    expect(input.stopMotion).toBe(true)
    captured.delete(3)
    input.checkHolds()
    emit('pointermove',{pointerType:'touch',pointerId:3,clientX:80})
    expect(input.sample().lookX).toBe(0)
    expect(input.holding).toBe(true)
    unbind()
    expect(input.checkSceneCapture).toBeUndefined()
    expect(input.holding).toBe(false)
  })

  it('UI-02 selects once under native ownership, drops a stale click and stops wheel routing on unbind', () => {
    const {emit,win,activate,input,unbind,doc} = setup()
    activate()
    const wheel = () => win.dispatchEvent(Object.assign(new Event('wheel'),{deltaY:100,deltaX:0}))
    const turn = vi.fn()
    input.aimId = 'plot-2'
    input.choice = {aimId:'plot-2',id:'plot:water',turn,confirm:()=>input.send('plot:water')}
    wheel()
    expect(turn).toHaveBeenCalledWith(1)
    emit('pointerdown')
    input.aimId = 'plot-3'
    emit('pointerup')
    expect(input.sample().command).toBeUndefined()
    input.aimId = 'plot-2'
    emit('pointerdown')
    emit('pointerup')
    expect(input.sample()).toMatchObject({command:'plot:water',aimId:'plot-2'})
    expect(input.sample().command).toBeUndefined()
    expect(doc.exitPointerLock).not.toHaveBeenCalled()
    unbind()
    wheel()
    expect(turn).toHaveBeenCalledTimes(1)
  })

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

  it('P13 consumes a press racing a native unlock, then requires a new gesture', () => {
    const {activate,doc,scene,emit,input,change,state} = setup()
    activate()
    doc.pointerLockElement = null
    emit('pointerdown')
    change(false)
    emit('pointerup')
    expect(state).toHaveBeenLastCalledWith('unlocked')
    expect(scene.requestPointerLock).toHaveBeenCalledTimes(1)
    expect(input.sample().command).toBeUndefined()
    activate()
    expect(scene.requestPointerLock).toHaveBeenCalledTimes(2)
  })

  it('P13 ignores a rejected retry across blur, focus and resume', async () => {
    let deny!: () => void
    const {win,scene,emit,look,unbind,bind,state,input} = setup(() =>
      new Promise<void>((_,reject) => { deny = () => reject(Error('denied')) }))
    emit('pointerdown')
    deny()
    await Promise.resolve()
    expect(state).toHaveBeenLastCalledWith('denied')
    look.retry()
    emit('pointerdown')
    win.dispatchEvent(new Event('blur'))
    unbind()
    bind()
    win.dispatchEvent(new Event('focus'))
    deny()
    await Promise.resolve()
    emit('pointerup')
    expect(state).toHaveBeenLastCalledWith('unlocked')
    expect(scene.requestPointerLock).toHaveBeenCalledTimes(2)
    expect(input.sample().command).toBeUndefined()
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

  function listeners(doc: EventTarget) {
    return ['pointerlockchange','pointerlockerror'].map(type => getEventListeners(doc,type).length)
  }

  function deferred() {
    let resolve!: () => void, reject!: () => void
    const promise = new Promise<void>((grant,fail) => { resolve=grant; reject=fail })
    return {promise,resolve,reject}
  }

  function crossScene(oldPromise:boolean, newPromise:boolean) {
    vi.useFakeTimers()
    const first = deferred()
    const second = deferred()
    const a = setup(() => oldPromise ? first.promise : undefined)
    a.emit('pointerdown')
    a.unbind()
    a.look.dispose()
    a.state.mockClear()
    const b = setup(() => newPromise ? second.promise : undefined, a.doc)
    b.emit('pointerdown')
    b.emit('pointerup')
    const error = () => b.doc.dispatchEvent(new Event('pointerlockerror'))
    const cleanup = () => {
      b.unbind()
      b.look.dispose()
      expect(a.state).not.toHaveBeenCalled()
      expect(listeners(b.doc)).toEqual([0,0])
      expect(vi.getTimerCount()).toBe(0)
    }
    return {a,b,first,second,error,cleanup}
  }

  it.each([[false,false],[true,true],[false,true],[true,false]])(
    'cross-scene error cannot deny the next owner (Promise A %s, B %s)', async (oldPromise,newPromise) => {
      const {b,first,second,error,cleanup} = crossScene(oldPromise,newPromise)
      error()
      if (oldPromise) first.reject()
      await Promise.resolve()
      expect(b.state).toHaveBeenLastCalledWith('requesting')
      b.emit('pointerdown')
      b.emit('pointerup')
      expect(b.input.sample().command).toBeUndefined()
      expect(b.scene.requestPointerLock).toHaveBeenCalledTimes(1)
      b.change(true)
      if (newPromise) second.resolve()
      await Promise.resolve()
      expect(b.look.locked).toBe(true)
      expect(b.state).not.toHaveBeenCalledWith('denied')
      expect(b.doc.exitPointerLock).not.toHaveBeenCalled()
      b.emit('pointermove',{movementX:17,movementY:3})
      b.emit('pointerdown')
      b.emit('pointerup')
      expect(b.input.sample()).toMatchObject({lookX:17,lookY:3,command:'act'})
      expect(b.input.sample()).toMatchObject({lookX:0,lookY:0,command:undefined})
      expect(b.look.release()).toBe(true)
      b.change(false)
      expect(b.doc.exitPointerLock).toHaveBeenCalledTimes(1)
      cleanup()
    })

  it.each([false,true])('cross-scene cancellation still drops a later grant (Promise %s)', async modern => {
    const {b,first,second,error,cleanup} = crossScene(modern,modern)
    b.look.release()
    error()
    if (modern) first.reject()
    await Promise.resolve()
    b.change(true)
    if (modern) second.resolve()
    await Promise.resolve()
    expect(b.doc.exitPointerLock).toHaveBeenCalledTimes(1)
    expect(b.state).not.toHaveBeenCalledWith('locked')
    b.change(false)
    cleanup()
  })

  it.each([false,true])('cross-scene denial of both requests still falls back to Drag (Promise %s)', async modern => {
    const {b,first,second,error,cleanup} = crossScene(modern,modern)
    error()
    if (modern) first.reject()
    await Promise.resolve()
    error()
    if (modern) second.reject()
    await Promise.resolve()
    expect(b.state).toHaveBeenLastCalledWith('denied')
    expect(b.doc.exitPointerLock).not.toHaveBeenCalled()
    cleanup()
  })

  it('cross-scene Promise rejection before its document error cannot discard the next Promise', async () => {
    const {b,first,second,error,cleanup} = crossScene(true,true)
    first.reject()
    await Promise.resolve()
    error()
    b.doc.pointerLockElement = b.scene
    second.resolve()
    await Promise.resolve()
    expect(b.look.locked).toBe(true)
    b.change(true)
    expect(b.state.mock.calls.flat()).toEqual(['unlocked','requesting','locked'])
    cleanup()
    expect(b.doc.exitPointerLock).toHaveBeenCalledTimes(1)
  })

  it.each([false,true])('cross-scene legacy owner after A already rejected its Promise (cancel %s)', async cancel => {
    const {b,first,error,cleanup} = crossScene(true,false)
    first.reject()
    await Promise.resolve()
    error()
    if (cancel) b.look.release()
    b.change(true)
    expect(b.look.locked).toBe(!cancel)
    expect(b.doc.exitPointerLock).toHaveBeenCalledTimes(cancel ? 1 : 0)
    if (!cancel) expect(b.look.release()).toBe(true)
    b.change(false)
    expect(b.doc.exitPointerLock).toHaveBeenCalledTimes(1)
    cleanup()
  })

  it('cross-scene ambiguous legacy error falls back if the old scene stays silent', () => {
    const {b,error,cleanup} = crossScene(false,false)
    error()
    vi.advanceTimersByTime(60_000)
    expect(b.state).toHaveBeenLastCalledWith('denied')
    expect(b.scene.requestPointerLock).toHaveBeenCalledTimes(1)
    b.emit('pointerdown')
    b.emit('pointermove',{clientX:40})
    b.emit('pointerup')
    expect(b.input.sample()).toMatchObject({lookX:20,command:undefined})
    cleanup()
  })

  it('cross-scene disposing B while awaiting a legacy result cancels its fallback timer', () => {
    const {b,error,cleanup} = crossScene(false,false)
    error()
    b.unbind()
    b.look.dispose()
    b.change(true)
    expect(b.doc.exitPointerLock).toHaveBeenCalledTimes(1)
    b.change(false)
    cleanup()
  })

  it.each([false,true])('cross-scene failure of B before a retired legacy grant to A (Promise B %s)', async modern => {
    const {a,b,second,error,cleanup} = crossScene(false,modern)
    error()
    if (modern) second.reject()
    await Promise.resolve()
    a.change(true)
    a.change(true)
    expect(b.doc.exitPointerLock).toHaveBeenCalledTimes(1)
    expect(b.look.locked).toBe(false)
    a.change(false)
    vi.advanceTimersByTime(60_000)
    expect(b.state).toHaveBeenLastCalledWith('denied')
    cleanup()
  })

  it('cross-scene simultaneous legacy owner and error exit the retired node once', () => {
    const {a,b,error,cleanup} = crossScene(false,false)
    a.doc.pointerLockElement = a.scene
    error()
    a.change(true)
    expect(b.doc.exitPointerLock).toHaveBeenCalledTimes(1)
    a.change(false)
    expect(b.state).toHaveBeenLastCalledWith('denied')
    cleanup()
  })

  it('cross-scene recycled legacy target belongs to the new request after an ambiguous error', () => {
    const {a,b,error,cleanup} = crossScene(false,false)
    error()
    const active = new PointerLook(a.scene as unknown as HTMLElement,vi.fn())
    active.interrupt = vi.fn()
    active.consume({isTrusted:true,pointerType:'mouse',button:0} as PointerEvent,false)
    a.change(true)
    expect(active.locked).toBe(true)
    expect(b.doc.exitPointerLock).not.toHaveBeenCalled()
    active.dispose()
    a.change(false)
    expect(b.doc.exitPointerLock).toHaveBeenCalledTimes(1)
    error()
    cleanup()
  })

  it('cross-scene error for B cannot discard a pending Promise grant to retired A', async () => {
    const {a,b,first,second,error,cleanup} = crossScene(true,true)
    error()
    second.reject()
    await Promise.resolve()
    expect(b.state).toHaveBeenLastCalledWith('denied')
    a.change(true)
    first.resolve()
    await Promise.resolve()
    expect(b.doc.exitPointerLock).toHaveBeenCalledTimes(1)
    a.change(false)
    cleanup()
  })

  it('cross-scene error arriving after owner assignment reconciles the live legacy lock', () => {
    const {scene,doc,emit,look,unbind,change} = setup()
    emit('pointerdown')
    doc.pointerLockElement = scene
    doc.dispatchEvent(new Event('pointerlockerror'))
    expect(look.locked).toBe(true)
    change(true)
    expect(look.release()).toBe(true)
    change(false)
    expect(doc.exitPointerLock).toHaveBeenCalledTimes(1)
    unbind()
    look.dispose()
    expect(listeners(doc)).toEqual([0,0])
  })

  it.each(['legacy','change-first','promise-first','promise-before-owner','delayed-promise','reject','error','silent'])(
    'refinement disposes a pending request without a stale owner or UI callback (%s)', async order => {
      vi.useFakeTimers()
      let grant!: () => void, reject!: () => void
      const promise = new Promise<void>((resolve,fail) => { grant=resolve; reject=fail })
      const legacy = ['legacy','error','silent'].includes(order)
      const {look,input,scene,doc,emit,state,unbind,change} = setup(() => legacy ? undefined : promise)
      emit('pointerdown')
      emit('pointerup')
      unbind()
      look.dispose()
      state.mockClear()
      if (order === 'error') doc.dispatchEvent(new Event('pointerlockerror'))
      else if (order === 'reject') reject()
      else if (order === 'silent') vi.advanceTimersByTime(60_000)
      else {
        if (order === 'delayed-promise') {
          vi.advanceTimersByTime(60_000)
          expect(listeners(doc)).toEqual([0,0])
        }
        if (order === 'promise-first' || order === 'delayed-promise') doc.pointerLockElement = scene
        if (order === 'change-first') change(true)
        grant()
        await Promise.resolve()
        change(true)
        expect(doc.exitPointerLock).toHaveBeenCalledTimes(1)
      }
      await Promise.resolve()
      if (['reject','error','silent'].includes(order)) expect(doc.exitPointerLock).not.toHaveBeenCalled()
      expect(listeners(doc)).toEqual([0,0])
      expect(vi.getTimerCount()).toBe(0)
      emit('pointermove',{movementX:12})
      emit('pointerup')
      expect(look.locked).toBe(false)
      expect(input.sample()).toEqual(new Input().sample())
      expect(state).not.toHaveBeenCalled()
    })

  it.each(['inventory','reopen','blur','hidden','context'])(
    'refinement cancels legacy requests during %s, even across a rebind', kind => {
      const {look,scene,doc,win,emit,change,unbind,bind,input,state} = setup()
      for (let i=0;i<3;i++) { emit('pointerdown'); emit('pointerup') }
      let stop = unbind
      if (kind === 'inventory' || kind === 'reopen') {
        unbind()
        if (kind === 'reopen') stop = bind()
      } else if (kind === 'hidden') {
        doc.hidden = true
        doc.dispatchEvent(new Event('visibilitychange'))
        doc.hidden = false
      } else if (kind === 'blur') win.dispatchEvent(new Event('blur'))
      else scene.dispatchEvent(new Event('webglcontextlost'))
      change(true)
      emit('pointermove',{movementX:90})
      emit('pointerup')
      expect(input.sample()).toEqual(new Input().sample())
      expect(state).not.toHaveBeenCalledWith('locked')
      expect(doc.exitPointerLock).toHaveBeenCalledTimes(1)
      change(false)
      expect(scene.requestPointerLock).toHaveBeenCalledTimes(1)
      stop()
      look.dispose()
      expect(listeners(doc)).toEqual([0,0])
    })

  it.each([false,true])('refinement preserves another scene’s legitimate lock (reuse node %s)', async reuse => {
    let grant!: () => void
    const {look,scene,doc,emit,unbind} = setup(() => new Promise<void>(resolve => { grant=resolve }))
    emit('pointerdown')
    unbind()
    look.dispose()
    const next = reuse ? scene : Object.assign(new EventTarget(),{requestPointerLock:vi.fn()})
    const active = new PointerLook(next as unknown as HTMLElement,vi.fn())
    active.interrupt = vi.fn()
    active.consume({isTrusted:true,pointerType:'mouse',button:0} as PointerEvent,false)
    doc.pointerLockElement = next
    doc.dispatchEvent(new Event('pointerlockchange'))
    grant()
    await Promise.resolve()
    expect(active.locked).toBe(true)
    expect(doc.exitPointerLock).not.toHaveBeenCalled()
    active.dispose()
    expect(listeners(doc)).toEqual([0,0])
  })

  it('refinement releases only the retired legacy target, even after another element takes and drops ownership', () => {
    const {look,doc,emit,unbind,change} = setup()
    emit('pointerdown')
    unbind()
    look.dispose()
    doc.pointerLockElement = new EventTarget()
    doc.dispatchEvent(new Event('pointerlockchange'))
    change(false)
    expect(doc.exitPointerLock).not.toHaveBeenCalled()
    change(true)
    change(true)
    expect(doc.exitPointerLock).toHaveBeenCalledTimes(1)
    expect(listeners(doc)).toEqual([0,0])
  })

  it('refinement clears repeated scene bindings and cancels stale deltas before a panel resumes', () => {
    const {look,doc,win,input,emit,unbind,bind,activate,change} = setup()
    let stop = unbind
    for (let i=0;i<12;i++) {
      expect(listeners(doc)).toEqual([1,1])
      expect(getEventListeners(win,'keydown')).toHaveLength(1)
      activate()
      emit('pointermove',{movementX:720})
      emit('pointerdown')
      stop()
      change(false)
      emit('pointerup')
      emit('pointermove',{movementX:100})
      expect(input.sample()).toEqual(new Input().sample())
      expect(getEventListeners(win,'keydown')).toHaveLength(0)
      stop = bind()
      expect(look.locked).toBe(false)
    }
    stop()
    look.dispose()
    expect(doc.exitPointerLock).toHaveBeenCalledTimes(12)
    expect(listeners(doc)).toEqual([0,0])
  })

  function desktop(free: boolean) {
    const fixture = setup()
    if (free) fixture.activate()
    else fixture.input.controls = defaultControls
    fixture.input.aimId = 'plot-1'
    const key = (code:string, down=true, repeat=false) =>
      fixture.win.dispatchEvent(Object.assign(new Event(down ? 'keydown' : 'keyup'),{code,repeat}))
    return {...fixture,key}
  }

  describe.each([false,true])('refinement click and hold with Mouse Look %s', free => {
    it.each(['before','during','after','repeat','duplicate','between ticks','E up'])(
      'preserves one targeted click on %s', when => {
        const {input,emit,key} = desktop(free)
        const code = when === 'E up' ? 'KeyE' : 'Digit2'
        key(code)
        if (when !== 'between ticks') expect(input.sample().command).toBe(code==='Digit2' ? 1 : 'act')
        if (when === 'before') key(code,false)
        emit('pointerdown')
        if (when === 'repeat' || when === 'duplicate') key(code,true,when === 'repeat')
        if (when !== 'before' && when !== 'after') key(code,false)
        emit('pointerup')
        if (when === 'after') key(code,false)
        if (when === 'between ticks') expect(input.sample().command).toBe(1)
        expect(input.sample()).toMatchObject({command:'act',aimId:'plot-1'})
        expect(input.sample().command).toBeUndefined()
        expect(input.holding).toBe(false)
      })

    it.each(['Digit3','KeyE','KeyX','right','different','gone'])('invalidates on %s', reason => {
      vi.useFakeTimers()
      const {input,emit,key} = desktop(free)
      input.canSweep = true
      emit('pointerdown')
      if (reason === 'right') emit('mousedown',{buttons:3,button:2})
      else if (reason === 'different' || reason === 'gone') input.aimId = reason==='gone' ? '' : 'plot-2'
      else { key(reason); key(reason,false) }
      vi.advanceTimersByTime(161)
      emit('pointerup')
      const frame = input.sample()
      if (reason === 'KeyE') expect(frame).toMatchObject({command:'act',aimId:'plot-1'})
      else expect(frame.command).toBe(({Digit3:2, KeyX:'cancel',right:'cancel'} as Record<string,unknown>)[reason])
      expect(input.sample().command).toBeUndefined()
      expect(input.holding).toBe(false)
    })

    it.each(['water','harvest','unripe'])('passes a single press through the world guard for %s', mode => {
      vi.useFakeTimers()
      const {input,emit,key} = desktop(free)
      const session = new FarmSession(() => {})
      session.status = 'ready'
      const interaction = new Interaction(session)
      const water = mode === 'water'
      const beds = () => ['plot-1','plot-2'].map(id => session.farm.plots[id]!)
      for (const bed of beds()) Object.assign(bed,{tilled:true,cropId:'lettuce',growthMinutes:8})
      const tick = (x: number) => {
        const f = input.sample()
        interaction.update({...homePose(),x,z:-.5,pitch:-.8}, f.command, 1/60, input.holding,
          false,false,false,f.aimId,f.press)
        return f
      }
      const code = water ? 'Digit4' : 'Digit5'
      key(code)
      expect(tick(9.63).command).toBe(water ? 3 : 4)
      input.canPour = water
      input.canSweep = !water
      emit('pointerdown')
      key(code,false)
      if (mode === 'unripe') {
        beds()[0]!.growthMinutes = 0
        emit('pointerup')
      } else vi.advanceTimersByTime(161)
      expect(tick(9.63)).toMatchObject({command:'act',aimId:'plot-1',press:1})
      for (const x of [11.09,9.63,11.09]) expect(tick(x).command).toBeUndefined()
      emit('pointerup')
      expect(input.holding).toBe(false)
      expect(tick(9.63).command).toBeUndefined()
      if (water) expect(beds().map(b=>b.moisture)).toEqual([40,40])
      else {
        // One-harvest lettuce clears the plant and resets harvestCount.
        expect(beds().map(b=>b.cropId)).toEqual(mode==='unripe' ? ['lettuce','lettuce'] : [null,null])
        expect(beds().map(b=>b.harvestCount)).toEqual([0,0])
        expect(session.farm.inventory.lettuce).toBe(mode==='unripe' ? 0 : 4)
      }
    })

    it.each(['short','sweep','water','rod','cancel','panel'])('holds and releases once for %s', mode => {
      vi.useFakeTimers()
      const {input,emit,key,unbind} = desktop(free)
      input.canSweep = mode==='short' || mode==='sweep'
      input.canPour = mode==='water' || mode==='panel'
      input.canFish = input.rodSelected = mode==='rod' || mode==='cancel'
      emit('pointerdown')
      vi.advanceTimersByTime(159)
      expect(input.holding).toBe(!input.canSweep)
      if (mode==='sweep') vi.advanceTimersByTime(1)
      if (mode==='panel') unbind()
      if (mode==='cancel') { key('KeyX'); key('KeyX',false) }
      if (mode!=='short' && mode!=='panel') {
        expect(input.holding).toBe(true)
        const frame = input.sample()
        if (mode==='cancel') expect(frame.command).toBe('cancel')
        else expect(frame).toMatchObject({command:'act',aimId:'plot-1',press:1})
        input.checkHolds()
        expect(input.sample().command).toBeUndefined()
      }
      emit('pointerup')
      if (mode==='short') expect(input.sample()).toMatchObject({command:'act',aimId:'plot-1'})
      expect(input.sample().command).toBeUndefined()
      expect(input.holding).toBe(false)
      expect(vi.getTimerCount()).toBe(0)
    })
  })

  it('refinement resets all held input on Escape and accepts a new click before the unlock event', () => {
    const {input,emit,key,doc,scene,change} = desktop(true)
    for (const code of ['KeyW','ShiftLeft','Space','KeyE']) key(code)
    input.canPour = true
    emit('pointerdown')
    emit('pointermove',{movementX:200})
    key('Escape')
    doc.pointerLockElement = null
    emit('pointerup')
    expect(input.sample()).toEqual(new Input().sample())
    expect(input.holding).toBe(false)
    emit('pointerdown')
    emit('pointerup')
    expect(scene.requestPointerLock).toHaveBeenCalledTimes(2)
    change(true)
    expect(doc.exitPointerLock).toHaveBeenCalledTimes(1)
    expect(input.sample().command).toBeUndefined()
  })
})

it('UI-04 one pointer per action, missing run capture and independent cancellation', () => {
  const input = new Input()
  let captured = true
  input.run(8,true,false,()=>captured)
  input.stick(0,.5)
  input.hold(1,true)
  input.hold(2,true)
  input.abortHold(2)
  expect(input.sample()).toMatchObject({forward:.5,run:true,command:'act'})
  captured=false
  input.look(8,2,true)
  input.checkHolds()
  expect(input.holding).toBe(true)
  expect(input.sample()).toMatchObject({forward:.5,run:false,command:undefined,lookX:8})
  input.abortHold(1)
  expect(input.holding).toBe(false)
  expect(input.sample().forward).toBe(.5)
})

it('UI-04 reads pre-layout preferences, rejects malformed layouts and stale writes', () => {
  const old = {...defaultControls, leftHanded:true, mouseLook:true}
  Reflect.deleteProperty(old,'layout')
  let raw=JSON.stringify({schemaVersion:1,revision:3,savedAt:1,data:{controls:old,sensitivity:1}})
  vi.stubGlobal('localStorage',{getItem:()=>raw,setItem:(_:string,s:string)=>{raw=s}})
  try {
    const {controls}=loadSettings()
    expect(controls).toEqual({...old,layout:defaultControls.layout})
    const next={...controls,layout:{...controls.layout,stickSize:-1,actionPosition:'high'}}
    expect(saveSettings(1,false,false,3,{controls:next})).toBe(true)
    expect(saveSettings(1,false,false,3,{controls})).toBe(false)
    for (const layout of [null,{}, {...next.layout,stickSize:2},{...next.layout,actionPosition:'outside'}])
      expect(validControls({...controls,layout})).toBe(false)
    expect(loadSettings()).toMatchObject({revision:4,controls:next})
  } finally {vi.unstubAllGlobals()}
})
