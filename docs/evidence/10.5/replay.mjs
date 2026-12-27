/* global console, performance, process, window, document, requestAnimationFrame, MutationObserver, PerformanceObserver */
// Adapted from 10.0/live.mjs, motion branch. Diagnostic only. Run from repo root after npm run build.
import {chromium} from 'playwright'
import {preview} from 'vite'
import {writeFileSync} from 'node:fs'
if (!process.argv.includes('--diagnostic')) throw Error('Use --diagnostic on an idle production build')
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({args:['--enable-gpu','--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--enable-precise-memory-info'],env:{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'4'}})
const p=await browser.newPage({viewport:{width:1366,height:768},permissions:[],deviceScaleFactor:1})
const report={browser:browser.version(),errors:[],events:[]}
p.on('pageerror',e=>report.errors.push(e.message))
const save=()=>writeFileSync('test-results/access105.json',JSON.stringify(report,null,2))
const press=k=>p.keyboard.press(k)
const button=name=>p.getByRole('button',{name,exact:true})
const click=name=>button(name).click()
const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
const note=async label=>{
 await settle()
 const result=await p.evaluate(()=>{
  const m=window.monitor, a=document.activeElement, dlg=document.querySelector('dialog[open]')
  const c=document.querySelector('canvas')
  let f=c?.[Object.keys(c).find(k=>k.startsWith('__reactFiber'))]
  while(f&&!f.memoizedProps?.session)f=f.return
  const {session:s,wake:w,input:i}=f?.memoizedProps||{}
  return {t:performance.now(),focus:a.tagName+' '+(a.getAttribute('aria-label')||a.innerText?.slice(0,32)),panel:dlg?.querySelector('h2')?.innerText,scroll:dlg?.scrollTop,position:w&&[w.pose.current.x,w.pose.current.z,w.pose.current.yaw],tick:s?.tick,rev:s?.revision,walking:i?.walkingKeys,held:i?.holding,heap:performance.memory.usedJSHeapSize,dom:document.querySelectorAll('*').length,...m,marks:performance.getEntriesByType('mark').map(e=>[e.name,e.startTime])}
 })
 report.events.push({label,...result});save()
 console.log(label,result.panel,result.focus,result.t,result.position)
}
try{
 await p.route('https://api.open-meteo.com/**',r=>r.abort())
 await p.addInitScript(()=>{
  const m=window.monitor={commits:0,long:0,maxTask:0,cls:0,actions:[],frames:0}
  const now=()=>performance.now()
  window.__REACT_DEVTOOLS_GLOBAL_HOOK__={supportsFiber:true,inject:()=>1,onCommitFiberRoot:()=>m.commits++,onCommitFiberUnmount:()=>{}}
  for(const type of ['layout-shift','longtask'])new PerformanceObserver(l=>l.getEntries().forEach(e=>{
   if(type==='longtask'){m.long++;m.maxTask=Math.max(m.maxTask,e.duration)}
   else if(!e.hadRecentInput)m.cls+=e.value
  })).observe({type,buffered:true})
  let last=false
  function frame(){m.frames++;requestAnimationFrame(frame)}
  requestAnimationFrame(frame)
  new MutationObserver(()=>{
   if(document.querySelector('footer'))m.hud??=now()
   if(document.querySelector('.wake-skip'))m.skip??=now()
   const dialog=document.querySelector('dialog[open]')
   if(!!dialog===last)return
   last=!!dialog
   if(!m.start)return
   const record={key:m.key,start:m.start,open:last,dom:now(),commits:m.commits}
   m.actions.push(record)
   requestAnimationFrame(()=>{
    const target=dialog?.querySelector('button:enabled')||document.querySelector('nav button[aria-label="Tạm dừng"]')
    record.frame=now();record.ready=!!target?.checkVisibility()
    requestAnimationFrame(()=>record.next=now())
   })
  }).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
  window.addEventListener('keydown',e=>{m.key=e.code;m.start=now()},true)
 })
 await p.goto('http://127.0.0.1:4173/?quality=low')
 await click('Chơi mới')
 await p.locator('.wake-skip').waitFor({timeout:120000})
 await note('wake')
 await p.locator('footer').waitFor({timeout:120000})
 await note('firstHUD')
 report.resources=await p.evaluate(()=>performance.getEntriesByType('resource').map(e=>[e.name.split('/').pop(),e.responseEnd,e.transferSize]))
  await click('Đặt lại góc nhìn');await settle()
  for(const k of ['idle','w','idle','w','idle','w']){
   if(k==='w')await p.keyboard.down('w')
   await note(k+'-before');await note(k+'-sample')
   await press('i');await note(k+'-open')
   if(k==='w')await p.keyboard.up('w')
   await press('Escape');await note(k+'-close')
  }
 report.renderer=await p.evaluate(()=>{
   const gl=document.querySelector('canvas').getContext('webgl2')
   return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 })
 await p.screenshot({path:'test-results/hud105.png'})
 report.gap=await p.evaluate(()=>document.querySelector('.place').getBoundingClientRect().left-
   document.querySelector('header').getBoundingClientRect().right)
 report.clockLines=await p.locator('.weather-hud b').evaluate(el=>el.clientHeight / parseFloat(window.getComputedStyle(el).lineHeight))
 report.walletOverflow=await p.locator('header>b').evaluate(el=>el.scrollWidth-el.clientWidth)
 if(report.gap<0 || report.clockLines>1.1 || report.walletOverflow)throw Error('HUD overlap or wrapping')
 await press('i')
 await click('Hạt cà rốt')
 await click('Tăng')
 const trade=async(name,receipt)=>{
   const start=performance.now()
   await click(name)
   await p.locator('.receipt').filter({hasText:receipt}).waitFor()
   report[name]={ms:performance.now()-start,receipt:await p.locator('.receipt').innerText()}
 }
 await trade('Cất vào kho','Đã cất 2')
 await click('Xem lô vừa cất · ×2')
 await trade('Lấy ra túi','Đã lấy 2')
 await press('Escape')
 await note('J06')
}catch(e){process.exitCode=1;report.error=e.message;console.error(e)}finally{
 for(const e of report.events.slice(0,-1))delete e.actions
 save();await browser.close();await server.close()
}
