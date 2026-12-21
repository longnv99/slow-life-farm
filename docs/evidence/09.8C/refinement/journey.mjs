/* global window,document,indexedDB,performance,EventTarget,MutationObserver,requestAnimationFrame,console */
import {chromium} from 'playwright'
import {preview,createServer} from 'vite'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
const {createFarm}=await vite.ssrLoadModule('/src/farm/farm.ts')
const f=createFarm()
await vite.close()
for(const id in f.inventory)if(id.startsWith('seed-'))f.inventory[id]=0
f.money=0
f.storage.egg=48*99
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({args:['--enable-gpu','--enable-unsafe-swiftshader']})
const result={events:[],errors:[]}
const out=()=>writeFileSync('test-results/journey.json',JSON.stringify(result,null,2))
try{
const page=await browser.newPage({viewport:{width:1366,height:768}})
page.on('pageerror',e=>result.errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')result.errors.push(m.text())})
await page.route('**/fixture',r=>r.fulfill({contentType:'text/html',body:'<!doctype html>'}))
await page.goto('http://127.0.0.1:4173/fixture')
await page.evaluate(data=>new Promise(resolve=>{
 const req=indexedDB.open('slow-life-farm:world')
 req.onupgradeneeded=()=>req.result.createObjectStore('snapshots')
 req.onsuccess=()=>{
 const tx=req.result.transaction('snapshots','readwrite')
 tx.objectStore('snapshots').put({schemaVersion:6,revision:1,savedAt:1,data},'current')
 tx.oncomplete=()=>{req.result.close();resolve(true)}
 }
}),f)
const phases=new Map()
function signal(key){return new Promise(resolve=>phases.set(key,resolve))}
const desktop=signal('1366:sample'),mobile=signal('390:hud'),receipt=signal('390:receipt')
await page.exposeFunction('eventSample',row=>{
 result.events.push(row);out();console.log(row.key,row.t)
 phases.get(row.key)?.(row)
})
await page.addInitScript(()=>{
 const seen=new Set()
 const log=(name,props={})=>{
 if(seen.has(name))return
 seen.add(name)
 window.eventSample({key:window.innerWidth+':'+name,t:performance.now(),...props})
 }
 window.__THREE_DEVTOOLS__=new EventTarget()
 window.__THREE_DEVTOOLS__.addEventListener('observe',e=>{
 if(e.detail?.isScene)e.detail.onAfterRender=renderer=>{
 if(!renderer.getRenderTarget())log('main')
 }
 })
 const button=()=>document.querySelector('[aria-label="Mở túi đồ"]')
 log('document')
 window.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(b)log('click '+(b.ariaLabel||b.innerText))
 },true)
 new MutationObserver(()=>{
 if(document.querySelector('.wake-skip'))log('skip')
 if(document.querySelector('.receipt')?.textContent.includes('Tặng 3'))log('receipt')
 if(!document.querySelector('footer')||seen.has('hud'))return
 log('hud',{bag:button()?.getBoundingClientRect().toJSON(),marks:performance.getEntriesByType('mark').map(m=>[m.name,m.startTime])})
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
 const rects=Array.from(document.querySelectorAll('header, footer, nav, .place, footer button, canvas'),n=>n.getBoundingClientRect().toJSON())
 const gl=document.querySelector('canvas').getContext('webgl2')
 log('sample',{rects,context:!gl.isContextLost()&&!!gl.getParameter(gl.CURRENT_PROGRAM),overflow:rects.some(r=>r.left<0||r.top<0||r.bottom>window.innerHeight||r.right>window.innerWidth)})
 }))
 }).observe(document,{subtree:true,childList:true,characterData:true})
})
await page.route(/\/Lake-[^/]+\.js$/,async route=>{
 await page.locator('[role=status]').waitFor()
 await page.evaluate(()=>window.eventSample({key:'release',t:performance.now(),footer:!!document.querySelector('footer')}))
 await route.continue()
},{times:1})
await page.goto('http://127.0.0.1:4173/?env=V2',{waitUntil:'domcontentloaded'})
await desktop
await page.keyboard.press('i')
await page.setViewportSize({width:390,height:844})
await page.locator('.inventory').waitFor()
result.full=(await page.locator('.inventory').textContent()).includes('Kho đầy')
const button=name=>page.getByRole('button',{name,exact:true})
const grant='Nhận 3 hạt xà lách miễn phí'
await button(grant).dblclick()
await receipt
await page.reload({waitUntil:'domcontentloaded'})
const {bag}=await mobile
assert.ok(bag?.height)
await page.mouse.click(bag.x+bag.width/2,bag.y+bag.height/2)
await page.locator('.inventory').waitFor()
result.seed=await button('Hạt xà lách').textContent()
result.grantCount=await button(grant).count()
const saved=await page.evaluate(()=>new Promise(resolve=>{
 const open=indexedDB.open('slow-life-farm:world')
 open.onsuccess=()=>{
 const get=open.result.transaction('snapshots').objectStore('snapshots').get('current')
 get.onsuccess=()=>{open.result.close();resolve(get.result)}
 }
}))
result.saved={version:saved.schemaVersion,revision:saved.revision,storage:saved.data.storage,money:saved.data.money,seeds:saved.data.inventory['seed-lettuce']}
out()
assert.ok(result.full)
assert.match(result.seed,/×3/)
assert.equal(result.grantCount,0)
assert.equal(saved.data.money,0)
assert.deepEqual(saved.data.storage,f.storage)
assert.deepEqual(result.errors,[])
}finally{out();await browser.close();await server.close()}
