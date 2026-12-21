/* global process, console, document, window, performance, PerformanceObserver, MutationObserver, queueMicrotask, requestAnimationFrame */
import {chromium} from 'playwright'
import {preview} from 'vite'
import {writeFileSync} from 'node:fs'
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({args:['--enable-gpu','--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist'],env:{...process.env,EGL_PLATFORM:'surfaceless',LIBGL_ALWAYS_SOFTWARE:'1',LP_NUM_THREADS:'4'}})
try{
 const size={width:768,height:432}
 const page=await browser.newPage({viewport:size,recordVideo:{dir:'test-results/va099/raw',size}})
 const video=page.video()
 const logs=[]
 page.on('pageerror',e=>logs.push('Error '+e.message))
 page.on('console',e=>{if(e.text().startsWith('wake '))logs.push(e.text())})
 await page.addInitScript(()=>{
  const mark=stage=>console.log('wake '+Math.round(performance.now())+' '+stage)
  mark('navigation')
  new PerformanceObserver(list=>{
    for(const entry of list.getEntries())mark(entry.name+' '+Math.round(entry.startTime))
  }).observe({entryTypes:['mark']})
  let previous
  const sample=t=>{
    if(previous!==undefined)mark('rafDelta '+(t-previous).toFixed(1))
    previous=t
    if(document.querySelector('.wake-veil'))mark('veil '+document.querySelector('.wake-veil').style.opacity)
    if(!document.querySelector('footer'))requestAnimationFrame(sample)
  }
  requestAnimationFrame(sample)
  new MutationObserver((_,observer)=>{
    if(!document.querySelector('footer'))return
    mark('hud')
    observer.disconnect()
  }).observe(document,{subtree:true,childList:true})
  window.addEventListener('keydown',event=>queueMicrotask(()=>mark(event.code+' accepted '+event.defaultPrevented)))
  window.addEventListener('keyup',event=>mark(event.code+' released'))
 })
 await page.goto('http://127.0.0.1:4173/?env=V2&quality=low')
 await page.locator('footer').waitFor({timeout:120000})
 const inspect=()=>page.evaluate(()=>{
   const c=document.querySelector('canvas')
   let f=c[Object.keys(c).find(k=>k.startsWith('__reactFiber'))]
   while(f&&!f.memoizedProps?.session)f=f.return
   const {wake,session}=f.memoizedProps
   const {x,z,grounded}=wake.pose.current
   return {time:performance.now(),x,z,grounded,tick:session.tick}
 })
 logs.push(await inspect())
 await page.keyboard.down('w')
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(true)))))
 await page.keyboard.up('w')
 logs.push(await inspect())
 await page.close()
 await video.saveAs('test-results/va099/live.webm')
 console.log(logs)
 writeFileSync('test-results/va099/live.json',JSON.stringify(logs,null,2))
}finally{await browser.close();await server.close()}
