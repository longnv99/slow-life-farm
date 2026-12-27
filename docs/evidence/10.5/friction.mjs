/* global console, structuredClone, performance, process, window, document, requestAnimationFrame */
// Controlled UI-00 replay only. No receipts, hardware timing or game edits.
import {mkdirSync, readFileSync, writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
if(process.argv[2]!=='C'||!process.argv.includes('--diagnostic')) throw Error('Use C --diagnostic')
const out='test-results/audit105/'
mkdirSync(out,{recursive:true})
// The 09.9 studio predates the explicit main menu. Enter a verified farm
// before waiting for the canvas. Pending catches must still come first.
const source=readFileSync('docs/evidence/09.9/studio.mjs','utf8')
const adapted=source.replace("out='test-results/va099/'","out='test-results/audit105/'")
  .replace('if(!farm.pendingCatch)await ready()',`if (!farm.pendingCatch) {
    await page.locator('.landing .primary').click()
    await ready()
  }`)
writeFileSync(out+'studio.mjs',adapted)
const {open,close,fixture,createFarm,record}=await import(pathToFileURL(out+'studio.mjs'))
const rows=[]
async function review(id) {
 const farm=['J02','J06'].includes(id)?structuredClone(fixture):createFarm()
 if(id==='J13'){
   farm.inventory.lettuce=1980
   farm.pendingCatch={id:1,species:'trout',cm:44,kg:1.27}
   farm.journal=record({},farm.pendingCatch)
 }
 const touch=['J06','J13'].includes(id)
 const {page:p,step,read,aim,porch,errors}=await open('V2','low',{touch,wake:id!=='J06',farm})
 const row={id,errors,events:[]}
 rows.push(row)
 const key=k=>p.keyboard.press(k)
 const button=name=>p.getByRole('button',{name,exact:true})
 const click=name=>touch?button(name).tap():button(name).click()
 const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 const note=async label=>{
   await settle()
   const result=await p.evaluate(async()=>{
     const snapshot=await new Promise(resolve=>{
       const req=window.indexedDB.open('slow-life-farm:world')
       req.onsuccess=()=>{
         const q=req.result.transaction('snapshots').objectStore('snapshots').get('current')
         q.onsuccess=()=>{resolve(q.result);req.result.close()}
       }
     })
     const {revision,data:f}=snapshot
     const active=document.activeElement
     return {revision,money:f.money,lettuce:f.inventory.lettuce,stored:f.storage.lettuce,
       seeds:f.inventory['seed-lettuce'],stock:f.storage['seed-lettuce'],carrot:f.inventory['seed-carrot'],warehouse:f.storage['seed-carrot'],trout:f.inventory.trout,
       pending:!!f.pendingCatch,kept:f.journal.trout?.kept,focus:active.ariaLabel||active.tagName,
       hud:document.querySelector('header>b')?.innerText,receipt:document.querySelector('.receipt')?.innerText,
       selection:document.querySelector('.stock-detail strong')?.innerText,
       quantity:document.querySelector('.quantity input')?.value,tick:window.audit?.session.tick}
   })
   const entry={label,...result}
   row.events.push(entry)
   console.log(id,label,result.revision,result.selection,result.receipt)
   return entry
 }
 const save=async(name,text)=>{
   const start=performance.now()
   await click(name)
   await p.locator('.receipt').filter({hasText:text}).waitFor()
   await settle()
   const elapsed=performance.now()-start
   const record=await note(name)
   record.ms=elapsed
   return record
 }
 try{
   if(id!=='J13'){await settle();await step(0)}
   if(id==='J13'){
     await button('Thả cá').waitFor()
     const full=await note('full')
     await key('Escape')
     await click('Cất đồ vào kho')
     await click('Quay lại')
     const cancel=await note('cancel')
     assert.equal(cancel.pending,true)
     assert.equal(cancel.revision,full.revision)
     await click('Cất đồ vào kho')
     assert.equal((await note('preview')).quantity,'6')
     const deposit=await save('Cất vào kho','Đã cất')
     assert.equal(deposit.pending,true)
     await click('Trở lại với cá')
     await click('Giữ cá')
     await p.locator('.landing .primary').waitFor()
     await p.reload()
     await p.locator('.landing .primary').waitFor()
     const end=await note('reload')
     assert.equal(end.pending,false)
     assert.equal(end.trout,1)
     assert.equal(end.kept,1)
   }else if(id==='J02'){
     await key('Space')
     await step(2)
     await p.locator('footer').waitFor()
     const {hud,tick}=await note('skip')
     assert.match(hud,/300.*4\/24/s)
     assert.equal(tick,0)
     const before=await read()
     await p.keyboard.down('w')
     await step(12)
     await p.keyboard.up('w')
     await step(24)
     const after=await read()
     row.z=[before.eye.z,after.eye.z]
     assert.ok(after.eye.z<before.eye.z)
   }else if(id==='J06'){
     // P07 moved under Utilities on compact screens after UI-00.
     if (await button('Tiện ích').getAttribute('aria-expanded')==='false') await click('Tiện ích')
     await porch()
     await step(30)
     await p.setViewportSize({width:667,height:375})
     await settle()
     await click('Mở túi đồ')
     await click('Hạt cà rốt')
     await click('Tăng')
     const deposit=await save('Cất vào kho','Đã cất 2')
     assert.equal(deposit.warehouse,2)
     await click('Xem lô vừa cất · ×2')
     assert.equal((await note('preview')).quantity,'2')
     const back=await save('Lấy ra túi','Đã lấy 2')
     assert.equal(back.carrot,farm.inventory['seed-carrot'])
     assert.equal(back.warehouse,0)
     await click('Tiếp tục')
     await note('closed')
   }else{
     // Same route, aim, step size and growth cap as 10.0/survey.mjs, first.
     const face=async(x,z,h)=>{
       const {eye:e}=await read()
       await aim(Math.atan2(e.x-x,e.z-z),Math.atan2(h-1.65,Math.hypot(x-e.x,z-e.z)))
       await settle()
     }
     const move=async(axis,target)=>{
       await aim(0,-.105)
       const d=target-(await read()).eye[axis],k=axis==='x'?(d>0?'d':'a'):(d>0?'s':'w')
       await p.keyboard.down(k)
       await step(Math.round(Math.abs(d)*60/2.65)+1)
       await p.keyboard.up(k)
       await step(16)
     }
     const x=v=>move('x',v),z=v=>move('z',v)
     const act=async(k,n=50)=>{await key(k);await step(n);await settle()}
     await step(300)
     await p.locator('footer').waitFor()
     await z(7.11);await x(.22);await z(4.12);await x(2.12);await face(2.18,2.15,1.25)
     await act('e',65);await z(.15);await x(0);await z(-5);await x(11.09);await z(-3.53);await face(11.09,-2,.1)
     await act('2');await act('e',65);await act('3');await act('e',65)
     await act('4');await p.keyboard.down('e');await step(26);await p.keyboard.up('e');await step(45)
     for(let j=0;j<50;j++){
       if(await p.evaluate(()=>window.audit.session.farm.plots['plot-2'].growthMinutes>=8))break
       await step(600);await settle()
     }
     await act('5');await act('e',65)
     await key('i')
     const preview=await note('preview')
     assert.equal(preview.selection,'Xà lách')
     assert.equal(preview.quantity,'1')
     const stored=await save('Cất vào kho','Đã cất 1')
     assert.equal(stored.stored,1)
     await click('Tiếp tục')
     await note('closed')
   }
   assert.deepEqual(errors,[])
   row.complete=true
 }catch(e){
   row.error=e.message
   await p.screenshot({path:out+id+'.png'})
   console.error(id,e)
   process.exitCode=1
 }finally{
   writeFileSync(out+'friction.json',JSON.stringify(rows,null,2))
   await p.close()
 }
}
try{
 for(const id of ['J02','J03','J06','J13']) if(process.argv.includes(id)) await review(id)
}finally{await close()}
