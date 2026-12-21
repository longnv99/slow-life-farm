// Clean versions of J04 and J09 from 10.0. Isolated test profiles, production dist.
import {open,close,createFarm,fixture} from '../../../09.9/studio.mjs'
import {writeFileSync} from 'node:fs'
const samples={}
try{
 for(const name of ['hen','flowers']){
  const animal=name==='hen',farm=animal?createFarm():structuredClone(fixture)
  if(animal){
    farm.herd.animals[0].produced=farm.herd.animals[2].produced=1
    for(const a of farm.herd.animals){a.hunger=65;a.thirst=75}
  }
  const {page,porch,aim,step,read,errors}=await open(animal?'V3':'V2','high',{farm})
  async function move(axis,target){
    await aim(0,-.105)
    const d=target-(await read()).eye[axis],k=axis==='x'?(d>0?'d':'a'):(d>0?'s':'w')
    await page.keyboard.down(k);await step(Math.round(Math.abs(d)*60/2.65)+1)
    await page.keyboard.up(k);await step(16)
  }
  const x=v=>move('x',v),z=v=>move('z',v)
  async function look(x,z,y){
    const {eye:e}=await read()
    await aim(Math.atan2(e.x-x,e.z-z),Math.atan2(y-1.65,Math.hypot(x-e.x,z-e.z)))
  }
  await porch()
  if(animal){
    await z(-5);await x(25);await z(5.3);await x(23.8)
    await look(22.55,6.84,.19)
    await page.keyboard.press('e');await step(18)
    found:for(let i=0;i<50;i++){
      await step(24)
      for(const [id,ax,az,state] of await page.evaluate(()=>audit.session.agents.map(a=>[a.home.id,a.x,a.z,a.mode]))){
        if(state!=='eat'||Math.hypot(ax-23.8,az-5.3)>2.3)continue
        await look(ax,az,.34)
        if((await read()).aim===id)break found
      }
    }
  }else{
    await x(2.13);await look(2.18,2.15,1.25)
    await page.keyboard.press('e');await step(65)
    await z(3.54);await z(4.04);await x(-1.14);await look(-2.84,3.38,.3)
  }
  await step(0,true)
  const {aim:target,eye,tick,sky}=await read()
  const prompt=await page.locator('.feedback').innerText()
  console.log(name,target,prompt,errors)
  if(!target||errors.length)throw Error(name)
  samples[name]={target,eye,tick,minute:sky.localMinute,prompt}
  await page.keyboard.press('h')
  await page.addStyleTag({content:'body *:not(:has(canvas)):not(canvas){visibility:hidden!important}'})
  await page.screenshot({path:'test-results/ui101/'+name+'.png'})
  await page.close()
 }
 writeFileSync('test-results/ui101/targets.json',JSON.stringify(samples,null,2)+'\n')
}finally{await close()}
