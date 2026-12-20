/* global process, console, window, document, WebGL2RenderingContext, EventTarget, MutationObserver, __THREE_DEVTOOLS__, localStorage, sessionStorage, IDBObjectStore, KeyboardEvent, performance, requestAnimationFrame */
import { chromium } from 'playwright'
import { preview } from 'vite'
import { writeFileSync } from 'node:fs'
const mode=process.argv[2]
if(!['before','after'].includes(mode))throw Error('Expected before or after')
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({args:['--enable-gpu','--enable-unsafe-swiftshader']})
try{
const page=await browser.newPage({viewport:{width:854,height:480}})
page.on('pageerror',console.error)
await page.addInitScript(()=>{
 const stats=window.stats={}, times=[]
 window.__THREE_DEVTOOLS__=new EventTarget()
 __THREE_DEVTOOLS__.addEventListener('observe',e=>{if(e.detail?.isScene)window.scene=e.detail})
 const gl=WebGL2RenderingContext.prototype, draw=gl.drawElementsInstanced
 gl.drawElementsInstanced=function(...args){
  draw.apply(this,args)
  if(!stats.main&&!this.getParameter(this.FRAMEBUFFER_BINDING))stats.main=performance.now()
 }
 const read=IDBObjectStore.prototype.get
 IDBObjectStore.prototype.get=function(...args){
  const result=read.apply(this,args)
  result.addEventListener('success',()=>{stats.read??=performance.now()})
  return result
 }
 function frame(t){times.push(t);if(!stats.input)requestAnimationFrame(frame)}
 requestAnimationFrame(frame)
 new MutationObserver(()=>{
  if(document.querySelector('.wake-skip')&&!stats.wake){
   stats.wake=performance.now()
   if(sessionStorage.skip)document.querySelector('.wake-skip').click()
  }
  if(!document.querySelector('footer')||stats.hud)return
  stats.hud=performance.now()
  const e=new KeyboardEvent('keydown',{code:'ShiftLeft',cancelable:true})
  window.dispatchEvent(e)
  if(e.defaultPrevented)stats.input=performance.now()
  window.dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftLeft'}))
  stats.transfer=performance.getEntriesByType('resource').reduce((n,r)=>n+r.transferSize,0)
  stats.marks=performance.getEntriesByType('mark').map(m=>[m.name,m.startTime])
  const deltas=times.slice(1).map((t,i)=>t-times[i]).sort((a,b)=>a-b)
  stats.raf=[deltas.length,...[.5,.95].map(q=>deltas[Math.floor(q*deltas.length)])]
 }).observe(document,{childList:true,subtree:true})
})
const results={}
for(const variant of mode==='before'?['cold','warm']:['cold','warm','skip','off']){
 if(variant==='cold')await page.goto('http://127.0.0.1:4173/?env=V2&quality=low')
 else{
 await page.evaluate(v=>{
 if(v==='skip')sessionStorage.skip='1'
 if(v==='off')localStorage.setItem('slow-life-farm:settings',JSON.stringify({schemaVersion:1,savedAt:1,revision:1,data:{sensitivity:1,wake:false}}))
 },variant)
 await page.reload()
 }
 await page.waitForFunction(()=>window.stats.input)
 results[variant]=await page.evaluate(()=>window.stats)
 console.log(variant,results[variant])
 writeFileSync('test-results/'+mode+'.json',JSON.stringify(results,null,2))
}
}finally{await browser.close();await server.close()}
