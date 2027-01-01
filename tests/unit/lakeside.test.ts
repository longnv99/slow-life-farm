import { afterEach, expect, it, vi } from 'vitest'
import { Radio, playlist, radioField } from '../../src/audio/radio'
import { defaultMix, Mixer } from '../../src/audio/mixer'
import { radioBody, serving, windowTea } from '../../src/world/fixtures'
import { Input } from '../../src/input/input'
import { FarmSession } from '../../src/farm/session'
import { Interaction } from '../../src/world/interaction'
import { bedExit } from '../../src/world/wake'
import { groundAt } from '../../src/world/ground'
import { homePose, move } from '../../src/core/preview'
import { bodies, land, player } from '../../src/world/layout'
import { gap, targetAt, walkable } from '../../src/world/navigation'
import { furniture } from '../../src/render/fixtures'
import { Box3, DataTexture, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, Vector3, type WebGLRenderer } from 'three'
import { focusMark } from '../../src/render/focus'
import { drawScene } from '../../src/render/graphics'
import { bedside, picture, radioPosition, teacup, seatHeading, windowEye, windowTray } from '../../src/world/cabin'
import { appliedMotion } from '../../src/persistence/settings'

const pair = ['a','b'].map(id=>({id,title:id,src:'/music/'+id+'.wav'}))
afterEach(()=>{
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.useRealTimers()
})
function graph() {
  const param=()=>({value:0,cancelScheduledValues:vi.fn(),setTargetAtTime:vi.fn()})
  const node=()=>({gain:param(),frequency:param(),pan:param(),context:{currentTime:1},
    connect:(next:unknown)=>next,disconnect:vi.fn()})
  const ctx={
    currentTime:1,createGain:node,createMediaElementSource:vi.fn(node),
    createStereoPanner:node,createBiquadFilter:node,
  }
  const bus=new Mixer(ctx as unknown as AudioContext,defaultMix)
  Object.assign(bus.master,{context:ctx})
  return {ctx,bus}
}
function fixture(entries:unknown=pair) {
  const {bus,ctx}=graph()
  const memory=new Map<string,string>()
  const audio={src:'',getAttribute:()=>audio.src,play:vi.fn(async()=>{}),pause:vi.fn(),load:vi.fn(),
    removeAttribute:vi.fn(),duration:30,currentTime:0,ended:false,error:false,
    onended:()=>{},onerror:()=>{},ondurationchange:()=>{}}
  vi.stubGlobal('Audio',class {constructor(){return audio}})
  vi.stubGlobal('localStorage',{setItem:(k:string,v:string)=>memory.set(k,v),getItem:(k:string)=>memory.get(k)})
  vi.stubGlobal('fetch',vi.fn(async()=>({ok:true,json:async()=>entries})))
  const radio=new Radio(()=>bus)
  return {audio,radio,bus,ctx}
}

it('11.7 empty, corrupt, duplicate and external entries never start media',async()=>{
  expect(playlist([...pair,...pair,{id:'c',title:'c',src:'https://example.com/c'}])).toEqual(pair)
  for(const src of ['/music/../x','//elsewhere','/music/%2e%2e/x','/music/a?query','data:,x']) {
    expect(()=>playlist([{id:'c',title:'c',src}])).toThrow()
  }
  for(const list of [[],null,[{id:1}]]){
    const {radio,audio}=fixture(list)
    await radio.load()
    radio.toggle()
    expect(radio.snapshot().status).toBe(list && !list.length?'ready':'error')
    expect(audio.play).not.toHaveBeenCalled()
    radio.dispose()
  }
})

it('11.7 transport, error without retry, repeat, shuffle, seek and one stream',async()=>{
  const {radio,ctx,audio}=fixture()
  await radio.load()
  radio.play()
  audio.ondurationchange()
  radio.seek(11)
  expect(audio.currentTime).toBe(11)
  radio.seek(45)
  expect(audio.currentTime).toBe(30)
  radio.skip(1)
  radio.skip(-1)
  await Promise.resolve()
  expect(radio.snapshot()).toMatchObject({playing:true,index:0})
  radio.shuffle()
  radio.skip(1)
  expect(radio.snapshot().index).toBe(1)
  radio.skip(-1)
  radio.shuffle()
  radio.repeat()
  radio.play(1)
  await Promise.resolve()
  audio.ended=true
  audio.onended()
  expect(radio.snapshot().index).toBe(0)
  radio.repeat()
  await Promise.resolve()
  audio.onended()
  expect(radio.snapshot().index).toBe(0)
  audio.error=true
  const calls=audio.play.mock.calls.length
  audio.onerror()
  audio.onended()
  await Promise.resolve()
  expect(radio.snapshot()).toMatchObject({playing:false,failed:true,pending:false})
  expect(audio.play).toHaveBeenCalledTimes(calls)
  expect(ctx.createMediaElementSource).toHaveBeenCalledTimes(1)
  radio.dispose()
  expect(audio.load).toHaveBeenCalledOnce()
})

it.each([1,2,6])('11.7 shuffle with repeat off stops after %i distinct tracks',async count=>{
  const entries=Array.from({length:count},(_,i)=>({id:String(i),title:String(i),src:'/music/'+i+'.wav'}))
  const {radio,audio}=fixture(entries)
  await radio.load()
  // Even a constant RNG must not strand a track or cause an endless loop.
  vi.spyOn(Math,'random').mockReturnValue(0)
  radio.shuffle()
  radio.play(count-1)
  const visited=new Set<number>()
  for (let i=0;i<count;i++) {
    await Promise.resolve()
    expect(radio.snapshot().playing).toBe(true)
    visited.add(radio.snapshot().index)
    if (i===1) {
      radio.suspend()
      radio.resume()
      await Promise.resolve()
    }
    audio.ended=true
    audio.onended()
    audio.ended=false
  }
  await Promise.resolve()
  expect(visited.size).toBe(count)
  expect(audio.play).toHaveBeenCalledTimes(count+(count>1?1:0))
  expect(radio.snapshot()).toMatchObject({playing:false,pending:false,repeat:'off'})
  radio.dispose()
})

it('11.7 shuffle follows history, repeats one or all and stops when switched off',async()=>{
  const {radio,audio}=fixture([...pair,{id:'c',title:'c',src:'/music/c.wav'}])
  const end=async()=>{
    await Promise.resolve()
    audio.ended=true
    audio.onended()
    audio.ended=false
    await Promise.resolve()
  }
  await radio.load()
  radio.play()
  radio.shuffle()
  radio.skip(1)
  const second=radio.snapshot().index
  radio.skip(-1)
  expect(radio.snapshot().index).toBe(0)
  radio.skip(1)
  expect(radio.snapshot().index).toBe(second)
  radio.repeat() // all
  await end()
  const last=radio.snapshot().index
  expect(new Set([0,second,last]).size).toBe(3)
  await end()
  const first=radio.snapshot().index
  expect(first).not.toBe(last)
  radio.repeat() // one
  await end()
  expect(radio.snapshot()).toMatchObject({playing:true,index:first})
  radio.repeat() // off
  await end()
  await end()
  expect(radio.snapshot().playing).toBe(true)
  await end()
  expect(radio.snapshot().playing).toBe(false)
  radio.dispose()
})

it('11.7 master mute, music volume and selected ID survive reload without autoplay',async()=>{
  const {radio,bus,audio}=fixture()
  await radio.load()
  radio.volume(38)
  radio.play(1)
  await Promise.resolve()
  bus.apply({...defaultMix,muted:true})
  expect(bus.master.gain.setTargetAtTime).toHaveBeenLastCalledWith(0,1,.012)
  radio.suspend()
  expect(radio.snapshot().playing).toBe(false)
  radio.resume()
  await Promise.resolve()
  expect(radio.snapshot().playing).toBe(true)
  radio.dispose()
  const next=new Radio(()=>bus)
  await next.load()
  expect(next.snapshot()).toMatchObject({playing:false,index:1,volume:38})
  expect(audio.play).toHaveBeenCalledTimes(2)
})

it.each([15,30,60] as const)('11.7 wall-clock %i minute sleep, cancellation, suspension and ambient isolation',async minutes=>{
  vi.useFakeTimers()
  const {radio,bus,audio}=fixture()
  await radio.load()
  radio.play()
  await Promise.resolve()
  audio.ondurationchange()
  radio.seek(10)
  radio.sleep(minutes)
  radio.sleep(0)
  vi.advanceTimersByTime(minutes*60000)
  expect(radio.snapshot().playing).toBe(true)
  radio.sleep(minutes)
  vi.advanceTimersByTime(minutes*60000-1)
  expect(radio.snapshot().playing).toBe(true)
  if (minutes===60) radio.suspend()
  vi.advanceTimersByTime(1)
  radio.resume()
  expect(radio.snapshot()).toMatchObject({timer:0,playing:false,pending:false,elapsed:0})
  expect(bus.ambient.gain.setTargetAtTime).toHaveBeenCalledTimes(1)
})

it('11.7 world direction, distance and door filter follow the actual listener',()=>{
  const seat={...windowEye}
  const outside={...seat,z:1}
  expect(radioField(seat,0).pan).toBeGreaterThan(0)
  expect(radioField({...seat,yaw:Math.PI},0).pan).toBeLessThan(0)
  expect(radioField(outside,0).gain).toBeLessThan(radioField(outside,1).gain)
  expect(radioField(outside,0).cutoff).toBeLessThan(radioField(outside,1).cutoff)
  expect(radioField({...outside,z:-18},1).gain).toBeLessThan(.03)
})

it.each(['lostpointercapture','detached'])('11.7 touch seat survives %s after sitting, but not a cancelled press',loss=>{
  const input=new Input()
  input.aimId='window-seat'
  input.hold(1,true,()=>false)
  input.checkHolds()
  expect(input.sample().command).toBeUndefined()
  expect(input.interrupted).toBe(true)
  input.interrupted=false

  let captured=true
  input.hold(2,true,()=>captured)
  expect(input.sample()).toMatchObject({command:'act',aimId:'window-seat'})
  input.aimId='relax'
  captured=false
  if (loss==='lostpointercapture') input.abortHold(2)
  else input.checkHolds()
  expect(input.interrupted).toBe(false)
  expect(input.holding).toBe(false)
  expect(input.sample().command).toBeUndefined()
  input.send('stand')
  expect(input.sample().command).toBe('stand')
})

it('11.7 standing targets share a radio face visible from the aisle and left cushion',()=>{
  const {x,z,yaw,scale}=radioPosition
  expect(radioBody).toMatchObject({x,z,yaw})
  const front=new Vector3(Math.sin(yaw),0,Math.cos(yaw))
  expect(front.z).toBeGreaterThan(.25)
  expect(front.dot(new Vector3(windowEye.x-x,0,windowEye.z-z).normalize())).toBeGreaterThan(.85)

  // Check the case corners inside the 2 cm tray lip, including the feet below them.
  for (const u of [-.32,.32]) for (const v of [-.127,.127]) {
    const corner=new Vector3(u,0,v).multiplyScalar(scale).applyAxisAngle(new Vector3(0,1,0),yaw)
    expect(Math.abs(x+corner.x-windowTray.x)).toBeLessThan(windowTray.width/2-.02)
    expect(Math.abs(z+corner.z-windowTray.z)).toBeLessThan(windowTray.depth/2-.02)
  }
})

it('Cabin 14 unfolds the lap blanket within each seat, clear of the arm throw, pillows and table',()=>{
  const model=furniture(), f=new FarmSession(()=>{}).fixtures
  const sofa=bodies.find(b=>b.id==='sofa')!
  const blanket=model.group.getObjectByName('sofa blanket')!
  for(const side of [-1,1]) {
    const pose={...homePose(),x:sofa.x+side*.375,z:7.03}
    f.use(sofa,pose,[],1)
    let extent=0
    for(const amount of [.15,.4,.7,1]) {
      f.cover=f.lean=amount
      model.update(f)
      expect(blanket.visible).toBe(true)
      const {min,max}=new Box3().setFromObject(blanket)
      expect(Math.max(Math.abs(min.x-pose.x),Math.abs(max.x-pose.x))).toBeLessThan(.35)
      expect(min.z).toBeGreaterThan(5.543) // front edge of the outermost table plank
      expect(max.z).toBeLessThan(sofa.z+.06)
      expect(max.z-min.z).toBeGreaterThan(extent)
      extent=max.z-min.z
    }
    f.leave(pose,true)
    model.update(f)
    expect(blanket.visible).toBe(false)
  }
})

it('Cabin 14 changes all four weaves in place without dyeing denim or reuploading when idle',()=>{
  const model=furniture(), f=new FarmSession(()=>{}).fixtures
  const blanket=model.group.getObjectByName('sofa blanket')
  if (!(blanket instanceof Mesh) || !(blanket.material instanceof MeshStandardMaterial) ||
    !(blanket.material.map instanceof DataTexture)) throw Error('missing textile')
  const texture=blanket.material.map
  expect(model.legs.material.map).not.toBe(texture)
  const samples=new Set<string>()
  for(const fabric of [0,1,2,3,0]) {
    f.style.fabric=fabric
    model.update(f)
    const version=texture.version
    model.update(f)
    expect(texture.version).toBe(version)
    samples.add(texture.image.data!.slice(0,128).join(','))
  }
  expect(samples.size).toBe(4)
})

it('Cabin 14 keeps the folded quilt facing the same way around both palm contacts',()=>{
  const quilt=furniture().group.getObjectByName('bed quilt')
  if (!(quilt instanceof Mesh)) throw Error('missing quilt')
  const p=quilt.geometry.getAttribute('position'), indices=quilt.geometry.index!
  const {x,y,z}=bedside.hem
  const normals:number[]=[]
  for(let i=0;i<indices.count;i+=3) {
    const point=(j:number)=>new Vector3().fromBufferAttribute(p,indices.getX(i+j))
    const a=point(0), b=point(1), c=point(2)
    if ([a,b,c].some(v=>Math.hypot(Math.abs(v.x-bedside.lying.x)-(bedside.lying.x-x),v.y-y,v.z-z)<.001))
      normals.push(b.sub(a).cross(c.sub(a)).normalize().y)
  }
  expect(normals.length).toBeGreaterThan(6)
  expect(normals.every(n=>n*normals[0]!>.6)).toBe(true)
})

it('11.7 standing targets, both approaches, independent seat commands and ordinary bench',()=>{
  const open=vi.fn()
  const session=new FarmSession(()=>{},open)
  session.status='ready'
  const fixtures=session.fixtures
  const interact=new Interaction(session)
  const t=1/60
  const pose={...homePose(),x:0,z:4}
  for (const body of [radioBody,windowTea]) {
    pose.yaw=Math.atan2(pose.x-body.x,pose.z-body.z)
    pose.pitch=Math.atan2(body.base!+body.h/2-player.eye,Math.hypot(pose.x-body.x,pose.z-body.z))
    interact.update(pose,'act',t)
    if(body===radioBody) expect(open).toHaveBeenCalledWith('radio')
    else expect(fixtures.drink?.kind).toBe('tea')
    fixtures.cancel()
  }
  const clock=session.farm.farmClock
  for(const x of [-2.2,-.6]) {
    Object.assign(pose,{x,yaw:0,pitch:Math.atan2(-1.17,1.45)})
    expect(walkable(x,pose.z,session.obstacles)).toBe(true)
    expect(targetAt(pose,session.targets())?.id).toBe('window-seat')
    interact.update(pose,'act',t)
    interact.update(pose,'act',t)
    expect(interact.aimId).toBe('relax')
    interact.update(pose,'tea',t)
    expect(fixtures.drink?.table).toBe(windowTea)
    const initial={...pose,y:player.eye}
    fixtures.view(initial,true)
    expect(initial.x).toBeCloseTo(windowEye.x)
    expect(initial.pitch).toBeCloseTo(windowEye.pitch)
    for(let i=0;i<180;i++) session.step(t,i%60===0,'normal',pose)
    expect(fixtures.drink).toBeUndefined()
    expect(fixtures.relaxing).toBe(true)
    interact.update(pose,'stand',t)
    fixtures.step(.5,1,pose,[],true)
    expect(fixtures.rest).toBeUndefined()
    expect(pose.x).toBe(x)
  }
  expect(session.farm.farmClock).toBeGreaterThan(clock)
  fixtures.use(bodies.find(b=>b.id==='porch-seat')!,pose,[],1)
  interact.update(pose,'act',t)
  expect(fixtures.rest?.leaving).toBe(true)
  expect(session.farm).not.toHaveProperty('radio')
})

it('11.7 window lens approaches before lowering, looks down over the cushion and reverses on stand',()=>{
  const seat=bodies.find(b=>b.id==='window-seat')!
  const f=new FarmSession(()=>{}).fixtures
  for(const x of [-2.2,-.6]) {
    const entry={...homePose(),x,z:4.1,yaw:-.15,pitch:-.69,surface:groundAt(x,4.1)}
    const pose={...entry}
    const sample=(steady=false)=>{
      const eye={...pose,y:land.level+player.eye,fov:player.fov}
      f.view(eye,steady)
      return eye
    }
    const start=sample()
    f.use(seat,pose,[],1)
    expect(sample()).toEqual(start)
    const end=sample(true)
    expect(end.z).toBeGreaterThan(seat.z-seat.d/2)
    expect(end.z).toBeLessThan(seat.z+seat.d/2)
    expect(end.y-land.level).toBeCloseTo(windowEye.y)
    expect((end.x-seat.x)/seat.w+.5).toBeCloseTo(.3,1)
    expect(end.z-picture.z).toBeLessThan(.45)
    const turn=(end.yaw-seatHeading)*180/Math.PI
    expect(turn).toBeGreaterThanOrEqual(35)
    expect(turn).toBeLessThanOrEqual(40)
    expect(end.fov).toBe(player.fov)
    let prev=start
    for(let i=0;i<46;i++) {
      f.step(1/60,1,pose,[],true)
      const eye=sample()
      if (i===5) {
        expect(eye.z).toBeLessThan(start.z)
        expect(eye.y).toBe(start.y)
      }
      expect(eye.z).toBeLessThanOrEqual(prev.z)
      expect(eye.y).toBeLessThanOrEqual(prev.y)
      expect(Math.abs(eye.pitch-prev.pitch)).toBeLessThan(.05)
      prev=eye
    }
    expect(prev).toEqual(end)
    expect(prev.x).toBeCloseTo(windowEye.x)
    pose.pitch=-1.42
    pose.yaw+=.35
    f.step(1/60,1,pose,[],true)
    const down=sample()
    expect(down.pitch).toBeLessThan(-1.25)
    expect(down.z).toBe(end.z)
    expect(down.x).toBe(end.x)
    f.leave(pose)
    expect(sample()).toEqual(down)
    prev=down
    for(let i=0;i<30;i++) {
      f.step(1/60,1,pose,[],true)
      const eye=sample()
      expect(eye.z).toBeGreaterThanOrEqual(prev.z)
      expect(eye.y).toBeGreaterThanOrEqual(prev.y)
      expect(Math.abs(eye.pitch-prev.pitch)).toBeLessThan(.05)
      prev=eye
    }
    expect(sample()).toEqual(start)
  }
})

it('11.7 first radio focus warms the actual frame and restores culling even if the draw fails',()=>{
  const mark=focusMark(), items=furniture().windowTurn
  const frame=mark.group.children[0] as Mesh
  const before=items.map(m=>m.frustumCulled)
  const range={...frame.geometry.drawRange}
  expect(()=>mark.primeWindow(items,()=>{
    expect(items.every(m=>!m.frustumCulled)).toBe(true)
    expect(mark.group.visible && frame.visible).toBe(true)
    expect(frame.geometry.drawRange.count).toBe(0)
    throw Error('lost')
  })).toThrow('lost')
  expect(mark.group.visible).toBe(false)
  expect(items.map(m=>m.frustumCulled)).toEqual(before)
  expect(frame.geometry.drawRange).toEqual(range)
  mark.update(radioBody,{x:-.84,z:4.15})
  mark.primeWindow(items,()=>expect(frame.geometry.drawRange).toEqual(range))
  expect(mark.group.visible && frame.visible).toBe(true)
})

it.each([[1366,768],[844,390],[390,844],[360,800]])('11.7 window lens keeps case, knobs and tea in frame on turning to the radio at %ix%i',(w,h)=>{
  const f=new FarmSession(()=>{}).fixtures
  const pose={...homePose(),x:-1.34,z:4.26,yaw:0,pitch:-.57}
  f.use(bodies.find(b=>b.id==='window-seat')!,pose,[],1)
  for(const fov of [65,player.fov,90]) {
    const eye={...pose,y:land.level+player.eye,fov,yaw:pose.yaw-.957,pitch:-.29}
    f.view(eye,true)
    expect(eye.x).toBeCloseTo(windowEye.x)
    expect(eye.y-land.level).toBeCloseTo(windowEye.y)
    expect(eye.z).toBeCloseTo(windowEye.z)
    expect(eye.fov).toBe(fov)
    const camera=new PerspectiveCamera(eye.fov,w/h,.04,420)
    camera.position.set(eye.x,eye.y,eye.z)
    camera.rotation.set(eye.pitch,eye.yaw,0,'YXZ')
    camera.updateMatrixWorld()
    const visible=(point:Vector3)=>{
      const p=point.project(camera)
      expect(Math.abs(p.x)).toBeLessThan(.92)
      expect(Math.abs(p.y)).toBeLessThan(.8) // clear both HUD rows
      expect(Math.abs(p.z)).toBeLessThan(1)
    }
    const {x,z,base,yaw,scale}=radioPosition
    const up=new Vector3(0,1,0), origin=new Vector3(x,land.level+base,z)
    // Actual rotated case including feet, plus the protruding control faces.
    for(const side of [-1,1]) for(const top of [0,.415]) for(const depth of [-.127,.127])
      visible(new Vector3(side*.32,top,depth).multiplyScalar(scale).applyAxisAngle(up,yaw).add(origin))
    for(let i=0;i<32;i++){
      const c=Math.cos(i*Math.PI/16), s=Math.sin(i*Math.PI/16)
      for(const knob of [.056,.218])
        visible(new Vector3(knob+.046*c,.148+.046*s,.187).multiplyScalar(scale).applyAxisAngle(up,yaw).add(origin))
      for(const [radius,y] of [[.12,.022],[.085,.162]] as const)
        visible(new Vector3(teacup.x+radius*c,land.level+teacup.base+y,teacup.z+radius*s))
    }
    visible(new Vector3(teacup.x,land.level+teacup.base+.094,teacup.z+.12))
  }
})

it('11.7 window lens looks past the porch to the real dock, above the jeans, then down onto both knees',()=>{
  const scene=furniture(), f=new FarmSession(()=>{}).fixtures
  const legs=scene.legs
  expect(legs.visible).toBe(false)
  scene.update(f,undefined,false,1,false,false,false,1)
  expect(legs.visible).toBe(true)
  const {x,y,z,yaw,pitch}=windowEye
  const camera=new PerspectiveCamera(player.fov,1366/768,.04,420)
  camera.position.set(x,y,z)
  camera.rotation.set(pitch,yaw,0,'YXZ')
  camera.updateMatrixWorld()
  const dock=new Vector3(0,0,land.dockEnd).project(camera)
  expect(dock.x).toBeGreaterThan(-1)
  expect(dock.x).toBeLessThan(0)
  expect(Math.abs(dock.y)).toBeLessThan(1)
  const radio=new Vector3(radioPosition.x,radioPosition.base+.2,radioPosition.z-.18).project(camera)
  expect(radio.x).toBeGreaterThan(.4)
  expect(radio.x).toBeLessThan(1)
  expect(Math.abs(radio.y)).toBeLessThan(1)
  const p=legs.geometry.getAttribute('position'), point=new Vector3()
  let highest=-Infinity
  for(let i=0;i<p.count;i++) {
    point.fromBufferAttribute(p,i)
    expect(point.z).toBeGreaterThan(picture.z+.14)
    expect(point.x).toBeLessThan(windowTray.x-windowTray.width/2)
    point.project(camera)
    if (point.z<1 && Math.abs(point.x)<1) highest=Math.max(highest,point.y)
  }
  expect(highest).toBeLessThan(-1)
  camera.rotation.set(-1.16,yaw-.55,0,'YXZ')
  camera.updateMatrixWorld()
  for (const side of [-1,1]) {
    const knee=new Vector3(x+.4,.91,z-.01+side*.12).project(camera)
    expect(Math.abs(knee.x)).toBeLessThan(1)
    expect(Math.abs(knee.y)).toBeLessThan(1)
  }
  scene.update(f)
  expect(legs.visible).toBe(false)
})

it('11.7 window lens keeps the lap under the eye, then clears the seat before stepping back',()=>{
  const f=new FarmSession(()=>{}).fixtures, model=furniture(), camera=new PerspectiveCamera()
  const pose={...homePose(),x:-2.16,z:4.15,pitch:-.57,yaw:0}
  f.use(bodies.find(b=>b.id==='window-seat')!,pose,[],1)
  f.step(1,1,pose,[],true)
  pose.pitch=-1.3
  pose.yaw-=.58
  f.leave(pose)
  let visible=0
  for(let i=0;i<30;i++) {
    const eye={...pose,y:land.level+player.eye}
    const load=f.view(eye,false)
    camera.position.set(eye.x,eye.y,eye.z)
    model.update(f,camera,false,1,false,false,false,load)
    if (model.legs.visible) {
      visible++
      expect(model.legs.position.z+windowEye.z).toBeCloseTo(eye.z)
      expect(eye.z).toBeLessThan(2.9)
    }
    f.step(1/60,1,pose,[],true)
  }
  expect(visible).toBeGreaterThan(5)
  expect(model.legs.visible).toBe(false)
  expect(f.rest).toBeUndefined()
})

it('11.7 window lens draws once and reuses only the transforms of the water reflection',()=>{
  const eye=new PerspectiveCamera(), scene=new Scene()
  const update=vi.spyOn(scene,'updateMatrixWorld')
  const gl={render:vi.fn(()=>{
    if (scene.matrixWorldAutoUpdate) scene.updateMatrixWorld()
  })} as unknown as WebGLRenderer
  for (const mirrored of [false,true]) {
    update.mockClear()
    if (mirrored) scene.updateMatrixWorld()
    vi.mocked(gl.render).mockClear()
    drawScene(gl,scene,eye,mirrored)
    expect(gl.render).toHaveBeenCalledOnce()
    expect(gl.render).toHaveBeenCalledWith(scene,eye)
    expect(update).toHaveBeenCalledOnce()
    expect(scene.matrixWorldAutoUpdate).toBe(true)
  }
  vi.mocked(gl.render).mockImplementationOnce(()=>{throw Error('lost')})
  expect(()=>drawScene(gl,scene,eye,true)).toThrow('lost')
  expect(scene.matrixWorldAutoUpdate).toBe(true)
})

it('11.7 tea clears the glass and seated lap during lift and return, including reduced motion',()=>{
  const f=new FarmSession(()=>{}).fixtures, scene=furniture()
  const camera=new PerspectiveCamera()
  camera.position.set(windowEye.x,windowEye.y,windowEye.z)
  f.use(bodies.find(b=>b.id==='window-seat')!,homePose(),[],1)
  f.sip()
  const points=scene.legs.geometry.getAttribute('position')
  // Enclose the protruding knobs as well as the case in the rotated footprint.
  const receiver={...radioBody,d:2*.19*radioPosition.scale}
  let clearance=Infinity
  for (const yaw of [windowEye.yaw,0,-1.64,.59,-2.06]) for (const pitch of [-1.455,-1.15,-.155,.545]) {
    camera.rotation.set(pitch,yaw,0,'YXZ')
    for (let i=0;i<=36;i++) {
      f.drink!.elapsed=serving.lift+(serving.down-serving.lift)*i/36
      const cup=scene.update(f,camera,true,1,true,false,true,1)!.cup!.position
      expect(cup.z).toBeGreaterThan(picture.z+.14)
      expect(gap(cup.x,cup.z,receiver)).toBeGreaterThan(.14**2)
      for(let j=0;j<points.count;j++) {
        const dx=cup.x-points.getX(j), dz=cup.z-points.getZ(j)
        if (dx*dx+dz*dz<.083**2) clearance=Math.min(clearance,cup.y-points.getY(j))
      }
    }
  }
  expect(clearance).toBeGreaterThan(.01)
})

it('11.7 tea follows the cup and lamp follows playback under reduced motion',()=>{
  const session=new FarmSession(()=>{})
  const f=session.fixtures
  const scene=furniture()
  const camera=new PerspectiveCamera()
  camera.position.set(-.65,1.80,3.64)
  const motion=appliedMotion({reduction:'on',cameraStill:false,hearth:true,hands:true,nature:true},false)
  f.sip()
  f.drink!.elapsed=3.65
  const grip=scene.update(f,camera,motion.hands,0,motion.hearth,true,motion.nature)
  expect(grip?.cup?.position.z).toBeGreaterThan(2.6)
  const lamp=scene.group.getObjectByName('radio-dial')
  expect(lamp?.rotation.y).toBe(radioPosition.yaw)
  const intensity=()=> (lamp as import('three').Mesh<import('three').BufferGeometry,import('three').MeshStandardMaterial>).material.emissiveIntensity
  const on=intensity()
  scene.update(f,camera,true,0,true,false,true)
  expect(intensity()).toBeLessThan(on)
})

it('11.7 walk from bed, relax, leave through front door with the same playing stream',async()=>{
  const {radio,ctx}=fixture()
  const session=new FarmSession(()=>{})
  session.status='ready'
  const interaction=new Interaction(session)
  const start=bedExit(session.obstacles)!
  let pose={...homePose(),...start,surface:groundAt(start.x,start.z)}
  const dt=1/60
  let tick=0
  function step(right=0,forward=0) {
    pose=move(pose,{right,forward,run:false,jump:false,lookX:0,lookY:0,command:undefined},dt,1,session.obstacles)
    session.step(dt,++tick%60===0,'normal',pose)
    interaction.update(pose,undefined,dt)
  }
  function walk(x:number,z:number) {
    const horizontal=Math.abs(x-pose.x)>.1
    pose.yaw=0
    for (let i=0;i<180;i++) {
      const delta=horizontal?x-pose.x:pose.z-z
      if (Math.abs(delta)<.22) break
      if(horizontal) step(Math.sign(delta))
      else step(0,Math.sign(delta))
    }
    for(let i=0;i<12;i++)step()
    expect(Math.hypot(x-pose.x,z-pose.z)).toBeLessThan(.14)
  }
  walk(0,start.z)
  walk(0,4.14)
  walk(-2.12,4.14)
  pose.pitch=Math.atan2(.5-player.eye,pose.z-2.55)
  interaction.update(pose,'act',dt)
  expect(session.fixtures.relaxing).toBe(true)
  const before=session.farm.farmClock
  await radio.load()
  radio.play()
  await Promise.resolve()
  interaction.interrupt()
  interaction.update(pose,'tea',dt)
  for(let i=0;i<180;i++)step()
  expect(session.fixtures.drink).toBeUndefined()
  expect(session.farm.farmClock).toBeGreaterThan(before)
  interaction.update(pose,'stand',dt)
  for(let i=0;i<36;i++)step()
  expect(session.fixtures.rest).toBeUndefined()
  walk(2,4.14)
  pose.pitch=-.16
  interaction.update(pose,'act',dt)
  for(let i=0;i<65;i++)step()
  expect(session.fixtures.door.progress).toBe(1)
  walk(2,.6)
  expect(pose.surface.support).toBe('porch')
  expect(radio.snapshot().playing).toBe(true)
  expect(ctx.createMediaElementSource).toHaveBeenCalledOnce()
  radio.dispose()
})

it('Cabin direct uses the hand across the sill and restores the previous supply on exit',()=>{
  const session=new FarmSession(()=>{})
  session.status='ready'
  const interaction=new Interaction(session)
  const porch={...homePose(),x:2.18,z:.62,yaw:Math.PI,pitch:-.12}
  const indoors={...porch,z:3.8,yaw:0}
  interaction.update(porch,{supply:'carrot'},0)
  expect(interaction.target?.id).toBe('door')
  interaction.update(porch,'act',0)
  expect(session.fixtures.door.open).toBe(true)
  for (const command of [3,{supply:'lettuce'},'plot:water',0,'cancel'] as const) {
    interaction.update(indoors,command,0)
    expect(interaction.hud(indoors)).toMatchObject({inside:true,slot:0,supply:'carrot'})
  }
  interaction.update(porch,undefined,0)
  expect(interaction.hud(porch)).toMatchObject({inside:false,slot:2,supply:'carrot'})
  interaction.update(porch,5,0)
  interaction.update(indoors,undefined,0)
  expect(interaction.slot).toBe(0)
  interaction.update(porch,undefined,0)
  expect(interaction.slot).toBe(5)
})
