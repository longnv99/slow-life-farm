import {open,close,createFarm} from '../09.9/studio.mjs'
import {writeFileSync} from 'node:fs'
const extra=process.argv[3]==="layout"
const data=[],save=()=>writeFileSync('docs/evidence/10.0/measurements/'+(extra?'layout':'input')+'.json',JSON.stringify(data,null,1))
try{
 if(!extra){
 const {page:p,read,porch,step,errors}=await open('V2','low',{farm:createFarm()})
 data.push({errors})
 const kb=p.keyboard,m=p.mouse
 for(const drag of [false,true]){
  if(!drag)await porch()
  else{
   await p.getByRole('button',{name:'Đặt lại góc nhìn'}).click()
   await p.waitForFunction(()=>audit.wake.reset===2);await step(0)
  }
  await step(30);await m.move(430,350)
  if(drag)await m.down()
  const points=[(await read()).eye]
  await kb.down('w')
  for(let j=1;j<=24;j++){
   if(drag)await m.move(430+8*j,350)
   await step(1);points.push((await read()).eye)
  }
  await kb.up('w');if(drag)await m.up()
  const distance=points.slice(1).reduce((d,b,i)=>d+Math.hypot(b.x-points[i].x,b.z-points[i].z),0)
  data.push({drag,points,distance});save()
 }
 await kb.press('h');await step(10)
 data.push({hidden:await p.evaluate(()=>[...document.querySelectorAll('button')].filter(e=>e.checkVisibility()).map(e=>e.ariaLabel))})
 await kb.press('h');await step(1)
 await kb.press('Escape');await p.locator('dialog[open]').waitFor()
 await p.locator('.weather-entry').click();await kb.press('i')
 data.push({iFromWeather:await p.locator('dialog[open]').count()})
 await kb.press('Escape');await p.locator('dialog[open]').waitFor()
 await p.locator('dialog[open] .options button').first().click()
 data.push({bagFromPause:await p.locator('dialog[open]').innerText()})
 await p.getByRole('button',{name:'Tiếp tục'}).click()
 data.push({afterBag:await p.locator('dialog[open]').count()})
 await p.close()
 }else{
 const {page:q,step:next,errors:touchErrors}=await open('V2','low',{touch:true})
 data.push({touchErrors})
 const client=await q.context().newCDPSession(q)
 const sample=async(name)=>{
  const measurement=await q.evaluate(()=>{
   const dialog=document.querySelector('dialog[open]')
   const measures=[...(dialog||document).querySelectorAll('header,.weather-hud,.stick,button,summary,input,.supplies,.actions,footer,.place')].filter(e=>e.checkVisibility()&&e.offsetHeight).map(e=>{
    const r=e.getBoundingClientRect()
    return [e.ariaLabel||e.innerText.slice(0,30)||e.className,...[r.x,r.y,r.width,r.height,e.scrollWidth,e.scrollHeight].map(Math.round)]
   })
   return {size:[innerWidth,innerHeight],dialog:dialog&&[dialog.clientWidth,dialog.scrollWidth,dialog.clientHeight,dialog.scrollHeight],measures}
  })
  data.push({name,...measurement});save()
 }
 await next(20,true)
 await client.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:44,right:44,bottom:21,top:0}})
 await q.setViewportSize({width:667,height:375});await q.locator('footer button').nth(2).tap();await next(36,true)
 await sample('insets');await q.screenshot({path:'test-results/ui100/insets.png'})
 await client.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:0,right:0,bottom:0,top:0}})
 await q.setViewportSize({width:390,height:844})
 await q.getByRole('button',{name:'Tạm dừng'}).tap()
 await q.locator('.weather-entry').tap();await q.getByRole('button',{name:'Creative'}).tap()
 await sample('creative')
 await q.getByRole('button',{name:'Quay lại'}).tap()
 await q.evaluate(()=>{
  const all=[...document.querySelectorAll('dialog[open] *')]
  const sizes=all.map(e=>parseFloat(getComputedStyle(e).fontSize))
  all.forEach((e,i)=>e.style.fontSize=2*sizes[i]+'px')
 })
 await sample('text2x');await q.screenshot({path:'test-results/ui100/text2x.png'})
 await q.close()
 }
}catch(e){data.push({error:e.message});console.error(e);process.exitCode=1}finally{save();await close()}
