/* global structuredClone, document, getComputedStyle, innerWidth, innerHeight, requestAnimationFrame, process, console, audit */
import {open,close,fixture} from '../../09.9/studio.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const sizes=[[1920,1080],[1366,768],[1024,768],[844,390],[667,375],[390,844]]
const farm=structuredClone(fixture)
Object.assign(farm.inventory,{strawberry:12,tomato:8,cabbage:6,carrot:5,sunflower:4,egg:3,milk:2,pumpkin:4,potato:3})
const dir='test-results/cozy/'
const results=[]
function inspect(scale){
 const d=document.querySelector('dialog[open]')
 const nodes=[d,...d.querySelectorAll('*')]
 if(scale===2){
   const sizes=nodes.map(e=>parseFloat(getComputedStyle(e).fontSize))
   nodes.forEach((e,i)=>e.style.fontSize=sizes[i]*2+'px')
 }
 const issues=[],rects=[]
 for(const e of nodes){
  if(!e.checkVisibility()||e.closest('svg')||!e.offsetWidth)continue
  const {width:w,height:h,x,y}=e.getBoundingClientRect(),tag=e.className||e.innerText?.slice(0,25)||e.tagName
  if(e.scrollWidth>e.clientWidth+1&&e.tagName!=='INPUT')issues.push(['x',tag,e.clientWidth,e.scrollWidth])
  if(e.matches('button,summary,input')){
    if(w<43.99||h<43.99||e.scrollHeight>e.clientHeight+1)issues.push(['target',tag,w,h,e.scrollHeight])
    for(const r of rects)if(Math.min(x+w,r.x+r.w)-Math.max(x,r.x)>1&&Math.min(y+h,r.y+r.h)-Math.max(y,r.y)>1)issues.push(['overlap',tag,r.tag])
    rects.push({x,y,w,h,tag})
  }
 }
 const box=d.getBoundingClientRect()
 if(box.left<9||box.top<9||box.right>innerWidth-9||box.bottom>innerHeight-9)issues.push(['safe',box.toJSON()])
 const result={size:[innerWidth,innerHeight],view:d.querySelector('h2')?.innerText,scale,controls:rects.length,min:[Math.min(...rects.map(r=>r.w)),Math.min(...rects.map(r=>r.h))],issues}
 if(scale===2)nodes.forEach(e=>e.style.removeProperty('font-size'))
 return result
}
try{
 const {page:p,step,read,aim,porch,key,errors}=await open('V2','low',{farm,touch:true})
 const btn=name=>p.getByRole('button',{name,exact:true})
 const click=name=>btn(name).tap({timeout:5000})
 const press=k=>p.keyboard.press(k)
 const settle=()=>p.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
 await porch();await aim(0,-.105)
 for(const [axis,target] of [['z',-5],['x',17.1],['z',-3.53]]){
  const delta=target-(await read()).eye[axis]
  await key(axis==='x'?'d':delta>0?'s':'w',Math.round(Math.abs(delta)*60/2.65)+1,16)
 }
 await aim(Math.atan2(.19,-1.53),-.79,20,true)
 async function matrix(view){
   for(const [width,height] of sizes){
    await p.setViewportSize({width,height});await settle()
    if(process.argv[3]==='shots'&&['bag','pause'].includes(view)){
     await step(0,true);await settle()
     await p.screenshot({path:dir+view+width+'.png'})
    }
    for(const scale of [1,2]){
     const rec=await p.evaluate(inspect,scale)
     if(rec.issues.length)console.log(view,width,scale,JSON.stringify(rec.issues.slice(0,5)))
     results.push(rec)
    }
   }
   writeFileSync(dir+'layout.json',JSON.stringify({results,errors},null,1))
   console.log(view,results.length)
 }
 await click('Nhổ cây');await matrix('uproot');await press('Escape');await step(1)
 await click('Tạm dừng');await matrix('pause')
 await click('Lưu & khôi phục');await matrix('save')
 await click('Tạo nông trại mới');await matrix('confirm')
 await press('Escape');await click('Quay lại')
 await click('Túi & kho nhà');await click('Dâu tây');await matrix('bag')
 await click('Tăng');await click('Tăng');await click('Cất vào kho')
 await p.locator('.receipt').filter({hasText:'Đã cất 3'}).waitFor({timeout:5000})
 await click('Kho · 1/48 ô');await click('Tất cả');await click('Lấy ra túi')
 await p.locator('.receipt').filter({hasText:'Đã lấy 3'}).waitFor({timeout:5000})
 await matrix('empty')
 assert.equal(await p.evaluate(()=>audit.session.farm.inventory.strawberry),12)
 await click('Tiếp tục');await step(1)
 assert.equal((await read()).aim,'plot-5')
 console.log('touch OK',errors)
}finally{await close()}
