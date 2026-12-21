// Controlled production inspection. Uses the historical VA-09 studio in C mode, no runtime patch.
import {open,close,fixture,createFarm,record} from '../09.9/studio.mjs'
import {writeFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
const root='docs/evidence/10.0/measurements/',temp='test-results/ui100/'
const sizes=[[1920,1080],[1366,768],[1024,768],[844,390],[667,375],[390,844]]
function inspect(){
 const dlg=document.querySelector('dialog[open]'),scope=dlg||document
 const list=sel=>[...scope.querySelectorAll(sel)].filter(e=>e.checkVisibility()&&e.getBoundingClientRect().height)
 const box=e=>{
  const r=e.getBoundingClientRect(),s=getComputedStyle(e)
  return {name:e.getAttribute('aria-label')||e.innerText?.trim().slice(0,42)||e.className,x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height),font:s.fontSize,clip:e.scrollWidth>e.clientWidth+1}
 }
 const buttons=list('button,summary,input,.stick,a').map(box)
 const masks=dlg?[]:list('.stick,.actions button,nav button,footer,.feedback span,.supplies,.inspector,.line-hud,header,.place,.arrange,.stop-tool').map(box)
 const width=innerWidth,height=innerHeight
 let covered=0,center=0
 for(let x=2;x<width;x+=4)for(let y=2;y<height;y+=4){
  if(masks.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)){
   covered++
   if(Math.abs(x-width/2)<22&&Math.abs(y-height/2)<22)center++
  }
 }
 const collisions=[]
 for(const [i,b] of buttons.entries())for(const c of buttons.slice(i+1)){
  const w=Math.min(b.x+b.w,c.x+c.w)-Math.max(b.x,c.x),h=Math.min(b.y+b.h,c.y+c.h)-Math.max(b.y,c.y)
  if(w>0&&h>0)collisions.push([b.name,c.name,w,h])
 }
 const a=document.activeElement
 return {width,height,focus:a.getAttribute('aria-label')||(a===document.body?'body':a.innerText?.slice(0,35)),panel:dlg?.querySelector('h2')?.innerText,
  scroll:dlg&&[dlg.clientWidth,dlg.scrollWidth,dlg.clientHeight,dlg.scrollHeight,dlg.scrollTop],buttons,collisions,masks,
  pct:+(covered*1600/(width*height)).toFixed(2),centerPx:center*16,text:(dlg||document.body).innerText}
}
async function run(mode){
 const mobile=mode==='phone'||mode==='touch'||mode==='pending',pending=mode==='pending',farm=mode==='animals'||mode==='kitchen'||mode==='first'||pending?createFarm():structuredClone(fixture)
 if(pending){
  farm.inventory.lettuce=1980;farm.pendingCatch={id:1,species:'trout',cm:44,kg:1.27};farm.journal=record({},farm.pendingCatch)
 }
 if(mode==='animals'){
  farm.herd.animals[0].produced=farm.herd.animals[2].produced=1
  for(const a of farm.herd.animals){a.hunger=65;a.thirst=75}
 }
 if(['home','kitchen'].includes(mode))Object.assign(farm.inventory,{lettuce:2,tomato:2})
 const {page:p,errors,step,read,ready,aim,porch,change}=await open(mode==='animals'?'V3':'V2','low',{farm,touch:mobile,wake:pending||mode==='desk'||mode==='first'})
 const t0=performance.now(),data={mode,errors,events:[],layout:{}}
 const save=()=>writeFileSync(root+mode+'.json',JSON.stringify(data,null,1))
 const kb=p.keyboard,press=k=>kb.press(k),btn=name=>p.getByRole('button',{name,exact:true})
 const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 const click=async name=>{const el=typeof name==='string'?btn(name):name;await(mobile?el.tap():el.click());await settle()}
 const recordState=async (label,extra)=>{
  const a=await p.evaluate(()=>{
   const s=window.audit?.session,f=s?.farm,w=window.audit?.wake,i=window.audit?.input,d=document.querySelector('dialog[open]'),el=document.activeElement
   return {focus:el===document.body?'body':el.getAttribute('aria-label')||el.innerText?.slice(0,28),panel:d?.querySelector('h2')?.innerText,
    message:(d||document.querySelector('.feedback'))?.innerText?.slice(0,420),tick:s?.tick,aim:i?.aimId,yaw:w?.pose.current.yaw,x:w?.pose.current.x,z:w?.pose.current.z,hold:i?.holding,stick:[i?.stickX,i?.stickY],walking:i?.walkingKeys,
    slot:document.querySelector('footer [aria-pressed=true]')?.getAttribute('aria-label'),phase:s?.fishing.phase,rev:s?.revision,money:f?.money,
    seeds:f?.inventory['seed-lettuce'],warehouse:f?.storage['seed-lettuce'],plot:f?.plots['plot-2'],fruit:f?.inventory.strawberry,stored:f?.storage.strawberry,
    food:f?.herd.food,bond:f?.herd.animals.map(a=>a.bond),egg:f?.inventory.egg,salad:f?.inventory.salad,light:s?.fixtures.light,rest:s?.fixtures.rest?.body.id,door:s?.fixtures.door.progress,preview:s?.fixtures.preview,flowers:s?.fixtures.flowers,pending:f?.pendingCatch,trout:f?.inventory.trout}
  })
  data.events.push({label,extra,...a,...(mode==='first'?{elapsedMs:performance.now()-t0}:{})});save();console.log(mode,label,a.panel,a.focus,a.aim,a.message?.slice(0,38),a.x,a.z)
 }
 const snap=async(name,draw=true)=>{
  if(draw){await step(0,true);await settle()}
  data.layout[name]=await p.evaluate(inspect);save()
  await p.screenshot({path:temp+name+'.png'})
  console.log('shot',name)
 }
 const resize=async n=>{const [width,height]=sizes[n];await p.setViewportSize({width,height});await settle()}
 const key=async(k,n=50)=>{await press(k);await step(n);await settle()}
 const face=async(x,z,h)=>{const {eye:e}=await read();await aim(Math.atan2(e.x-x,e.z-z),Math.atan2(h-1.65,Math.hypot(x-e.x,z-e.z)));await settle()}
 const move=async(axis,target)=>{
  await aim(0,-.105)
  const d=target-(await read()).eye[axis],k=axis==='x'?(d>0?'d':'a'):(d>0?'s':'w')
  await kb.down(k);await step(Math.round(Math.abs(d)*60/2.65)+1);await kb.up(k);await step(16)
 }
 const x=v=>move('x',v),z=v=>move('z',v)
 const act=async(label,n=65)=>{await key('e',n);await recordState(label)}
 const db=async label=>{
  const row=await p.evaluate(()=>new Promise(resolve=>{
   const db=indexedDB.open('slow-life-farm:world')
   db.onsuccess=()=>{const q=db.result.transaction('snapshots').objectStore('snapshots').get('current')
    q.onsuccess=()=>{const {data:f,revision}=q.result;resolve({revision,pending:f.pendingCatch,trout:f.inventory.trout,lettuce:f.inventory.lettuce,storage:f.storage.lettuce,journal:f.journal,seed:f.inventory['seed-lettuce'],money:f.money});db.result.close()}}
  }))
  await recordState(label,row)
 }
 const trade=async name=>{const start=performance.now();await click(name);await p.locator('.receipt:not(:empty)').waitFor();await recordState('receipt',performance.now()-start)}
 try{
 if(pending){
  await btn('Thả cá').waitFor({timeout:120000});await db('full');await snap('full',false)
  await press('Escape');await db('esc')
  await click('Cất đồ vào kho');await recordState('open1');await click('Quay lại');await db('cancel')
  await click('Cất đồ vào kho');await click(btn('Tất cả'));await trade('Cất vào kho');await db('deposit')
  await click('Quay lại');await db('return');await snap('decision',false)
  await click('Giữ cá');await ready();await db('keep');await p.reload();await ready();await db('reload')
  return
 }
 await settle();await step(0)
 if(mode==='desk'){
  await press('Space');await step(2);await p.locator('footer').waitFor();await recordState('skip')
  await press('i');await recordState('resources');await press('Escape');await settle()
  await p.mouse.move(600,380);await p.mouse.move(810,380);await step(5);await recordState('hover')
  await kb.down('w');await p.mouse.down();await p.mouse.move(1365,380,{steps:6});await step(12);await recordState('edge')
  await p.mouse.up();await kb.up('w');await step(24);await recordState('release')
 }
 if(['desk','touch'].includes(mode)){
  await porch();await step(30)
  for(const n of mobile?[3,4,5]:[0,1,2]){
   await resize(n);const prefix=sizes[n].join('x')+'-'
   await snap(prefix+'hud')
   if(mobile){await click(p.locator('footer button').nth(2));await step(36)}else await key('3')
   await snap(prefix+'seed')
   if(mobile){await click(p.locator('footer button').first());await step(36);await click('Mở túi đồ')}else{await key('1');await press('i')}
   await snap(prefix+'bag',false)
   if(n===4){
    await click(p.locator('.stock-grid button').nth(1));await click('Tăng');await trade('Cất vào kho')
    await click(p.locator('.stock-tabs button').last());await click('Tăng');await trade('Lấy ra túi');await db('roundtrip')
   }
   await click('Tiếp tục');await click('Tạm dừng');await snap(prefix+'pause',false)
   await btn('Tiếp tục').scrollIntoViewIfNeeded();data.layout[prefix+'end']=await p.evaluate(inspect)
   if(n===5){
    await click('Lưu & khôi phục');await snap('portrait-save',false)
    await click('Tạo nông trại mới');await snap('portrait-confirm',false)
    await click('Hủy');await click('Quay lại')
   }
   await click('Tiếp tục')
  }
  if(mobile){
   await resize(4);await step(10)
   const client=await p.context().newCDPSession(p)
   const mid=async(sel,id)=>{const b=await p.locator(sel).boundingBox();return {id,x:b.x+b.width/2,y:b.y+b.height/2}}
   const a=await mid('.stick',1),b={id:2,x:370,y:146},c=await mid('.action',3)
   const touch=(type,...touchPoints)=>client.send('Input.dispatchTouchEvent',{type,touchPoints})
   await recordState('before3');await touch('touchStart',a);await touch('touchStart',a,b);await touch('touchStart',a,b,c)
   a.y-=37;b.x+=55;await touch('touchMove',a,b,c);await step(24);await recordState('three')
   await resize(5);await step(12);await recordState('rotate');await touch('touchCancel');await step(25);await recordState('cancel3')
   await resize(3)
  }else await resize(1)
  await step(1)
 }
 if(mode==='first'){
  await step(300);await p.locator('footer').waitFor();await recordState('handoff')
  await z(7.11);await x(.22);await z(4.12);await x(2.12);await face(2.18,2.15,1.25)
  await recordState('aimDoor');await act('open');await z(.15);await x(0);await z(-5);await x(11.09);await z(-3.53);await face(11.09,-2,.1)
  await recordState('plot');await key('2');await act('till');await key('3');await act('seed')
  await key('4');await kb.down('e');await step(26);await kb.up('e');await step(45);await recordState('water')
  for(let j=0;j<50;j++){
   if(await p.evaluate(()=>audit.session.farm.plots['plot-2'].growthMinutes>=8))break
   await step(600);await settle()
  }
  await recordState('ripe');await key('5');await act('pick')
  await press('i');await click('Xà lách');await trade('Cất vào kho');await click('Tiếp tục');await db('done')
 }
 if(mode==='garden'){
  await porch();await z(-5);await x(11.09);await z(-3.53);await face(11.09,-2,.1)
  await key('2');await act('till');await key('3');await act('seed')
  await key('4');await kb.down('e');await step(26);await kb.up('e');await step(45);await recordState('water');await snap('water')
  await key('1');await click('Nhổ cây');await snap('uproot',false);await click('Giữ cây');await step(1)
  await x(17.1);await face(16.91,-2,.1);await key('5');await snap('harvest');await act('pick')
  await press('i');await click('Dâu tây');await trade('Cất vào kho');await click('Tiếp tục');await step(5);await db('saved')
  await z(-5);await x(-10);await z(-4.25);await face(-10,-2.35,1.05);await recordState('stall')
  await act('shop',8);await snap('shop',false)
  await p.locator('.quantity input').fill('999');await snap('price',false)
  await p.locator('.quantity input').fill('1');await trade(p.locator('.stock-detail button').filter({hasText:/^Mua/}))
  await click('Bán từ túi');await trade(p.locator('.stock-detail button').filter({hasText:/^Bán/}))
  await db('sold');await click('Mở rộng');await snap('expand',false);await click('Tiếp tục')
 }
 if(mode==='animals'){
  await porch();await z(-5);await x(25);await z(5.3);await x(23.8)
  await face(22.55,6.84,.19);await act('feed',18)
  let pet=false
  for(let j=0;j<50&&!pet;j++){
   await step(24)
   for(const [id,ax,az,state] of await p.evaluate(()=>audit.session.agents.map(a=>[a.home.id,a.x,a.z,a.mode]))){
    if(state!=='eat'||Math.hypot(ax-23.8,az-5.3)>2.3)continue
    await face(ax,az,.34)
    if((await read()).aim!==id)continue
    await snap('hen');await act('pet',77);pet=true;break
   }
  }
  await x(26.38);await face(27.48,6.9,.18);await act('refill');await x(25);await z(11.72);await face(23.1,13,1.16)
  await snap('nest');await act('eggs',68);await db('saved')
 }
 if(mode==='lake'||mode==='phone'){
  await porch();await z(-18);await aim(0,-.095);await key('6')
  await kb.down('e');await step(36);await kb.up('e');await step(85);await recordState('cast')
  for(const n of mode==='phone'?[3,4,5]:[0,1,2]){
   await resize(n);await snap(sizes[n].join('x')+'-float')
   const point=await p.evaluate(()=>{
    const f=audit.session.fishing,c=audit.scene.__r3f.root.getState().camera,o=f.origin
    if(!o)return null
    const q=c.position.clone().set(o.x-Math.sin(o.yaw)*f.distance,0,o.z-Math.cos(o.yaw)*f.distance).project(c)
    return [(1+q.x)*innerWidth/2,(1-q.y)*innerHeight/2,f.phase,c.aspect]
   })
   await recordState('float'+n,point)
  }
  if(mode==='phone')return
  await resize(1)
  for(let j=0;j<100&&(await read()).phase==='Waiting';j++)await step(23)
  await recordState('bite');await snap('bite')
  let held=false,count=0
  for(let j=0;j<200;j++){
   const {phase,tension}=await read()
   if(!['Bite','Reeling'].includes(phase))break
   if(!held&&tension<55){await kb.down('e');held=true;count++}
   if(held&&tension>65){await kb.up('e');held=false}
   await step(12)
   if(j===6)await snap('reel')
  }
  await kb.up('e');await step(49);await recordState('caught',count);await snap('result')
  await click('Giữ cá');await p.waitForFunction(()=>!audit.session.farm.pendingCatch);await step(60);await db('kept')
  for(const sky of ['night','rain']){
   await change(sky);await step(1620);await key('6',36)
   await kb.down('e');await step(36);await kb.up('e');await step(82);await snap(sky);await key('1')
  }
 }
 if(mode==='home'){
  await porch();await x(2.13);await face(2.18,2.15,1.25);await snap('door');await act('open')
  await z(3.54);await face(1,2.18,1.34);await act('off');await act('on')
  await z(4.04);await x(-1.14);await face(-1.14,2.55,.51);await act('sit');await snap('chair');await act('stand')
  await face(-2.84,3.38,.3);await act('lift');await click('Xoay 90°');await face(-1.92,3.38,.28);await step(20);await snap('flowers');await act('place')
  await x(.22);await z(7.11);await x(1.35);await z(8.43);await face(2.32,8.56,.64)
  await act('lie');await snap('rest');await act('rise')
 }
 if(mode==='kitchen'){
  await porch();await x(2.13);await face(2.18,2.15,1.25);await act('open',55);await z(3.54);await z(4.04)
  await x(-3.36);await z(5.36);await face(-4.25,5.36,.89);await act('counter',6);await snap('kitchen',false)
  await p.locator('.kitchen button[aria-pressed]').nth(1).click();await snap('ingredients',false);await p.locator('.kitchen button[aria-pressed]').first().click()
  await click('Nấu món này');await step(70);await snap('cook');await step(120);await p.waitForFunction(()=>audit.session.serving?.phase==='served');await recordState('served')
  await click('Thưởng thức');await step(160);await p.waitForFunction(()=>audit.session.serving?.phase==='served');await recordState('taste')
  await step(180);await press('Tab');await click('Bếp');await snap('journal',false);await click('Tiếp tục');await step(0)
  await z(4.04);await x(.18)
  await z(7.11);await x(3.91);await z(6.17);await face(4.58,6.17,.94);await act('shelf',6);await snap('shelf',false)
  await click('Thử trong Creative');await click('Vịt gỗ');await step(15);await snap('draft');await click('Hủy');await step(40);await click('Thoát Creative');await db('discard')
 }
 }catch(e){process.exitCode=1;data.failure=e.message;console.error(mode,e);await recordState('failure')}
 finally{save();await p.close()}
}
try{for(const mode of process.argv.slice(3)){if(mode==='--reason')break;await run(mode)}}finally{await close()}
