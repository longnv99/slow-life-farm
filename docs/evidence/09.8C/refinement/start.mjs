/* global process,console,window,document,EventTarget,performance,sessionStorage,localStorage,WebGL2RenderingContext,HTMLCanvasElement,IDBFactory,IDBObjectStore,navigator,MutationObserver,requestAnimationFrame,KeyboardEvent */
import {chromium} from 'playwright'
import {preview} from 'vite'
import {writeFileSync} from 'node:fs'
for(const rev of process.argv.slice(2)){
const server=await preview({build:{outDir:rev==='C'?'dist':'test-results/'+rev+'/dist'},preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const data=[]
try{
for(let i=0;i<Number(process.env.N||(rev.endsWith('-detail')?1:3));i++){
 const browser=await chromium.launch({args:['--enable-gpu','--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage({viewport:{width:854,height:480}})
 page.on('pageerror',console.error)
 await page.addInitScript(()=>{
 const now=()=>performance.now(),s=window.s={nav:0,frames:[],gaps:[],contexts:[],compile:[],links:0,switches:0,targets:0,scenes:0}
 let last=0,start,cam,wake
 const wrap=(p,k,fn)=>{const old=p[k];p[k]=function(...a){return fn.call(this,old.bind(this),...a)}}
 wrap(HTMLCanvasElement.prototype,'getContext',(call,...a)=>{const c=call(...a);if(a[0]==='webgl2')s.contexts.push(now());return c})
 for(const [p,k] of [[IDBFactory.prototype,'open'],[IDBObjectStore.prototype,'get']])wrap(p,k,(call,...a)=>{
 s[k+'Start']??=now();const r=call(...a);r.addEventListener('success',()=>{s[k]??=now()});return r})
 wrap(navigator.locks,'request',(call,k,o,f)=>call(k,o,l=>{if(l)s.writer=now();return f(l)}))
 const gl=WebGL2RenderingContext.prototype
 for(const [k,key] of [['compileShader','compile'],['linkProgram','links'],['useProgram','switches'],['createFramebuffer','targets'],['bufferData','buffer'],['texStorage2D','tex']])
 wrap(gl,k,(call,...a)=>{const r=call(...a);if(key==='compile')s.compile.push(now());else if(['buffer','tex'].includes(key)){s[key]??=now();s[key+'End']=now()}else s[key]++;return r})
 window.__THREE_DEVTOOLS__=new EventTarget()
 window.__THREE_DEVTOOLS__.addEventListener('observe',e=>{
 const scene=e.detail;if(!scene?.isScene)return
 s.scenes++;s.scene??=now()
 scene.onBeforeRender=(r,_,c)=>{start=now();if(!r.getRenderTarget())cam=c}
 scene.onAfterRender=(r,_,c)=>{
 const t=now(),main=!r.getRenderTarget()
 s.frames.push({start,t,main,x:c.position.x,z:c.position.z,draws:r.info.render.calls,tri:r.info.render.triangles,programs:r.info.programs.length,switches:s.switches,geo:r.info.memory.geometries})
 if(!main)return
 if(!s.submit){s.submit=t;requestAnimationFrame(()=>{s.usable=now()})}
 if(s.input&&!s.motion&&Math.hypot(c.position.x-s.x,c.position.z-s.z)>.00001){
 s.motion=t;window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
 requestAnimationFrame(()=>{s.visible=now();s.heap=performance.memory?.usedJSHeapSize})
 }
 }
 })
 function tick(){const t=now();if(last)s.gaps.push(t-last);last=t;if(!s.visible)requestAnimationFrame(tick)}
 requestAnimationFrame(tick)
 new MutationObserver(()=>{
 const skip=document.querySelector('.wake-skip')
 if(skip&&!s.wake){s.wake=now();if(sessionStorage.variant==='skip'){s.skip=now();skip.click()}}
 if(!document.querySelector('footer')||s.hud)return
 s.hud=now()
 const canvas=document.querySelector('canvas')
 let f=canvas[Object.keys(canvas).find(k=>k.startsWith('__reactFiber'))]
 while(f&&!f.memoizedProps?.session)f=f.return
 wake=f?.memoizedProps?.wake
 s.x=wake?.pose.current.x??cam.position.x;s.z=wake?.pose.current.z??cam.position.z
 s.clock=f?.memoizedProps?.session?.farm?.activeSeconds
 const e=new KeyboardEvent('keydown',{code:'KeyW',cancelable:true})
 window.dispatchEvent(e);s.input=now();s.accepted=e.defaultPrevented
 requestAnimationFrame(()=>s.hudRAF=now())
 }).observe(document,{childList:true,subtree:true})
 })
 for(const mode of rev.endsWith('-detail')?['cold']:(rev.startsWith('1256')?['cold','warm']:['cold','warm','skip','off'])){
 if(mode==='cold')await page.goto('http://127.0.0.1:4173/?env=V2&quality=low')
 else{
 await page.evaluate(m=>{sessionStorage.variant=m
 if(m==='off')localStorage.setItem('slow-life-farm:settings',JSON.stringify({schemaVersion:1,savedAt:1,revision:1,data:{sensitivity:1,wake:false}}))},mode)
 await page.reload()
 }
 await page.waitForFunction(detail=>detail ? window.s.hud : window.s.visible,rev.endsWith('-detail'),{timeout:120000})
 const result=await page.evaluate(()=>({...window.s,marks:performance.getEntriesByType('mark').map(m=>[m.name,m.startTime]),resources:performance.getEntriesByType('resource').map(r=>[r.name,r.startTime,r.responseEnd,r.transferSize])}))
 console.log(rev,i,mode,result.hud,result.visible,result.accepted,result.frames.length)
 data.push({rev,i,mode,...result})
 writeFileSync('test-results/'+rev+'.json',JSON.stringify(data,null,2))
 }
 }finally{await browser.close()}
}
}finally{await server.close()}
}
