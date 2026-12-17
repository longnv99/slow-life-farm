// Reproduction utility only. Run on a clean production dist. Outputs under test-results/.
import { chromium } from 'playwright'
import { preview, createServer } from 'vite'
import { mkdirSync, writeFileSync, readFileSync, readdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { execFileSync } from 'node:child_process'
const [mode='photo',selection='123456'] = process.argv.slice(2)
const out='test-results/va-'+mode+'/'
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
const {Atmosphere}=await load('src/world/atmosphere')
const {sample}=await load('tests/performance/sample')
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
const positions=[null,[0,0,0,-17,0],[17.1,-4.1,16.91,-2,.35],[23.8,5.3,22,7,.25],[0,-18,0,-38,-.4],[14,10.8,14,15,1.1],[0,4,-3.65,6,1]]
function environment(id,variant){
  let v=views['V'+id]
  if(variant==='day')v=views.V2
  if(variant==='night')v={...views.V6,rain:true}
  const s=resolve({...v,seed:808,fixed:true,direction:270,windMps:v.windMps??1,rise:330,set:1095},v.minute,
    {sampledAtMs:Date.parse('2026-06-15T00:00:00+07:00')+60000*v.minute,timezone:'Asia/Ho_Chi_Minh',source:'simulation'})
  const a=new Atmosphere()
  a.advance(s,0)
  return {s,light:a.value,wet:a.wetness}
}
async function journey(id,variant){
 const coarse=variant.startsWith('touch')
 const viewport=coarse?{width:844,height:390}:{width:1366,height:768}
 const page=await browser.newPage({baseURL,viewport,...(mode==='tour'?{recordVideo:{dir:out,size:{width:1024,height:576}}}:{}),hasTouch:coarse,isMobile:coarse,reducedMotion:'reduce',timezoneId:'Asia/Ho_Chi_Minh'})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(m.type()==='error'||m.text().includes('dropped'))errors.push(m.text())})
 const sky=environment(id,variant)
 await trackScene(page)
 await page.addInitScript(s=>{
   // Replace only the mock snapshot at its creation, before Atmosphere reads it.
   const freeze=Object.freeze
   window.lockSky=sky=>{s=sky;window.audit.environment.sample=freeze({...sky,water:freeze(sky.water)});window.audit.environment.notify()}
   Object.freeze=x=>freeze(x?.source==='simulation'&&x.seed===808&&x.water?{...s,water:freeze(s.water)}:x)
   let seed=900
   Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
   const real=performance.now.bind(performance)
   window.sim=0
   performance.now=()=>window.sim
   window.resumeClock=()=>{const offset=window.sim-real();performance.now=()=>real()+offset}
   const gl=WebGL2RenderingContext.prototype,loc=gl.getUniformLocation,mat=gl.uniformMatrix4fv,projections=new WeakSet()
   gl.getUniformLocation=function(p,n){const l=loc.call(this,p,n);if(l&&n==='projectionMatrix')projections.add(l);return l}
   gl.uniformMatrix4fv=function(...a){if(projections.has(a[0])&&Math.abs(a[2][11]+1)<.001)window.proj=[...a[2]];return mat.apply(this,a)}
 },sky.s)
 await page.route('/farm-fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><link rel="icon" href="/lake.svg">'}),{times:1})
 await page.goto('/farm-fixture')
 await snapshot(page,farm)
 await page.goto('/?env=V'+id)
 await page.waitForFunction(()=>document.querySelector('footer')&&window.view)
 await page.evaluate(async()=>{
   const canvas=document.querySelector('canvas')
   let f=canvas[Object.keys(canvas).find(k=>k.startsWith('__reactFiber'))]
   while(f&&!f.memoizedProps?.session)f=f.return
   if(!f)throw Error('Cannot locate scene props')
   const {session,input,environment,steady}=f.memoizedProps
   if(!steady)throw Error('Steady required')
   const gl=canvas.getContext('webgl2')
   const raf=()=>new Promise(requestAnimationFrame)
   const step=async n=>{
     while(n>0){
       const size=Math.min(5,n)
       window.sim+=size*1000/60
       await raf()
       n-=size
     }
   }
   const eye=()=>{
     const m=new DOMMatrix(window.view).inverse()
     return {x:m.m41,y:m.m42,z:m.m43,yaw:Math.atan2(m.m31,m.m33),pitch:-Math.asin(m.m32),roll:Math.atan2(m.m12,m.m22),fov:2*Math.atan(1/window.proj[5])*180/Math.PI}
   }
   const read=()=>{
     const {farm,agents,fixtures,fishing,tick}=session
     const {phase,distance,elapsed,cast}=fishing
     const a=agents[0]
     return {eye:eye(),view:window.view,projection:window.proj,tick,sky:environment.read(),target:input.aimId,
       display:[innerWidth,innerHeight,devicePixelRatio,gl.drawingBufferWidth,gl.drawingBufferHeight,matchMedia('(pointer: coarse)').matches],
       gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
       plots:[farm.plots['plot-5'],farm.plots['plot-4']],glass:Object.keys(farm.plots).filter(k=>k.startsWith('glass')).length,
       hen:{id:a.home.id,x:a.x,z:a.z,mode:a.mode,elapsed:a.elapsed,dip:Math.max(0,Math.sin(a.elapsed*7.4))**2,count:agents.length,food:farm.herd.food},
       lamp:fixtures.light,fire:fixtures.fire,warmth:fixtures.warmth,door:fixtures.door.progress,
       line:{phase,distance,elapsed,cast},hud:!!document.querySelector('footer')?.offsetWidth}
   }
   Object.assign(window,{audit:{session,input,environment,read,step,eye,raf}})
   await raf();await raf()
 })
 const name='V'+id+'-'+variant, snaps=[]
 const read=()=>page.evaluate(()=>window.audit.read())
 const step=n=>page.evaluate(n=>window.audit.step(n),n)
 const key=async(k,n=1,rest=15)=>{
   await page.keyboard.down(k);await step(n);await page.keyboard.up(k);await step(rest)
 }
 const aim=async(yaw,pitch)=>page.evaluate(async([yaw,pitch])=>{
   const {input,eye,step}=window.audit
   const p=eye(),dy=p.yaw-yaw
   input.look(Math.atan2(Math.sin(dy),Math.cos(dy))/.003,(p.pitch-pitch)/.003)
   await step(10)
 },[yaw,pitch])
 const walk=async(k,target)=>{
   const e=(await read()).eye
   const len=Math.abs(target-('ad'.includes(k)?e.x:e.z))
   await key(k,Math.round(len*60/2.65)+1)
 }
 const shot=async(label)=>{
   const file=name+'-'+label+'.png'
   const state=await read()
   const hash=sha(await page.screenshot({path:out+file}))
   snaps.push({file,hash,tick:state.tick,hud:state.hud,eye:state.eye,hen:state.hen,line:state.line,target:state.target})
 }

 if([2,3,5].includes(id)){
   await walk('w',-5)
   await walk('d',id===2?17.1:id===3?25:14)
   await walk('s',positions[id][1])
   if(id===3)await walk('a',23.8)
 }
 if(id===4)await walk('w',-18)
 if(id===6){
   await page.evaluate(()=>{const f=window.audit.session.fixtures;f.setLight(f.switch,'on',0);f.fire=true})
   await aim(Math.PI,-.18);await key('e',2,56);await aim(0,-.105)
   await walk('s',4)
 }
 if(id===2)await key('4',1,32)
 if(id===4){
   await key('6',1,32)
   await page.keyboard.down('e');await step(71)
   if(variant==='a')await shot('charge')
   await page.evaluate(()=>{
     const line=window.audit.session.fishing
     if(line.phase!=='Charging'||Math.abs(line.cast-20)>.2)throw Error('cast '+line.phase+' '+line.cast)
     line.cast=20 // exact fixture between two quantized charge steps, before clearCast()
   })
   await page.keyboard.up('e');await step(95)
   if(variant==='a')await shot('splash')
   await step(20)
 }
 const [x,z,tx,tz,h]=positions[id]
 const yaw=Math.atan2(x-tx,z-tz),pitch=Math.atan2(h-1.65,Math.hypot(x-tx,z-tz))
 await aim(yaw,pitch)
 if(id===2)await step(750-(await read()).tick)
 if(id===3){
   await step(1495-(await read()).tick)
   if(variant==='a')await shot('approach')
   await step(70)
 }
 if(id===1)await step(90)
 const state=await read()
 const e=state.eye
 const dy=e.yaw-yaw
 const errorsPose={m:Math.hypot(e.x-x,e.y-2.13,e.z-z),deg:Math.max(Math.abs(Math.atan2(Math.sin(dy),Math.cos(dy))),Math.abs(e.pitch-pitch),Math.abs(e.roll))*180/Math.PI}
 console.log(name,state.tick,errorsPose,e.x,e.z,id===3?state.hen:id===4?state.line:id===2?[state.plots[0].moisture,state.target]:state.lamp,errors)
 if(mode==='probe')console.log(state.gpu,state.display,state.sky,state.eye)
 if(errorsPose.m>.05||errorsPose.deg>.5||Math.abs(e.fov-70)>.001||state.display[5]!==coarse||
     id===4&&state.line.phase!=='Waiting'||id===3&&variant!=='night'&&(state.hen.mode!=='eat'||state.hen.dip<.95))throw Error(name+' mismatch')
 if(mode==='trace'){
   await page.waitForTimeout(3000)
   const trace=await page.evaluate(async()=>{
     const {session,raf}=window.audit
     const slow=[],frames=[],events=[]
     const gl=WebGL2RenderingContext.prototype
     window.resumeClock()
     const start=performance.now()
     for(const key of ['getProgramInfoLog','getShaderInfoLog','getProgramParameter','getActiveUniform','getUniformLocation','bufferData','texImage2D','texSubImage2D','drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
       const fn=gl[key]
       gl[key]=function(...args){
         const t=performance.now(),result=fn.apply(this,args),ms=performance.now()-t
         if(ms>5)slow.push({key,t:t-start,ms})
         return result
       }
     }
     const obs=new PerformanceObserver(list=>{
       for(const e of list.getEntries())if(e.startTime>=origin)events.push({t:e.startTime-origin,duration:e.duration,scripts:e.scripts.map(s=>[s.invoker,s.duration,s.sourceCharPosition])})
     })
     const origin=await raf()
     obs.observe({type:'long-animation-frame'})
     let last=origin
     while(last-origin<17000){
       window.draws=0
       const t=await raf()
       if(t-last>45||Math.abs(t-origin-13600)<400)frames.push({end:t-origin,ms:t-last,draws:window.draws,tick:session.tick,mode:session.agents[0].mode})
       last=t
     }
     obs.disconnect()
     return {slow,frames,events}
   })
   json('trace',{state,errors,trace})
   console.log(trace.slow.filter(e=>e.ms>30),trace.frames.filter(f=>f.ms>50))
   await page.context().close()
   return
 }
 if(mode==='room'){
   await aim(0,-.105)
   await walk('s',4.86)
   await walk('a',-1.96)
   await aim(.72,-.34)
   await shot('fire')
   await key('4',1,40)
   await aim(.72,-.62)
   await shot('hand')
   json(name,{state,errorsPose,sky,errors,snaps})
   await page.context().close()
   return
 }
 if(mode==='tour'){
   const trace=[]
   const mark=async label=>trace.push({label,...await read()})
   const change=async data=>page.evaluate(s=>window.lockSky(s),data.s)
   await mark('porch')
   await aim(0,-.105)
   await walk('w',-10)
   for(const angle of [-1.1,1.1,0]){
     for(let i=20;i>0;i--){
       const y=(await read()).eye.yaw
       await aim(y+(angle-y)/i,-.13)
     }
   }
   await mark('shore')
   await walk('s',-5)
   await aim(-Math.PI/2,-.23)
   await key('w',350,18);await mark('garden')
   await key('s',285,18);await mark('far')
   await key('w',254,18);await mark('near')
   await change(environment(5,'rain'))
   await aim(Math.PI,-.15)
   await step(420);await mark('blend')
   await key('w',373,20);await mark('under-roof')
   await step(330);await mark('rain')
   await aim(-Math.PI/2,-.23)
   await key('w',119,18)
   await aim(-Math.PI/2,-1.14);await mark('wall')
   await change(environment(6,'night'))
   await aim(1.92,-.23);await step(440);await mark('dusk')
   await step(450);await mark('night')
   json('tour',{trace,errors})
   const video=page.video()
   await page.context().close()
   await video.saveAs(out+'route.webm')
   console.log(trace.map(p=>[p.label,p.eye.x,p.eye.z]))
   return
 }
 if(mode==='perf'||mode==='check'||mode==='p2'){
   const cwd=process.cwd()
   mkdirSync(out+name)
   process.chdir(out+name)
   process.env.FARM_SAMPLE_MS=mode==='p2'?'60000':'30000'
   process.env.FARM_ROUTE=name
   await page.waitForTimeout(3000)
   await page.evaluate(()=>window.resumeClock())
   const trial=sample(page,name,browser.version())
   if(mode==='check'){
     await page.waitForTimeout(13000)
     for(const tool of ['2','4','2','4']){
       await page.keyboard.press(tool)
       await page.waitForTimeout(800)
     }
   }
   const result=await trial
   console.log(name,result.mean,result.p95,result.p99,result.maxDraws,result.longFrames100ms)
   process.chdir(cwd)
 }else{
   await shot('hud-before')
   await page.keyboard.press('h')
   await page.waitForFunction(()=>!document.querySelector('footer')?.offsetWidth,null,{timeout:2000})
   await shot('clean-before')
   if(variant==='a'){
     if(id===2){
       await key('w',14,20)
       await aim(yaw,-.82)
       await shot('carry')
       await page.keyboard.down('e');await step(7);await shot('tilt')
       await step(28);await shot('pour')
       await page.keyboard.up('e');await step(60);await shot('return')
       await key('2',1,6);await shot('lower')
       await step(10);await shot('raise')
       await step(24);await shot('hoe')
       await key('5',1,38);await shot('basket')
     }
     if(id===3){
       await step(35);await shot('lift')
       await step(16);await shot('peck')
       await step(190);await shot('end')
     }
     if(id===5){
       await key('w',109,22)
       await aim(yaw,-.38)
       await shot('valve')
       await key('e',1,24);await shot('spray')
       await step(135);await shot('end')
     }
     if(id===6){await aim(1.18,-.32);await shot('hearth')}
   }
 }
 json(name,{state,errorsPose,sky,errors,snaps})
 await page.context().close()
}
async function startup(){
 const page=await browser.newPage({baseURL,viewport:{width:1366,height:768}})
 await trackScene(page)
 await page.addInitScript(()=>{
   const g=WebGL2RenderingContext.prototype
   const results=window.markers={}
   let target=false
   const bind=g.bindFramebuffer
   g.bindFramebuffer=function(t,b){if(t!==this.READ_FRAMEBUFFER)target=!!b;return bind.call(this,t,b)}
   const bytes=()=>['navigation','resource'].flatMap(k=>performance.getEntriesByType(k)).map(x=>[new URL(x.name).pathname,x.transferSize,x.encodedBodySize,x.responseEnd])
   for(const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
     const draw=g[name]
     g[name]=function(...a){
       const r=draw.apply(this,a)
       if(!target&&!results.firstDraw){
         results.firstDraw=performance.now()
         results.drawResources=bytes()
         queueMicrotask(()=>{results.mainSubmitted=performance.now();results.mainResources=bytes()})
       }
       return r
     }
   }
   const observer=new MutationObserver(()=>{
     if(!document.querySelector('footer'))return
     observer.disconnect()
     const shift=new KeyboardEvent('keydown',{code:'ShiftLeft',cancelable:true})
     window.dispatchEvent(shift)
     results.control=performance.now()
     results.bound=shift.defaultPrevented
     results.controlResources=bytes()
     window.dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftLeft'}))
   })
   observer.observe(document,{childList:true,subtree:true})
 })
 for(const pass of ['cold','warm']){
   if(pass==='cold')await page.goto('/?env=V2')
   else await page.reload()
   await page.waitForFunction(()=>window.markers?.control)
   await page.waitForTimeout(3000)
   const summary=await page.evaluate(()=>window.markers)
   console.log(pass,summary.mainSubmitted,summary.control,summary.bound)
   json(pass,summary)
 }
 const attempts=[]
 for(const key of ['4','2','6','4','2','6']){
   await page.keyboard.press('1')
   await page.waitForTimeout(1000)
   const observation=page.evaluate(async()=>{
     let previous=await new Promise(requestAnimationFrame)
     const start=previous,frames=[]
     window.trial=true
     while(previous-start<1300){
       window.draws=0
       const t=await new Promise(requestAnimationFrame)
       frames.push([t-start,t-previous,window.draws])
       previous=t
     }
     window.trial=false
     return frames
   })
   await page.waitForFunction(()=>window.trial)
   await page.keyboard.press(key)
   const frames=await observation
   const data={key,max:Math.max(...frames.map(f=>f[1])),draw:Math.max(...frames.map(f=>f[2])),frames}
   attempts.push(data)
   console.log(key,data.max,data.draw)
 }
 json('equip',attempts)
 await page.context().close()
}
try{
 if(mode==='load')await startup()
 else for(const k of selection)for(const v of mode==='p2'?['r1','r2','r3']:mode==='tour'?['day']:mode==='photo'?['a','b','touch1','touch2']:mode==='weather'?(k==='2'?['night']:['day','night']):['one'])await journey(+k,v)
}finally{await browser.close();await server.close()}
