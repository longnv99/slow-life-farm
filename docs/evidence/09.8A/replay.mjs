/* global Buffer, process, console, window, document, performance, __THREE_DEVTOOLS__, WebGL2RenderingContext, EventTarget, innerWidth, innerHeight, devicePixelRatio, audit */
// Production evidence for VA-08A, extended from the 09.8 replay. See README.md for limitations.
import { chromium } from 'playwright'
import { preview, createServer } from 'vite'
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
const [mode='final',selection='day,night,low,clip,walk,touch'] = process.argv.slice(2)
if (![mode,...selection.split(",")].every(s=>/^[a-z0-9-]+$/.test(s))) throw Error('Invalid output folder')
const out='test-results/cabin/'+mode+'/'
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
  if(variant!=='night')v={minute:['low','gold'].includes(variant)?1069:1028}
  if(variant==='night'||variant==='views')v=views.V6
  if(variant==='rain')v=views.V5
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
 await page.waitForFunction(()=>document.querySelector('footer')&&window.view,null,{timeout:120000})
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
 const step=(n,tail=0)=>page.evaluate(([n,t])=>audit.step(n,t),[n,tail])
 if(!coarse)await page.keyboard.press('h')
 await step(30)
 await page.evaluate(()=>{
   const {session}=audit,fn=session.step.bind(session)
   session.step=(dt,p,s,eye,...rest)=>{
     if(audit.place){Object.assign(eye,audit.place);delete audit.place}
     audit.pose=eye
     return fn(dt,p,s,eye,...rest)
   }
 })
 const pose=async(x,z,yaw,pitch,fire=true,door=true,light='on')=>page.evaluate(([x,z,yaw,pitch,fire,door,light])=>{
   const {session,step,renderer}=audit
   session.fixtures.door.reset(door)
   session.fixtures.fire=fire
   session.fixtures.lights.set('porch-light',light)
   audit.place={x,z,yaw,pitch}
   step(150)
   renderer.shadowMap.needsUpdate=true
 },[x,z,yaw,pitch,fire,door,light])
 const shot=async name=>{
   const [img,o]=await page.evaluate(()=>{
     audit.step(5,1)
     return [audit.renderer.domElement.toDataURL(),audit.read()]
   })
   const bytes=Buffer.from(img.split(',')[1],'base64')
   writeFileSync(out+name+'.png',bytes)
   json(name,{...o,quality,errors,hash:sha(bytes)})
   console.log(name,o.eye,o.passes,errors)
   if(errors.length)throw Error(errors.join())
 }
 const command=async(key,ticks=40)=>page.evaluate(([key,ticks])=>{
   audit.input.send(key)
   audit.step(ticks)
 },[key,ticks])
 const expectId=async id=>{
   const state=await page.evaluate(()=>({aim:audit.input.aimId,eye:audit.eye(),rest:audit.session.fixtures.rest?.body.id}))
   if(state.aim!==id&&state.rest!==id)throw Error('expected '+id+': '+JSON.stringify(state))
 }
 if(variant==='day'){
   await pose(-.36,8.22,0,-.085)
   await shot('main')
   await pose(.35,5.22,.61,-.235)
   await shot('corner')
   await pose(-.85,8.19,-1.73,-.29)
   await shot('bed')
   await pose(0,-17,Math.PI,.04)
   await shot('dock')
   if(mode!=='before'){
     await pose(-.17,-4.2,Math.PI,.038)
     await shot('threshold')
     await pose(1.36,8.51,-1.57,-.75)
     await expectId('bed')
     await command('act')
     await expectId('bed')
     await shot('pillow')
     await command('act')
     await pose(-1.07,4.04,0,-.644)
     await expectId('window-seat')
     await command('act')
     await expectId('window-seat')
     await shot('seat')
     await command('act')
   }
 }else if(variant==='night'){
   await pose(0,4,Math.atan2(3.65,-2),Math.atan2(-.65,Math.hypot(3.65,2)),true,false)
   await shot('v6')
   if(mode!=='before'){
     await pose(2.12,4.02,-1.62,-.154,true,false)
     await shot('hearth')
     for(const [name,fire,mode] of [['night',true,'on'],['off',false,'off'],['auto',false,'auto']]){
       await pose(-.36,8.22,0,-.085,fire,false,mode)
       await shot(name)
     }
   }
 }else if(variant==='low'||variant==='gold'||variant==='rain'){
   await pose(-.36,8.22,0,-.085)
   await shot(variant)
 }else if(variant==='clip'){
   const frames=[]
   const capture=async(label,n)=>{
     for(let i=0;i<n;i++){
       const [data,state]=await page.evaluate(()=>{
         audit.step(4,1)
         const f=audit.session.fixtures
         return [audit.renderer.domElement.toDataURL(),{tick:audit.session.tick,
           eye:audit.eye(),door:f.door.progress,rest:f.rest?.amount,drawer:f.drawer.progress}]
       })
       const bytes=Buffer.from(data.split(',')[1],'base64')
       writeFileSync(out+'frame-'+frames.length+'.png',bytes)
       frames.push({...state,label,hash:sha(bytes)})
     }
     json('frames',frames)
     if(errors.length)throw Error(errors.join())
   }
   for(const [id,eye,n] of [
     ['door',[1.67,1.641,Math.PI,-.72,false,false],14],
     ['drawer',[.12,8.076,Math.PI,-.714],11],
     ['bed',[1.36,8.51,-1.57,-.75],10],
   ]){
     await pose(...eye)
     await expectId(id)
     await capture(id,3)
     await command('act',1)
     await capture(id,n)
     if(id==='bed'){
       await command('act',1)
       await capture('up',10)
     }
   }
 }else if(variant==='touch'||variant==='walk'){
   // No pose injection on this journey. Run the production keyboard and
   // stick paths at fixed ticks, independent of the cloud renderer speed.
   const trace=[]
   const record=async name=>{
     const state=await page.evaluate(()=>({tick:audit.session.tick,eye:audit.eye(),aim:audit.input.aimId,
       rest:audit.session.fixtures.rest?.body.id,door:audit.session.fixtures.door.progress}))
     trace.push({name,...state})
     json(variant,trace)
     return state
   }
   const walk=async(key,goal)=>{
     const x='ad'.includes(key)
     const before=await record(key)
     const d=goal-(x?before.eye.x:before.eye.z)
     const n=Math.round(Math.abs(d)*60/2.65)+1
     if(coarse){
       const cdp=await page.context().newCDPSession(page)
       const box=await page.locator('.stick').boundingBox()
       const point={x:box.x+box.width/2+(x?Math.sign(d)*40:0),y:box.y+box.height/2+(x?0:Math.sign(d)*40)}
       await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
       await step(n)
       await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
       await cdp.detach()
     }else{
       await page.keyboard.down(key);await step(n);await page.keyboard.up(key)
     }
     await step(18)
     const end=await record('stop')
     if(Math.abs((x?end.eye.x:end.eye.z)-goal)>.11)throw Error(JSON.stringify(end))
   }
   const look=(x,z,h)=>page.evaluate(([x,z,h])=>{
     const p=audit.eye()
     const yaw=x===null?0:Math.atan2(p.x-x,p.z-z)
     const pitch=x===null?-.105:Math.atan2(h-1.65,Math.hypot(x-p.x,z-p.z))
     const dy=p.yaw-yaw
     audit.input.look(Math.atan2(Math.sin(dy),Math.cos(dy))/.003,(p.pitch-pitch)/.003)
     audit.step(15)
   },[x??null,z,h])
   const act=async()=>{
     if(coarse)await page.locator('.action').tap({timeout:4000})
     else await page.keyboard.press('e')
     await step(60)
     await record('act')
   }
   await walk('d',2.18)
   await look(2.18,2.15,1.25)
   await expectId('door');await act();await look()
   await walk('s',4.04);await walk('a',-3.36);await walk('s',5.36)
   await look(-4.25,5.36,.89);await expectId('kitchen');await record('kitchen');await look()
   await walk('w',4.04);await walk('d',.18);await walk('s',7.11)
   await walk('d',1.36);await walk('s',8.41)
   await look(2.32,8.56,.64);await expectId('bed');await act()
   if((await record('lying')).rest!=='bed')throw Error('rest')
   await act();await look();await walk('w',7.11);await walk('a',.18);await walk('w',4.04)
   await walk('d',2.18);await walk('w',0)
 }
 await page.context().close()
}
try{
 for(const v of selection.split(','))await journey(v==='night'?6:2,v)
}finally{await browser.close();await server.close()}
