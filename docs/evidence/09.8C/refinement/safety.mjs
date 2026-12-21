/* global window,document,indexedDB,IDBObjectStore,EventTarget,MutationObserver,performance,PageTransitionEvent,console */
import {chromium} from 'playwright'
import {createServer,preview} from 'vite'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
const {expanded}=await vite.ssrLoadModule('/tests/fullFarm.ts')
const {storage}=await vite.ssrLoadModule('/src/config.ts')
const {worldVersion}=await vite.ssrLoadModule('/src/persistence/world.ts')
const data=expanded()
data.activeSeconds=600
data.farmClock=1200
data.storage.egg=7
const saved={schemaVersion:worldVersion,revision:17,savedAt:1,data}
await vite.close()
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({args:['--enable-gpu','--enable-unsafe-swiftshader']})
const log={saved,checks:[]}
try{
 const page=await browser.newPage({viewport:{width:854,height:480}})
 page.on('pageerror',console.error)
 await page.route('**/fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
 await page.goto('http://127.0.0.1:4173/fixture')
 await page.evaluate(({db,saved})=>new Promise((resolve,reject)=>{
 const req=indexedDB.open(db)
 req.onupgradeneeded=()=>req.result.createObjectStore('snapshots')
 req.onsuccess=()=>{
 const tx=req.result.transaction('snapshots','readwrite')
 tx.objectStore('snapshots').put(saved,'current')
 tx.oncomplete=()=>{req.result.close();resolve(true)}
 tx.onabort=()=>reject(tx.error)
 }
 }),{db:storage.world,saved})
 await page.addInitScript(()=>{
 const w=window
 w.writes=0
 for(const name of ['put','delete','clear','add']){
 const fn=IDBObjectStore.prototype[name]
 IDBObjectStore.prototype[name]=function(...args){w.writes++;return fn.apply(this,args)}
 }
 w.__THREE_DEVTOOLS__=new EventTarget()
 w.__THREE_DEVTOOLS__.addEventListener('observe',e=>{if(e.detail?.isScene)w.scene=e.detail})
 new MutationObserver((_,obs)=>{
 if(!document.querySelector('.wake-skip'))return
 obs.disconnect()
 const c=document.querySelector('canvas')
 let f=c[Object.keys(c).find(k=>k.startsWith('__reactFiber'))]
 while(f&&!f.memoizedProps.session)f=f.return
 const {session,wake}=f.memoizedProps
 const root=w.scene.__r3f.root
 root.getState().setFrameloop('never')
 root.subscribe(s=>{if(s.frameloop!=='never')s.setFrameloop('never')})
 w.step=dt=>{
 const state=root.getState()
 for(const sub of state.internal.subscribers)sub.ref.current(sub.store.getState(),dt)
 state.gl.render(w.scene,state.camera)
 }
 w.sample=()=>({writes:w.writes,status:session.status,revision:session.revision,time:session.time,farm:session.farm,pose:wake.pose.current,t:wake.elapsed,done:wake.done,suspended:wake.suspended,lock:!!document.pointerLockElement,hud:!!document.querySelector('footer'),starts:performance.getEntriesByName('H17:start').length,ends:performance.getEntriesByName('H17:complete').length})
 }).observe(document,{childList:true,subtree:true})
 })
 const record=async stage=>{
 const sample=await page.evaluate(()=>window.sample())
 const {farm,...rest}=sample
 log.checks.push({stage,...rest,equal:JSON.stringify(farm)===JSON.stringify(saved.data)})
 log.end=farm
 writeFileSync('test-results/safety.json',JSON.stringify(log,null,1))
 console.log(stage,rest.status,rest.t,rest.done,rest.hud)
 assert.deepEqual(farm,saved.data)
 assert.equal(rest.writes,0)
 assert.equal(rest.revision,17)
 assert.equal(rest.time,600)
 assert.equal(rest.lock,false)
 return rest
 }
 await page.goto('http://127.0.0.1:4173/?quality=low&env=V2')
 await page.waitForFunction(()=>!!window.sample,null,{timeout:120000})
 await record('ready')
 await page.evaluate(()=>{window.step(0);window.step(2.45)})
 const contact=await record('contact')
 await page.evaluate(()=>{
 const ext=window.scene.__r3f.root.getState().gl.getContext().getExtension('WEBGL_lose_context')
 window.revive=()=>ext.restoreContext()
 ext.loseContext()
 })
 await page.locator('[role=alert]').waitFor()
 assert.equal((await record('lost')).hud,false)
 await page.evaluate(()=>window.revive())
 await page.locator('[role=alert]').waitFor({state:'hidden'})
 await page.evaluate(()=>window.step(100))
 await page.locator('.wake-skip').waitFor()
 assert.equal((await record('restored')).t,contact.t)
 await page.keyboard.down('Space')
 await page.evaluate(()=>window.step(1/60))
 await page.locator('footer').waitFor()
 await page.keyboard.down('Space')
 await page.keyboard.up('Space')
 assert.equal((await record('skip')).done,true)
 await page.evaluate(()=>{
 window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
 window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
 })
 await page.waitForFunction(()=>!window.sample().suspended&&!!document.querySelector('footer'))
 await page.getByRole('button',{name:'Đặt lại góc nhìn'}).click()
 await page.waitForFunction(()=>window.sample().pose.z===0)
 await page.evaluate(()=>window.step(0))
 const last=await record('persisted+P07')
 assert.equal(last.starts,1)
 assert.equal(last.ends,1)
 assert.equal(last.pose.x,0)
}finally{await browser.close();await server.close()}
