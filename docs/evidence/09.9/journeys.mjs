/* global process,console,audit,document,structuredClone,requestAnimationFrame */
import {close,open,out,save,fixture,expanded,createFarm,record,hash} from './studio.mjs'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'
const settings={1:'V2',2:'V3',3:'V4',4:'V5',5:'V6',6:'V1',7:'V2',8:'V3',9:'V2',10:'V2'}
async function run(id){
 const farm=id===8?expanded():[2,6,10].includes(id)?createFarm():structuredClone(fixture)
 if(id===2){
   farm.herd.animals[0].produced=1
   farm.herd.animals[2].produced=1
   for(const a of farm.herd.animals){a.hunger=65;a.thirst=75}
 }
 if(id===6){
   farm.pendingCatch={id:1,species:'trout',cm:44,kg:1.27}
   farm.journal=record({},farm.pendingCatch)
 }
 if(id===10)Object.assign(farm.inventory,{lettuce:2,tomato:2})
 const name='J'+String(id).padStart(2,'0'),dir=out+name+'/'
 mkdirSync(dir,{recursive:true})
 const touch=id===6,enabled=[1,6,7].includes(id)
 const {page,errors,step,read,key,aim,ready,porch,change}=await open(settings[id],'low',{film:true,touch,wake:enabled,steady:id===7,farm})
 const kb=page.keyboard,frames=[],events=[]
 const store=()=>save(name,{id,fixture:hash(JSON.stringify(farm)),touch,enabled,errors,frames,events})
 const observe=async label=>{
   const r=await read()
   const more=await page.evaluate(()=>{
     const s=audit.session,f=s.farm,obj=s.fixtures
     return {meal:s.serving?.phase,salad:f.inventory.salad,recipes:f.homestead.recipes,creative:s.creative,layout:s.layout,motes:audit.scene.getObjectByName('litter and insects')?.count,rain:audit.scene.getObjectByName('shower')?.geometry.drawRange.count/2,
       groundedAt:audit.wake.pose.current.surface.support,activeTime:s.time,cues:audit.cues?.splice(0),window:obj.window.progress,drawer:obj.drawer.progress,flowers:obj.flowers,
       preview:obj.preview,drink:obj.drink?.kind,hud:document.querySelector('.feedback')?.innerText,food:f.herd.food,water:f.herd.water,egg:f.inventory.egg,
       bond:f.herd.animals.map(a=>a.bond),berries:f.inventory.strawberry,plot:f.plots['plot-5'].cropId,tilled:f.plots['plot-2'].tilled,seed:f.plots['plot-2'].cropId,contact:s.contacts.last,
       wake:audit.wake.elapsed,rest:s.fixtures.rest?.body.id,ground:audit.wake.pose.current.grounded,slot:document.querySelector('footer [aria-pressed=true]')?.getAttribute('aria-label')}
   })
   const row={label,...r,...more}
   if(id===8)row.animals=await page.evaluate(()=>audit.session.agents.map(a=>[a.home.id,a.mode,a.x,a.z]))
   events.push(row);store()
   console.log(name,label,r.tick,r.eye.x.toFixed(2),r.eye.z.toFixed(2),r.aim,more.hud,r.rest,r.phase,r.status)
   return row
 }
 const snap=async(label,ticks=0)=>{
   await step(ticks,true)
   const state=await observe(label)
   const png=await page.screenshot({path:dir+frames.length+'.png'})
   assert.equal(errors.length,0,errors.join(', '))
   frames.push({label,tick:state.tick,sha:hash(png)});store()
   return state
 }
 const face=async(x,z,h)=>{
   const {eye:e}=await read()
   await aim(Math.atan2(e.x-x,e.z-z),Math.atan2(h-1.65,Math.hypot(x-e.x,z-e.z)))
 }
 const move=async(axis,to,shots=0)=>{
   await aim(0,-.105)
   const d=to-(await read()).eye[axis]
   const k=axis==='x'?(d>0?'d':'a'):(d>0?'s':'w')
   let n=Math.round(Math.abs(d)*60/2.65)+1
   await kb.down(k)
   for(let i=0;i<shots;i++){
     const ticks=Math.round(n/(shots-i+1))
     await snap(k+' '+axis+' → '+to+' · '+i,ticks)
     n-=ticks
   }
   await step(n);await kb.up(k);await step(16)
   const r=await observe('move '+axis+' '+to)
   assert.ok(Math.abs(r.eye[axis]-to)<.11&&r.ground,'walk '+axis+' '+to)
 }
 const x=(d,n)=>move('x',d,n),z=(d,n)=>move('z',d,n)
 const act=async(label,n=48)=>{
   await observe('aim '+label)
   await kb.press('e')
   if(id!==7&&(label.startsWith('H06')||label.startsWith('H05'))){
     for(const mark of [8,16,24])await snap(label+' · '+mark,8)
     n-=24
   }
   return snap(label,n)
 }
 const exit=async()=>{
   await z(7.11);await x(.22);await z(4.12,1);await x(2.12)
   await face(2.18,2.15,1.25)
   await snap('H01 inside')
   const door=await act('H01 open',26)
   assert.ok(door.door>0)
   await step(32);await z(.15,1);await x(0);await snap('porch')
 }
 const enter=async()=>{
   await x(2.13);await face(2.18,2.15,1.25)
   await snap('H01 outside')
   assert.equal((await act('H01 open',55)).door,1)
   await z(3.54,1)
 }
 const bed=async()=>{
   await x(.22);await z(7.11,1);await x(1.35);await z(8.43)
   await face(2.32,8.56,.64);await snap('H06 bed')
   assert.equal((await act('H06 lie')).rest,'bed')
   assert.ok(!(await act('H06 rise')).rest)
 }
 const skip=async()=>{
   const box=await page.locator('.wake-skip').boundingBox()
   await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
   await step(2);await page.locator('footer').waitFor()
   const end=await snap('tap skip')
   assert.equal(end.starts,1);assert.equal(end.ends,1);assert.equal(end.tick,0)
 }
 try{
   if(id!==6)await page.evaluate(()=>{
     const {sound,scene,session}=audit
     let water
     scene.traverse(o=>{if(o.material?.uniforms?.ripple)water=o.material.uniforms.ripple})
     const original=sound.play.bind(sound)
     audit.cues=[]
     sound.play=(kind,where,...rest)=>{
       const w=water?.value
       audit.cues.push({tick:session.tick,kind,x:where?.x,z:where?.z,
         ripple:kind==='struggle'&&w?[w.x,w.y,w.z]:undefined})
       return original(kind,where,...rest)
     }
   })
   if(id===6){
     await page.getByRole('button',{name:'Thả cá'}).waitFor({timeout:120000})
     assert.equal(await page.locator('.wake-skip').count(),0)
     frames.push({label:'FISH-05 pending',sha:hash(await page.screenshot({path:dir+'0.png'}))})
     await page.getByRole('button',{name:'Thả cá'}).tap()
     await ready()
     await snap('H17 after recovery')
     await skip()
     const joystick=page.locator('.stick').first()
     if(await joystick.isVisible()){
       const b=await joystick.boundingBox(),touch=await page.context().newCDPSession(page)
       const swipe=(type,dy=0)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:b.x+b.width/2,y:b.y+b.height/2+dy,id:1}]})
       await swipe('touchStart');await swipe('touchMove',-42);await step(24);await swipe('touchEnd');await step(15)
       await snap('stick')
     }else{await key('w',24);await snap('first step (keyboard)')}
     await porch()
     const p=await snap('P07')
     assert.ok(!p.pending&&p.starts===1&&Math.hypot(p.eye.x,p.eye.z)<.01)
     await page.reload();await ready()
     assert.ok(!(await snap('reload')).pending);await skip()
   }else{
     await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
     await step(0)
     if(enabled){
       const initial=await page.evaluate(()=>JSON.stringify(audit.session.farm))
       for(const tick of (id===1?[15,85,130,143,158,174,196,218,243,270,300]:[10,30,51])){
         const elapsed=await page.evaluate(()=>Math.round(audit.wake.elapsed*60))
         await snap('H17 '+tick,tick-elapsed)
       }
       await page.locator('footer').waitFor()
       assert.equal(await page.evaluate(()=>JSON.stringify(audit.session.farm)),initial)
       assert.equal((await read()).tick,0)
     }
     await step(0)
     if(id===1||id===3){
       await snap(enabled?'handoff':'animation off')
       await exit()
     }
     if(id===1||id===2){
       if(id===2)await porch()
       await z(-5,1);await x(id===1?17.1:25,2)
       if(id===1){
         await z(-3.53);await face(16.91,-2,.1)
         await key('4',1,36);await snap('F06 ready')
         const before=await read()
         await kb.down('e');const wet=await snap('F06 water',24);await kb.up('e')
         assert.ok(wet.moisture[0]>before.moisture[0])
         await step(48);await key('5',1,35);await snap('F08 basket')
         await act('F08 pick',17)
         const end=await snap('F08 saved',62)
         assert.ok(end.berries>0)
         await x(11.09);await z(-3.53);await face(11.09,-2,.1)
         await key('2',1,35);await snap('F03 ready')
         await act('F03 till',16);await snap('F03 impact',14)
         assert.ok((await snap('F03 tilled',33)).tilled)
         await key('3',1,35);await act('F04 sow',17)
         assert.ok((await snap('F04 seed',47)).seed)
       }else{
         await z(5.3,1);await x(23.8)
         await face(22.55,6.84,.19);await snap('A04 feeder')
         const fed=await act('A04 feed',18)
         assert.ok(fed.food>0)
         let pet=false
         for(let n=0;n<50&&!pet;n++){
           await step(24)
           const targets=await page.evaluate(()=>audit.session.agents.map(a=>[a.home.id,a.x,a.z,a.mode]))
           for(const [target,ax,az,mode] of targets){
             if(mode!=='eat'||Math.hypot(ax-23.8,az-5.3)>2.3)continue
             await face(ax,az,.34)
             if((await read()).aim!==target)continue
             await snap('A06 meal');await act('A07 pet',24)
             pet=(await snap('bond',53)).bond.some(a=>a>0)
             break
           }
         }
         assert.ok(pet,'pet')
         await x(26.38);await face(27.48,6.9,.18);await act('A05 water')
         await face(27.23,6.21,.34)
         for(let n=0;n<90;n++){
           await step(20)
           if(await page.evaluate(()=>audit.session.agents.some(a=>a.mode==='drink'))){
             await snap('A06 drink');break
           }
         }
         await x(25);await z(11.72,1);await face(23.1,13,1.16)
         await snap('nest');assert.equal((await act('A11 eggs',68)).egg,2)
       }
     }
     if(id===3){
       await z(-18,3);await key('6',1,36)
       await snap('C01 rod')
       await kb.down('e');await snap('C02 charge',36);await kb.up('e')
       await snap('C03 cast',32);await snap('C04 splash',52)
       let n=0
       while((await read()).phase==='Waiting'&&n++<100)await step(23)
       assert.equal((await snap('C05 bite')).phase,'Bite')
       let held=false
       for(let j=0;j<200;j++){
         const {phase,tension}=await read()
         if(phase==='Caught')break
         assert.ok(['Bite','Reeling'].includes(phase))
         if(!held&&tension<55){await kb.down('e');held=true}
         if(held&&tension>65){await kb.up('e');held=false}
         if(j%6===0)await snap(held?'C07 reel':'C07 release',12)
         else await step(12)
       }
       await kb.up('e')
       const keep=page.getByRole('button',{name:'Giữ cá'})
       await keep.waitFor()
       assert.ok((await snap('C11 catch',49)).pending)
       await keep.click()
       await page.waitForFunction(()=>!audit.session.farm.pendingCatch)
       assert.ok(!(await snap('C12 keep',60)).pending)
     }
     if(id===4||id===5){
       await porch()
       await z(id===4?-7:-18)
       await aim(Math.PI,.04);await snap('toward cabin')
       await kb.down('w')
       for(const n of (id===4?[84,46,30]:[120,120,96,66]))await snap('approach',n)
       await kb.up('w');await step(20)
       await z(0);await enter()
       if(id===4){
         await face(1,2.18,1.34)
         assert.equal((await act('H04 off')).light,'off')
         assert.equal((await act('H04 on')).light,'on')
         await z(4.04);await x(-1.14);await face(-1.14,2.55,.51)
       }else{
         await z(4.1);await face(3.88,4.4,.97)
         assert.ok((await act('H08 fire')).fire)
         await face(1.23,5,.58)
       }
       assert.ok((await act('H05 sit')).rest)
       assert.ok(!(await act('H05 stand')).rest)
       if(id===5){
         await face(2.86,5.06,.48);await act('H07 choose',12)
         await key('1',1,52)
         assert.ok((await snap('H07 pour')).drink)
         await snap('H07 sip',87);await snap('H07 return',96)
         await face(3.88,4.4,.97)
         assert.ok(!(await act('H08 extinguish')).fire)
       }
       if(id===4){
         await face(-2.84,3.38,.3);await snap('H12 flowers')
         assert.ok((await act('H12 lift')).preview)
         await page.getByRole('button',{name:'Xoay 90°'}).click()
         await face(-1.92,3.38,.28);await snap('H13 turn',20)
         const placed=await act('H14 place')
         assert.ok(!placed.preview&&Math.abs(placed.flowers.x+1.92)<.1)
       }
       await bed()
       if(id===4){
         await z(7.61);await x(.12);await face(.12,9.04,.8)
         assert.equal((await act('H03 open')).drawer,1)
         await face(.12,8.48,.79);assert.equal((await act('H03 close')).drawer,0)
         await x(-2.51);await z(8.12);await face(-2.6,9.77,1.62)
         assert.equal((await act('H02 open')).window,1)
         await face(-1.34,9.77,1.6);assert.equal((await act('H02 close')).window,0)
       }
     }
     if(id===7){
       await exit()
       await change('rain');await z(-18,4);await aim(Math.PI,.12);await snap('dock to cabin',600)
       await kb.down('w')
       for(const n of [90,100,110,100])await snap('back',n)
       await kb.up('w');await step(20)
       await z(0);await x(2.12);await z(4.04,1);await x(-1.14);await face(-1.14,2.55,.51)
       assert.ok((await act('H05 sit')).rest);await act('H05 stand');await bed()
     }
     if(id===8){
       await porch();await z(-5);await x(-29)
       await aim(Math.PI,-.075);await snap('meadow far')
       for(const direction of ['w','s','w']){
         await kb.down(direction)
         for(let n=0;n<4;n++)await snap('LOD '+direction+' '+n,106)
         await kb.up(direction);await step(15)
       }
       await z(14.45)
       await face(-29,26,.78);await snap('meadow',14)
       await z(19.53)
       for(const [xx,species] of [[-29,'sheep'],[-37,'goat'],[-21,'cow'],[36,'duck']]){
         if(species==='duck'){await x(-29);await z(-5);await x(36);await z(5.98)}
         else if(species!=='sheep')await x(xx)
         const [tx,tz]=await page.evaluate(sp=>{
           const a=audit.session.agents.filter(a=>a.home.species===sp).sort((a,b)=>a.z-b.z)[0]
           return [a.x,a.z]
         },species)
         await face(tx,tz,species==='cow'?.83:species==='duck'?.35:.53)
         for(const i of [0,1,2])await snap(species+' '+i,16)
       }
       await z(-5);await x(25);await z(4.98);await face(22,7,.31)
       await snap('chicken');await snap('full yard',31)
     }
     if(id===9){
       await porch();await z(-18);await aim(0,-.095)
       for(const sky of ['day','night','rain']){
         await change(sky);await step(1620);await key('6',1,37)
         await snap(sky+' ready')
         await kb.down('e');await snap(sky+' charge',36);await kb.up('e')
         await snap(sky+' cast',24)
         assert.equal((await snap(sky+' float',57)).phase,'Waiting')
         await key('1',1,40)
         assert.equal((await read()).phase,'Idle')
       }
     }
     if(id===10){
       const choose=name=>page.getByRole('button',{name,exact:true}).click()
       const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
       await porch();await enter()
       await z(4.04);await x(-3.36);await z(5.36);await face(-4.25,5.36,.89)
       await snap('H09 counter')
       await kb.press('e');await step(6);await choose('Nấu món này')
       await settle();await step(0)
       await snap('H10 mix',70)
       await step(120);await page.waitForFunction(()=>audit.session.serving?.phase==='served')
       assert.equal((await snap('H10 served')).salad,1)
       await choose('Thưởng thức')
       await snap('H11 taste',70);await step(90)
       await page.waitForFunction(()=>audit.session.serving?.phase==='served')
       assert.equal((await snap('H11 served')).salad,0)
       await step(180);await kb.press('Tab');await choose('Bếp')
       const note=await snap('H15 recipe')
       assert.ok(note.recipes.includes('salad'))
       await choose('Tiếp tục');await settle();await step(0)
       await z(4.04);await x(.18);await z(7.11);await x(3.91);await z(6.17)
       await face(4.58,6.17,.94);await snap('H16 shelf')
       await kb.press('e');await step(6);await choose('Thử trong Creative')
       await snap('H16 draft');await choose('Vịt gỗ');await settle();await step(12)
       await snap('H16 preview');await act('H16 place',35)
       const draft=await observe('draft')
       assert.ok(draft.creative&&draft.layout.length===1)
       await choose('Thoát Creative')
       const end=await snap('H16 discard',25)
       assert.ok(!end.creative&&!end.layout.length)
     }
     const end=await observe('end')
     assert.equal(end.starts,1);assert.equal(end.ends,1)
   }
   assert.deepEqual(errors,[])
   console.log('COMPLETE',name)
 }finally{store();await page.close()}
}
try{
 for(const id of (process.argv[3]==='10'?['10']:process.argv[3]||'1234567')){
   try{await run(Number(id))}catch(e){console.error('Journey',id,e);process.exitCode=1}
 }
}finally{await close()}
