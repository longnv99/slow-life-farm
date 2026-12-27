/* global process, performance, window, document, WebGL2RenderingContext, localStorage, requestAnimationFrame, MutationObserver, console */
import { chromium } from 'playwright'
import { preview } from 'vite'
import { writeFileSync } from 'node:fs'
import { args } from '../../../scripts/test-environment.mjs'
import { distHash } from '../../../scripts/test-runtime.mjs'

if (!process.argv.includes('--diagnostic')) throw Error('diagnostic only')
const server = await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser = await chromium.launch({args})
try {
  for (const quality of process.argv.includes('--low') ? ['low'] : ['low','medium','high']) {
    const page = await browser.newPage({viewport:{width:667,height:375}})
    const errors = []
    page.on('pageerror',e=>errors.push(e.message))
    page.on('response',r=>{if(r.status()>=400) errors.push(r.url())})
    await page.addInitScript(()=>{
      localStorage.setItem('slow-life-farm:settings',JSON.stringify({schemaVersion:1,revision:1,savedAt:1,data:{sensitivity:1,wake:false}}))
      const log = window.log = {frames:[], commits:0, shaders:0, reads:0}
      window.__REACT_DEVTOOLS_GLOBAL_HOOK__ = {supportsFiber:true, inject:()=>1,
        onCommitFiberRoot:()=>log.commits++, onCommitFiberUnmount:()=>{}}
      new MutationObserver((_,observer)=>{
        if (document.querySelector('footer')) {log.hud=performance.now();observer.disconnect()}
      }).observe(document,{childList:true,subtree:true})
      const proto = WebGL2RenderingContext.prototype
      let passes = {}, viewport
      for (const method of ['viewport','compileShader','readPixels','drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
        const native = proto[method]
        proto[method] = function(...a) {
          if (method==='viewport') viewport=a.slice(2).join('x')
          else if (method==='compileShader') log.shaders++
          else if (method==='readPixels') log.reads++
          else {
            const pass = passes[viewport ?? 'default'] ??= {draw:0,triangles:0}
            pass.draw++
            if (a[0]===this.TRIANGLES) pass.triangles+=(method.startsWith('drawArrays')?a[2]:a[1])*(method.endsWith('Instanced')?a.at(-1):1)/3
          }
          return native.apply(this,a)
        }
      }
      requestAnimationFrame(function frame(t){
        if(Object.keys(passes).length && log.frames.length<12) log.frames.push({t,passes})
        passes={}
        requestAnimationFrame(frame)
      })
    })
    for (const run of quality==='low' && !process.argv.includes('--low') ? ['cold','warm'] : ['cold']) {
      const url='http://127.0.0.1:4173/?env=V2&quality='+quality
      await page.goto(url)
      await page.locator('.landing .primary').click()
      await page.locator('footer').waitFor({timeout:180000})
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(true)))))
      const trace=await page.evaluate(()=>{
        const gl=document.querySelector('canvas').getContext('webgl2')
        return {...window.log,renderer:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
          parallel:!!gl.getExtension('KHR_parallel_shader_compile'),heap:performance.memory?.usedJSHeapSize,
          marks:performance.getEntriesByType('mark').map(e=>[e.name,e.startTime]),
          transfer:[...performance.getEntriesByType('navigation'),...performance.getEntriesByType('resource')].reduce((n,e)=>n+e.transferSize,0)}
      })
      const file='test-results/'+quality+'-'+run
      writeFileSync(file+'.json',JSON.stringify({quality,run,dist:distHash(),browser:browser.version(),errors,...trace},null,2))
      console.log(file,trace.hud,errors)
      if (run==='cold') await page.screenshot({path:file+'.jpg',type:'jpeg',quality:92,timeout:120000})
      if (errors.length || !trace.hud || !trace.frames.length) throw Error('incomplete trace')
    }
    await page.close()
  }
} finally { await browser.close(); await server.close() }
