/* global process, console, window, document, performance, __THREE_DEVTOOLS__, WebGL2RenderingContext, EventTarget, innerWidth, innerHeight, devicePixelRatio, audit, Buffer */
// Production evidence for VA-04, adapted from the 09.0 audit. See README.md for limitations.
import { chromium } from 'playwright'
import { preview, createServer } from 'vite'
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
const [mode='before',selection='dusk'] = process.argv.slice(2)
if (!/^[a-z0-9-]+$/.test(mode)) throw Error('Invalid output folder')
const out='test-results/water/'+mode+'/'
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
  if(variant==='day'||variant==='cove')v=views.V2
  if(variant==='night')v=views.V6
  if(variant==='rain')v=views.V5
  const s=resolve({...v,seed:808,fixed:true,direction:270,windMps:v.windMps??1,rise:330,set:1095},v.minute,
    {sampledAtMs:Date.parse('2026-06-15T00:00:00+07:00')+60000*v.minute,timezone:'Asia/Ho_Chi_Minh',source:'simulation'})
  return {s}
}
async function journey(id,variant){
 const coarse=variant==='rain'
 const quality=coarse?'low':variant==='night'?'high':'medium'
 const viewport=variant==='movie'?{width:960,height:540}:coarse?{width:844,height:390}:{width:1366,height:768}
 const page=await browser.newPage({baseURL,viewport,hasTouch:coarse,isMobile:coarse,reducedMotion:variant==='movie'?'no-preference':'reduce',timezoneId:'Asia/Ho_Chi_Minh'})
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
   const render=renderer.render.bind(renderer)
   let submit=false, passes=[], lastMirror
   renderer.render=(s,c)=>{
     if(!submit)return
     const target=renderer.getRenderTarget()
     render(s,c)
     const entry={target:target?[target.width,target.height]:null,...renderer.info.render}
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
       if(submit)renderer.render(scene,camera)
       submit=false
     }while(n>0)
   }
   const eye=()=>({x:camera.position.x,y:camera.position.y,z:camera.position.z,yaw:camera.rotation.y,pitch:camera.rotation.x,roll:camera.rotation.z,fov:camera.fov})
   const read=()=>{
     const {phase,elapsed,cast,distance,tension,winding,surge,wait}=session.fishing
     return {tick:session.tick,eye:eye(),view:window.view,projection:window.proj,steady,sky:environment.read(),phase,elapsed,distance,cast,tension,winding,surge,wait,
       gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
       size:[innerWidth,innerHeight,devicePixelRatio],passes,lastMirror,resources:window.live(),programs:renderer.info.programs.length,
       memory:{...renderer.info.memory},heap:performance.memory?.usedJSHeapSize,transfer:['navigation','resource'].flatMap(t=>performance.getEntriesByType(t)).reduce((n,r)=>n+r.transferSize,0)}
   }
   window.audit={session,input,environment,read,step,eye,renderer,camera,scene}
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
 if(variant==='cove'){
   await page.keyboard.press('h')
   await key('w',112)
   await key('d',96)
   await key('w',136)
   await aim(.05,-.88,10,10)
   await shot('edge',0,0)
   await aim(Math.PI,.45,12,5)
   await shot('away',0,0)
   await aim(.05,-.88,5,5)
   await shot('return',0,0)
   await page.context().close()
   return
 }
 await key('w',409)
 await key('6',1,32)
 if(variant==='movie'){
   const trace=[]
   let clip='cast',i=0
   const snap=async(n=4)=>{
     const {data,...frame}=await page.evaluate(n=>{
       audit.step(n,1)
       const {renderer,scene}=audit
       const {phase,elapsed,distance,tension,winding,surge,eye,tick,passes,programs,memory}=audit.read()
       const lake=scene.children.find(x=>x.material?.uniforms?.ripple)
       const {ripple,wake,trail}=lake.material.uniforms
       return {phase,elapsed,distance,tension,winding,surge,eye,tick,passes,programs,memory,
          ripple:ripple.value.toArray(),wake:wake.value.toArray(),trail:trail.value.toArray(),
          data:renderer.domElement.toDataURL('image/jpeg',.97).split(',')[1]}
     },n)
     const name=clip+'-'+String(i++).padStart(3,'0')
     writeFileSync(out+name+'.jpg',Buffer.from(data,'base64'))
     trace.push({name,...frame})
     json('trace',trace)
     if(i%5===1||trace.at(-2)?.phase!==frame.phase)console.log(name,frame.tick,frame.phase,frame.distance,frame.surge,frame.passes)
     if(errors.length)throw Error(errors.join(','))
     return frame
   }
   await aim(0,-.18,10,10)
   await snap()
   await page.keyboard.down('e')
   for(let k=0;k<10;k++)await snap()
   await page.keyboard.up('e')
   for(let k=0;k<33;k++)await snap()
   const waiting=await read()
   if(waiting.phase!=='Waiting')throw Error('No Waiting')
   await step(Math.floor((waiting.wait-waiting.elapsed)*60)-15,10)
   i=0;clip='fight'
   for(let k=0;k<14;k++)await snap()
   const bite=await read()
   if(bite.phase!=='Bite')throw Error('No Bite')
   await page.keyboard.down('e')
   let held=true, frame=bite,first=0,burst=0
   for(let k=0;k<900&&frame.phase!=='Caught';k++) {
     if(frame.phase==='Failed')throw Error('Failed '+JSON.stringify(frame))
     const next=frame.phase==='Bite'||frame.tension<(held?68:40)
     if(next!==held){
       if(next)await page.keyboard.down('e')
       else await page.keyboard.up('e')
       held=next
     }
     if(first++<19||frame.distance<1.6||(frame.surge>.23&&burst++<12))frame=await snap()
     else {await step(4);frame=await read()}
   }
   if(held)await page.keyboard.up('e')
   if(frame.phase!=='Caught')throw Error('No Caught')
   await page.evaluate(()=>audit.session.flush())
   const before=await snapshot(page)
   console.log('Pending',before.data.pendingCatch)
   for(let k=0;k<17;k++)await snap()
   await page.getByRole('button',{name:'Thả cá',exact:true}).click()
   await page.evaluate(()=>audit.session.flush())
   await page.waitForFunction(()=>audit.session.fishing.phase==='Idle')
   for(let k=0;k<23;k++)await snap()
   const after=await snapshot(page)
   json('release',{before:before.data.pendingCatch,after:after.data.pendingCatch,journal:after.data.journal,inventoryMatch:JSON.stringify(before.data.inventory)===JSON.stringify(after.data.inventory),errors})
   if(after.data.pendingCatch)throw Error('release')
   await page.context().close()
   return
 }
 const main=variant==='dusk'
 const metres=main?20:variant==='day'?3:25
 await page.keyboard.down('e')
 await step(metres===20?71:metres===3?1:92)
 await page.evaluate(m=>{
   const line=audit.session.fishing
   if(line.phase!=='Charging'||Math.abs(line.cast-m)>.2)throw Error('cast '+line.phase+' '+line.cast)
   // Match the historic V4 fixture between the two attainable 60 Hz powers.
   if(m===20)line.cast=20
 },metres)
 await page.keyboard.up('e')
 await step(metres===3?77:metres===20?115:130,10)
 await aim(0,Math.atan2(-2.05,metres),10,10)
 if(main)await page.keyboard.press('h')
 await shot('waiting',0,0)
 if(variant==='rain' && mode!=='before'){
   const button=name=>page.getByRole('button',{name,exact:true})
   const log=[]
   async function check(label,expected){
     const value=await page.evaluate(()=>{
       const {session,scene}=audit
       const {phase,elapsed,cast,assist,force,water,wait}=session.fishing
       const {tick,eye,steady,sky,memory,resources,programs}=audit.read()
       const {wake,ripple,trail}=scene.children.find(o=>o.material?.uniforms?.wake).material.uniforms
       return {tick,eye,steady,phase,elapsed,cast,assist,force,water,wait,sky:sky.weather,wake:wake.value.toArray(),ripple:ripple.value.toArray(),trail:trail.value.toArray(),memory,programs,buffers:resources.buffers,hud:document.querySelector('.line-hud')?.innerText}
     })
     log.push({label,...value})
     console.log('probe',label,value.phase,value.tick,value.hud)
     json('input',log)
     if(value.phase!==expected)throw Error(label+' '+JSON.stringify(value))
     return value
   }
   await button('Hủy câu').tap()
   await step(12,1)
   await check('cancel','Idle')
   await button('Tạm dừng').tap()
   await button('Hỗ trợ câu tắt').tap()
   await button('Tiếp tục').tap()
   await step(20)
   const cdp=await page.context().newCDPSession(page)
   const box=await page.locator('.action').boundingBox()
   const start=()=>cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+30,y:box.y+30}]})
   const finish=type=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:[]})
   await start();await step(8);await check('charging','Charging')
   await finish('touchCancel');await step(8);await check('touchCancel','Idle')
   await start();await step(1);await finish('touchEnd');await step(73,10)
   const wait=await check('touch','Waiting')
   if(!wait.assist||!wait.steady)throw Error('settings')
   await step(Math.floor((wait.wait-wait.elapsed)*60)-14)
   await page.waitForFunction(()=>document.querySelector('.line-hud')?.getAttribute('data-phase')==='Waiting')
   const end=await check('before bite','Waiting')
   if(!end.hud.includes('Chờ cá cắn'))throw Error('early cue')
   await step(28,6)
   const hit=await check('bite','Bite')
   await page.keyboard.press('Tab')
   await page.locator('.journal').waitFor()
   await step(300)
   const paused=await check('journal','Bite')
   if(paused.tick!==hit.tick)throw Error('pause')
   await page.keyboard.press('Escape')
   await page.locator('.journal').waitFor({state:'hidden'})
   await page.evaluate(s=>window.lockSky(s),environment(4,'night').s)
   await step(130,10)
   const changed=await check('night','Bite')
   if(changed.force!==hit.force||JSON.stringify(changed.water)!==JSON.stringify(hit.water))throw Error('bite snapshot')
   await step(310,10)
   const fail=await check('miss','Failed')
   if(fail.ripple[3]||fail.wake[3]||fail.trail[3])throw Error('dirty')
   await step(120)
   await check('recover','Idle')
   for(let i=0;i<3;i++){
     await key('2',1,29);await key('6',1,29)
     await start();await step(1);await finish('touchEnd');await step(74,6)
     await check('repeat'+i,'Waiting')
     await page.keyboard.press('2');await step(35,1)
     await check('swap'+i,'Idle')
   }
   await page.reload()
   await page.waitForFunction(()=>document.querySelector('footer')&&window.view)
   const {data}=await snapshot(page)
   json('reload',{journal:data.journal,pending:data.pendingCatch,errors})
   console.log('reload',data.journal,data.pendingCatch,errors)
 }
 if(main){
   await shot('ripples',12,12)
   await key('x')
   await key('1')
   await aim(-1.95,-.8,15,10)
   await shot('bank',0,0)
 }
 await page.context().close()
}
try{for(const v of selection.split(','))await journey(4,v)}
finally{await browser.close();await server.close()}
