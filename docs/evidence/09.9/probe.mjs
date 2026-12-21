/* global process, console */
// Replay a valid short cast at the dock, outside WebGL. Use the solver and real fishing state machine.
import {createServer} from 'vite'
import {PerspectiveCamera} from 'three'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const v=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
const load=path=>v.ssrLoadModule('/src/'+path+'.ts')
try{
 const {furniture}=await load('render/fixtures')
 const {hands}=await load('render/hands')
 const {homePose}=await load('core/preview')
 const {Fishing}=await load('fishing/fishing')
 const {FarmSession}=await load('farm/session')
 const {generator}=await load('world/layout')
 const {along}=await load('fishing/cast')
 const {groundAt}=await load('world/ground')
 const {geometry:g}=furniture().flowers
 g.computeBoundingBox()
 const tray={min:g.boundingBox.min.toArray(),max:g.boundingBox.max.toArray(),triangles:g.index.count/3,bytes:[g.index,...Object.values(g.attributes)].reduce((s,a)=>s+a.array.byteLength,0)}
 const rig=hands(),session=new FarmSession(()=>{}),f=session.fishing=new Fishing(generator(89))
 const pose={...homePose(),z:-18,surface:groundAt(0,-18)}
 const camera=new PerspectiveCamera(70,1366/768,.04,420)
 camera.position.set(0,2.13,-18);camera.rotation.set(pose.pitch,0,0,'YXZ');camera.updateMatrixWorld()
 rig.motion.reset(5)
 const rows=[]
 let held=false,until=0,caught
 const fixed='struggle' in rig.fishing
 for(let tick=0;tick<5000&&!caught;tick++){
   const next=tick<36||f.phase==='Bite'||f.phase==='Reeling'&&f.tension<(held?70:40)
   session.time=tick/60
   caught=f.step(pose,1/60,next&&!held,next,1)
   held=next
   let audio
   // The previous Lake.tsx audio trigger ran on each simulation tick.
   if(!fixed&&f.phase==='Reeling'&&f.surge>.23&&session.time>=until){
     audio=along(f.origin,f.distance,f.side)
     until=session.time+.64
   }
   rig.update(camera,pose,session,5,1/60,0,false,0)
   const {bob,ripple,struggle}=rig.fishing
   if(struggle)audio=struggle
   const splash=f.phase==='Reeling'&&ripple.z===0&&ripple.w>0
   if(audio||splash){
     const row={tick,phase:f.phase,bob:[bob.position.x,bob.position.z],audio:audio&&[audio.x,audio.z],ripple:splash?[ripple.x,ripple.y]:null,
       difference:audio&&Math.hypot(audio.x-bob.position.x,audio.z-bob.position.z)}
     rows.push(row)
     if(fixed)assert.deepEqual(row.audio,row.ripple)
   }
 }
 assert.ok(caught&&rows.length)
 const data={tray,cast:f.cast,caught,rows}
 console.log(JSON.stringify(data))
 writeFileSync('test-results/va099/probe-'+process.argv[2]+'.json',JSON.stringify(data,null,2)+'\n')
}finally{await v.close()}
