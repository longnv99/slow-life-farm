/* global window, document, WebGL2RenderingContext, requestAnimationFrame, MutationObserver, addEventListener, performance, console */
import {createServer,preview} from 'vite'
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false}})
const {open,controls,trackScene}=await vite.ssrLoadModule('/tests/browser/support.ts')
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({args:['--enable-gpu','--enable-unsafe-swiftshader']})
const page=await browser.newPage({baseURL:'http://127.0.0.1:4173'})
const start=performance.now(),events=[]
const stamp=name=>events.push([name,Math.round(performance.now()-start)])
try{
 await trackScene(page)
 await page.addInitScript(()=>{
   const proto=WebGL2RenderingContext.prototype,get=proto.getUniformLocation
   proto.getUniformLocation=function(program,name){
     const loc=get.call(this,program,name)
     if(loc && name==='skyState')window.sky=()=>Array.from(this.getUniform(program,loc))
     return loc
   }
   const log=window.trace=[]
   let prev='',frames=0
   function mark(name){log.push([name,Math.round(performance.now()),frames,window.draws])}
   function frame(){frames++;requestAnimationFrame(frame)}
   requestAnimationFrame(frame)
   for(const type of ['pointermove','pointerdown','pointerup'])addEventListener(type,e=>mark(type+' '+e.clientX+' '+e.clientY),true)
   new MutationObserver(()=>{
     const v=document.querySelector('.feedback')?.textContent||''
     if(v!==prev){mark(v);prev=v}
   }).observe(document,{subtree:true,childList:true,characterData:true})
 })
 const errors=await open(page);stamp('ready')
 await controls(page,false)(1.26,-1.8,1.4);stamp('aim')
 await page.locator('.feedback').filter({hasText:'Thắp · Đèn hiên'}).waitFor({timeout:10000})
 stamp('locator')
 console.log(errors)
} catch(e){stamp(String(e).slice(0,150))}
finally{
 const data={events,trace:await page.evaluate(()=>window.trace)}
 writeFileSync('test-results/env-trace.json',JSON.stringify(data,null,2))
 console.log(data)
 await browser.close();await vite.close();server.httpServer.close()
}
