// npm run build, then node docs/evidence/10.1/soft-glass/measurements/scenes.mjs C
import {open,close,fixture} from '../../../09.9/studio.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
const out='test-results/glass/'
mkdirSync(out,{recursive:true})
const log={}
try {
 for (const garden of (process.argv[3]==='lake'?[false]:[false,true])) {
  const farm=structuredClone(fixture)
  if(garden)farm.plots['plot-5'].growthMinutes=15
  const {page,errors,read,key,aim,change,porch,step}=await open(garden?'V2':'V1','high',{farm})
  await page.setViewportSize({width:1920,height:1080})
  await porch()
  await step(0)
  const walk=async(k,len)=>key(k,Math.round(len*60/2.65)+1)
  await page.keyboard.press('h')
  await page.addStyleTag({content:'body *:not(:has(canvas)):not(canvas){visibility:hidden!important}'})
  await aim(0,-.08)
  async function take(tag,yaw,pitch,sky){
    await change(sky)
    await aim(yaw+.012,pitch,1615)
    await page.evaluate(()=>audit.gl.shadowMap.needsUpdate=true)
    await aim(yaw,pitch,5,true)
    const state=await read()
    if(errors.length)throw Error(errors.join())
    const name=tag+'-'+sky
    console.log(name,state.aim,state.eye)
    await page.screenshot({path:out+name+'.png'})
    log[name]={tick:state.tick,eye:state.eye,aim:state.aim,minute:state.sky.localMinute}
    writeFileSync(out+'scenes.json',JSON.stringify(log,null,2))
  }
  if(garden){
    await walk('w',5); await walk('d',17.1)
    await walk('s',Math.abs(-3.53-(await read()).eye.z))
    for(const sky of ['day','night','rain'])await take('garden',Math.atan2(.19,-1.53),-.79,sky)
  }else{
    await walk('w',6)
    await walk('d',1.02)
    await walk('w',1.7)
    for (const sky of ['V4','day','night','rain'])await take('bank1',.21,-.14,sky)
  }
  await page.close()
 }
} finally {await close()}
