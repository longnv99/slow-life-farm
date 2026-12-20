/* global HTMLCanvasElement, Buffer, process, console, window, document, performance, __THREE_DEVTOOLS__, WebGL2RenderingContext, EventTarget, innerWidth, innerHeight, devicePixelRatio, audit */
// Production evidence for VA-08, extended from the 09.7A replay. See README.md for limitations.
import { chromium } from 'playwright'
import { preview, createServer } from 'vite'
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
const [mode='final',selection='glass'] = process.argv.slice(2)
if (![mode,...selection.split(",")].every(s=>/^[a-z0-9-]+$/.test(s))) throw Error('Invalid output folder')
const out='test-results/lighting/'+mode+'/'
mkdirSync(out,{recursive:true})
const sha=b=>createHash('sha256').update(b).digest('hex')
const json=(name,x)=>writeFileSync(out+name+'.json',JSON.stringify(x,null,2)+'\n')
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
const load=path=>vite.ssrLoadModule('/'+path+'.ts')
const {snapshot,trackScene}=await load('tests/browser/support')
const {createFarm,validFarm,stage}=await load('src/farm/farm')
const {crops}=await load('src/farm/config')
const {purchase}=await load('src/farm/expansion')
const {resolve,views}=await load('src/core/environment')
await vite.close()
const farm=purchase({...createFarm(),money:500},'greenhouse').farm
for(const [key,cropId] of Object.entries({'plot-4':'lettuce','plot-5':'strawberry','plot-6':'lettuce','plot-11':'tomato','glass-1':'lettuce','glass-4':'tomato','glass-8':'strawberry'})){
  Object.assign(farm.plots[key],{tilled:true,cropId,growthMinutes:crops[cropId].minutes,
    moisture:key==='plot-5'?60.2:key==='plot-4'?10.2:40})
}
farm.herd.food=3
farm.herd.animals.forEach((a,i)=>Object.assign(a,{hunger:i?98:80+16/60,thirst:99}))
if(!validFarm(farm)||stage(farm.plots['plot-5'])!=='mature') throw Error('fixture')
json('farm',farm)
const build=Object.fromEntries(readdirSync('dist',{recursive:true}).filter(f=>/\./.test(f)).map(f=>{
 const b=readFileSync('dist/'+f);return [f.replaceAll('\\','/'),[b.length,sha(b)]]
}))
const args=['--enable-gpu','--enable-unsafe-swiftshader']
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({args})
const meta={commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),build,fixture:sha(readFileSync(out+'farm.json')),args,chromium:browser.version()}
json('build',meta)
const baseURL='http://127.0.0.1:4173'
function environment(id,variant){
  let v=views['V'+id]
  if(variant==='day'||variant==='route')v={minute:720}
  if(variant==='night'||variant==='views')v=views.V6
  if(['sample','dock','low','high','touch','reduced','clip','aa','grade'].includes(variant))v=views.V5
  if(variant==='storm')v={...views.V6,rain:true}
  const s=resolve({...v,seed:808,fixed:true,direction:270,windMps:v.windMps??1,rise:330,set:1095},v.minute,
    {sampledAtMs:Date.parse('2026-06-15T00:00:00+07:00')+60000*v.minute,timezone:'Asia/Ho_Chi_Minh',source:'simulation'})
  return {s}
}
async function journey(id,variant){
 const coarse=variant==='touch'
 const quality=coarse||variant==='clip'?'low':['low','high'].includes(variant)?variant:'medium'
 const viewport=variant.startsWith('clip')?{width:854,height:480}:coarse?{width:844,height:390}:{width:1366,height:768}
 const page=await browser.newPage({baseURL,viewport,hasTouch:coarse,isMobile:coarse,reducedMotion:variant==='reduced'?'reduce':'no-preference',timezoneId:'Asia/Ho_Chi_Minh'})
 const errors=[]
 page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('dropped')){errors.push(m.text());console.error(m.text())}})
 const sky=environment(id,variant)
 if(variant==='aa')await page.addInitScript(()=>{
   const get=HTMLCanvasElement.prototype.getContext
   HTMLCanvasElement.prototype.getContext=function(type,options){
     return get.call(this,type,type==='webgl2'?{...options,antialias:false}:options)
   }
 })
 await trackScene(page)
 await page.addInitScript(s=>{
   // Replace only the mock snapshot at its creation, before Atmosphere reads it.
   window.__THREE_DEVTOOLS__=new EventTarget()
   __THREE_DEVTOOLS__.addEventListener('observe',e=>{if(e.detail?.isScene)window.scene=e.detail})
   const freeze=Object.freeze
   window.lockSky=sky=>{s=sky;window.audit.environment.sample=freeze({...sky,water:freeze(sky.water)});window.audit.environment.notify()}
   Object.freeze=x=>freeze(x?.source==='simulation'&&x.seed===808&&x.water?{...s,water:freeze(s.water)}:x)
   let seed=900
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   performance.now=()=>0
   const bound={}, buffers=new Map(), textures=new Map()
   window.live=()=>({buffers:buffers.size,bytes:[...buffers.values()].reduce((a,b)=>a+b,0),tex:[...textures.values()]})
   const proto=WebGL2RenderingContext.prototype
   for(const [key,fn] of Object.entries({
     bindBuffer:(t,b)=>bound[t]=b,bufferData:(t,b)=>buffers.set(bound[t],b.byteLength??b),deleteBuffer:b=>buffers.delete(b),
     bindTexture:(t,b)=>bound[t]=b,texStorage2D:(t,l,f,w,h)=>textures.set(bound[t],[w,h,l,f]),deleteTexture:b=>textures.delete(b)
   })){
     const call=proto[key];proto[key]=function(...a){fn(...a);return call.apply(this,a)}
   }
   const gl=WebGL2RenderingContext.prototype,loc=gl.getUniformLocation,mat=gl.uniformMatrix4fv,projections=new WeakSet()
   gl.getUniformLocation=function(p,n){const l=loc.call(this,p,n);if(l&&n==='projectionMatrix')projections.add(l);return l}
   gl.uniformMatrix4fv=function(...a){if(projections.has(a[0])&&Math.abs(a[2][11]+1)<.001)window.proj=[...a[2]];return mat.apply(this,a)}
 },sky.s)
 await page.route('/farm-fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="/lake.svg">'}),{times:1})
 await page.goto('/farm-fixture')
 await snapshot(page,farm)
 await page.goto('/?env=V'+id+'&quality='+quality);console.log('loaded',variant)
 await page.waitForFunction(()=>document.querySelector('footer')&&window.view)
 await page.evaluate(async()=>{
   const canvas=document.querySelector('canvas')
   let f=canvas[Object.keys(canvas).find(k=>k.startsWith('__reactFiber'))]
   while(f&&!f.memoizedProps?.session)f=f.return
   if(!f)throw Error('Cannot locate scene props')
   const {session,input,environment,steady}=f.memoizedProps
   console.log('steady',steady)
   const gl=canvas.getContext('webgl2')
   const root=window.scene.__r3f.root
   const {camera,scene,gl:renderer}=root.getState()
   const sun=scene.children.find(o=>o.isDirectionalLight)
   const render=renderer.render.bind(renderer)
   let shadow=0
   for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
     const draw=gl[name]
     gl[name]=function(...args){
       if(renderer.getRenderTarget()===sun.shadow.map && sun.shadow.map)shadow++
       return draw.apply(this,args)
     }
   }
   let submit=false, passes=[], lastMirror, refresh
   renderer.render=(s,c)=>{
     if(!submit)return
     const target=renderer.getRenderTarget()
     shadow=0;render(s,c)
     const entry={target:target?[target.width,target.height]:null,shadow,...renderer.info.render}
     passes.push(entry)
     if(target)lastMirror=entry
   }
   // Replay input in fixed steps. Submit only the requested tail to WebGL.
   // Never use this clock, draw count or fixture as a performance benchmark.
   function step(n,tail=0){
     do{
       const size=Math.min(5,n)
       n-=size
       submit=n<tail
       passes=[]
       for(const sub of root.getState().internal.subscribers)sub.ref.current(sub.store.getState(),size/60)
       if(submit){
         renderer.render(scene,camera)
         if(passes.some(p=>p.shadow))refresh=passes
       }
       submit=false
     }while(n>0)
   }
   const eye=()=>({x:camera.position.x,y:camera.position.y,z:camera.position.z,yaw:camera.rotation.y,pitch:camera.rotation.x,roll:camera.rotation.z,fov:camera.fov})
   const read=()=>{
     const {phase,elapsed,cast,distance,tension,winding,surge,wait}=session.fishing
     const points=[]
     scene.traverse(o=>{if(o.isPointLight)points.push(o.intensity)})
     const f=session.fixtures
     return {lights:{points,mode:f.light,fire:f.warmth,door:f.door.progress,store:f.store.map(p=>p.progress),density:scene.fog.density,sun:sun.position.toArray(),intensity:sun.intensity},tick:session.tick,eye:eye(),view:window.view,projection:window.proj,steady,sky:environment.read(),phase,elapsed,distance,cast,tension,winding,surge,wait,
       particles:(()=>{
         const r=scene.getObjectByName('shower'),m=scene.getObjectByName('litter and insects')
         let materials=new Set()
         scene.traverse(o=>{if(o.material)materials.add(o.material)})
         return {lines:r?.geometry.drawRange.count/2,motes:m?.count,materials:materials.size}
       })(),aa:gl.getContextAttributes().antialias,gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
       refresh,size:[innerWidth,innerHeight,devicePixelRatio],passes,lastMirror,resources:window.live(),programs:renderer.info.programs.length,
       memory:{...renderer.info.memory},heap:performance.memory?.usedJSHeapSize,transfer:['navigation','resource'].flatMap(t=>performance.getEntriesByType(t)).reduce((n,r)=>n+r.transferSize,0)}
   }
   window.audit={render,session,input,environment,read,step,eye,renderer,camera,scene}
 })
 console.log('Ready',Date.now())
 const read=()=>page.evaluate(()=>audit.read())
 const step=(n,tail=0)=>page.evaluate(([n,t])=>audit.step(n,t),[n,tail])
 const key=async(k,n=1,rest=15)=>{await page.keyboard.down(k);await step(n);await page.keyboard.up(k);await step(rest)}
 const aim=async(yaw,pitch,n=10,tail=0)=>page.evaluate(([yaw,pitch,n,tail])=>{
   const {input,eye,step}=audit,p=eye(),dy=p.yaw-yaw
   input.look(Math.atan2(Math.sin(dy),Math.cos(dy))/.003,(p.pitch-pitch)/.003)
   step(n,tail)
 },[yaw,pitch,n,tail])
 const shot=async(label,n=0,tail=1)=>{
   const name=variant+'-'+label
   const state=await page.evaluate(([n,t])=>{if(t)audit.step(n,t);return audit.read()},[n,tail])
   const data=await page.screenshot({path:out+name+'.png'})
   json(name,{...state,quality,errors,hash:sha(data)})
   console.log(name,state.tick,state.phase,state.distance,state.elapsed,state.eye,state.passes,state.gpu,errors.length)
   if(errors.length)throw Error(errors.join(','))
 }
 const walk=async(k,target)=>{
   const e=(await read()).eye
   const len=Math.abs(target-('ad'.includes(k)?e.x:e.z))
   await key(k,Math.round(len*60/2.65)+1)
 }
 const finish=async(yaw,pitch)=>{
   await page.evaluate(()=>{audit.renderer.shadowMap.needsUpdate=true})
   await aim(yaw,pitch,10,10)
 }
 if(variant==='clip'){
   // Pass below the porch, look towards the first pine on the left.
   await page.keyboard.press('h')
   await walk('w',-4.9)
   await walk('a',-2.65)
   await finish(.5,-.07)
   await step(480-(await read()).tick)
   const frames=[]
   for(let i=0;i<72;i++){
     const [img,frame]=await page.evaluate(()=>{
       audit.step(4,1)
       const {scene,renderer,read}=audit
       const m=scene.getObjectByName('litter and insects')
       const leaves=[]
       for(let j=0;j<m.count;j++){
         if(m.instanceMatrix.array[16*j+10]<0)leaves.push(Array.from(m.instanceMatrix.array.slice(16*j+12,16*j+15)))
       }
       const {tick,eye,particles}=read()
       return [renderer.domElement.toDataURL(),{tick,eye,particles,leaves}]
     })
     const bytes=Buffer.from(img.split(',')[1],'base64')
     writeFileSync(out+'frame-'+i+'.png',bytes)
     frames.push({...frame,hash:sha(bytes)})
     if(errors.length)throw Error(errors.join(','))
     if(i%12===0)console.log('frame',i,frame)
   }
   json('clip',frames)
   await page.context().close()
   return
 }
 if(variant==='route'){
   const log=[]
   async function record(label,check,render=false){
     if(render)await shot(label,0,1)
     const {tick,lights,sky,eye,programs}=await read()
     const sample={label,tick,lights,minute:sky.localMinute,rain:sky.rain,eye,programs,errors}
     log.push(sample)
     json('journey',log)
     console.log(label,eye.x,eye.z,lights.mode,lights.points)
     if(!check(sample)||errors.length)throw Error('check '+label)
   }
   await aim(Math.atan2(-1.26,1.8),Math.atan2(-.25,Math.hypot(1.26,1.8)))
   await key('e',1,70)
   await record('on',s=>s.lights.mode==='on'&&s.lights.points[0]>23)
   await key('e',1,70)
   await record('off',s=>s.lights.mode==='off'&&s.lights.points[0]<.01)
   await page.evaluate(s=>window.lockSky(s),environment(6,'storm').s)
   for(let i=1;i<=14;i++){
     await step(60,i%7===0?1:0)
     await record('second-'+i,s=>s.lights.mode==='off'&&s.lights.points[0]<.01&&s.rain,i%7===0)
   }
   await page.evaluate(()=>audit.input.send('autoLight'))
   await step(75)
   await record('auto',s=>s.lights.mode==='auto'&&s.lights.points[0]>23)
   await aim(Math.PI,-.18);await key('e',2,56);await aim(0,-.105)
   await walk('s',4)
   await aim(1.18,-.32)
   await record('cabin',s=>s.lights.door===1&&s.eye.z>3.9,true)
   await aim(0,-.105)
   await walk('w',-2.11)
   await record('under',s=>s.eye.z> -2.2 && s.eye.z< -1.99,true)
   await walk('w',-2.55)
   await record('exposed',s=>s.eye.z< -2.28,true)
   await walk('w',-4.91)
   await record('outside',s=>s.eye.z<0)
   await walk('a',-17.02);await walk('s',.15)
   const {x,z}=(await read()).eye
   await aim(Math.atan2(x+17.4,z-1.69),Math.atan2(-.47,Math.hypot(x+17.4,z-1.69)))
   await key('e',1,60)
   await record('open',s=>s.lights.store.includes(1),true)
   await aim(0,-.105);await walk('s',4.1);await aim(Math.PI,-.18)
   await record('store',s=>s.eye.z>4,true)
   await aim(0,-.105);await walk('w',-.3)
   await record('back',s=>s.eye.z<0,true)
   await page.context().close()
   return
 }
 if([2,3,5].includes(id)){
   await walk('w',-5)
   await walk('d',id===2?17.1:id===3?25:14)
   await walk('s',id===2?-4.1:id===3?5.3:10.8)
   if(id===3)await walk('a',23.8)
   if(id===2)await key('4',1,32)
   const [dx,dz,dy]=id===2?[.19,-2.1,-1.3]:id===3?[1.8,-1.7,-1.4]:[0,-4.2,-.55]
   if(id!==5)await step(Math.max(1,(id===3?1565:750)-(await read()).tick-10))
   await finish(Math.atan2(dx,dz),Math.atan2(dy,Math.hypot(dx,dz)))
 }else if(id===6){
   await page.evaluate(()=>{const f=audit.session.fixtures;f.setLight(f.switch,'on',0);f.fire=true})
   await aim(Math.PI,-.18);await key('e',2,56);await aim(0,-.105)
   await walk('s',4)
   await finish(Math.atan2(3.65,-2),Math.atan2(-.65,Math.hypot(3.65,2)))
 }else if(id===4){
   await key('w',409)
   await key('6',1,32)
   await page.keyboard.down('e')
   await step(71)
   await page.evaluate(()=>{
     const line=audit.session.fishing
     if(line.phase!=='Charging'||Math.abs(line.cast-20)>.2)throw Error('cast '+line.phase+' '+line.cast)
     line.cast=20
   })
   await page.keyboard.up('e')
   await step(105)
   await aim(0,-.18)
   await finish(0,Math.atan2(-2.05,20))
 }else{
   await step(90)
   await finish(0,Math.atan2(-1.65,17))
 }
 await page.keyboard.press('h')
 const a=await read()
 console.log('mirror',!!a.lastMirror)
 await shot('still')
 if(mode==='final' && ['glass','dusk','garden','hens','home','dawn'].includes(variant)){
   for(const condition of ['day','storm']){
     await page.evaluate(s=>window.lockSky(s),environment(id,condition).s)
     await step(1560,1)
     await shot(condition)
   }
 }
 if(mode==='final' && variant==='low'){
   const cdp=await page.context().newCDPSession(page)
   const rows=[]
   for(let i=0;i<10;i++){
     for(const condition of ['day','low']){
       await page.evaluate(s=>window.lockSky(s),environment(id,condition).s)
       await step(condition==='day'?1560:1080,1)
       await cdp.send('HeapProfiler.collectGarbage')
       const {usedSize}=await cdp.send('Runtime.getHeapUsage')
       const {tick,memory,resources:{bytes,buffers},programs,particles}=await read()
       rows.push({cycle:i+1,condition,tick,usedSize,bytes,buffers,programs,memory,particles,errors})
       json('cycles',rows)
       console.log('cycle',i+1,condition,particles)
     }
   }
   await cdp.detach()
 }

 if(['aa','grade','sample'].includes(variant)){
   await page.evaluate(()=>{
     const {scene,renderer,render,camera}=audit
     const lamp=scene.children.find(o=>o.isDirectionalLight)
     const shower=scene.getObjectByName('shower')
     window.switches=(visible,wet,grade)=>{
       shower.visible=visible
       lamp.intensity*=grade
       scene.traverse(o=>{if(o.material){const u=renderer.properties.get(o.material).uniforms;if(u?.damp)u.damp.value=wet}})
       render(scene,camera)
     }
   })
   for(const [name,visible,wet,grade] of [['norain',false,1,1],['dry',false,0,1],['contrast',true,1,1.22]]){
     await page.evaluate(a=>window.switches(...a),[visible,wet,grade])
     await page.screenshot({path:out+variant+'-'+name+'.png'})
   }
 }

 await page.context().close()
}
try{for(const v of selection.split(','))await journey(({dusk:4,dock:4,glass:5,home:6,garden:2,hens:3})[v]||1,v)}
finally{await browser.close();await server.close()}
