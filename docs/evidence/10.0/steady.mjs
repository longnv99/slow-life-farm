// Reuse the historical controlled clock, remove its forced settings before loading the game.
import {readFileSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const original=readFileSync('docs/evidence/09.9/studio.mjs','utf8')
const file=resolve('test-results/ui100/clock.mjs')
const modified=original.replace(/^ localStorage.setItem\(.+$/m,' // Use the profile storage, including the empty state.')
if(original===modified)throw Error('studio source changed')
writeFileSync(file,modified)
const {open,close,createFarm}=await import(pathToFileURL(file))
const store='slow-life-farm:settings'
try{
 for(const touch of (process.argv[3]==='desk'?[false]:[false,true])){
  const id=touch?'touch':'desk',rows=[]
  const {page:p,ready,step,read,porch,aim,errors}=await open('V2','low',{farm:createFarm(),touch,steady:touch,wake:true})
  const save=()=>writeFileSync('docs/evidence/10.0/measurements/steady-'+id+'.json',JSON.stringify({errors,rows},null,1))
  const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const click=async name=>{
   const b=p.getByRole('button',{name,exact:typeof name==='string'})
   await (touch?b.tap():b.click());await settle()
  }
  async function sample(label,draw=false){
   if(draw){await step(0,true);await settle()}
   const row=await p.evaluate(key=>{
    const {wake:w,session:s,scene,eye}=audit
    let flame,light,ring
    scene.traverse(o=>{
     const u=o.material?.uniforms
     if(u?.heat&&u.time)flame=[o.visible,u.heat.value,u.time.value]
     if(o.isPointLight&&o.distance===1.63)light=o.intensity
     if(u?.ringGain)ring=u.ringGain.value
    })
    const smoke=scene.getObjectByName('litter and insects')
    return {os:matchMedia('(prefers-reduced-motion: reduce)').matches,saved:JSON.parse(localStorage.getItem(key)),atBoot:audit.read().steady,
     label:[...document.querySelectorAll('dialog[open] button')].map(b=>b.innerText).filter(t=>/Thức giấc|Giảm rung|Mở rộng góc/.test(t)),
     elapsed:w.elapsed,stationary:w.stationary,done:w.done,contact:w.contact,hud:!!document.querySelector('footer'),eye:eye(),
     tick:s.tick,fire:s.fixtures.fire,aim:audit.input.aimId,flame,light,ring,particles:smoke?.count,
     smokeY:smoke?.count?smoke.instanceMatrix.array[13]:null,rest:s.fixtures.rest?.amount}
   },store)
   rows.push({name:label,...row});save()
   console.log(id,label,row.atBoot,row.elapsed,row.fire,row.flame,row.light,row.aim)
   if(draw)await p.screenshot({path:'test-results/ui100/'+id+'-'+label+'.png'})
  }
  const reload=async()=>{await p.reload();await ready();await settle()}
  const observe=async tag=>{
   await settle();await step(30);await sample(tag+'-30')
   await step(21);await sample(tag+'-51')
   if(!(await p.locator('footer').count())){
    await step(102);await sample(tag+'-153',true);await step(87);await sample(tag+'-240');await step(60);if(!await p.evaluate(()=>audit.wake.done))await step(5)
   }
   await p.locator('footer').waitFor();await sample(tag+'-end')
  }
  try{
   await observe('empty')
   await click('Tạm dừng');await sample('defaults');await click(/^Giảm rung/);await sample('toggle')
   await reload();await observe('reload')
   await click('Tạm dừng');await sample('reopened');await click('Tiếp tục');await step(1)
   await porch()
   const move=async(axis,target)=>{
    await aim(0,-.105)
    const d=target-(await read()).eye[axis],k=axis==='x'?(d>0?'d':'a'):(d>0?'s':'w')
    await p.keyboard.down(k);await step(Math.round(Math.abs(d)*60/2.65)+1);await p.keyboard.up(k);await step(16)
   }
   const face=async(x,z,h)=>{const e=(await read()).eye;await aim(Math.atan2(e.x-x,e.z-z),Math.atan2(h-1.65,Math.hypot(x-e.x,z-e.z)))}
   const act=async n=>{await p.keyboard.press('e');await step(n)}
   await move('x',2.13);await face(2.18,2.15,1.25);await act(55);await move('z',3.54);await move('z',4.1);await face(3.88,4.4,.97)
   await sample('stove');await act(120)
   for(const stage of ['a','b']){
    await step(30);await sample('fire-'+stage+'1',true)
    await step(45);await sample('fire-'+stage+'2',true)
    if(stage==='a'){await click('Tạm dừng');await click(/^Giảm rung/);await click('Tiếp tục');await step(1)}
   }
   await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({schemaVersion:1,revision:1,savedAt:1,data:{sensitivity:1,steady:!matchMedia('(prefers-reduced-motion: reduce)').matches}})),store)
   await reload();await step(12);await sample('legacy')
   if(touch)await click(/Bỏ qua/);else await p.keyboard.press('Space')
   await step(2);await settle();await sample('skip')
   await click('Tạm dừng');await click(/^Thức giấc/);await reload();await step(1);await sample('off')
   await p.evaluate(k=>localStorage.setItem(k,JSON.stringify({schemaVersion:1,revision:1,savedAt:1,data:{sensitivity:1}})),store)
   await reload();await step(10);await sample('missing')
  }catch(e){rows.push({error:e.message});console.error(e);process.exitCode=1}finally{save();await p.close()}
 }
}finally{await close()}
