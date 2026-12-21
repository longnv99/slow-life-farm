/* global process, console, window, document, WebGL2RenderingContext, EventTarget, MutationObserver, __THREE_DEVTOOLS__, localStorage, scene, audit, Event, performance */
import {chromium} from 'playwright'
import {preview} from 'vite'
import {writeFileSync,mkdirSync} from 'node:fs'
// Run on a built checkout. See README for the diagnostic sampling protocol.
if(!process.argv.slice(2).every(x=>['full','base','off','steady','night','rest','touch','tap','porch'].includes(x)))throw Error('Unknown clip')
const base=process.argv[2]==='base'
const server=await preview({build:{outDir:base?'test-results/basedist':'dist'},preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({args:['--enable-gpu','--enable-unsafe-swiftshader']})
try{
for(const mode of process.argv.slice(2)){
const path='test-results/'+mode+'/'
mkdirSync(path,{recursive:true})
const touch=mode==='touch'||mode==='tap'
const viewport=touch?{width:844,height:390}:{width:854,height:480}
const page=await browser.newPage({viewport,isMobile:touch,hasTouch:touch,reducedMotion:mode==='steady'?'reduce':'no-preference'})
page.on('pageerror',e=>console.log('ERROR',e.message))
page.on('console',e=>{if(e.type()==='error')console.log(e.text())})
await page.addInitScript(mode=>{
 if(mode==='off'||mode==='porch')localStorage.setItem('slow-life-farm:settings',JSON.stringify({schemaVersion:1,savedAt:1,revision:1,data:{sensitivity:1,wake:false}}))
 window.__THREE_DEVTOOLS__=new EventTarget()
 __THREE_DEVTOOLS__.addEventListener('observe',e=>{if(e.detail?.isScene)window.scene=e.detail})
 const bound={},buffers=new Map(),textures=new Map()
 const proto=WebGL2RenderingContext.prototype
 for(const [key,fn] of Object.entries({
 bindBuffer:(t,b)=>bound[t]=b,bufferData:(t,b)=>buffers.set(bound[t],b.byteLength??b),deleteBuffer:b=>buffers.delete(b),
 bindTexture:(t,b)=>bound[t]=b,texStorage2D:(t,l,f,w,h)=>textures.set(bound[t],[w,h,l,f]),deleteTexture:b=>textures.delete(b)
 })){
 const call=proto[key];proto[key]=function(...a){fn(...a);return call.apply(this,a)}
 }
 let seed=900
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 new MutationObserver((_,obs)=>{
 if(!document.querySelector('.wake-skip,footer'))return
 obs.disconnect()
 const canvas=document.querySelector('canvas')
 let f=canvas[Object.keys(canvas).find(k=>k.startsWith('__reactFiber'))]
 while(f&&!f.memoizedProps?.session)f=f.return
 const {session,input,wake}=f.memoizedProps
 const root=scene.__r3f.root
 const {camera,gl}=root.getState()
 root.getState().setFrameloop('never')
 root.subscribe(state=>{if(state.frameloop!=='never')state.setFrameloop('never')})
 const read=()=>({t:wake?.elapsed,x:camera.position.x,y:camera.position.y,z:camera.position.z,yaw:camera.rotation.y,pitch:camera.rotation.x,active:session.farm.activeSeconds,clock:session.farm.farmClock,revision:session.revision,rest:session.fixtures.rest?.amount,draws:gl.info.render.calls,triangles:gl.info.render.triangles,...gl.info.memory,bytes:[...buffers.values()].reduce((a,b)=>a+b,0),tex:[...textures.values()],programs:gl.info.programs.length})
 const step=(dt)=>{
 root.getState().setFrameloop('never')
 gl.info.autoReset=false
 gl.info.reset()
 for(const sub of root.getState().internal.subscribers)sub.ref.current(sub.store.getState(),dt)
 gl.render(scene,camera)
 return read()
 }
 window.audit={root,step,read,session,wake,input,gl,camera,initial:JSON.stringify(session.farm)}
 }).observe(document,{childList:true,subtree:true})
},mode)
await page.goto('http://127.0.0.1:4173/?quality=low&env='+(mode==='night'?'V6':mode==='touch'?'V5':'V2'))
await page.waitForFunction(()=>window.audit)
const frames=[]
const frame=async dt=>{
 const state=await page.evaluate(dt=>audit.step(dt),dt)
 const n=frames.length
 await page.screenshot({path:path+n+'.png'})
 frames.push(state)
 if(n%10===0)console.log(mode,n,state.t,state.x,state.active,state.draws)
 writeFileSync(path+'trace.json',JSON.stringify(frames))
}
if(!['base','off','porch'].includes(mode)) await frame(0)
const rate=mode==='full'?15:12
const save=async()=>{
 const snap=await page.evaluate(()=>({initial:JSON.parse(audit.initial),end:audit.session.farm,rev:audit.session.revision,tick:audit.session.time,pose:audit.wake.pose.current,done:audit.wake.done,starts:performance.getEntriesByName('H17:start').length,ends:performance.getEntriesByName('H17:complete').length}))
 writeFileSync(path+'snapshot.json',JSON.stringify(snap))
 if(!snap.done||JSON.stringify(snap.initial)!==JSON.stringify(snap.end))console.error('CHECK SNAPSHOT',mode)
}
if(['full','touch','night','steady','rest'].includes(mode)){
 const count=mode==='steady'?11:mode==='rest'?0:mode==='night'?31:rate*5
 for(let i=1;i<=count;i++){
   if(mode==='touch'&&i===37){
     await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
     await page.waitForSelector('dialog[open]')
     await frame(0)
     await page.evaluate(()=>document.querySelector('dialog[open] button').click())
     await page.waitForSelector('.wake-skip')
     await frame(0)
   }
   await frame(1/rate)
 }
 if(mode==='night'||mode==='rest'){
   if(mode==='night')await page.keyboard.down('Space')
   else await page.evaluate(()=>document.querySelector('.wake-skip').click())
   await frame(1/rate)
 }
 await save()
 await page.waitForSelector('footer')
 if(mode==='full'||mode==='night'){
  await page.keyboard.down('w')
  for(let i=0;i<10;i++)await frame(1/rate)
  await page.keyboard.up('w')
  await page.keyboard.up('Space')
 }
 if(mode==='rest'){
  await frame(0)
  for(let i=0;i<12;i++){
   await page.evaluate(()=>audit.input.look((Math.PI/2+Math.atan2(1.78,6.51))/.036,.665/.036))
   await frame(1/12)
  }
  await page.keyboard.press('e')
  for(let i=0;i<10;i++)await frame(1/12)
  await page.keyboard.press('e')
  for(let i=0;i<10;i++)await frame(1/12)
  console.log('H06',frames.map(f=>f.rest))
 }
}

if(mode==='tap'){
 const box=await page.locator('.wake-skip').boundingBox()
 for(let i=0;i<30;i++)await frame(1/12)
 await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
 await frame(1/12)
 await save()
 await page.locator('footer').waitFor()
 for(let i=0;i<4;i++)await frame(1/12)
}
if(mode==='off'||mode==='base'||mode==='porch'){
 if(mode==='off'){
  await save()
  for(let i=0;i<12;i++)await page.evaluate(()=>{
   audit.input.look((Math.PI/2+Math.atan2(1.78,6.51))/.036,.665/.036)
   audit.step(1/12)
  })
  const cdp=await page.context().newCDPSession(page)
  const usage=async()=>{
    await cdp.send('HeapProfiler.collectGarbage')
    return {...await cdp.send('Runtime.getHeapUsage'),...await cdp.send('Memory.getDOMCounters')}
  }
  const turns=[]
  const toggle=async()=>{
   await page.keyboard.press('e')
   const trace=await page.evaluate(()=>{
    const render=audit.gl.render
    const result=[]
    // Skip GPU work only between real draws in this isolated heap probe
    try{
     audit.gl.render=()=>{}
     for(let i=0;i<10;i++)result.push(audit.step(1/12).rest??null)
    }finally{audit.gl.render=render}
    return result
   })
   turns.push(trace)
  }
  await toggle()
  await toggle()
  await page.evaluate(()=>audit.step(0))
  const start=await usage()
  for(let i=0;i<10;i++){await toggle();await toggle()}
  const last=await page.evaluate(()=>audit.step(0))
  const end=await usage()
  console.log('heap',start,end,'last rest',last.rest,turns.slice(0,2))
  writeFileSync(path+'heap.json',JSON.stringify({start,end,turns,last},null,2))
 }
 await page.evaluate(()=>document.querySelector('[aria-label="Đặt lại góc nhìn"]').click())
 await page.waitForTimeout(150)
 for(let i=0;i<3;i++)frames.push(await page.evaluate(()=>audit.step(1/60)))
 writeFileSync(path+'trace.json',JSON.stringify(frames))
 console.log(mode,frames.map(({x,z,draws,triangles})=>({x,z,draws,triangles})))
}
await page.close()
}
}finally{await browser.close();await server.close()}
