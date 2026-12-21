/* global process, audit, console, requestAnimationFrame */
import {open,close,out,version,hash,save,sky} from './studio.mjs'
const positions=[null,[0,0,0,-17,0,100],[17.1,-4.1,16.91,-2,.35,750],[23.8,5.3,22,7,.25,1565],[0,-18,0,-38,-.4,653],[14,10.8,14,15,1.1,900],[0,4,-3.65,6,1,350]]
async function capture(i,quality){
 const id='V'+i,touch=quality==='touch'
 const {page,errors,step,read,key,aim,change,porch}=await open(id,touch?'low':quality,{touch})
 const [x,z,tx,tz,h,tick]=positions[i]
 const yaw=Math.atan2(x-tx,z-tz),pitch=Math.atan2(h-1.65,Math.hypot(x-tx,z-tz))
 const walk=async(k,to)=>{
   const {eye,tick:start}=await read()
   const n=Math.round(Math.abs(to-('ad'.includes(k)?eye.x:eye.z))*60/2.65)+1
   if(version!=='A')return key(k,n)
   await page.keyboard.down(k);await step(n)
   const gap=start+n-(await read()).tick
   if(gap>0&&gap<=5)await step(gap)
   await page.keyboard.up(k);await step(15)
 }
 try{
   if(version!=='A')await porch()
   else await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
   await step(0)
   if([2,3,5].includes(i)){
     await walk('w',-5);await walk('d',i===3?25:x);await walk('s',z)
     if(i===3)await walk('a',x)
     if(i===2)await key('4',1,32)
   }
   if(i===6){
     await page.evaluate(()=>{const f=audit.session.fixtures;f.setLight(f.switch,'on',0);f.fire=true;f.door.reset(true)})
     if(version!=='A')await walk('d',1.8)
     await walk('s',4)
     if(version!=='A')await walk('a',0)
   }
   if(i===4){
     await walk('w',z);await key('6',1,32);await page.keyboard.down('e');await step(71)
     await page.evaluate(()=>{
       const l=audit.session.fishing
       if(l.phase!=='Charging'||Math.abs(l.cast-20)>.2)throw Error('fixture cast')
       l.cast=20 // Only D91. Journeys use unmodified throws.
     })
     await page.keyboard.up('e')
   }
   const shoot=async(label,target)=>{
     const name=id+'-'+quality+'-'+label
     const remaining=target-(await read()).tick-10
     await step(remaining)
     // Pre-H17 view can consume one paused update when R3F commits after the footer.
     const gap=target-10-(await read()).tick
     if(version==='A'&&gap>0&&gap<=5)await step(gap)
     await aim(yaw+.012,pitch,5)
     await page.evaluate(()=>{audit.gl.shadowMap.needsUpdate=true})
     await aim(yaw,pitch,5,true)
     const state=await read(),e=state.eye
     const {farm,...metrics}=await page.evaluate(()=>audit.metrics())
     const dy=yaw-e.yaw
     const m=Math.hypot(x-e.x,z-e.z,2.13-e.y),deg=Math.max(Math.abs(Math.atan2(Math.sin(dy),Math.cos(dy))),Math.abs(e.pitch-pitch),Math.abs(e.roll))*180/Math.PI
     console.log(name,state.tick,m.toFixed(4),deg.toFixed(3),e.x,e.z,state.phase,state.hen.mode,metrics.passes.map(p=>p.calls),errors)
     if(JSON.stringify(state.sky)!==JSON.stringify(sky(label==='d91'?id:label))||m>.05||deg>.5||Math.abs(e.fov-70)>.001||state.tick!==target||errors.length||!state.steady||label==='d91'&&(
         i===4&&(state.phase!=='Waiting'||state.distance!==20)||i===3&&(state.hen.mode!=='eat'||state.hen.dip<.95)))throw Error(name+' '+JSON.stringify(state))
     const snap=async suffix=>hash(await page.screenshot({path:out+name+suffix+'.png'}))
     const hud=label==='d91'?await snap('-hud'):undefined
     if(label==='d91')await page.keyboard.press('h')
     const clean=await snap('')
     save(name,{...state,...metrics,name,quality,errors,m,deg,farm:hash(farm),hud,clean})
   }
   await shoot('d91',tick)
   if(version!=='A'&&!touch){
     if(i===4)await key('1',1,35)
     let target=tick
     for(const mode of ['day','night','rain','storm']){
       await change(mode)
       await shoot(mode,target+=1620)
     }
   }
 }finally{await page.close()}
}
try{
 for(const quality of process.argv[3].split(','))for(const i of process.argv[4]||'123456'){
   try{await capture(Number(i),quality)}catch(e){console.error(e);process.exitCode=1}
 }
}finally{await close()}
