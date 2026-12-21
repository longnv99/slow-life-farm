'use strict'
// In-memory fixtures derived from the first review. No game imports or persistence.
const app=document.querySelector('#app'), root=document.documentElement
const os=matchMedia('(prefers-reduced-motion: reduce)')
const screens={menu:'Menu chính',hud:'HUD',bag:'Túi đồ',pause:'Tạm dừng',settings:'Cài đặt',action:'Thao tác',journal:'Nhật ký',fish:'Cá chờ',kit:'Thành phần'}
const variants={
 menu:{none:'Chưa có bản lưu',loading:'Đang tải',broken:'Phục hồi',pending:'Cá chờ',error:'Lỗi ghi khi chơi mới'},
 hud:{seeds:'Chọn vật tư',single:'Một thao tác',error:'Lỗi khi thao tác'},
 bag:{full:'Túi đầy',storage:'Kho đầy',empty:'Túi rỗng',error:'Ghi lỗi một lần',busy:'Đang cất',long:'Tên dài'},
 settings:{defaults:'Mặc định mới',reduce:'Giảm toàn cục'},
 action:{edge:'Đích sát phải',wet:'Đất đủ ẩm',fed:'Đã bón',error:'Ghi lỗi một lần'},
 fish:{full:'Đầy túi',error:'Ghi lỗi một lần',release:'Xác nhận thả'}
}
const skies={day:['sun','12:00','Nắng'],rain:['rain','14:00','Mưa'],night:['moon','21:00','Đêm']}
const tools=['hand','hoe','seed','water','basket','rod']
const toolNames=['Tay trống','Cuốc','Hạt giống và vật tư','Bình tưới','Giỏ','Cần câu']
const supplies=['Xà lách','Cà rốt','Cà chua','Dâu tây','Bắp cải','Hướng dương','Khoai tây','Bí đỏ','Phân bón']
const inventory=[
 ['strawberry','Dâu tây',12,2],['cabbage','Bắp cải',6,0],['tomato','Cà chua',8,1],
 ['carrot','Cà rốt',5,0],['sunflower','Hướng dương',4,0],['egg','Trứng gà',3,0],
 ['milk','Sữa bò',2,0],['pumpkin','Bí đỏ',4,0],['seed','Hạt xà lách',7,0],
 ['potato','Khoai tây',3,0],['fertilizer','Phân bón',1,0],['fish','Cá hồi vân',0,0],
 ['seed','Hạt hướng dương',0,2]
]
const capacity=[24,48], used=a=>a.reduce((n,k)=>n+Math.ceil(k/99),0)
const pages=['Cây trồng','Cá','Vật nuôi','Công thức']
const entries=[
 [['strawberry','Dâu tây','Mỗi lần hái được 3 quả. Thu hoạch tối đa 3 lần.'],['lettuce','Xà lách','Mỗi luống cho 2 cây khi thu hoạch.'],['carrot','Cà rốt','Mỗi luống cho 3 củ.']],
 [['fish','Cá hồi vân','Dài nhất 42,5 cm · Nặng nhất 1,15 kg']],
 [['hen','Gà','Mè đang thức. Dùng tay trống để vuốt ve.']],
 [['lettuce','Salad','1 xà lách · 1 cà chua'],['egg','Trứng chiên','1 trứng'],['fish','Cá nướng','1 cá'],['carrot','Súp rau','1 cà rốt · 1 khoai tây']]
]
const sections=['Chung','Đồ họa','Âm thanh','Điều khiển','Chuyển động']
const groups=['Giảm rung camera','Hoạt cảnh thức giấc','Hiệu ứng môi trường','Lửa và khói','Tay và dụng cụ']
const help=['Chỉ giảm rung khi bước, đáp và câu. Giữ hướng ngắm, FOV và các hoạt ảnh khác.','Khi vào nông trại sau tải. Tiếp tục từ tạm dừng không phát lại.','Chuyển động của cây, mưa và mặt nước.','Chuyển động ngọn lửa, khói và ánh sáng bập bùng.','Chuyển động phụ khi cầm và dùng dụng cụ.']
let s,timer,notice
const reduced=()=>s.mode===1||(s.mode===0&&os.matches)
const effective=()=>[s.moves[0]||reduced(),!s.moves[1]?'off':reduced()?'static':'full',...s.moves.slice(2).map(x=>x&&!reduced())]
const item=()=>inventory[s.selected]
const nameOf=i=>s.long&&i===0?'Dâu tây vừa hái ở vườn ven hồ':inventory[i][1]
function reset(cfg){
 clearTimeout(timer);clearTimeout(notice)
 document.querySelector('#toast').textContent=''
 const screen=Object.hasOwn(screens,cfg.screen)?cfg.screen:'menu'
 const v=Object.hasOwn(variants[screen]||{},cfg.state)?cfg.state:''
 const demo=screen==='settings'&&v!=='defaults'
 const place=cfg.place||(['menu','pause'].includes(screen)?'landing':['hud','action','bag'].includes(screen)?'garden':'lake')
 s={screen,stack:[],place,
   sky:cfg.sky||'day',slot:v==='seeds'?2:3,seed:0,picking:v==='seeds',targetX:v==='edge'?.7:.5,wet:['wet','single'].includes(v),fed:['fed','single'].includes(v),
   hidden:false,stocks:[2,3].map(i=>inventory.map(row=>row[i])),source:0,qty:1,selected:0,
   pending:screen==='fish',dialog:'',busy:false,failNext:v==='error',long:v==='long',
   tab:screen==='settings'?4:0,page:0,entry:0,mode:v==='reduce'?1:demo?2:0,moves:[demo,true,true,true,true],
   menu:screen==='menu'?v:'',prefs:{volume:70,quality:1,sensitivity:50,dynamic:false,audio:true,assist:false,speed:0},
   writes:0,entries:0,kit:false}
 if(screen==='action'||screen==='pause')s.stack.push(['hud',screen==='action'?'more':'pause'])
 if(['bag','journal','settings'].includes(screen))s.stack.push(['hud','pause'],['pause',screen])
 if(v==='empty')s.stocks[0].fill(0)
 if(v==='full'||v==='storage'){
   const dest=Number(v==='storage')
   s.stocks[dest][2]+=99*(capacity[dest]-used(s.stocks[dest]))
   // Force a new stack at the destination rather than filling an existing one.
   if(dest){s.stocks[1][1]=s.stocks[1][0];s.stocks[1][0]=0}
   else s.qty=12
 }
 if(v==='release')s.dialog='release'
 root.dataset.scale=cfg.scale||'1';root.dataset.blur=cfg.blur||'on'
 draw()
 if(v==='busy')transfer()
}
const get=id=>app.querySelector('[data-act="'+id+'"]')
const disabled=x=>x?'disabled':''
const pressed=x=>'aria-pressed="'+x+'"'
const btn=(id,body,cls='',attr='')=>`<button data-act="${id}" class="${cls}" ${attr}>${body}</button>`
const named=(id,ic,label,cls='')=>btn(id,icon(ic),cls,`aria-label="${label}" title="${label}"`)
const close=()=>named('back','close','Đóng','pearl round')
// This font build has proportional numerals even when tabular-nums is requested.
const digits=value=>String(value).replace(/[0-9]/g,d=>'<span class="digit">'+d+'</span>')
const coins=()=>`<span class="coins">${icon('coin')}<b>${digits('1.250')}</b></span>`
const header=(ic,name,extra='')=>`<header>${icon(ic)}<h1>${name}</h1>${extra||btn('back',icon('back')+'Quay lại','pearl')}</header>`
const row=(id,ic,label,primary=false,tail='',attr='')=>btn(id,`<span class="picture">${icon(ic)}</span><span>${label}</span>${tail}`,'row'+(primary?' primary':''),attr)
const panel=(content,cls)=>`<section class="glass ${cls}"><div class="inside">${content}</div></section>`
const flower=()=>`<div class="corner">${icon('flowers')}</div>`
function menu(){
 const loading=s.menu==='loading',broken=s.menu==='broken',none=s.menu==='none'
 return `<div class="mainMenu">${logo()}${panel(
  row('resume','home',loading?'Đang tải…':broken?'Phục hồi':s.menu==='pending'?'Cá chờ':'Tiếp tục',!none,icon('next'),disabled(none||loading))+
  row('new','sprout','Chơi mới',none,'',disabled(loading||broken||s.menu==='pending'))+
  row('settings','gear','Cài đặt')+row('about','book','Giới thiệu')+
  (none||broken||loading?'<small>'+(none?'Chưa có bản lưu':broken?'Cần kiểm tra bản lưu':'Đang đọc bản lưu')+'</small>':'')+flower(),'menu')}</div>`
}
function pause(){
 return panel(`<div class="lakeMark">${crest()}</div><h1>Tạm dừng</h1>`+
  row('back','play','Tiếp tục',true,icon('next'))+row('bag','bag','Túi đồ')+row('journal','book','Nhật ký')+
  row('settings','gear','Cài đặt')+row('save','chest','Lưu và khôi phục')+row('home','home','Về menu chính')+flower(),'pause')
}
const canFeed=()=>!s.fed&&s.stocks[0][10]>0
function actions(){
 const list=[]
 if(!s.wet)list.push(['water','water','Tưới nước'])
 if(canFeed())list.push(['feed','fertilizer','Bón phân'])
 list.push(['inspect','inspect','Xem cây'])
 const preferred=s.slot===2&&s.seed===8?'feed':s.slot===3?'water':'inspect'
 const index=list.findIndex(a=>a[0]===preferred)
 if(index>0)list.unshift(...list.splice(index,1))
 return list
}
function actionPanel(){
 return `<svg class="leader" viewBox="0 0 260 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 70Q12 58 22 58H160C198 58 204 6 239 6H260"/><circle cx="4" cy="70" r="6"/></svg>`+
 panel(`<header>${icon('berries')}<h1>Dâu tây</h1>${close()}</header>`+actions().map(([id,ic,label],i)=>row(id,ic,label,!i,i?'':'<kbd>E</kbd>')).join('')+
 `<div class="corner">${icon('flower')}</div>`,'action')
}
function hud(){
 if(s.hidden)return named('hide','eye','Hiện HUD','pearl round restore')
 const [ic,time,weather]=skies[s.sky],active=s.screen==='action',list=actions()
 const [action,,name]=list[0]
 const prompt=action==='water'?'Tưới dâu tây':action==='feed'?'Bón phân':name
 const overlay=`<div class="status glass" data-hud aria-label="Mô phỏng · ${weather}" title="Mô phỏng · ${weather}">${icon(ic)}<b>${digits(time)}</b>${coins()}</div>
 <nav data-hud>${['bag','journal','pause'].map(id=>named(id,id==='journal'?'book':id,screens[id],'glass round')).join('')}</nav>
 <div class="aim"></div>
 <div class="belt glass" data-hud>${tools.map((ic,i)=>btn('slot'+i,`<kbd>${i+1}</kbd>${icon(i===2&&s.seed===8?'fertilizer':ic)}`,'slot',pressed(i===s.slot)+' aria-label="'+(i+1)+' · '+toolNames[i]+'"')).join('')}</div>
 <div class="stick" data-hud aria-hidden="true"></div>`
 const suppliesPanel=`<div class="supplies glass" data-hud>${supplies.map((n,i)=>btn('supply'+i,n,'pearl',pressed(s.seed===i)+' '+disabled(!s.stocks[0][i===8?10:8]||i!==0&&i!==8))).join('')}</div>`
 return `<div class="hud" ${active?'inert':''}>${overlay}
 ${active?'':s.picking?suppliesPanel:`<div class="prompt glass" data-hud>${btn(action,'<kbd>E</kbd>'+prompt)}${list.length>1?named('more','down','Thêm thao tác'):''}</div>`}</div>${active?actionPanel():''}`
}
function room(dest,i){
 const a=s.stocks[dest]
 return (capacity[dest]-used(a))*99+(99-a[i]%99)%99
}
function bag(){
 const from=s.source,to=1-from,stock=s.stocks[from],idx=s.selected,amount=stock[idx]
 const slots=stock.flatMap((n,i)=>n?[btn('item'+i,icon(inventory[i][0])+'<b>'+digits(n)+'</b>','slot',pressed(i===idx)+' aria-label="'+nameOf(i)+' · '+n+'"')]:[])
 const title=from?'Lấy ra':'Cất vào kho', noRoom=room(to,idx)<s.qty
 const tabs=['Túi của tôi','Kho nhà'].map((t,i)=>btn('src'+i,(i?icon('chest'):'')+t,i===from?'primary':'pearl',pressed(i===from)+' '+disabled(i&&s.pending))).join('')
 return panel(header('bag','Túi đồ','<div class="pearl">'+coins()+'</div>'+close())+`<div class="columns">
 <div class="store"><div class="tabs">${tabs}</div><div class="grid">${slots.join('')}${'<div class="slot"></div>'.repeat(Math.max(0,15-slots.length))}</div></div>
 <div class="detail pearl">${amount?`${icon(idx===0?'berries':item()[0])}<h2 class="${s.long?"long":""}">${nameOf(idx)}</h2>
 <small>Túi ${digits(s.stocks[0][idx])} · Kho ${digits(s.stocks[1][idx])}</small>
 <div class="quantity"><b>Số lượng</b>${named('minus','minus','Giảm','pearl')}<output class="pearl">${digits(s.qty)}</output>${named('plus','plus','Tăng','pearl')}</div>
 ${noRoom?'<strong role="alert">'+(to?'Kho':'Túi')+' không đủ chỗ</strong>':''}
 ${btn('transfer',icon(to?'chest':'bag')+(s.busy?'Đang lưu…':title),'primary',disabled(noRoom||s.busy))}`:
 `${icon(from?'chest':'bag')}<h2>${from?'Kho':'Túi'} trống</h2>`}
 </div></div><div class="totals">${s.pending?'Cá chờ · Chỉ cất bớt · ':''}Túi ${digits(used(s.stocks[0]))}/${digits(24)} · Kho ${digits(used(s.stocks[1]))}/${digits(48)} ô</div>${flower()}`,'bag wide')
}
function choice(id,label,val,desc=''){
 return btn(id,`<span>${label}</span><i class="switch"></i>`,'setting',`role="switch" aria-checked="${val}" title="${desc}" aria-description="${desc}"`)
}
const select=(id,label,options,value)=>`<label class="setting"><span>${label}</span><span class="picker"><select class="pearl" data-act="${id}">${options.map((o,i)=>`<option value="${i}" ${value===i?'selected':''}>${o}</option>`).join('')}</select>${icon('down')}</span></label>`
const slider=(id,label)=>`<label class="setting">${label}<input type="range" data-act="${id}" value="${s.prefs[id]}"></label>`
function settings(){
 const p=s.prefs
 const current=[
 select('sky','Giờ và thời tiết',['12:00 · Nắng','14:00 · Mưa','21:00 · Đêm'],Object.keys(skies).indexOf(s.sky))+select('speed','Tốc độ nông trại',['1×','2×','4×'],p.speed)+'<p>Thời tiết mô phỏng. Thay giờ không làm cây lớn nhanh hơn.</p>',
 select('quality','Chất lượng',['Thấp','Vừa','Cao'],p.quality)+choice('dynamic','Góc nhìn động',p.dynamic),
 choice('audio','Âm thanh',p.audio)+slider('volume','Âm lượng'),
 slider('sensitivity','Độ nhạy')+choice('assist','Hỗ trợ ngắm',p.assist)+'<p>I · Túi đồ &nbsp; Tab · Nhật ký &nbsp; H · Ẩn HUD</p><p>E · Dùng &nbsp; X · Hủy &nbsp; 1–6 · Dụng cụ</p>',
 select('mode','Giảm chuyển động toàn cục',['Theo hệ điều hành','Bật','Tắt'],s.mode)+
 (reduced()?`<p class="explain" role="status">Đang giảm theo ${s.mode?'lựa chọn trong game':'hệ điều hành'}. Camera ổn định, hoạt ảnh phụ tạm dừng. ${s.moves[1]?'Thức giấc dùng cảnh tĩnh.':'Bỏ qua thức giấc.'} Công tắc dưới đây giữ lựa chọn riêng.</p>`:'')+
 groups.map((k,i)=>choice('move'+i,k,s.moves[i],help[i])).join('')
 ][s.tab]
 return panel(header('gear','Cài đặt')+`<div class="columns"><div class="categories">${sections.map((k,i)=>row('tab'+i,['home','graphics','sound','controls','feather'][i],k,i===s.tab,'',pressed(i===s.tab))).join('')}</div>
 <div class="options"><h2>${sections[s.tab]}${s.tab===4?' và trợ năng':''}</h2>${current}</div></div>`,'settings wide')
}
function journal(){
 const [ic,name,detail]=entries[s.page][s.entry]
 return panel(header('book','Nhật ký')+`<div class="tabs">${pages.map((p,i)=>btn('page'+i,p,s.page===i?'primary':'pearl',pressed(i===s.page))).join('')}</div>
 <div class="columns"><div>${entries[s.page].map(([id,n],i)=>row('entry'+i,id,n,s.entry===i,'',pressed(s.entry===i))).join('')}<p>Chưa khám phá</p></div>
 <div class="detail pearl">${icon(ic)}<h2>${name}</h2><p>${detail}</p></div></div>`,'wide journal')
}
function fish(){
 const full=!room(0,11)
 return panel(`${icon('fish')}<h1>Cá hồi vân</h1><p>42,5 cm · 1,15 kg</p>
 <p>${full?'Túi đầy. Cất hết một chồng để dành chỗ cho cá.':'Chọn giữ hoặc thả cá trước khi trở về nông trại.'}</p>
 ${full?btn('bag','Cất bớt vào kho','primary'):btn('keep','Giữ cá','primary')}
 ${btn('release','Thả cá','pearl')}`,'card')
}
function kit(){
 return panel(header('feather','Thành phần')+`<p>Be Vietnam Pro · 500 / 700 · 0123456789</p>
 <p>Gió nhẹ trên mặt hồ. Cẩm tú cầu vừa nở bên hiên.</p>
 <div class="swatches">${['ink','cream','sage','forest','honey','gold'].map(c=>`<span style="background:var(--${c})"></span>`).join('')}</div>
 <div class="samples">${Object.keys(art).map(icon).join('')}</div>
 ${choice('kit','Giảm rung camera',s.kit)}${slider('volume','Âm lượng')}
 <progress aria-label="Đang tải" max="100" value="65"></progress>
 <div class="tabs">${btn('success','Đã lưu','primary')+btn('demoError','Thử lỗi','pearl')+btn('new','Xác nhận','pearl')+btn('locked','Túi trống','pearl','disabled')}</div>`,'wide kit')
}
function modal(){
 const data={
  about:['Slow Life','Lakeside Farm Retreat · Một nông trại nhỏ bên hồ. Bản duyệt Cozy Soft Glass 10.1. Dữ liệu mẫu chỉ tồn tại trong trang này.'],
  inspect:['Dâu tây','Luống 05 · Đang lớn · Độ ẩm '+(s.wet?'100':'60')+'% · '+(s.fed?'Đã bón phân':'Chưa bón phân')],
  new:['Chơi mới?',s.menu==='none'?'Tạo nông trại mới trên máy này?':'Nông trại hiện tại sẽ bị thay thế. Giữ bản sao trước khi thay.','Tạo nông trại'],
  restore:['Khôi phục bản lưu?','Thay nông trại trên máy bằng bản sao luân phiên ngày 15/06, 08:30. Dữ liệu hiện tại sẽ được sao lưu trước khi thay.','Khôi phục'],
  release:['Thả cá?','Cá sẽ trở về hồ. Bạn không thể lấy lại sau khi xác nhận.','Thả cá'],
  home:['Về menu chính?','Đợi lưu xong trước khi rời nông trại.','Lưu và về menu'],
  save:['Lưu và khôi phục','Bản trên máy · 15/06, 08:45. Bản sao trước thay thế được giữ riêng.'],
  error:['Chưa thể lưu','Chưa thay đổi dữ liệu. Kiểm tra dung lượng rồi thử lại.','Thử lại']
 }
 const [title,copy,ok]=data[s.dialog]
 return `<div class="veil" role="dialog" aria-modal="true" aria-labelledby="question">${panel(
  (ok?icon('warn'):icon(s.dialog==='save'?'chest':'book'))+`<h2 id="question">${title}</h2><p>${copy}</p>`+
  btn('cancel',ok?'Hủy':'Quay lại','pearl')+(ok?btn('confirm',ok,s.dialog==='error'?'primary':'danger'):'')+
  (s.dialog==='save'?btn('restore','Khôi phục · 15/06, 08:30','primary'):'')
 ,'card')}</div>`
}
function say(message){
 clearTimeout(notice)
 const toast=document.querySelector('#toast')
 toast.textContent=message
 notice=setTimeout(()=>toast.textContent='',2450)
}
function focus(id){
 const target=get(id)
 if(target&&!target.disabled)target.focus({preventScroll:true})
 else app.querySelector(':not([inert]) > button:not(:disabled)')?.focus({preventScroll:true})
 if(document.activeElement!==document.body)document.activeElement.scrollIntoView({block:'nearest',inline:'nearest'})
}
function draw(id){
 const w=document.querySelector('#world')
 const scene=s.place+' '+s.sky
 if(w.className!==scene)w.className=scene
 root.dataset.reduced=String(reduced())
 root.dataset.screen=s.screen
 root.classList.toggle('edge',s.targetX>.5)
 const body=({menu,hud,bag,pause,settings,action:hud,journal,fish,kit})[s.screen]()
 const previous=id?app.querySelector('.inside')?.scrollTop:0
 app.innerHTML=`<div id="view" ${s.dialog||s.busy?'inert':''}>${body}</div>`+(s.dialog?modal():'')+
 (s.busy?'<div class="veil busy" role="status" tabindex="-1">Đang lưu…</div>':'')
 if(previous&&app.querySelector('.inside'))app.querySelector('.inside').scrollTop=previous
 if(s.busy)app.querySelector('.busy').focus()
 else if(s.dialog)focus('cancel')
 else if(id)focus(id)
}
function openScreen(screen,origin){
 s.stack.push([s.screen,origin])
 s.screen=screen
 if(screen==='settings')s.tab=0
 if(screen==='bag'){s.source=0;chooseFirst()}
 draw(screen==='action'?actions()[0][0]:screen==='pause'?'back':screen==='bag'?'src0':'back')
}
function ask(dialog,origin=dialog){
 s.dialog=dialog;s.origin=origin;draw()
}
function back(){
 if(s.busy)return
 if(s.dialog){s.dialog='';s.retry=null;return draw(s.origin)}
 if(s.screen==='fish')return say('Hãy giữ hoặc thả cá trước.')
 if(s.screen==='hud'){
   if(s.picking||s.hidden){s.picking=s.hidden=false;return draw('slot'+s.slot)}
   return openScreen('pause','pause')
 }
 const [screen,id]=s.stack.pop()||['menu','resume']
 s.screen=screen
 draw(screen==='fish'?(room(0,11)?'keep':'bag'):id)
}
function commit(apply,origin){
 if(s.busy)return
 s.dialog='';s.busy=true;draw()
 timer=setTimeout(()=>{
  s.busy=false
  if(s.failNext){
   s.failNext=false
   s.retry=()=>commit(apply,origin)
   return ask('error',origin)
  }
  s.writes++
  apply()
 },520)
}
function chooseFirst(){
 s.selected=Math.max(0,s.stocks[s.source].findIndex(n=>n>0))
 s.qty=s.pending?s.stocks[0][s.selected]%99||99:1
}
function transfer(){
 const i=s.selected,n=s.qty,a=s.source,b=1-a
 if(s.pending&&a||n<1||n>s.stocks[a][i]||room(b,i)<n)return
 commit(()=>{
   s.stocks[a][i]-=n;s.stocks[b][i]+=n
   if(!s.stocks[a][i])chooseFirst()
   else s.qty=1
   draw('transfer')
   say((b?'Đã cất ':'Đã lấy ')+n+' · '+inventory[i][1])
 },'transfer')
}
function enter(){
 s.screen='hud';s.stack=[];s.menu='';s.dialog='';s.pending=false;s.place='garden';s.targetX=.5;s.entries++
 draw()
}
function confirm(){
 const id=s.dialog
 if(id==='error')return s.retry?.()
 commit(()=>{
   if(id==='home'){s.stack=[];s.screen='menu';s.place='landing';return draw('resume')}
   if(id==='release')return enter()
   if(id==='restore'){s.screen='menu';s.place='landing';s.stack=[];s.menu='';draw('resume');return say('Đã phục hồi bản mẫu')}
   if(id==='new'){
     if(s.screen==='kit'){draw('new');return say('Đã xác nhận')}
     s.stocks=[2,3].map(i=>inventory.map(x=>x[i]));s.wet=s.fed=false
     enter()
   }
 },s.origin)
}
function perform(id){
 if(!actions().some(x=>x[0]===id))return
 if(id==='inspect')return ask('inspect')
 commit(()=>{
   if(id==='feed'){s.seed=8;s.slot=2;s.stocks[0][10]--;s.fed=true}
   if(id==='water'){s.slot=3;s.wet=true}
   if(s.screen==='action')s.stack.pop()
   s.screen='hud';draw();say(id==='feed'?'Đã bón phân · Nhanh hơn 20%':'Đã tưới · Độ ẩm 100%')
 },id)
}
function act(id){
 if(s.busy)return
 if(id==='cancel'||id==='back')return back()
 if(id==='confirm')return confirm()
 if(s.dialog)return
 if(id==='resume'){
   if(s.menu==='pending'){s.pending=true;s.screen='fish';return draw('keep')}
   if(s.menu==='broken')return ask('restore','resume')
   if(!['loading','none'].includes(s.menu))enter()
   return
 }
 if(['bag','settings','journal','pause'].includes(id))return openScreen(id,id)
 if(['about','new','save','restore','home','release'].includes(id))return ask(id)
 if(id==='keep'&&s.pending&&room(0,11))return commit(()=>{s.stocks[0][11]++;enter();say('Đã giữ cá')},id)
 if(id==='transfer')return transfer()
 if(id==='more'&&actions().length>1)return openScreen('action','more')
 if(['water','feed','inspect'].includes(id))return perform(id)
 if(id==='success')return say('Đã lưu thay đổi')
 if(id==='demoError'){s.failNext=true;return commit(()=>{draw(id);say('Đã lưu')},id)}
 const i=Number(id.match(/\d+$/)?.[0])
 if(id==='hide')s.hidden=!s.hidden
 else if(id==='kit')s.kit=!s.kit
 else if(id==='plus'||id==='minus'){
   const limit=room(1-s.source,s.selected)
   const next=Math.min(s.stocks[s.source][s.selected],Math.max(1,s.qty+(id==='plus'?1:-1)))
   if(next===s.qty)return
   const warningChanged=(s.qty>limit)!==(next>limit)
   s.qty=next
   if(!warningChanged){
     // Keep the existing glass surface, icon grid, scroll offset and focus.
     app.querySelector('output').innerHTML=digits(next)
     return
   }
 }
 else if(id.startsWith('item')){s.selected=i;s.qty=s.pending?s.stocks[0][i]%99||99:1}
 else if(id.startsWith('src')){if(s.pending&&i)return;s.source=i;chooseFirst()}
 else if(id.startsWith('tab'))s.tab=i
 else if(id.startsWith('move'))s.moves[i]=!s.moves[i]
 else if(id.startsWith('page')){s.page=i;s.entry=0}
 else if(id.startsWith('entry'))s.entry=i
 else if(id.startsWith('slot')){s.slot=i;s.picking=i===2&&!s.picking}
 else if(id.startsWith('supply')){s.seed=i;s.picking=false;id='slot2'}
 else if(Object.hasOwn(s.prefs,id))s.prefs[id]=!s.prefs[id]
 else return
 draw(id)
}
app.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(button){
   if(e.detail>1&&!['plus','minus'].includes(button.dataset.act))return
   act(button.dataset.act)
 }
})
app.addEventListener('change',e=>{
 const {value,dataset:{act:id}}=e.target
 if(id==='mode')s.mode=+value
 else if(id==='sky')s.sky=Object.keys(skies)[value]
 else if(Object.hasOwn(s.prefs,id))s.prefs[id]=+value
 else return
 draw(id)
})
app.addEventListener('contextmenu',e=>{
 e.preventDefault()
 if(s.dialog||s.screen==='action'||s.picking)back()
})
os.addEventListener('change',()=>{if(s&&s.mode===0)draw(document.activeElement.dataset.act)})
document.addEventListener('keydown',e=>{
 if(document.querySelector('#lab').open||e.ctrlKey||e.metaKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(e.repeat&&['enter',' ','escape','e','i','h','x'].includes(k)){e.preventDefault();return}
 if(s.busy){if(k==='tab')e.preventDefault();return}
 if(k==='escape'){e.preventDefault();return back()}
 const field=e.target.matches('select,input')
 if(k==='tab'){
   if(s.screen==='hud'&&!s.dialog&&!s.picking&&!s.hidden&&e.target===document.body&&!e.shiftKey){
     e.preventDefault();return act('journal')
   }
   const scope=s.dialog?'.veil':s.screen==='action'?'.action':'#view'
   const nodes=[...app.querySelector(scope).querySelectorAll('button:enabled,input,select')].filter(n=>n.offsetWidth)
   if(nodes.length&&(!nodes.includes(e.target)||e.target===(e.shiftKey?nodes[0]:nodes.at(-1)))){
     e.preventDefault();(e.shiftKey?nodes.at(-1):nodes[0]).focus()
   }
   return
 }
 if(field||s.dialog)return
 if(k==='x'&&(s.screen==='action'||s.picking))return back()
 if(s.screen==='hud'){
   if(k==='h')return act('hide')
   if(s.hidden)return
   if(k==='i')return act('bag')
   if(/^[1-6]$/.test(k))return act('slot'+(+k-1))
 }
 if(k==='e'&&['hud','action'].includes(s.screen)&&!s.hidden&&!s.picking)act(actions()[0][0])
})

// Two crop positions of the same plot demonstrate side selection without a 3D camera.
let drag
app.addEventListener('pointerdown',e=>{
 drag=null
 if(e.button!==0||s.screen!=='hud'||s.place!=='garden'||s.picking||s.hidden||s.busy||s.dialog||!e.target.matches('.hud'))return
 drag={x:e.clientX,y:e.clientY,id:e.pointerId}
 e.target.setPointerCapture(e.pointerId)
})
app.addEventListener('pointercancel',()=>drag=null)
app.addEventListener('pointerup',e=>{
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag=null
 if(s.screen!=='hud'||s.busy||s.dialog)return
 if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)){
   s.targetX=dx>0?.7:.5
   return draw()
 }
 if(Math.hypot(dx,dy)<8&&Math.abs(e.clientX-innerWidth*s.targetX)<innerWidth*.10&&Math.abs(e.clientY-innerHeight*.5)<innerHeight*.13){
   act(actions()[0][0])
 }
})
