import { afterEach, expect, it, vi } from 'vitest'
import { Radio, playlist, radioField } from '../../src/audio/radio'
import { defaultMix, Mixer } from '../../src/audio/mixer'
import { radioBody, windowTea } from '../../src/world/fixtures'
import { Input } from '../../src/input/input'
import { FarmSession } from '../../src/farm/session'
import { Interaction } from '../../src/world/interaction'
import { bedExit } from '../../src/world/wake'
import { groundAt } from '../../src/world/ground'
import { homePose, move } from '../../src/core/preview'
import { bodies, land, player } from '../../src/world/layout'
import { targetAt, walkable } from '../../src/world/navigation'
import { furniture } from '../../src/render/fixtures'
import { Mesh, PerspectiveCamera, Scene, Vector3, type WebGLRenderer } from 'three'
import { focusMark } from '../../src/render/focus'
import { WindowView } from '../../src/render/windowView'
import { picture, radioPosition, teacup } from '../../src/world/cabin'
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
  const seat={x:-.65,z:3.64,yaw:0}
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
    expect(initial.x).toBeCloseTo(-.65)
    expect(initial.pitch).toBeCloseTo(-.046)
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
  const view=new WindowView()
  for(const x of [-2.2,-.6]) {
    const entry={...homePose(),x,z:4.1,yaw:-.15,pitch:-.69,surface:groundAt(x,4.1)}
    const pose={...entry}
    const sample=(steady=false)=>{
      const eye={...pose,y:land.level+player.eye,fov:player.fov}
      const sit=f.view(eye,steady)
      if (sit) view.frameSeat(eye,sit)
      return eye
    }
    const start=sample()
    f.use(seat,pose,[],1)
    expect(sample()).toEqual(start)
    const end=sample(true)
    expect(end.z).toBeGreaterThan(seat.z-seat.d/2)
    expect(end.z).toBeLessThan(seat.z+seat.d/2)
    expect(end.y-land.level).toBeCloseTo(1.32)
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
    pose.pitch=-1.42
    pose.yaw+=.35
    f.step(1/60,1,pose,[],true)
    const down=sample()
    expect(down.pitch).toBeLessThan(-1.25)
    expect(down.z).toBe(end.z)
    expect(down.x).toBe(end.x)
    f.leave(pose)
    expect(sample()).toEqual(down)
    f.step(.5,1,pose,[],true)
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

it.each([[390,844],[360,800]])('11.7 window lens keeps the case, knobs and tea inside the default %ix%i seat',(w,h)=>{
  const f=new FarmSession(()=>{}).fixtures
  const pose={...homePose(),x:-1.34,z:4.26,yaw:0,pitch:-.57}
  f.use(bodies.find(b=>b.id==='window-seat')!,pose,[],1)
  const view=new WindowView()
  for(const fov of [65,player.fov,90]) {
    const eye={...pose,y:land.level+player.eye,fov}
    f.view(eye,true)
    view.frameSeat(eye,1,w/h)
    expect(eye.x).toBeCloseTo(-.65)
    expect(eye.y-land.level).toBeCloseTo(1.32)
    expect(eye.z).toBeCloseTo(2.84)
    expect(eye.fov).toBeLessThanOrEqual(90)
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
    const {x,z,base,yaw}=radioPosition
    const up=new Vector3(0,1,0), origin=new Vector3(x,land.level+base,z)
    // Actual rotated case including feet, plus the protruding control faces.
    for(const side of [-1,1]) for(const top of [0,.415]) for(const depth of [-.127,.127])
      visible(new Vector3(side*.32,top,depth).applyAxisAngle(up,yaw).add(origin))
    for(let i=0;i<32;i++){
      const c=Math.cos(i*Math.PI/16), s=Math.sin(i*Math.PI/16)
      for(const knob of [.056,.218])
        visible(new Vector3(knob+.046*c,.148+.046*s,.187).applyAxisAngle(up,yaw).add(origin))
      for(const [radius,y] of [[.12,.022],[.085,.162]] as const)
        visible(new Vector3(teacup.x+radius*c,land.level+teacup.base+y,teacup.z+radius*s))
    }
    visible(new Vector3(teacup.x+.12,land.level+teacup.base+.094,teacup.z))
  }
})

it('11.7 window lens eases rotation without losing pan, moving the seat or drifting on return',()=>{
  const view=new WindowView()
  const eye={yaw:.17,pitch:-.12,fov:player.fov}
  const frame=(aspect:number,dt=1/60,amount=1)=>{
    const next={...eye}
    view.frameSeat(next,amount,aspect,dt)
    return next
  }
  const normal=frame(1366/768)
  expect(normal).toEqual({yaw:eye.yaw-.29,pitch:eye.pitch-.35,fov:eye.fov+18})
  expect(frame(844/390)).toEqual(normal)
  let prev=normal
  for(const aspect of [390/844,844/390,360/800,800/360]){
    for(let i=0;i<28;i++){
      const next=frame(aspect,i===0 ? 1 : 1/60)
      expect(Math.abs(next.yaw-prev.yaw)).toBeLessThan(.092)
      expect(Math.abs(next.pitch-prev.pitch)).toBeLessThan(.011)
      expect(Math.abs(next.fov-prev.fov)).toBeLessThan(.26)
      prev=next
    }
    if(aspect>1) expect(prev).toEqual(normal)
    else expect(prev.yaw).toBeCloseTo(normal.yaw-.73)
  }
  expect(frame(360/800,1/60,0)).toEqual(eye)
  expect(frame(360/800).yaw).toBeCloseTo(normal.yaw-.73)
})

it.each([[1366,768],[844,390],[390,844]])('11.7 window lens frames water, radio and tea at %ix%i',(w,h)=>{
  const f=new FarmSession(()=>{}).fixtures
  const pose={...homePose(),x:-1.34,z:4.26,yaw:0,pitch:-.244}
  f.use(bodies.find(b=>b.id==='window-seat')!,pose,[],1)
  const head={...pose,y:land.level+player.eye}
  f.view(head,true)
  const eye=new PerspectiveCamera(player.fov,w/h,.04,420)
  eye.position.set(head.x,head.y,head.z)
  eye.rotation.set(head.pitch,head.yaw,0,'YXZ')
  const view=new WindowView()
  const lake=view.prepare(eye,true)
  lake.updateMatrixWorld()
  const near=(x:number,y:number,z:number)=>new Vector3(x,land.level+y,z).project(view.room)
  expect(near(0,1,picture.z).z).toBeLessThan(1)
  expect(near(0,1,0).z).toBeGreaterThan(1) // porch is beyond the pane
  for(const {x,z,base} of [radioPosition,teacup]) {
    const item=near(x,base,z)
    expect(item.x).toBeGreaterThan(0)
    expect(item.x).toBeLessThan(1)
    expect(item.y).toBeGreaterThan(-1)
    expect(item.y).toBeLessThan(0)
  }
  // Include the front right edge of the raised case, not just its base.
  const {x,z,base,yaw:turn}=radioPosition
  const corner=near(x+.32*Math.cos(turn)+.127*Math.sin(turn),base+.415,
    z-.32*Math.sin(turn)+.127*Math.cos(turn))
  expect(corner.x).toBeLessThan(.98)
  expect(corner.y).toBeGreaterThan(-1)
  const far=new Vector3(-2.3,0,-50), close=new Vector3(-2.3,0,-16)
  const span=(camera:PerspectiveCamera)=>far.clone().project(camera).y-close.clone().project(camera).y
  eye.updateMatrixWorld()
  expect(span(lake)).toBeGreaterThan(4*span(eye))
  expect(new Vector3(-1.35,land.level,land.dockEnd).project(lake).x).toBeGreaterThan(0)
  eye.rotation.y+=.32
  const yaw=lake.rotation.y
  expect(view.prepare(eye,true).rotation.y-yaw).toBeCloseTo(.32)
  expect(view.prepare(eye,false)).toBe(eye)
})

it('11.7 window lens updates the scene once per frame including the reflected view',()=>{
  const view=new WindowView(), eye=new PerspectiveCamera(), scene=new Scene()
  const update=vi.spyOn(scene,'updateMatrixWorld')
  const gl={autoClear:true,clearDepth:vi.fn(),render:()=>{
    if (scene.matrixWorldAutoUpdate) scene.updateMatrixWorld()
  }} as unknown as WebGLRenderer
  eye.position.z=3.64
  for (const seated of [false,true]) for (const mirrored of [false,true]) {
    update.mockClear()
    view.prepare(eye,seated)
    if (mirrored) gl.render(scene,eye)
    view.draw(gl,scene,eye,mirrored)
    expect(update).toHaveBeenCalledOnce()
    expect(scene.matrixWorldAutoUpdate).toBe(true)
  }
})

it('11.7 window lens restores renderer state even if the foreground pass fails',()=>{
  const view=new WindowView(), eye=new PerspectiveCamera(), scene=new Scene()
  const gl={autoClear:true,clearDepth:vi.fn(),render:vi.fn()} as unknown as WebGLRenderer
  eye.position.z=3.64
  view.prepare(eye,true)
  vi.mocked(gl.render).mockImplementationOnce(()=>{}).mockImplementationOnce(()=>{throw Error('lost')})
  expect(()=>view.draw(gl,scene,eye)).toThrow('lost')
  expect(gl.autoClear).toBe(true)
  expect(scene.matrixWorldAutoUpdate).toBe(true)
  expect(gl.clearDepth).toHaveBeenCalledOnce()
  view.prepare(eye,false)
  view.draw(gl,scene,eye)
  expect(gl.render).toHaveBeenLastCalledWith(scene,eye)
  expect(gl.render).toHaveBeenCalledTimes(3)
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
  expect(lamp).toBeDefined()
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
  walk(-1.29,4.14)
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
