/* global structuredClone, indexedDB, console */
import {open,close,fixture,createFarm,record} from '../../09.9/studio.mjs'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
const report={}
const save=()=>writeFileSync('test-results/cozy/trade.json',JSON.stringify(report,null,2))
try{
 for(const mode of ['shop','pending']){
  const farm=mode==='pending'?createFarm():structuredClone(fixture)
  if(mode==='pending'){
   farm.inventory.lettuce=1980;farm.pendingCatch={id:1,species:'trout',cm:44,kg:1.27};farm.journal=record({},farm.pendingCatch)
  }else farm.inventory.carrot=5
  const {page:p,errors,key,aim,porch,read,ready}=await open('V2','low',{farm,touch:mode==='pending'})
  p.setDefaultTimeout(6000)
  const btn=name=>p.getByRole('button',{name,exact:true})
  const use=name=>mode==='pending'?btn(name).tap():btn(name).click()
  const data=async()=>p.evaluate(()=>new Promise(resolve=>{
    const req=indexedDB.open('slow-life-farm:world')
    req.onsuccess=()=>{const store=req.result.transaction('snapshots').objectStore('snapshots'),r=store.get('current')
     r.onsuccess=()=>{const {data:f,revision}=r.result;resolve({revision,pending:f.pendingCatch,trout:f.inventory.trout,kept:f.journal.trout?.kept,carrot:f.inventory.carrot,tomato:f.inventory['seed-tomato'],money:f.money,seed:f.inventory['seed-carrot'],storage:f.storage['seed-carrot']});req.result.close()}}
  }))
  const item=report[mode]={errors}
  if(mode==='pending'){
   await btn('Thả cá').waitFor({timeout:120000})
   item.full=await data()
   assert(await btn('Giữ cá').isDisabled())
   await use('Cất đồ vào kho')
   assert(await p.locator('.stock-tabs button').last().isDisabled())
   await p.keyboard.press('Escape')
   assert(await btn('Giữ cá').isDisabled())
   await use('Cất đồ vào kho');await use('Hạt cà rốt');await use('Tất cả');await use('Cất vào kho')
   await p.locator('.receipt').filter({hasText:'Đã cất 6'}).waitFor()
   item.deposited=await data();assert(item.deposited.pending);assert.equal(item.deposited.storage,6)
   await use('Quay lại');await use('Giữ cá')
   await ready()
   item.kept=await data();assert.equal(item.kept.trout,1);assert.equal(item.kept.kept,1);assert.equal(item.kept.pending,null)
  }else{
   await porch()
   for(const [axis,target] of [['z',-5],['x',-10],['z',-4.25]]){
    await aim(0,-.105)
    const delta=target-(await read()).eye[axis]
    await key(axis==='x'?'a':delta>0?'s':'w',Math.round(Math.abs(delta)*60/2.65)+1,16)
   }
   const e=(await read()).eye
   await aim(Math.atan2(e.x+10,e.z+2.35),Math.atan2(-.6,Math.hypot(e.x+10,e.z+2.35)))
   await key('e',8)
   await use('Hạt cà chua')
   await p.getByLabel('Số lượng').fill('999')
   assert(await btn('Mua').isDisabled())
   await p.getByLabel('Số lượng').fill('2')
   await btn('Mua · 20 xu').dblclick()
   await p.locator('.receipt').filter({hasText:'Đã mua 2'}).waitFor()
   item.buy=await data();assert.equal(item.buy.money,farm.money-20)
   await use('Bán từ túi');await use('Cà rốt');await use('Bán · 4 xu')
   await p.locator('.receipt').filter({hasText:'Đã bán 1'}).waitFor()
   item.sell=await data();assert.equal(item.sell.money,farm.money-16);assert.equal(item.sell.carrot,4)
   await use('Mở rộng');await p.locator('.offers button').first().click()
   item.option=await p.locator('.stock-detail').innerText()
   await use('Tiếp tục')
  }
  console.log(mode,item);save();await p.close()
 }
}finally{save();await close()}
