// Diagnostic only. Run from repo root after npm run build.
import {chromium} from 'playwright'
import {preview} from 'vite'
import {writeFileSync} from 'node:fs'
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({args:['--enable-gpu','--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--enable-precise-memory-info'],env:{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'4'}})
const p=await browser.newPage({viewport:{width:1366,height:768},permissions:[],deviceScaleFactor:1})
const motion=process.argv[2]==='motion'
const report={browser:browser.version(),errors:[],events:[]}
p.on('pageerror',e=>report.errors.push(e.message))
const save=()=>writeFileSync('docs/evidence/10.0/measurements/'+(motion?'motion':'live')+'.json',JSON.stringify(report,null,2))
const snap=async name=>p.screenshot({path:'test-results/ui100/'+name+'.png'})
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
   const record={key:m.key,start:m.start,open:last,dom:now(),commits:m.commits}
   m.actions.push(record)
   requestAnimationFrame(()=>{
    const target=dialog?.querySelector('button:enabled')||document.querySelector('nav button')
    record.frame=now();record.ready=!!target?.checkVisibility()
    requestAnimationFrame(()=>record.next=now())
   })
  }).observe(document,{childList:true,subtree:true,attributes:true,attributeFilter:['open']})
  window.addEventListener('keydown',e=>{m.key=e.code;m.start=now()},true)
 })
 await p.goto('http://127.0.0.1:4173/?quality=low')
 if(!motion)await snap('loading')
 await p.locator('.wake-skip').waitFor({timeout:120000})
 await note('wake');if(!motion)await snap('wake')
 await p.locator('footer').waitFor({timeout:120000})
 await note('firstHUD')
 report.resources=await p.evaluate(()=>performance.getEntriesByType('resource').map(e=>[e.name.split('/').pop(),e.responseEnd,e.transferSize]))
 if(motion){
  await click('Đặt lại góc nhìn');await settle()
  for(const k of ['idle','w','idle','w','idle','w']){
   if(k==='w')await p.keyboard.down('w')
   await note(k+'-before');await note(k+'-sample')
   await press('i');await note(k+'-open')
   if(k==='w')await p.keyboard.up('w')
   await press('Escape');await note(k+'-close')
  }
 }else{
 await p.keyboard.down('w');await note('firstMove');await p.keyboard.up('w')
 await note('rest');await note('idle')
 for(const k of ['idle','moving','idle','moving','idle','moving']){
  if(k==='moving')await p.keyboard.down('a')
  await press('i');await note(k+'-open')
  if(k==='moving')await p.keyboard.up('a')
  await press('Escape');await note(k+'-close')
 }
 await press('Escape');await note('pause')
 await press('Enter');await note('weather')
 await click('Dùng vị trí của tôi');await note('deny')
 await p.context().setOffline(true);await settle()
 report.offline=await p.locator('.forecast').innerText();await snap('offline')
 await p.context().setOffline(false);await settle();report.online=await p.locator('.forecast').innerText()
 await click('Quay lại');await note('weatherBack')
 await press('Tab');await note('nextWeather');await press('Tab');await note('toSave')
 await press('Enter');await note('save')
 await press('Tab');await note('firstSaveTab')
 await click('Quay lại');await note('saveBack');await press('Tab');await note('nextSave')
 await click('Lưu & khôi phục');await press('Escape');await note('saveEsc')
 await press('Escape');await p.locator('.mixer summary').click()
 await p.locator('.mixer input').first().press('ArrowLeft')
 await p.locator('.switches button').first().click()
 await p.getByRole('button',{name:/Giảm rung/}).click()
 await p.locator('.controls summary').click();await p.locator('.bindings button').first().click()
 await press('i');report.conflict=await p.locator('.bindings').innerText();await snap('remap')
 await press('Escape');await note('remapEsc')
 await click('Tiếp tục');await note('resume')
 report.settings=await p.evaluate(()=>localStorage.getItem('slow-life-farm:settings'))
 await p.keyboard.down('w');await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await note('blur');await p.keyboard.up('w')
 await click('Tiếp tục');await note('blurResume')
 await p.evaluate(()=>document.querySelector('canvas').getContext('webgl2').getExtension('WEBGL_lose_context').loseContext())
 await note('lost');await snap('context')
 }
}catch(e){process.exitCode=1;report.error=e.message;console.error(e)}finally{
 for(const e of report.events.slice(0,-1))delete e.actions
 save();await browser.close();await server.close()
}
