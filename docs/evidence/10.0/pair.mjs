// Same fixed view, weather, profile and input sequence. Only steady changes within each device pair.
import {open,close,createFarm} from '../09.9/studio.mjs'
import {writeFileSync} from 'node:fs'
const rows=[],save=()=>writeFileSync('docs/evidence/10.0/measurements/pair.json',JSON.stringify(rows,null,1))
try{
 for(const touch of [false,true])for(const steady of [false,true]){
  const {page:p,read,step,aim,porch,change,errors}=await open('V2','low',{touch,steady,wake:false,farm:createFarm()})
  const events=[]
  rows.push({touch,steady,errors,events})
  const kb=p.keyboard
  const sample=async label=>{
   const e=await p.evaluate(()=>{
    const {eye,session:s,scene,wake:w}=audit
    const gain=new Set()
    scene.traverse(o=>{const u=o.material?.uniforms;if(u?.ringGain)gain.add(u.ringGain.value)})
    return {eye:eye(),tick:s.tick,time:s.time,pose:[w.pose.current.x,w.pose.current.z],rest:s.fixtures.rest?.amount,grounded:w.pose.current.grounded,aim:audit.input.aimId,
     rain:scene.getObjectByName('shower')?.geometry.drawRange.count/2,sky:audit.environment.read().rain,motes:scene.getObjectByName('litter and insects')?.count,gain:[...gain],
     hen:[s.agents[0].x,s.agents[0].z,s.agents[0].mode],phase:s.fishing.phase,signals:audit.signals.splice(0)}
   })
   console.log(touch,steady,label,e.eye.y,e.aim,e.phase)
   events.push({label,...e});save()
  }
  try{
   await p.evaluate(()=>{
    audit.signals=[]
    const play=audit.sound.play.bind(audit.sound)
    audit.sound.play=(name,...args)=>{audit.signals.push(name);return play(name,...args)}
    Object.defineProperty(navigator,'vibrate',{value:ms=>{audit.signals.push(['vibrate',ms]);return true}})
   })
   await step(12)
   const e=(await read()).eye
   await aim(Math.atan2(e.x-2.32,e.z-8.56),Math.atan2(.64-1.65,Math.hypot(2.32-e.x,8.56-e.z)))
   await sample('bed');await kb.press('e');await step(10);await sample('lie10');await step(55);await sample('lie65')
   await kb.press('e');await step(65);await porch();await step(15)
   await kb.down('w');await step(21);await sample('walk');await kb.press('Space')
   await step(18);await sample('jump')
   for(let n=0;n<60;n++){await step(1);if(await p.evaluate(()=>audit.wake.pose.current.grounded))break}
   await sample('land');await step(6);await sample('land6');await kb.up('w');await step(16)
   await kb.press('2');await step(35);await kb.press('e');await step(15);await sample('hoe')
   await change('rain');await step(600);await sample('rain');await change('day');await step(600)
   const dz=(await read()).eye.z+18
   await kb.down('w');await step(Math.round(dz*60/2.65)+1);await kb.up('w');await step(16)
   await kb.press('6');await step(40)
   if(touch){
    const b=await p.locator('.action').boundingBox(),client=await p.context().newCDPSession(p)
    await client.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+33,y:b.y+33,id:4}]})
    await step(36);await client.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   }else{await kb.down('e');await step(36);await kb.up('e')}
   await step(85);await sample('cast')
   for(let n=0;n<100&&(await read()).phase==='Waiting';n++)await step(23)
   await sample('bite')
  }catch(e){events.push({error:e.message});process.exitCode=1}finally{save();await p.close()}
 }
}finally{await close()}
