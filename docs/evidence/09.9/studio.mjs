/* global console, process, window, document, performance, localStorage, MutationObserver, WebGL2RenderingContext, EventTarget, audit */
// Production-only inspection, following the VA-08 and D126 protocols. No game imports in the page.
import {chromium} from 'playwright'
import {preview,createServer} from 'vite'
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
export const hash=data=>createHash('sha256').update(data).digest('hex')
export const file='docs/evidence/09.0/farm.json'
export const fixture=JSON.parse(readFileSync(file))
export const version=process.argv[2]||'B'
if(!['A','B','C'].includes(version))throw Error('build')
export const out='test-results/va099/'+version+'/'
mkdirSync(out,{recursive:true})
export const save=(name,obj)=>writeFileSync(out+name+'.json',JSON.stringify(obj,null,2)+'\n')
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
const load=name=>vite.ssrLoadModule('/'+name+'.ts')
const {snapshot}=await load('tests/browser/support')
const {resolve,views}=await load('src/core/environment')
export const {validFarm,createFarm}=await load('src/farm/farm')
export const {record}=await load('src/fishing/journal')
export const {expanded}=await load('tests/fullFarm')
await vite.close()
export function sky(id){
 const sample=views[id]||({day:{minute:720},night:views.V6,rain:views.V5,storm:{...views.V6,rain:true,windMps:3}})[id]
 return resolve({...sample,seed:808,fixed:true,direction:270,windMps:sample.windMps??1,rise:330,set:1095},sample.minute,
   {sampledAtMs:Date.parse('2026-06-15T00:00:00+07:00')+sample.minute*60000,timezone:'Asia/Ho_Chi_Minh',source:'simulation'})
}
const dist=version==='C'?'dist':out+'dist'
const server=await preview({build:{outDir:dist},preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const args=['--enable-gpu','--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist']
const browser=await chromium.launch({args,env:{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'4'}})
save('build',{version,args,chromium:browser.version(),fixture:hash(readFileSync(file)),files:Object.fromEntries(
 readdirSync(dist,{recursive:true}).filter(f=>f.includes('.')).map(f=>[f,hash(readFileSync(dist+'/'+f))]))})
export async function close(){await browser.close();await server.close()}
function install({sky,wake,steady,assist}){
 localStorage.setItem('slow-life-farm:settings',JSON.stringify({schemaVersion:1,savedAt:1,revision:1,data:{sensitivity:1,wake,steady,assist}}))
 const freeze=Object.freeze
 Object.freeze=x=>freeze(x?.source==='simulation'&&x.seed===808&&x.water?{...sky,water:freeze(sky.water)}:x)
 const now=performance.now.bind(performance)
 let seed=900,clock=0
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 performance.now=()=>clock
 const buffers=new Map(),tex=new Map(),bound={}
 const proto=WebGL2RenderingContext.prototype
 for(const [key,fn] of Object.entries({
   bindBuffer:(t,b)=>bound[t]=b,bufferData:(t,b)=>buffers.set(bound[t],b.byteLength??b),deleteBuffer:b=>buffers.delete(b),
   bindTexture:(t,b)=>bound[t]=b,texStorage2D:(t,l,f,w,h)=>tex.set(bound[t],[w,h,l,f]),deleteTexture:b=>tex.delete(b)
 })){
   const call=proto[key]
   proto[key]=function(...args){fn(...args);return call.apply(this,args)}
 }
 window.__THREE_DEVTOOLS__=new EventTarget()
 let scene,created,first
 window.__THREE_DEVTOOLS__.addEventListener('observe',e=>{
   if(!e.detail?.isScene)return
   scene=e.detail;created=now()
   scene.onAfterRender=gl=>{if(!gl.getRenderTarget())first??=now()}
 })
 new MutationObserver((_,obs)=>{
   const canvas=document.querySelector('canvas')
   if(!canvas||!scene||!document.querySelector('.wake-skip,footer'))return
   obs.disconnect()
   const ready=now()
   let fiber=canvas[Object.keys(canvas).find(k=>k.startsWith('__reactFiber'))]
   while(fiber&&!fiber.memoizedProps?.session)fiber=fiber.return
   const {session,input,wake,environment,sound,steady}=fiber.memoizedProps
   const root=scene.__r3f.root
   const {camera,gl}=root.getState()
   const lock=state=>{if(state.frameloop!=='never')state.setFrameloop('never')}
   root.subscribe(lock);lock(root.getState())
   const ctx=gl.getContext(),sun=scene.children.find(o=>o.isDirectionalLight)
   const gpu=ctx.getParameter(ctx.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
   let draw=false,shadow=0,passes=[]
   for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
     const orig=ctx[name]
     ctx[name]=function(...args){
       if(sun.shadow.map&&gl.getRenderTarget()===sun.shadow.map)shadow++
       return orig.apply(this,args)
     }
   }
   const render=gl.render.bind(gl)
   gl.render=(s,c)=>{
     if(!draw)return
     const target=gl.getRenderTarget()
     shadow=0;gl.info.reset();render(s,c)
     const {calls,triangles,lines}=gl.info.render
     passes.push({target:target?[target.width,target.height]:null,calls,triangles,lines,shadow})
   }
   gl.info.autoReset=false
   const step=(n,show=false)=>{
     if(!Number.isInteger(n)||n<0)throw Error('negative or fractional ticks '+n)
     do{
       const k=Math.min(5,n)
       n-=k;clock+=k*1000/60
       draw=show&&!n
       if(draw)passes=[]
       for(const sub of root.getState().internal.subscribers)sub.ref.current(sub.store.getState(),k/60)
       if(draw)gl.render(scene,camera)
       draw=false
     }while(n>0)
   }
   const eye=()=>({x:camera.position.x,y:camera.position.y,z:camera.position.z,yaw:camera.rotation.y,pitch:camera.rotation.x,roll:camera.rotation.z,fov:camera.fov})
   function read(){
     const {farm,fixtures:f,fishing:l,tick,agents}=session
     const a=agents[0]
     return {tick,eye:eye(),steady,sky:environment.read(),aim:input.aimId,hen:{id:a.home.id,x:a.x,z:a.z,mode:a.mode,elapsed:a.elapsed,dip:Math.max(0,Math.sin(a.elapsed*7.4))**2,count:agents.length,food:farm.herd.food},
       moisture:[farm.plots['plot-5'].moisture,farm.plots['plot-4'].moisture],glass:Object.keys(farm.plots).filter(k=>k.startsWith('glass')).length,
       door:f.door.progress,light:f.light,fire:f.fire,warmth:f.warmth,rest:f.rest?.body.id,amount:f.rest?.amount,
       phase:l.phase,elapsed:l.elapsed,cast:l.cast,distance:l.distance,tension:l.tension,revision:session.revision,status:session.status,
       pending:!!farm.pendingCatch,clock:farm.farmClock,starts:performance.getEntriesByName('H17:start').length,ends:performance.getEntriesByName('H17:complete').length}
   }
   function metrics(){
     const r=scene.getObjectByName('shower'),m=scene.getObjectByName('litter and insects')
     return {view:camera.matrixWorldInverse.toArray(),projection:camera.projectionMatrix.toArray(),gpu,passes,created,first,ready,
       bufferBytes:[...buffers.values()].reduce((a,b)=>a+b,0),tex:[...tex.values()],programs:gl.info.programs.length,...gl.info.memory,
       heap:performance.memory?.usedJSHeapSize,particles:{lines:r?.geometry.drawRange.count/2,motes:m?.count},
       viewport:[canvas.width,canvas.height,window.devicePixelRatio],farm:JSON.stringify(session.farm)}
   }
   window.audit={session,input,wake,sound,environment,gl,scene,step,read,eye,metrics,now}
 }).observe(document,{childList:true,subtree:true})
}
export async function open(id,quality,{touch=false,film=false,wake=false,steady=true,assist=false,farm=fixture}={}){
 if(!validFarm(farm))throw Error('invalid fixture')
 const viewport=touch?{width:844,height:390}:film?{width:768,height:432}:{width:1366,height:768}
 const page=await browser.newPage({baseURL:'http://127.0.0.1:4173',viewport,deviceScaleFactor:1,hasTouch:touch,isMobile:touch,
   reducedMotion:steady?'reduce':'no-preference',timezoneId:'Asia/Ho_Chi_Minh'})
 const errors=[]
 page.on("pageerror",e=>{console.error(e.message,e.stack);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 await page.route('/fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="/lake.svg">'}))
 await page.goto('/fixture');await snapshot(page,farm)
 await page.addInitScript(install,{sky:sky(id),wake,steady,assist})
 console.log("loading",id,quality,Date.now());await page.goto('/?env='+id+'&quality='+quality)
 const ready=async()=>{await page.waitForFunction(()=>!!window.audit,null,{timeout:120000});console.log("ready",id,quality,Date.now())}
 if(!farm.pendingCatch)await ready()
 const step=(n,show=false)=>page.evaluate(([n,show])=>audit.step(n,show),[n,show])
 const read=()=>page.evaluate(()=>audit.read())
 const key=async(k,n=1,wait=15)=>{await page.keyboard.down(k);await step(n);await page.keyboard.up(k);await step(wait)}
 const aim=(yaw,pitch,n=10,show=false)=>page.evaluate(([yaw,pitch,n,show])=>{
   const e=audit.eye(),d=e.yaw-yaw
   audit.input.look(Math.atan2(Math.sin(d),Math.cos(d))/.003,(e.pitch-pitch)/.003)
   audit.step(n,show)
 },[yaw,pitch,n,show])
 const change=name=>page.evaluate(s=>{audit.environment.sample=s;audit.environment.notify()},sky(name))
 const porch=async()=>{
   const reset=page.getByRole('button',{name:'Đặt lại góc nhìn'})
   if(touch)await reset.tap()
   else await reset.click()
   await page.waitForFunction(()=>audit.wake.reset===1)
   await step(0)
 }
 return {page,errors,ready,step,read,key,aim,change,porch}
}
