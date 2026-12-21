/* global process, structuredClone, document, requestAnimationFrame, audit, console, IDBObjectStore */
import {open,close,fixture} from '../../09.9/studio.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const stage=process.argv[3], dir='test-results/cozy/'+stage+'-'
const farm=structuredClone(fixture)
Object.assign(farm.inventory,{strawberry:12,tomato:8,cabbage:6,carrot:5,sunflower:4,egg:3,milk:2,pumpkin:4,potato:3})
const log=[]
try{
const {page:p,step,read,key,aim,porch,errors}=await open('V2','low',{farm})
const button=name=>p.getByRole('button',{name,exact:true})
const click=name=>button(name).click({timeout:4000})
const press=k=>p.keyboard.press(k)
const settle=()=>p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
async function shot(name){
 await settle()
 await p.screenshot({path:dir+name+'.png'})
 const data=await p.evaluate(()=>{
 const d=document.querySelector('dialog[open]')||document.querySelector('.save-error')
 const rect=e=>[e.clientWidth,e.scrollWidth,e.clientHeight,e.scrollHeight]
 return {title:d?.querySelector('h2')?.textContent,box:d&&rect(d),focus:document.activeElement.getAttribute('aria-label')||document.activeElement.innerText?.slice(0,24),herd:d?.querySelector('.herd-book summary')?.offsetHeight,eye:audit.eye(),tick:audit.session.tick}
 })
 console.log(name,data.title,data.focus)
 log.push({name,...data})
 writeFileSync(dir+'shots.json',JSON.stringify({log,errors},null,1))
}
await porch();await aim(0,-.105)
const move=async(axis,target)=>{
 await aim(0,-.105)
 const d=target-(await read()).eye[axis],k=axis==='x'?(d>0?'d':'a'):(d>0?'s':'w')
 await key(k,Math.round(Math.abs(d)*60/2.65)+1,16)
}
await move('z',-5);await move('x',17.1);await move('z',-3.53);await aim(Math.atan2(.19,-1.53),-.79,20,true)
await shot('hud')
await key('3');await shot('seeds');await key('1')
await click('Nhổ cây');await shot('remove');await click('Giữ cây');await step(1)
assert.equal(await p.evaluate(()=>audit.session.farm.plots['plot-5'].cropId),'strawberry')
await press('Escape');await shot('pause');await click('Lưu & khôi phục');await click('Tạo nông trại mới');await shot('save');await click('Hủy');await click('Quay lại');await click('Tiếp tục')
await press('i');await click('Dâu tây');await shot('bag')
await press('Escape')
await p.evaluate(()=>{const put=IDBObjectStore.prototype.put;IDBObjectStore.prototype.put=function(v,k){const r=put.call(this,v,k);if(k==='current')this.transaction.abort();return r}})
await press('i');await click('Dâu tây');await click('Cất vào kho');await p.locator('.receipt:not(:empty)').waitFor();await shot('abort')
assert.equal(await p.evaluate(()=>audit.session.farm.inventory.strawberry),12)
await click('Tiếp tục');await shot('error')
}finally{await close()}
