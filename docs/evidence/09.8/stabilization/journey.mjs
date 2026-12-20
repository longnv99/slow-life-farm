/* global window, document, performance, EventTarget, MutationObserver, Event, console, process */
// Diagnostic only. Keep the actual first draw. Suppress subsequent WebGL submissions
// and manually step PA-01 at 60 Hz so simulation can be inspected independently.
import { chromium } from 'playwright'
import { preview,createServer } from 'vite'
import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'
import { expect } from '@playwright/test'
assert.match(process.argv[2],/^[a-z0-9-]+$/)
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
const {saveReader,snapshot}=await vite.ssrLoadModule('/tests/browser/support.ts')
const {createFarm}=await vite.ssrLoadModule('/src/farm/farm.ts')
const {record}=await vite.ssrLoadModule('/src/fishing/journal.ts')
await vite.close()
const baseURL='http://127.0.0.1:4173'
const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const browser=await chromium.launch({args:['--enable-gpu','--enable-unsafe-swiftshader']})
const report={browser:browser.version(),errors:[],events:[]}
const save=()=>writeFileSync('test-results/'+process.argv[2]+'.json',JSON.stringify(report,null,2)+'\n')
async function check(kind){
  const touch=kind==='layout'
  const context=await browser.newContext({baseURL,viewport:touch?{width:667,height:375}:kind==='walk'?{width:1366,height:768}:{width:1280,height:720},hasTouch:touch,isMobile:touch})
  const page=await context.newPage()
  try {
    page.on('pageerror',e=>report.errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')report.errors.push(m.text())})
    const button=name=>page.getByRole('button',{name,exact:true})
    const stamp=(event,values)=>{report.events.push({kind,event,values});save();console.log(event,values)}
    const reader=kind==='save'?await saveReader(page):null
    const f=createFarm()
    if(reader){
      f.pendingCatch={id:1,species:'carp',kg:2,cm:40}
      f.journal=record({},f.pendingCatch)
      f.inventory.lettuce=1980
      await page.route('/farm-fixture',r=>r.fulfill({contentType:'text/html',body:'<link rel="icon" href="/lake.svg">'}))
      await page.goto('/farm-fixture')
      await snapshot(page,f)
    }
    await page.addInitScript(kind=>{
      window.__THREE_DEVTOOLS__=new EventTarget()
      window.__THREE_DEVTOOLS__.addEventListener('observe',e=>{
        const r=e.detail
        if(!r.isWebGLRenderer)return
        const draw=r.render
        let started=false,msDraw=0
        r.render=function(scene,camera){
          if(started)return
          const t=performance.now()
          draw.call(this,scene,camera)
          msDraw+=performance.now()-t
          if(!scene.isScene||!scene.children.length||this.getRenderTarget())return
          started=true
          const root=scene.__r3f.root
          window.inspect=()=>({...(kind==='walk'?{}:{msHUD:Math.round(performance.now()),msDraw:Math.round(msDraw)}),aa:this.getContext().getContextAttributes().antialias,
            programs:this.info.programs.length,...this.info.memory,calls:this.info.render.calls,
            triangles:this.info.render.triangles,lines:this.info.render.lines})
          window.advance=n=>{
            for(let i=0;i<n;i++)for(const sub of root.getState().internal.subscribers)sub.ref.current(sub.store.getState(),1/60)
            return camera.position.toArray()
          }
        }
      })
      if(kind==='walk')performance.now=()=>0
      window.ready=new Promise(resolve=>{
        const obs=new MutationObserver(()=>{
          if(window.inspect&&document.querySelector('footer')){obs.disconnect();resolve(window.inspect())}
        })
        obs.observe(document,{childList:true,subtree:true})
      })
    },kind)
    await page.goto('/?env=V2')
    stamp('HUD',await page.evaluate(()=>window.ready))
    if(reader){
      assert.ok(await button('Giữ cá').isDisabled())
      for(const s of ['Cất đồ vào kho','Hạt cà rốt','Tất cả','Cất vào kho'])await button(s).click()
      await page.locator('.receipt').filter({hasText:'Đã cất 6'}).waitFor()
      const deposited=await snapshot(reader)
      const pick=s=>({revision:s.revision,pending:s.data.pendingCatch,kept:s.data.journal.carp.kept,fish:s.data.inventory.carp,stored:s.data.storage['seed-carrot'],seeds:s.data.inventory['seed-carrot']})
      stamp('deposited',pick(deposited))
      assert.deepEqual(deposited.data.pendingCatch,f.pendingCatch)
      assert.deepEqual(deposited.data.journal,f.journal)
      assert.equal(deposited.data.inventory['seed-carrot'],0)
      assert.equal(deposited.data.storage['seed-carrot'],6)
      assert.equal(deposited.data.inventory.carp,0)
      await page.reload()
      stamp('reload',await page.evaluate(()=>window.ready))
      assert.deepEqual(await snapshot(reader),deposited)
      assert.ok(await button('Giữ cá').isEnabled())
      await button('Giữ cá').dblclick()
      await expect.poll(async () => (await snapshot(reader))?.data.pendingCatch).toBeNull()
      const kept=await snapshot(reader)
      stamp('keep',pick(kept))
      assert.equal(kept.data.pendingCatch,null)
      assert.equal(kept.data.inventory.carp,1)
      assert.equal(kept.data.storage['seed-carrot'],6)
      assert.equal(kept.data.journal.carp.kept,1)
      assert.equal(kept.data.journal.carp.count,1)
    }else if(touch){
      const data=await page.evaluate(()=>{
        const nodes=[...document.querySelectorAll('header,footer,nav,.stick,.actions,.place,footer button,canvas')].filter(n=>n.offsetWidth)
        const boxes=nodes.map(n=>n.getBoundingClientRect())
        const controls=['.stick','footer','.actions'].map(s=>document.querySelector(s).getBoundingClientRect())
        return {n:boxes.length,overflow:boxes.some(r=>r.left<0||r.top<0||r.right>667||r.bottom>375),
          overlap:controls.some((a,i)=>controls.some((b,j)=>i!==j&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top))}
      })
      stamp('bounds',data)
      assert.ok(data.n>3&&!data.overflow&&!data.overlap)
    }else{
      const step=n=>page.evaluate(n=>window.advance(n),n)
      const key=page.keyboard
      const start=await step(2)
      await key.down('w')
      await step(413)
      await key.up('w')
      const dock=await step(24)
      stamp('dock',dock)
      assert.ok(dock[2]<-18&&dock[2]>=-18.68-1e-5)
      assert.deepEqual(await step(24),dock)
      await key.press('Space')
      const apex=await step(14)
      stamp('jump',apex)
      assert.ok(apex[1]>dock[1]+.2)
      assert.deepEqual(await step(70),dock)
      await button('Đặt lại góc nhìn').click()
      assert.deepEqual(await step(3),start)
      await key.down('Shift')
      await key.down('w')
      const running=await step(34)
      assert.ok(running[2]<-1)
      await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
      await page.getByRole('dialog').waitFor()
      await key.up('w')
      await key.up('Shift')
      const paused=await step(5)
      await button('Tiếp tục').click()
      await page.getByRole('dialog').waitFor({state:'hidden'})
      const resumed=await step(40)
      stamp('interrupt',{start,running,paused,resumed})
      assert.deepEqual(resumed,paused)
    }
  } finally {await page.context().close()}
}
try{
  for(const kind of process.argv.slice(3)){
    try{await check(kind)}catch(error){report.errors.push([kind,error.message]);console.error(error)}
  }
  assert.deepEqual(report.errors,[])
}finally{save();await browser.close();await server.close()}
