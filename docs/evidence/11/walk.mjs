/* global process, console, window, document, performance, requestAnimationFrame, DOMMatrix, MutationObserver */
// Standalone post-H17 diagnostic. No receipts, queue changes or test overrides.
import { chromium } from 'playwright'
import { createServer, preview } from 'vite'
import { args, slowTicks } from '../../../scripts/test-environment.mjs'
import { distHash } from '../../../scripts/test-runtime.mjs'

if (!process.argv.includes('--diagnostic')) throw Error('diagnostic only')
const vite = await createServer({configFile:false,server:{middlewareMode:true,hmr:false,watch:null,ws:false},optimizeDeps:{noDiscovery:true}})
let support
try { support = await vite.ssrLoadModule('/tests/browser/support.ts') }
finally { await vite.close() }

const server = await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser = await chromium.launch({args})
try {
  const page=await browser.newPage({baseURL:'http://127.0.0.1:4173',viewport:{width:1366,height:768}})
  page.setDefaultTimeout(15000)
  await support.trackScene(page)
  await page.addInitScript(()=>{
    const events=window.trace=[]
    new MutationObserver((_,observer)=>{
      if (!document.querySelector('footer')) return
      events.push({event:'HUD',ms:performance.now()})
      observer.disconnect()
    }).observe(document,{subtree:true,childList:true})
    window.addEventListener('keydown',e=>{
      if (e.code!=='KeyW') return
      const canvas=document.querySelector('.scene canvas')
      const gl=canvas.getContext('webgl2')
      const debug=gl.getExtension('WEBGL_debug_renderer_info')
      events.push({event:'ready',renderer:debug && gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)})
      // Same read-only D107 observation as scripts/test-probe.mjs.
      let node=canvas[Object.keys(canvas).find(k=>k.startsWith('__reactFiber'))]
      while(node && !node.memoizedProps?.session) node=node.return
      const session=node?.memoizedProps?.session
      function record(event) {
        const z=window.view && new DOMMatrix(window.view).inverse().m43
        events.push({event,ms:performance.now(),tick:session?.tick,status:session?.status,z})
      }
      record('keydown')
      requestAnimationFrame(function frame(){
        record('frame')
        if(events.length<1024) requestAnimationFrame(frame)
      })
    })
  })
  const report={diagnostic:true,dist:distHash(),browser:browser.version()}
  report.errors=await support.boot(page)
  await support.enterFarm(page)
  // Isolate startup from the measurement. Observe the actual HUD. No change
  // to opening, tick, movement or simulation. Keep the same walk assertion.
  await page.evaluate(()=>new Promise((resolve,reject)=>{
    const check=()=>{
      if (document.querySelector('.save-error,.missing,.scene-error')) reject(Error('Startup failed'))
      else if (document.querySelector('footer')) resolve()
      else requestAnimationFrame(check)
    }
    check()
  }))
  await support.waitForWorld(page,true)
  await support.porch(page)
  try {
    await support.walk(page,'w',-18.2)
    report.outcome='arrived'
  } catch (error) { report.outcome=error.message }
  report.events=await page.evaluate(()=>window.trace)
  report.slowTicks=slowTicks(report,report.events.find(t=>t.event==='ready')?.renderer)
  console.log(JSON.stringify(report,null,2))
} finally {await browser.close(); await server.close()}
