/* global process, window, document, performance, MutationObserver, t0, c0, commits, requestAnimationFrame, console */
import {chromium} from 'playwright'
import {preview} from 'vite'
import {writeFileSync,readFileSync,readdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const name=process.argv[2], dist=name==='before'?'test-results/cozy/base':'dist'
const server=await preview({build:{outDir:dist},preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({args:['--enable-gpu','--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist'],env:{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'4'}})
try{
const p=await browser.newPage({viewport:{width:1366,height:768},deviceScaleFactor:1})
const report={browser:browser.version(),name,bytes:{},runs:[],errors:[]}
for(const file of readdirSync(dist+'/assets')){
 const b=readFileSync(dist+'/assets/'+file)
 report.bytes[file]=[b.length,gzipSync(b).length]
}
p.on('pageerror',e=>report.errors.push(e.message))
await p.addInitScript(solid=>{
 window.commits=0
 window.__REACT_DEVTOOLS_GLOBAL_HOOK__={supportsFiber:true,inject:()=>1,onCommitFiberRoot:()=>window.commits++,onCommitFiberUnmount:()=>{}}
 if(solid)document.addEventListener('DOMContentLoaded',()=>document.documentElement.dataset.glass='solid')
 window.addEventListener('keydown',()=>{window.t0=performance.now();window.c0=window.commits},true)
 new MutationObserver(m=>{
  if(!m.some(x=>x.attributeName==='open'))return
  const data=window.sample={dom:performance.now()-t0}
  requestAnimationFrame(()=>{data.frame=performance.now()-t0;requestAnimationFrame(()=>{data.next=performance.now()-t0;data.commits=commits-c0})})
 }).observe(document,{subtree:true,attributes:true,attributeFilter:['open']})
},name==='solid')
await p.goto('http://127.0.0.1:4173/?env=V2&quality=low')
await p.locator('footer').waitFor({timeout:120000})
const resources=()=>p.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name.split('/').pop()))
report.startup=await resources()
report.hudMs=await p.evaluate(()=>performance.now())
const cdp=await p.context().newCDPSession(p)
let events=[]
cdp.on('Tracing.dataCollected',({value})=>events.push(...value))
await cdp.send('Tracing.start',{categories:'devtools.timeline,blink.user_timing'})
async function sample(key,act){
 await p.evaluate(key=>{window.sample=null;performance.mark(key+'-start');window.c0=commits},key)
 await act()
 if(key.startsWith('open')||key.startsWith('close'))await p.waitForFunction(()=>window.sample?.next)
 else await p.waitForTimeout(180)
 report.runs.push(await p.evaluate(key=>{performance.mark(key+'-end');return {key,...window.sample??{commits:commits-c0}}},key))
}
for(let i=0;i<4;i++){
 await sample('open'+i,()=>p.keyboard.press('i'))
 if(!i){
  await p.evaluate(()=>document.fonts.ready)
  report.bag=await resources()
  await p.locator('.stock-grid button').first().scrollIntoViewIfNeeded()
  await sample('hover',()=>p.locator('.stock-grid button').first().hover())
  await sample('hold',()=>p.mouse.down())
  await p.mouse.up()
 }
 await sample('close'+i,()=>p.keyboard.press('Escape'))
}
const done=new Promise(r=>cdp.once('Tracing.tracingComplete',r))
await cdp.send('Tracing.end');await done
for(const r of report.runs){
 const t=s=>events.find(e=>e.name===r.key+s).ts
 const start=t('-start'),end=t('-end')
 const span=events.filter(e=>e.ts>=start&&e.ts<end&&e.dur)
 for(const name of ['Layout','Paint','UpdateLayoutTree','Decode Image','FunctionCall']){
  const a=span.filter(e=>e.name===name)
  r[name]=[a.length,+ (a.reduce((n,e)=>n+e.dur,0)/1000).toFixed(2)]
 }
}
console.log(report)
writeFileSync('test-results/cozy/'+name+'.json',JSON.stringify(report,null,1))
}finally{await browser.close();await server.close()}
