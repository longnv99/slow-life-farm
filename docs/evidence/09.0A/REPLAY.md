# Tái hiện VA-00A

Từ gốc repo, dùng dist production và phiên làm việc riêng. Giữ lịch sử 09.0 nguyên vẹn. Các phép đo chạy nối tiếp, một worker, không mở thêm preview. Không dùng clip, timer query hay CDP trace trong cửa sổ pacing. Selector và lệnh nghiệm thu ở [báo cáo](README.md).

1. Dùng [replay 09.0](../09.0/replay.mjs) làm bản gốc cho bản sao cục bộ trong `test-results/gfx`. Các thay đổi dưới đây là diff cho công cụ đo thủ công. Áp hunk đầu vào bản sao để có `run-final-check-limit.mjs`. Mỗi biến thể tiếp theo dùng một bản sao riêng của file đó. Dòng trống trong diff là ngữ cảnh trống. Không chạy trên thư mục kết quả cũ. Log đầu ra nằm ở `test-results/gfx/limit`. Trường build lưu cả SHA-256 vì HEAD chưa bao gồm diff.
2. Chạy từng lệnh dưới đây. Thay `medium` bằng các mức cần so. Dùng 234 cho Low và High, 2345 cho Medium. Cặp cue cùng màn hình dùng cả ba mức. Cặp touch dùng High và Medium. Bài turn chỉ dùng Low và Medium. Phần tour và command của hồ sơ lấy từ bản ngay trước thay layer xa Low.
3. Các bài glass, dock, feeding dùng đoạn probe và config ở cuối, đặt `STAGE=after`. Dùng hàm sample của repo, giữ thêm thời điểm spike trước frame trong bản sao. Xem [bằng chứng gốc 08](../integration-08/README.md) trước khi đối chiếu. Mốc đối chứng chỉ dùng khi khớp điều kiện ghi trong báo cáo. Lần tái hiện mới không gia hạn PASS cũ.

```powershell
node test-results/gfx/run-final-check-limit.mjs passes 2345 medium
node test-results/gfx/run-final-check-limit.mjs touch 24 low
node test-results/gfx/run-final-check-limit.mjs load 1 medium
node test-results/gfx/run-final-check-limit.mjs command 2 medium
node test-results/gfx/run-final-check-limit.mjs tour 1 medium
node test-results/gfx/same-check-limit.mjs cue 4 medium
node test-results/gfx/cue-final-check-limit.mjs cue 4 high
node test-results/gfx/turn-check-limit.mjs turn 1 low
node test-results/gfx/run-final-check-limit.mjs perf 4 medium
node test-results/gfx/run-final-check-limit.mjs p2 2 medium
$env:STAGE='after'
node node_modules/@playwright/test/cli.js test --config test-results/gfx/probe.config.ts --workers=1 --reporter=list -g "glass|dock|feeding"
```

## run-final-check-limit.mjs

```diff
@@ -6,5 +6,5 @@ import { createHash } from 'node:crypto'
 import { execFileSync } from 'node:child_process'
 const [mode='photo',selection='123456'] = process.argv.slice(2)
-const out='test-results/va-'+mode+'/'
+const quality=process.argv[4]||'original',out='test-results/gfx/limit/'+quality+'-'+mode+'/'
 mkdirSync(out,{recursive:true})
 const sha=b=>createHash('sha256').update(b).digest('hex')
@@ -50,5 +50,5 @@ function environment(id,variant){
 }
 async function journey(id,variant){
- const coarse=variant.startsWith('touch')
+ const coarse=mode==='touch'||variant.startsWith('touch')
  const viewport=coarse?{width:844,height:390}:{width:1366,height:768}
  const page=await browser.newPage({baseURL,viewport,...(mode==='tour'?{recordVideo:{dir:out,size:{width:1024,height:576}}}:{}),hasTouch:coarse,isMobile:coarse,reducedMotion:'reduce',timezoneId:'Asia/Ho_Chi_Minh'})
@@ -58,4 +58,72 @@ async function journey(id,variant){
  const sky=environment(id,variant)
  await trackScene(page)
+if(mode==='passes'||mode==='touch')await page.addInitScript(()=>{
+ const g=WebGL2RenderingContext.prototype
+ const wrap=(key,callback)=>{const fn=g[key];g[key]=function(...a){const value=fn.apply(this,a);callback(this,value,...a);return value}}
+ const buffers=new Map(),bindings=new Map(),textures=new Map(),programs=new Set()
+ let tex,fb,size,frame={},record=[],gpu
+ window.metrics=()=>({buffers:buffers.size,bytes:[...buffers.values()].reduce((n,x)=>n+x,0),textures:[...textures.values()],programs:programs.size,gpu})
+ wrap('bindBuffer',(_,v,t,b)=>bindings.set(t,b))
+ wrap('bufferData',(_,v,t,x)=>buffers.set(bindings.get(t),x.byteLength??x))
+ wrap('deleteBuffer',(_,v,b)=>buffers.delete(b))
+ wrap('bindTexture',(_,v,t,x)=>tex=x)
+ wrap('texStorage2D',(_,v,t,l,f,w,h)=>textures.set(tex,[w,h,l,f]))
+ wrap('deleteTexture',(_,v,b)=>textures.delete(b))
+ wrap('createProgram',(_,v)=>programs.add(v))
+ wrap('deleteProgram',(_,v,b)=>programs.delete(b))
+ wrap('bindFramebuffer',(gl,v,t,b)=>{if(t!==gl.READ_FRAMEBUFFER)fb=b})
+ wrap('viewport',(_,v,x,y,w,h)=>size=w+'x'+h)
+ const real=performance.now.bind(performance)
+ const queries=[]
+ let query,ext,context
+ const end=()=>{
+   if(!query)return
+   context.endQuery(ext.TIME_ELAPSED_EXT)
+   query=null
+ }
+ const poll=()=>{
+   if(!ext)return
+   const gl=context,disjoint=gl.getParameter(ext.GPU_DISJOINT_EXT)
+   while(queries.length){
+     const [q,p]=queries[0]
+     if(!disjoint&&!gl.getQueryParameter(q,gl.QUERY_RESULT_AVAILABLE))break
+     if(!disjoint)p.gpuMs=gl.getQueryParameter(q,gl.QUERY_RESULT)/1e6
+     gl.deleteQuery(q)
+     queries.shift()
+   }
+ }
+ const bind=g.bindFramebuffer
+ g.bindFramebuffer=function(t,b){
+   if(t!==this.READ_FRAMEBUFFER&&fb!==b)end()
+   return bind.call(this,t,b)
+ }
+ for(const k of ['drawElements','drawArrays','drawArraysInstanced','drawElementsInstanced']){
+   const fn=g[k]
+   g[k]=function(...a){
+     const gl=this
+     if(gpu===undefined){
+       context=gl
+       ext=gl.getExtension('EXT_disjoint_timer_query_webgl2')
+       gpu=!!ext
+     }
+     const key=fb?size:'main',now=real()
+     const p=frame[key]??={draw:0,tri:0,first:now,last:now}
+     if(ext&&!query){
+       query=gl.createQuery()
+       gl.beginQuery(ext.TIME_ELAPSED_EXT,query)
+       queries.push([query,p])
+     }
+     p.draw++
+     const value=fn.apply(this,a)
+     p.last=real()
+     if(a[0]===gl.TRIANGLES)p.tri+=a[k.includes('Arrays')?2:1]*(k.includes('Instanced')?a.at(-1):1)/3
+     return value
+   }
+ }
+ const tick=()=>{end();poll();if(frame.main)record.push(frame);frame={};requestAnimationFrame(tick)}
+ requestAnimationFrame(tick)
+ window.take=()=>{const old=record;record=[];return old}
+})
+
  await page.addInitScript(s=>{
    // Replace only the mock snapshot at its creation, before Atmosphere reads it.
@@ -76,5 +144,5 @@ async function journey(id,variant){
  await page.goto('/farm-fixture')
  await snapshot(page,farm)
- await page.goto('/?env=V'+id)
+ await page.goto('/?env=V'+id+'&quality='+quality)
  await page.waitForFunction(()=>document.querySelector('footer')&&window.view)
  await page.evaluate(async()=>{
@@ -182,4 +250,97 @@ async function journey(id,variant){
  if(errorsPose.m>.05||errorsPose.deg>.5||Math.abs(e.fov-70)>.001||state.display[5]!==coarse||
      id===4&&state.line.phase!=='Waiting'||id===3&&variant!=='night'&&(state.hen.mode!=='eat'||state.hen.dip<.95))throw Error(name+' mismatch')
+ ﻿if(mode==='cpu'||mode==='command'){
+   await page.waitForTimeout(3000)
+   const cd=await page.context().newCDPSession(page),ev=[]
+   cd.on('Tracing.dataCollected',({value})=>ev.push(...value))
+   await page.evaluate(()=>{
+     window.idb=[];window.frames=[]
+     const {session}=audit
+     const proto=IDBDatabase.prototype,t=proto.transaction
+     proto.transaction=function(...a){
+       const tx=t.apply(this,a)
+       const entry={start:performance.now()-window.originTrace,tick:session.tick,mode:tx.mode}
+       idb.push(entry)
+       tx.addEventListener('complete',()=>entry.end=performance.now()-window.originTrace)
+       return tx
+     }
+     resumeClock()
+     window.originTrace=performance.now()
+     let prev=originTrace
+     const log=()=>{
+       const now=performance.now()
+       const at=now-originTrace
+       if(now-prev>45||at>13200&&at<14100)frames.push({at,dt:now-prev,tick:session.tick,draws:window.draws,slot:audit.input.aimId})
+       window.draws=0
+       prev=now
+       if(at<16500)requestAnimationFrame(log)
+     }
+     requestAnimationFrame(log)
+   })
+   await page.waitForTimeout(11500)
+   await cd.send('Tracing.start',{categories:'devtools.timeline,gpu,blink.user_timing,v8,indexeddb,disabled-by-default-gpu.service',transferMode:'ReportEvents'})
+   const mark=await page.evaluate(()=>{performance.mark('trace-sync');return performance.now()-originTrace})
+   if(mode==='command'){
+     await page.waitForTimeout(Math.max(0,13490-mark))
+     await page.keyboard.press('6')
+     await page.waitForTimeout(400)
+   }
+   await page.waitForFunction(()=>performance.now()-originTrace>=15200)
+   const finish=new Promise(r=>cd.once('Tracing.tracingComplete',r))
+   await cd.send('Tracing.end');await finish
+   const sync=ev.find(e=>e.name==='trace-sync').ts/1000-mark
+   const threads=new Map(ev.filter(e=>e.name==='thread_name').map(e=>[e.tid,e.args.name]))
+   const events=ev.filter(e=>e.dur>=4000&&e.ts/1000-sync<15000&&(e.ts+e.dur)/1000-sync>=12000)
+     .map(e=>[e.ts/1000-sync,e.dur/1000,threads.get(e.tid),e.name]).sort((a,b)=>b[1]-a[1]).slice(0,45)
+   const data=await page.evaluate(()=>({idb,frames,rod:audit.input.rodSelected,end:audit.read()}))
+   json(mode,{state,errors,events,...data})
+   console.log(errors,data.idb,events.slice(0,12),data.frames.filter(f=>f.dt>50),data.rod)
+   await page.context().close()
+   return
+ }
+
+
+if(mode==='passes'||mode==='touch'){
+   const take=()=>page.evaluate(()=>take())
+   await page.waitForTimeout(200)
+   const init=await take()
+   const digest=async()=>sha(JSON.stringify(await page.evaluate(()=>audit.session.farm)))
+   const summary={farm:await digest(),state,first:init[0],memory:await page.evaluate(()=>metrics()),errors}
+   await shot('main')
+   await take()
+   await step(60)
+   await page.waitForTimeout(160)
+   summary.still=await take()
+   const rotate=async angle=>{
+     await page.evaluate(async angle=>{
+       const {input,eye,step}=audit
+       const p=eye(),d=p.yaw-angle
+       input.look(Math.atan2(Math.sin(d),Math.cos(d))/.003,(p.pitch+.13)/.003)
+       await step(1);await step(1)
+     },angle)
+     return take()
+   }
+   summary.away=await rotate(Math.PI)
+   await step(60)
+   summary.hidden=await take()
+   summary.back=await rotate(Math.atan2(x,z+37))
+   await shot('back')
+   summary.last=await read()
+   summary.endFarm=await digest()
+   summary.cycle=[]
+   for(let i=0;i<4;i++){
+     await rotate(Math.PI); await rotate(Math.atan2(x,z+37))
+     await page.waitForTimeout(120)
+     const m=await page.evaluate(()=>metrics())
+     summary.cycle.push([m.buffers,m.bytes,m.textures.length,m.programs])
+   }
+   summary.snaps=snaps
+   summary.memoryEnd=await page.evaluate(()=>metrics())
+   json(name,summary)
+   console.log(name,summary.first,summary.memory.bytes,summary.memory.gpu,summary.still.map(x=>Object.keys(x).length),summary.back.map(x=>Object.keys(x)))
+   await page.context().close()
+   return
+ }
+
  if(mode==='trace'){
    await page.waitForTimeout(3000)
@@ -358,5 +519,5 @@ async function startup(){
  })
  for(const pass of ['cold','warm']){
-   if(pass==='cold')await page.goto('/?env=V2')
+   if(pass==='cold')await page.goto('/?env=V2&quality='+quality)
    else await page.reload()
    await page.waitForFunction(()=>window.markers?.control)
@@ -397,2 +558,3 @@ try{
  else for(const k of selection)for(const v of mode==='p2'?['r1','r2','r3']:mode==='tour'?['day']:mode==='photo'?['a','b','touch1','touch2']:mode==='weather'?(k==='2'?['night']:['day','night']):['one'])await journey(+k,v)
 }finally{await browser.close();await server.close()}
+
```

## same-check-limit.mjs

```diff
@@ -6,5 +6,5 @@ import { createHash } from 'node:crypto'
 import { execFileSync } from 'node:child_process'
 const [mode='photo',selection='123456'] = process.argv.slice(2)
-const quality=process.argv[4]||'original',out='test-results/gfx/limit/'+quality+'-'+mode+'/'
+const quality=process.argv[4]||'original',out='test-results/gfx/limit-same/'+quality+'-'+mode+'/'
 mkdirSync(out,{recursive:true})
 const sha=b=>createHash('sha256').update(b).digest('hex')
@@ -50,5 +50,5 @@ function environment(id,variant){
 }
 async function journey(id,variant){
- const coarse=mode==='touch'||variant.startsWith('touch')
+ const coarse=false
  const viewport=coarse?{width:844,height:390}:{width:1366,height:768}
  const page=await browser.newPage({baseURL,viewport,...(mode==='tour'?{recordVideo:{dir:out,size:{width:1024,height:576}}}:{}),hasTouch:coarse,isMobile:coarse,reducedMotion:'reduce',timezoneId:'Asia/Ho_Chi_Minh'})
@@ -152,5 +152,5 @@ if(mode==='passes'||mode==='touch')await page.addInitScript(()=>{
    if(!f)throw Error('Cannot locate scene props')
    const {session,input,environment,steady}=f.memoizedProps
-   if(!steady)throw Error('Steady required')
+   Object.assign(window,{vibes:[],steady});navigator.vibrate=ms=>{vibes.push(ms);return true}
    const gl=canvas.getContext('webgl2')
    const raf=()=>new Promise(requestAnimationFrame)
@@ -247,4 +247,31 @@ if(mode==='passes'||mode==='touch')await page.addInitScript(()=>{
  const errorsPose={m:Math.hypot(e.x-x,e.y-2.13,e.z-z),deg:Math.max(Math.abs(Math.atan2(Math.sin(dy),Math.cos(dy))),Math.abs(e.pitch-pitch),Math.abs(e.roll))*180/Math.PI}
  console.log(name,state.tick,errorsPose,e.x,e.z,id===3?state.hen:id===4?state.line:id===2?[state.plots[0].moisture,state.target]:state.lamp,errors)
+ if(mode==='cue'){
+   const before=await read()
+   const cdp=await page.context().newCDPSession(page)
+   if(coarse)await page.touchscreen.tap(350,152)
+   const selected=await page.evaluate(()=>({touch:audit.input.touchAim,steady,wait:audit.session.fishing.wait,species:audit.session.fishing.species}))
+   const ticks=await page.evaluate(()=>Math.ceil((audit.session.fishing.wait-audit.session.fishing.elapsed)*60))
+   await step(ticks+1)
+   const bite=await read()
+   await shot('bite')
+   const vibration=await page.evaluate(()=>vibes)
+   if(coarse){
+     const b=await page.locator('.action').boundingBox()
+     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+30,y:b.y+30}]})
+   }else await page.keyboard.down('e')
+   await step(5)
+   const hook=await read()
+   await shot('hook')
+   if(coarse)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
+   else await page.keyboard.up('e')
+   await step(12)
+   const end=await read()
+   json('cue',{before,selected,bite,vibration,hook,end,errors,snaps})
+   console.log({selected,phase:bite.line.phase,vibration,hook:hook.line.phase,errors})
+   if(bite.line.phase!=='Bite'||hook.line.phase!=='Reeling'||vibration.includes(55)!==(coarse&&!selected.steady)||errors.length)throw Error('cue')
+   await page.context().close()
+   return
+ }
  if(mode==='probe')console.log(state.gpu,state.display,state.sky,state.eye)
  if(errorsPose.m>.05||errorsPose.deg>.5||Math.abs(e.fov-70)>.001||state.display[5]!==coarse||
```

## cue-final-check-limit.mjs

```diff
@@ -50,7 +50,7 @@ function environment(id,variant){
 }
 async function journey(id,variant){
- const coarse=mode==='touch'||variant.startsWith('touch')
+ const coarse=quality!=='low'
  const viewport=coarse?{width:844,height:390}:{width:1366,height:768}
- const page=await browser.newPage({baseURL,viewport,...(mode==='tour'?{recordVideo:{dir:out,size:{width:1024,height:576}}}:{}),hasTouch:coarse,isMobile:coarse,reducedMotion:'reduce',timezoneId:'Asia/Ho_Chi_Minh'})
+ const page=await browser.newPage({baseURL,viewport,...(mode==='tour'?{recordVideo:{dir:out,size:{width:1024,height:576}}}:{}),hasTouch:coarse,isMobile:coarse,reducedMotion:quality==='medium'?'reduce':'no-preference',timezoneId:'Asia/Ho_Chi_Minh'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
@@ -152,5 +152,5 @@ if(mode==='passes'||mode==='touch')await page.addInitScript(()=>{
    if(!f)throw Error('Cannot locate scene props')
    const {session,input,environment,steady}=f.memoizedProps
-   if(!steady)throw Error('Steady required')
+   Object.assign(window,{vibes:[],steady});navigator.vibrate=ms=>{vibes.push(ms);return true}
    const gl=canvas.getContext('webgl2')
    const raf=()=>new Promise(requestAnimationFrame)
@@ -247,4 +247,31 @@ if(mode==='passes'||mode==='touch')await page.addInitScript(()=>{
  const errorsPose={m:Math.hypot(e.x-x,e.y-2.13,e.z-z),deg:Math.max(Math.abs(Math.atan2(Math.sin(dy),Math.cos(dy))),Math.abs(e.pitch-pitch),Math.abs(e.roll))*180/Math.PI}
  console.log(name,state.tick,errorsPose,e.x,e.z,id===3?state.hen:id===4?state.line:id===2?[state.plots[0].moisture,state.target]:state.lamp,errors)
+ if(mode==='cue'){
+   const before=await read()
+   const cdp=await page.context().newCDPSession(page)
+   if(coarse)await page.touchscreen.tap(350,152)
+   const selected=await page.evaluate(()=>({touch:audit.input.touchAim,steady,wait:audit.session.fishing.wait,species:audit.session.fishing.species}))
+   const ticks=await page.evaluate(()=>Math.ceil((audit.session.fishing.wait-audit.session.fishing.elapsed)*60))
+   await step(ticks+1)
+   const bite=await read()
+   await shot('bite')
+   const vibration=await page.evaluate(()=>vibes)
+   if(coarse){
+     const b=await page.locator('.action').boundingBox()
+     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+30,y:b.y+30}]})
+   }else await page.keyboard.down('e')
+   await step(5)
+   const hook=await read()
+   await shot('hook')
+   if(coarse)await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
+   else await page.keyboard.up('e')
+   await step(12)
+   const end=await read()
+   json('cue',{before,selected,bite,vibration,hook,end,errors,snaps})
+   console.log({selected,phase:bite.line.phase,vibration,hook:hook.line.phase,errors})
+   if(bite.line.phase!=='Bite'||hook.line.phase!=='Reeling'||vibration.includes(55)!==(coarse&&!selected.steady)||errors.length)throw Error('cue')
+   await page.context().close()
+   return
+ }
  if(mode==='probe')console.log(state.gpu,state.display,state.sky,state.eye)
  if(errorsPose.m>.05||errorsPose.deg>.5||Math.abs(e.fov-70)>.001||state.display[5]!==coarse||
```

## turn-check-limit.mjs

```diff
@@ -555,5 +555,66 @@ async function startup(){
 }
 try{
- if(mode==='load')await startup()
+ if(mode==='turn'){
+ const v=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
+ const {expanded}=await v.ssrLoadModule('/tests/fullFarm.ts')
+ const {supplies}=await v.ssrLoadModule('/src/animals/herd.ts')
+ const {open,walk,controls}=await v.ssrLoadModule('/tests/browser/support.ts')
+ const farm=expanded()
+ for(const a of farm.herd.animals){a.hunger=80.5;supplies(farm.herd,a.species).food++}
+ await v.close()
+ const page=await browser.newPage({baseURL,viewport:{width:1366,height:768},reducedMotion:'reduce'})
+ await trackScene(page)
+ await page.addInitScript(q=>{
+   if(location.pathname==='/')history.replaceState(null,'','?env=V2&quality='+q)
+   const gl=WebGL2RenderingContext.prototype,bind=gl.bindFramebuffer,view=gl.viewport
+   let target=null,size='',counts={}
+   gl.bindFramebuffer=function(t,v){if(t!==this.READ_FRAMEBUFFER)target=v;return bind.call(this,t,v)}
+   gl.viewport=function(x,y,w,h){size=w+'x'+h;return view.call(this,x,y,w,h)}
+   for(const k of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']){
+     const fn=gl[k];gl[k]=function(...args){
+       const label=target?size:'screen';counts[label]=(counts[label]||0)+1
+       return Reflect.apply(fn,this,args)
+     }
+   }
+   window.hist=[]
+   const frame=t=>{if(counts.screen)hist.push({t,counts,all:Object.values(counts).reduce((a,b)=>a+b,0),order:Object.keys(counts)});counts={};requestAnimationFrame(frame)}
+   requestAnimationFrame(frame)
+ },quality)
+ const errors=await open(page,farm,'V2')
+ await page.keyboard.down('Shift')
+ await walk(page,'w',-4.95);await walk(page,'a',-29);await walk(page,'s',14.4)
+ await page.keyboard.up('Shift')
+ const aim=controls(page,false)
+ await aim(-28.6,24,.86)
+ await page.waitForTimeout(3000)
+ const reset=()=>page.evaluate(()=>{hist.length=0})
+ const collect=()=>page.evaluate(()=>{
+   const gl=document.querySelector('canvas').getContext('webgl2')
+   const m=new DOMMatrix(window.view).inverse()
+   const angle=Math.atan2(m.m31,m.m33)
+   return {angle,x:m.m41,z:m.m43,dpr:devicePixelRatio,width:gl.drawingBufferWidth,frames:hist.length,
+     mirrors:hist.filter(f=>f.order.some(k=>k!=='screen'&&k.split('x')[0]!==k.split('x')[1])).length,
+     peak:hist.reduce((a,b)=>a.all>b.all?a:b),sequence:hist.filter(f=>f.order.length>1).slice(0,4)}
+ })
+ await reset()
+ await page.waitForTimeout(14000)
+ const hidden=await collect()
+ await page.screenshot({path:out+'flock.png'})
+ await reset()
+ await aim(0,-37,.45)
+ await page.waitForTimeout(650)
+ const turn=await collect()
+ await page.screenshot({path:out+'lake.png'})
+ await reset()
+ await aim(-28.6,24,.86)
+ await page.waitForTimeout(1000)
+ const back=await collect()
+ const summary={hidden,turn,back,errors,agents:farm.herd.animals.length}
+ console.log(summary)
+ json('turn',summary)
+ if(hidden.mirrors||!turn.mirrors||errors.length)throw Error('turn')
+ await page.context().close()
+}
+ else if(mode==='load')await startup()
  else for(const k of selection)for(const v of mode==='p2'?['r1','r2','r3']:mode==='tour'?['day']:mode==='photo'?['a','b','touch1','touch2']:mode==='weather'?(k==='2'?['night']:['day','night']):['one'])await journey(+k,v)
 }finally{await browser.close();await server.close()}
```

## probe.config.ts

```ts
import {defineConfig} from '@playwright/test'
import base from '../../playwright.config'
export default defineConfig({...base,testDir:'.', testMatch:'probe.ts', outputDir:'out',timeout:125000, webServer:{...base.webServer as object,cwd:'../..'}, projects:[{name:'chromium'}]})
```

## probe.ts

```ts
import {test,expect} from '@playwright/test'
import {trackScene,open,controls,walk,snapshot} from '../../tests/browser/support'
import {expanded} from '../../tests/fullFarm'
import {sample} from './sample'
import {writeFileSync} from 'node:fs'
const stage=process.env.STAGE
const dir='test-results/gfx/'+stage+'-'
const log=(name:string,value:any)=>writeFileSync(dir+name+'.json',JSON.stringify(value,null,2))
test.use({viewport:{width:1366,height:768},video:'off'})
for(const route of ['glass','dock']) for(let i=1;i<=3;i++) test(route+' '+i,{tag:'@performance'},async({page,browser})=>{
  const warnings:string[]=[], steps:any[]=[], calls:string[]=[]
  page.on('console',m=>{if(m.type()==='warning')warnings.push(m.text())})
  page.on('request',r=>{if(r.url().includes('open-meteo'))calls.push('forecast')})
  await trackScene(page)
  if(stage==='base')await page.addInitScript(()=>{if(location.pathname==='/')history.replaceState(null,'','?pb06=rain')})
  const errors=await open(page,expanded(),'V5')
  if(route==='glass'){
    await walk(page,'w',-4.93)
    await walk(page,'d',13.96)
    await walk(page,'s',8.3)
  }else await walk(page,'w',-18.2)
  await page.waitForTimeout(3000)
  process.env.FARM_ROUTE=route
  process.env.FARM_SAMPLE_MS='60000'
  const measure=sample(page,route,browser.version())
  await page.waitForFunction(()=>window.measuring)
  const start=Date.now()
  const mark=(state:string)=>steps.push([state,Date.now()-start])
  if(route==='glass'){
    for(let j=0;j<2;j++){
      await walk(page,'s',12.2);mark('in')
      await page.waitForTimeout(1500)
      await walk(page,'w',8.3);mark('out')
      await page.waitForTimeout(1500)
    }
  }else{
    await page.keyboard.press('6')
    const hud=page.locator('.line-hud')
    const phase=async(state:string)=>{await expect(hud).toHaveAttribute('data-phase',state,{timeout:state==='Bite'?65000:10000});mark(state)}
    await phase('Idle')
    await page.mouse.move(550,230)
    await page.mouse.down()
    await phase('Charging')
    await page.waitForTimeout(640)
    await page.mouse.up()
    await phase('Waiting')
    await phase('Bite')
    await page.mouse.down()
    await phase('Reeling')
    await page.waitForTimeout(1800)
    await page.mouse.up()
    mark('release')
  }
  const result=await measure
  console.log(route,i,result.mean,result.p95,result.p99,result.maxFrameMs,result.maxDraws,warnings,errors)
  log(route+i,{...result,warnings,errors,steps,calls})
  expect(errors).toEqual([])
  expect(calls).toEqual([])
  expect(steps.at(-1)[1]).toBeLessThan(60000)
})
import {supplies} from '../../src/animals/herd'
import {validFarm} from '../../src/farm/farm'
for(let i=1;i<=3;i++) test('feeding '+i,{tag:'@performance'},async({page,browser})=>{
  const farm=expanded(),warnings:string[]=[]
  for(const a of farm.herd.animals){a.hunger=80.5; supplies(farm.herd,a.species).food++}
  expect(validFarm(farm)).toBe(true)
  expect(farm.herd.animals.length).toBe(16)
  page.on('console',m=>{if(m.type()==='warning')warnings.push(m.text())})
  await trackScene(page)
  const errors=await open(page,farm,'V2')
  await page.keyboard.down('Shift')
  await walk(page,'w',-4.95)
  await walk(page,'a',-29)
  await walk(page,'s',14.4)
  await page.keyboard.up('Shift')
  await controls(page,false)(-28.6,24,.86)
  await page.waitForTimeout(3000)
  async function read(){
    const f=(await snapshot(page))!.data
    return {active:f.activeSeconds, bins:[f.herd.food,...Object.values(f.herd.pens).map(x=>x.food)], fed:f.herd.animals.filter(a=>a.hunger>90).length}
  }
  const initial=await read()
  process.env.FARM_ROUTE='feeding'
  process.env.FARM_SAMPLE_MS='60000'
  const result=await sample(page,'feeding',browser.version())
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.waitForTimeout(450)
  const end=await read()
  log('feeding'+i,{...result,warnings,errors,initial,end})
  console.log('feeding',i,result.mean,result.maxFrameMs,result.maxDraws,warnings,errors,initial,end)
  expect(errors).toEqual([])
  expect(initial.fed).toBe(0)
  expect(end.fed).toBe(16)
})
```

## sample.ts

```ts
import type { Page } from '@playwright/test'
import { writeFileSync } from 'node:fs'

// This is also called by eligible exclusive journeys. Same frame window,
// instrumentation, warm-up and browser flags as the dedicated invocation.
export async function sample(page: Page, route: string, browser: string) {
  const duration = Number(process.env.FARM_SAMPLE_MS)
  if (![30000, 60000].includes(duration) || process.env.FARM_ROUTE !== route)
    throw Error('Invalid sample protocol')
  const cdp = await page.context().newCDPSession(page)
  const before = await cdp.send('Runtime.getHeapUsage')
  const metrics = await page.evaluate(async ms => {
    const state = window as Window & { draws?: number }
    const gl = document.querySelector('canvas')!.getContext('webgl2')!
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const gpu = ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
    const deltas: number[] = [], calls: number[] = []
    let last = await new Promise<number>(requestAnimationFrame)
    const start = last
    Object.assign(window, { measuring: true })
    while (last - start < ms) {
      state.draws = 0
      const now = await new Promise<number>(requestAnimationFrame)
      deltas.push(now - last)
      calls.push(state.draws)
      last = now
    }
    const sorted = [...deltas].sort((a, b) => a - b)
    const quantile = (p: number) => sorted[Math.floor(p * sorted.length)]!
    calls.sort((a, b) => a - b)
    return { gpu, width: innerWidth, height: innerHeight, dpr: devicePixelRatio,
      frames: deltas.length, ms: last - start, deltas, mean: deltas.length * 1000 / (last - start),
      fps: 1000 / quantile(.5), p95: quantile(.95), p99: quantile(.99), maxFrameMs: sorted.at(-1),
      longFrames50ms: deltas.filter(t => t > 50).length, longFrames100ms: deltas.filter(t => t > 100).length,
      medianDraws: calls[Math.floor(calls.length / 2)], maxDraws: calls.at(-1) }
  }, duration)
  const after = await cdp.send('Runtime.getHeapUsage')
  await cdp.detach()
  if (!metrics.medianDraws || !metrics.gpu) throw Error('Incomplete frame or GPU data')
  const record = { route, duration, browser, ...metrics, before, after }

  let at=0;const spikes:number[][]=[];for(const ms of record.deltas){if(ms>100) spikes.push([at,ms]);at+=ms};return { ...record, spikes }
}
```

## input.ts

Dùng bản sao cấu hình probe với `testMatch` là `input.ts`. Ca review cần có ảnh và clip trong thư mục báo cáo.



```ts
import {test,expect} from '@playwright/test'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
test.use({viewport:{width:1366,height:768},video:'off'})
test('input @performance',async({page})=>{
 const result={}
 for(const level of ['medium','low','high']){
  await page.goto('/?env=V2&quality='+level)
  await page.waitForSelector('footer')
  await page.evaluate(()=>{
   const canvas=document.querySelector('canvas')
   let f=canvas[Object.keys(canvas).find(k=>k.startsWith('__reactFiber'))]
   while(f&&!f.memoizedProps?.session)f=f.return
   const {input}=f.memoizedProps
   window.marks=[]
   window.addEventListener('keydown',e=>{
    const start=performance.now()
    if(e.repeat)return
    const sample=()=>{
     if(input.rodSelected===(e.key==='6'))window.marks.push([e.key,performance.now()-start])
     else requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
   },true)
  })
  for(let i=1;i<=22;i++){
   await page.keyboard.press(i%2?'6':'1')
   await page.waitForFunction(n=>window.marks.length===n,i,{timeout:2500})
   await page.waitForTimeout(350)
  }
  result[level]=await page.evaluate(()=>window.marks)
 }
 writeFileSync('test-results/gfx/limit/input.json',JSON.stringify(result,null,2)+'\n')
})
test('review',async({page})=>{
 await page.goto(pathToFileURL(resolve('docs/evidence/09.0A/review.html')).href)
 for(const view of ['2','3','4']){
   await page.selectOption('#view',view)
   for(const level of ['base','medium','low','high']){
     await page.click('[data-level='+level+']')
     expect(await page.locator('#picture').evaluate(async im=>{await im.decode();return im.naturalWidth})).toBe(1366)
   }
 }
 await page.goto(pathToFileURL(resolve('docs/evidence/09.0A/route.webm')).href)
 await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2)
 console.log('clip',await page.locator('video').evaluate(v=>[v.videoWidth,v.videoHeight]))
})
```
