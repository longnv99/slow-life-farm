import { afterEach, expect, it, vi } from 'vitest'
import { cameraMotion, storage } from '../../src/config'
import { EyeMotion, guideAim, nearPlane } from '../../src/core/camera'
import { FixedLoop } from '../../src/core/loop'
import { homePose, move } from '../../src/core/preview'
import { arc, clearCast } from '../../src/fishing/cast'
import { Fishing } from '../../src/fishing/fishing'
import { Input } from '../../src/input/input'
import { appliedMotion, loadSettings, saveSettings } from '../../src/persistence/settings'
import { land, player } from '../../src/world/layout'
import { targetAt } from '../../src/world/navigation'

const dt = 1 / 60
const normal = { steady: false, fov: 70, dynamicFov: false }
const dynamic = { ...normal, dynamicFov: true }
const steady = { ...dynamic, steady: true }
const idle = new Input().sample()

it.each([30, 60, 90, 144])('P03 immediate look at %i FPS, including frames without ticks and a spike', fps => {
  const motion = new EyeMotion(), input = new Input(), loop = new FixedLoop(), line = new Fishing()
  let p = homePose(), previous = p
  for (let i = 1; i <= fps * 10; i++) {
    input.look(2, 1)
    input.look(1, 0)
    const { alpha, dropped } = loop.advance(i === fps ? 0.25 : 1 / fps, seconds => {
      previous = p
      p = move(p, input.sample(), seconds, 1)
      motion.step(previous, p, seconds, false)
    })
    if (i === fps) expect(dropped).toBe(10)
    const eye = motion.frame(previous, p, alpha, input, 1, normal, line, i / fps, false)
    expect(eye.yaw).toBeCloseTo(-i * 0.009, 9)
    expect(eye.pitch).toBeCloseTo(Math.max(-1.42, player.initialPitch - i * 0.003), 9)
  }
  input.look(24, -2000)
  expect(motion.frame(p, p, 0, input, 2, normal, line, 0, false).pitch).toBe(1.42)
  input.clear()
  expect(motion.frame(p, p, 0, input, 2, normal, line, 0, false).yaw).toBe(p.yaw)
})

it.each(['flat','porch'])('P01–04 bounds bob, inertia, sprint and landing while reduced motion follows only the body on %s', route => {
  const motion = new EyeMotion(), line = new Fishing()
  let p = homePose(), peak = 0, sway = 0, dip = 0, widest = 0
  const floor = p.surface
  let supportY = 0
  for (let i = 0; i < 240; i++) {
    const before = p
    p = move(before, { ...idle, forward: i < 90 ? 1 : 0, run: true, jump: i === 100 }, dt, 1, undefined,
      route==='flat' ? () => floor : undefined)
    motion.step(before, p, dt, false)
    const view = (options = normal) => motion.frame(before, p, 1, idle, 1, options, line, i * dt, false)
    const y = player.eye + land.level + p.lift
    const eye = view()
    expect(eye.fov).toBe(70)
    if (i < 90) {
      // Compare bob to the filtered support height (P05), not the raw
      // discontinuity at a riser. The flat control keeps the original datum.
      supportY += (p.lift-supportY)*(1-Math.exp(-dt*cameraMotion.stepDecay))
      if (Math.abs(supportY-p.lift)<.00001) supportY=p.lift
      peak = Math.max(peak,Math.abs(eye.y-(player.eye+land.level+supportY)))
    }
    if (i > 130) dip = Math.max(dip, y - eye.y)
    sway = Math.max(sway, Math.hypot(eye.x - p.x, eye.z - p.z))
    widest = Math.max(widest, view(dynamic).fov)
    expect(view({ ...dynamic, fov: 90 }).fov).toBe(90)
    expect(view(steady)).toEqual({ x: p.x, y, z: p.z, yaw: p.yaw, pitch: p.pitch, breath: 0, fov: 70 })
    if (i === 239) {
      expect(view().breath).not.toBe(0)
      expect(view().y).toBe(y)
      expect(view(dynamic).fov).toBe(70)
    }
  }
  expect(peak).toBeGreaterThan(0.008)
  expect(peak).toBeLessThanOrEqual(cameraMotion.bob)
  expect(dip).toBeGreaterThan(0.022)
  expect(dip).toBeLessThanOrEqual(cameraMotion.landingDepth)
  expect(sway).toBeGreaterThan(0.004)
  expect(sway).toBeLessThanOrEqual(cameraMotion.sway)
  expect(widest).toBeCloseTo(72, 3)
})

it('P05–07 softens steps, fits under a low lintel, clears all state on reset', () => {
  const motion = new EyeMotion(), line = new Fishing()
  const p = homePose()
  const high = { ...p, lift: player.maxStep }
  const low = { ...p, surface: { ...p.surface, ceiling: player.height } }
  motion.step(p, high, dt, false)
  const base = player.eye + land.level
  const raised = motion.frame(p, high, 1, idle, 1, normal, line, 0, false).y
  expect(raised).toBeGreaterThan(base)
  expect(raised).toBeLessThan(base + player.maxStep)
  for (let i = 0; i < 45; i++) motion.step(high, high, dt, false)
  motion.step(high, low, dt, false)
  for (const alpha of [0, 0.25, 0.5, 1]) {
    const eye = motion.frame(high, low, alpha, idle, 1, normal, line, 0, false)
    expect(eye.y + cameraMotion.clearance).toBeLessThanOrEqual(land.level + low.surface.ceiling + 1e-9)
  }
  for (const aspect of [390/844, 16/9, 844/390, 5]) for (const fov of [65, 70, 90]) {
    const h = Math.tan(fov * Math.PI / 360)
    const corner = nearPlane(fov, aspect) * Math.hypot(1, h, aspect*h)
    expect(corner).toBeLessThanOrEqual(cameraMotion.clearance + 1e-9)
    expect(corner + player.run * dt + cameraMotion.sway).toBeLessThan(player.radius)
  }
  motion.reset()
  expect(motion.frame(p, p, 0.4, idle, 1, normal, line, 5, false))
    .toEqual({ x: 0, y: base, z: 0, pitch: player.initialPitch, yaw: 0, fov: 70, breath: 0 })
})

it('P03, C01–05 leave picks, cast and float guide independent of render motion and Assist', () => {
  const motion = new EyeMotion(), line = new Fishing()
  const porch = { ...homePose(), yaw: -0.612 }
  const dock = { ...homePose(), z: -18.2 }
  const target = targetAt(porch)
  expect(target?.label).toBe('Đèn hiên')
  const point = arc(dock, 25, 0.45)
  expect(clearCast(dock, 25)).toBe(true)
  for (const p of [porch, dock]) {
    const copy = structuredClone(p)
    motion.step(p, { ...p, vx: player.run, stride: 0.5 }, dt, false)
    for (const options of [normal, dynamic, steady]) {
      motion.frame(p, p, 0.5, idle, 1, options, line, 1, false)
      expect(p).toEqual(copy)
      expect(targetAt(porch)).toBe(target)
      expect(arc(dock, 25, 0.45)).toEqual(point)
      expect(clearCast(dock, 25)).toBe(true)
    }
  }
  line.phase = 'Bite'
  line.distance = 8
  line.origin = dock
  const p = { ...dock, yaw: 1, pitch: 1 }
  guideAim(p, line)
  expect(p.yaw).toBe(0.23)
  expect(p.pitch).toBeCloseTo(1 + (-Math.atan2(1.87, 8) + 0.13 - 1) * 0.16, 10)
  const look = { lookX: 100, lookY: 200 }
  expect(motion.frame(p, p, 1, look, 1, dynamic, line, 1, false).pitch).not.toBe(p.pitch)
  expect(motion.frame(p, p, 1, look, 1, steady, line, 1, false)).toEqual({
    x: p.x, z: p.z, y: land.level + player.eye, fov: 70, breath: 0, yaw: p.yaw, pitch: p.pitch,
  })
  expect(line.assist).toBe(false)
})

afterEach(() => vi.unstubAllGlobals())

it('loads legacy v1, respects steady and rejects invalid FOV or stale settings without overwriting', () => {
  const data = { sensitivity: 1.4, steady: true, assist: false }
  const saved = { schemaVersion: 1, revision: 3, savedAt: 1, data }
  const values = new Map([[String(storage.settings), JSON.stringify(saved)]])
  vi.stubGlobal('localStorage', { getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value) })
  expect(loadSettings()).toMatchObject({ ...data, fov: 70, dynamicFov: false, available: true })
  expect(saveSettings(1.4, false, true, 3, { fov: 65, dynamicFov: true })).toBe(true)
  expect(saveSettings(1, false, false, 3)).toBe(false)
  expect(saveSettings(1, false, false, 4, { fov: 91 })).toBe(false)
  expect(loadSettings()).toMatchObject({ ...data, fov: 65, dynamicFov: true, revision: 4 })
  const broken = JSON.stringify({ ...saved, data: { ...data, fov: 64 } })
  values.set(storage.settings, broken)
  expect(loadSettings()).toMatchObject({ available: false, fov: 70 })
  expect(saveSettings(1)).toBe(false)
  expect(values.get(storage.settings)).toBe(broken)
})

it('VA-08C older settings enable wake by default, preserve off and reject invalid wake',()=>{
  let value = JSON.stringify({schemaVersion:1,revision:1,savedAt:1,data:{sensitivity:1}})
  vi.stubGlobal('localStorage',{getItem:()=>value,setItem:(_:string,v:string)=>{value=v}})
  expect(loadSettings().wake).toBe(true)
  expect(saveSettings(1,false,false,1,{wake:false})).toBe(true)
  expect(saveSettings(1,true,true,2)).toBe(true)
  expect(loadSettings()).toMatchObject({wake:false,steady:true})
  value=value.replace('"wake":false','"wake":0')
  expect(loadSettings().available).toBe(false)
  expect(saveSettings(1)).toBe(false)
})

it('10.1 separates legacy steady, OS preference, camera motion and independent effects',()=>{
  let value = JSON.stringify({schemaVersion:1,revision:1,savedAt:1,data:{sensitivity:1,steady:true}})
  vi.stubGlobal('localStorage',{getItem:()=>value,setItem:(_:string,v:string)=>{value=v}})
  const before = value
  expect(loadSettings().reduction).toBe('on')
  expect(value).toBe(before)
  expect(saveSettings(1,false,false,1,{reduction:'off',cameraStill:true,wake:true,hearth:true,dynamicFov:true})).toBe(true)
  const prefs=loadSettings()
  expect(prefs).toMatchObject({wake:true,dynamicFov:true,cameraStill:true})
  expect(appliedMotion(prefs,true)).toEqual({global:false,camera:true,nature:false,hearth:false,hands:false})
  expect(appliedMotion({...prefs,reduction:'system'},true)).toEqual({global:true,camera:true,nature:true,hearth:true,hands:true})
  expect(appliedMotion({...prefs,cameraStill:false,hands:false},true)).toEqual({global:false,camera:false,nature:false,hearth:false,hands:true})
  const motion = new EyeMotion(), line = new Fishing()
  let p=homePose()
  for(let i=0;i<45;i++){
    const previous=p
    p=move(p,{...idle,forward:1,run:true},dt,1)
    motion.step(previous,p,dt,false)
  }
  const eye=motion.frame(p,p,1,idle,1,{...dynamic,reductions:{camera:true}},line,1,false)
  expect(eye.fov).toBeGreaterThan(70)
  expect(eye.y).toBeCloseTo(land.level+player.eye+p.lift,5)
})

it('UI-02 preserves every group and legacy override independently of the system preference', () => {
  for (const steady of [true,false,undefined]) {
    let value = JSON.stringify({schemaVersion:1,revision:1,savedAt:1,data:{sensitivity:1,steady}})
    vi.stubGlobal('localStorage',{getItem:()=>value,setItem:(_:string,v:string)=>{value=v}})
    const initial = loadSettings()
    expect(initial.reduction).toBe(steady === undefined ? 'system' : steady ? 'on' : 'off')
    expect(initial.legacy).toBe(steady !== undefined)
    for (const reduction of ['system','on','off'] as const) {
      for (const system of [false,true]) {
        const global = reduction === 'system' ? system : reduction === 'on'
        const prefs = {...initial,reduction,hearth:false,cameraStill:false,hands:true,nature:false}
        expect(saveSettings(1,false,global,loadSettings().revision,prefs)).toBe(true)
        expect(appliedMotion(loadSettings(),system)).toEqual({global,camera:global,nature:true,hearth:true,hands:global})
        expect(loadSettings()).toMatchObject({legacy:false,wake:true,hearth:false,nature:false,hands:true,reduction})
      }
    }
  }
})

it('UI-05 keeps v1 device vibration independent of camera, audio and stale writes',()=>{
  let raw=JSON.stringify({schemaVersion:1,revision:2,savedAt:1,data:{sensitivity:1}})
  vi.stubGlobal('localStorage',{getItem:()=>raw,setItem:(_:string,v:string)=>{raw=v}})
  expect(loadSettings().haptics).toBe(true)
  expect(saveSettings(1,true,false,2,{haptics:false,cameraStill:true})).toBe(true)
  expect(saveSettings(1,false,false,2,{haptics:true})).toBe(false)
  expect(saveSettings(1,true,false,3,{cameraStill:false})).toBe(true)
  expect(loadSettings()).toMatchObject({haptics:false,assist:true,cameraStill:false,audio:{muted:false}})
  raw=raw.replace('"haptics":false','"haptics":1')
  expect(loadSettings().available).toBe(false)
  expect(saveSettings(1)).toBe(false)
})

it('PF-04 reads legacy settings as Auto and preserves manual through unrelated edits', () => {
  let raw = JSON.stringify({schemaVersion:1,revision:2,savedAt:1,data:{sensitivity:1.3}})
  vi.stubGlobal('localStorage',{getItem:()=>raw,setItem:(_:string,v:string)=>{raw=v}})
  expect(loadSettings().quality).toBe('auto')
  expect(saveSettings(1.3,false,false,2,{quality:'high'})).toBe(true)
  expect(saveSettings(1.3,false,false,3,{wake:false})).toBe(true)
  expect(saveSettings(1.3,false,false,3,{quality:'low'})).toBe(false)
  expect(loadSettings()).toMatchObject({quality:'high',sensitivity:1.3,wake:false})
  raw = raw.replace('"high"','"ultra"')
  expect(loadSettings().available).toBe(false)
  expect(saveSettings(1)).toBe(false)
})
