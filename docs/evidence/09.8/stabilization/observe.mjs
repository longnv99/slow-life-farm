/* global window, EventTarget, MutationObserver, WebGL2RenderingContext, DOMMatrix, document, location, performance, console, addEventListener */
// Diagnostic side-effect import in separate worktrees only. No fixture, clock or assertion changes.
import { test } from '@playwright/test'

test.beforeEach(async ({page}) => {
  page.on('console',msg=>{ if(msg.text().startsWith('PROBE ')) console.log(msg.text()) })
  await page.addInitScript(()=>{
    if(location.pathname!=='/')return
    const dev=window.__THREE_DEVTOOLS__=new EventTarget()
    const ms=()=>Math.round(performance.now())
    const trace=(event,data={})=>console.log('PROBE '+JSON.stringify({event,ms:ms(),...data}))
    const gl=WebGL2RenderingContext.prototype
    const count={compileShader:0,linkProgram:0,createTexture:0,createBuffer:0,bufferData:0}
    const duration={...count}
    let bytes=0, screen=0, first=true, warm=0, hidden=false
    for(const key of Object.keys(count)){
      const call=gl[key]
      gl[key]=function(...args){
        if(!first)return call.apply(this,args)
        const t=performance.now()
        const r=call.apply(this,args)
        count[key]++
        duration[key]+=performance.now()-t
        if(key==='bufferData')bytes+=args[1]?.byteLength??args[1]??0
        return r
      }
    }
    dev.addEventListener('observe',e=>{
      const r=e.detail
      if(!r.isWebGLRenderer)return
      trace('renderer',{parallel:r.extensions.has('KHR_parallel_shader_compile')})
      const compile=r.compile,render=r.render
      r.compile=function(object,...args){
        const t=performance.now(),programs=count.linkProgram
        const vfx=object.getObjectByName('shower')
        const result=compile.call(this,object,...args)
        warm+=performance.now()-t
        if(vfx)trace('warmWorld',{mirror:!!r.getRenderTarget(),links:count.linkProgram-programs,hidden:!vfx.parent.visible})
        return result
      }
      r.render=function(scene,camera){
        const mirror=!!this.getRenderTarget()
        const t=ms()
        const value=render.call(this,scene,camera)
        if(scene.isScene && scene.children.length){
          if(first)trace(mirror?'mirror':'screen',{start:t,programs:r.info.programs.length,...r.info.memory,calls:r.info.render.calls,bytes,warm,count,duration})
          if(!mirror){
            first=false
            screen++
            if(hidden)trace('move',{screen,z:camera.position.z,view:window.view?new DOMMatrix(window.view).inverse().m43:null})
          }
        }
        return value
      }
    })
    const observer=new MutationObserver(()=>{
      if(document.querySelector('footer')){
        trace('HUD',{screen})
        observer.disconnect()
      }
    })
    observer.observe(document,{childList:true,subtree:true})
    for(const type of ['keydown','keyup'])addEventListener(type,e=>{
      if(e.key==='w'){hidden=type==='keydown';trace(type,{screen})}
    },true)
    const get=gl.getParameter
    let ready=false
    gl.getParameter=function(key){
      const v=get.call(this,key)
      if(!ready&&key===this.CURRENT_PROGRAM&&v&&document.querySelector('footer')){
        ready=true
        trace('currentProgram',{screen})
      }
      return v
    }
  })
})
