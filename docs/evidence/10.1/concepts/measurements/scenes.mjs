// Run once in a test checkout, from repo root after npm run build. C = current dist.
import {open,close,fixture} from '../../../09.9/studio.mjs'
import {writeFileSync} from 'node:fs'
const log={}
try {
  for (const id of (process.argv[3]?[process.argv[3]]:['V2','V4'])) {
    const garden=id==='V2', farm=structuredClone(fixture)
    if(garden) farm.plots['plot-5'].growthMinutes=15
    const {page,errors,read,key,aim,change,porch,step}=await open(id,'high',{farm})
    await porch()
    await step(0)
    async function walk(k,to){
      const {eye}=await read()
      await key(k, Math.round(Math.abs(to-(k==='d'?eye.x:eye.z))*60/2.65)+1)
    }
    if(garden){
      await walk('w',-5)
      await walk('d',17.1)
      await walk('s',-3.53)
    } else await walk('w',-18)
    await page.keyboard.press('h')
    // H keeps a restore button. Suppress DOM siblings only, preserving the original canvas.
    await page.addStyleTag({content:'body *:not(:has(canvas)):not(canvas){visibility:hidden!important}'})
    const yaw=garden?Math.atan2(.19,-1.53):0, pitch=garden?Math.atan2(-1.55,1.54):-.095
    for(const sky of ['day','night','rain']){
      await change(sky)
      await aim(yaw+.012,pitch,1615)
      await page.evaluate(()=>audit.gl.shadowMap.needsUpdate=true)
      await aim(yaw,pitch,5,true)
      const state=await read()
      if(errors.length) throw Error(errors.join())
      const name=id+'-'+sky
      console.log(name,state.aim,state.eye)
      await page.screenshot({path:'test-results/ui101/'+name+'.png'})
      log[name]={tick:state.tick,eye:state.eye,aim:state.aim,minute:state.sky.localMinute}
      writeFileSync('test-results/ui101/scenes.json',JSON.stringify(log,null,2))
    }
    await page.close()
  }
} finally {await close()}
