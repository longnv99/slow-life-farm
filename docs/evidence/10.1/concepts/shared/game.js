'use strict'
// In-memory review fixtures only. Nothing imports the game or persists a session.
const theme = document.documentElement.dataset.theme
const app = document.querySelector('#app')
const params = new URLSearchParams(window.fixtureQuery || location.search)
const os = matchMedia('(prefers-reduced-motion: reduce)')
const names = {a:'Forest Whisper', b:'Lakeside Journal', c:'Mist & Timber'}
const screens = ['menu','hud','pause','bag','action','settings','fish','journal','kit']
const sky = ['day','night','rain'].includes(params.get('sky')) ? params.get('sky') : 'day'
const variant=params.get('state')
const skyData={day:['sun','12:00','Nắng'],rain:['rain','14:00','Mưa'],night:['moon','21:00','Đêm']}[sky]
const start=screens.includes(params.get('screen'))?params.get('screen'):'menu'
const icons = {
  bag:'Túi đồ',box:'Kho',book:'Nhật ký ven hồ',gear:'Cài đặt',pause:'Tạm dừng',play:'Tiếp tục',
  sound:'Âm thanh',screen:'Đồ họa',controls:'Điều khiển',save:'Lưu',restore:'Khôi phục',
  cloud:'Thời tiết',sun:'Nắng',moon:'Đêm',rain:'Mưa',wind:'Gió',coin:'Xu',seed:'Hạt giống',
  water:'Bình tưới',fish:'Câu cá',animal:'Vật nuôi',cook:'Nấu ăn',close:'Đóng',back:'Quay lại',
  check:'Xác nhận',warn:'Cảnh báo',hand:'Tay trống',hoe:'Cuốc',basket:'Giỏ',more:'Thêm',leaf:'Lá'
}
const tools=['hand','hoe','seed','water','basket','fish']
const supplies=['Xà lách','Cà rốt','Cà chua','Dâu tây','Bắp cải','Hướng dương','Khoai tây','Bí đỏ','Phân bón']
const groups=['Tất cả','Vật tư','Nông sản','Thực phẩm']
// id, label, category, bag, storage
const catalog=[
  ['strawberry','Dâu tây',2,3,2],['lettuce','Xà lách',2,6,4],['carrot','Cà rốt',2,4,0],
  ['tomato','Cà chua',2,2,1],['egg','Trứng gà',2,5,0],['seed','Hạt xà lách',1,6,0],
  ['carrotSeed','Hạt cà rốt',1,4,2],['fertilizer','Phân bón',1,6,0],['salad','Salad',3,1,0],['fish','Cá hồi vân',2,0,0]
]
const motions=['Giảm rung camera','Hoạt cảnh thức giấc','Hiệu ứng môi trường','Lửa và khói','Tay và dụng cụ']
const config=['Chung','Đồ họa','Âm thanh','Điều khiển','Chuyển động và trợ năng']
const pages=['Cây trồng','Cá','Vật nuôi','Công thức']
const entries=[
  [['strawberry','Dâu tây','Mỗi lần hái được 3 quả. Cây có thể cho thu hoạch 3 lần.'],['lettuce','Xà lách','Mỗi luống cho 2 cây khi thu hoạch.'],['carrot','Cà rốt','Mỗi luống cho 3 củ.']],
  [['fish','Cá hồi vân','Dài nhất 42,5 cm · Nặng nhất 1,15 kg'],['fish','Cá chép','Đã gặp ở hồ.']],
  [['hen','Gà','Mè đang thức. Dùng tay trống để vuốt ve, thêm thóc ở máng.']],
  [['salad','Salad','1 xà lách · 1 cà chua'],['egg','Trứng chiên','1 trứng'],['fish','Cá nướng','1 cá'],['carrot','Súp rau','1 cà rốt · 1 khoai tây']]
]
const capacity=[24,48]
let s={
  screen:start,subject:start==='action'&&['hen','flowers'].includes(variant)?variant:'',lifted:false,angle:0,stack:[],slot:3,seed:0,picking:false,source:0,qty:1,filter:0,selected:0,
  stocks:[catalog.map(x=>x[3]),catalog.map(x=>x[4])],pending:start==='fish',busy:false,
  failed:variant==='error', dialog:'', tab:4,page:0,entry:0,mode:0, moves:[false,true,true,true,true],
  prefs:{audio:true,dynamic:false,tutorial:true,assist:false,look:0,quality:1,fov:70,sensitivity:50,volume:75},
  menu:['none','broken','loading'].includes(variant)?variant:'save',
  style:['radial','prompt'].includes(variant)?variant:'list',water:60,fed:false,kit:false,checked:true
}
if(start==='bag' && variant==='empty')s.stocks[0].fill(0)
if(variant==='full' && ['bag','fish'].includes(start)){
  s.stocks[0][1]+=99*(25-catalog.length)
  s.qty=3
}
if(start==='hud' && variant==='seed'){s.slot=2;s.picking=true}
if(start==='journal' && variant==='cook')s.page=3
if(start==='settings' && variant==='controls')s.tab=3
if(start==='fish' && variant==='saving')s.busy=true
if(start==='action')s.stack=[['hud','action']]
if(start==='pause')s.stack=[['hud','pause']]
if(['settings','bag','journal'].includes(start))s.stack=[['hud','pause'],['pause',start]]
if(start==='fish' && variant==='confirm')s.dialog='release'
let animations=params.get('motion')!=='off', toastTimer, lockedUntil=0
const reduced=()=>s.mode===1||(s.mode===0&&os.matches)
const used=a=>a.reduce((sum,n)=>sum+Math.ceil(n/99),0)
const full=()=>used(s.stocks[0])>=24
const el=id=>app.querySelector('[data-act="'+id+'"]')
const icon=id=>`<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><use href="#i-${id}"/></svg>`
const btn=(id,label,ic='',cls='',attr='')=>`<button data-act="${id}" class="${cls}" ${attr}>${ic?icon(ic):''}${label?'<span>'+label+'</span>':''}</button>`
const plain=(id,ic,label=icons[ic],cls='')=>btn(id,'',ic,'only '+cls,`title="${label}" aria-label="${label}"`)
const choose=(v)=>`aria-pressed="${v}"`
const tabs=(key,labels,active,extra='')=>`<div class="tabs ${extra}">${labels.map((t,i)=>btn(key+i,t,'','tab',choose(active===i))).join('')}</div>`
const mark=()=>icon('check')
const coins=()=>`<span class="coins">${icon('coin')} 300</span>`
const back=()=>btn('back','Quay lại','back','minor')
const title=(txt,tag='')=>`<header>${tag?icon(tag):''}<h1>${txt}</h1>${back()}</header>`
const panel=(content,cls='')=>`<section class="paper ${cls}">${content}</section>`
const toggle=(id,label,v)=>btn(id,label,'','toggle',`role="switch" aria-checked="${v}"`)
function select(id,label,items,value){
  return `<label class="setting">${label}<select aria-label="${label}" data-field="${id}">${items.map((x,i)=>`<option value="${i}" ${value===i?'selected':''}>${x}</option>`).join('')}</select></label>`
}
function slider(id,label,min,max){
  return `<label class="setting">${label}<output>${s.prefs[id]}</output><input type="range" aria-label="${label}" data-field="${id}" min="${min}" max="${max}" value="${s.prefs[id]}"></label>`
}
function menu(){
  const loading=s.menu==='loading',broken=s.menu==='broken'
  return panel(`<div class="brand">${vista(theme)}<h1>Slow Life</h1><div>Lakeside Farm Retreat</div></div>
    <div class="menuitems">${loading?'<p role="status">Đang đọc nông trại…</p><progress aria-label="Đang đọc"></progress>':
      (broken?`<p>${icon('warn')} Không đọc được bản lưu.</p>${btn('saves','Lưu và khôi phục','restore','primary')}`:
      (s.menu==='save'?btn('resume','Tiếp tục','play','primary'):'')+btn('new','Chơi mới','seed',s.menu==='none'?'primary':''))+
       btn('settings','Cài đặt','gear')+btn('about','Giới thiệu','book')}</div>
     <div class="edition">v0.0.1</div>${theme==='b'?botanical():''}`,'cover')
}
function pause(){
  return panel(`<div class="pausehead">${vista(theme)}<h1>Tạm dừng</h1><div class="metadata">${icon(skyData[0])}${skyData[1]} · Vườn rau ${coins()}</div></div>
    <div class="menuitems">${btn('resume','Tiếp tục','play','primary')+btn('bag','Túi đồ','bag')+btn('journal','Nhật ký ven hồ','book')+
    btn('weather','Thời tiết và thời gian','cloud')+btn('settings','Cài đặt','gear')+btn('saves','Lưu và khôi phục','save')+btn('home','Về menu chính','back','minor')}</div>`,'stopped')
}
function hotbar(){
  return `<div class="hotbar mask">${tools.map((id,i)=>btn('slot'+i,String(i+1),id,'slot',choose(s.slot===i)+` aria-label="${i+1} · ${icons[id]}" title="${icons[id]}"`)).join('')}</div>`
}
function hud(){
  const label=['Xem cây','Đã xới',s.seed===8?'Bón phân':'Đã trồng','Tưới','Chưa chín','Đến bờ hồ'][s.slot]
  return `<div class="hud">
  <div class="clock mask">${icon(skyData[0])}<b>${skyData[1]}</b><span>${skyData[2]} · Vườn rau</span>${coins()}</div>
  <nav class="mask">${plain('bag','bag','Túi đồ · I')+plain('journal','book','Nhật ký ven hồ · J')+plain('pause','pause','Tạm dừng · Esc')}</nav>
  <i class="cross"></i>${s.picking?'':`<div class="prompt mask">${btn('act','<kbd>E</kbd> '+label+' · Dâu tây')+plain('action','more','Thao tác khác · Q')}</div>`}
  <div class="stick mask" role="img" aria-label="Cần đi mô phỏng"><i></i></div>
  <div class="look" aria-label="Vùng vuốt nhìn mô phỏng"></div>
  ${plain('touch',''+tools[s.slot],label,'actionkey mask')}
  ${hotbar()}
  ${s.picking?`<div class="seeds mask">${supplies.map((name,i)=>btn('seed'+i,name,'','',choose(s.seed===i)+(i>1&&i!==8?' disabled':''))).join('')}</div>`:''}
  </div>`
}
function action(){
  if(s.subject){
    const hen=s.subject==='hen'
    const buttons=hen?btn('pet','Vuốt ve','hand','primary'):s.lifted?
      btn('place','Đặt','check','primary')+btn('rotate','Xoay 90°','restore'):btn('lift','Cầm lên','hand','primary')
    const hint=hen?'Mè đang thức. Thêm thóc ở máng, nhặt trứng tại ổ.':s.lifted?'Vị trí trống · Hướng '+s.angle+'°':'Có thể nâng khay để đổi chỗ.'
    return '<i class="cross"></i>'+panel(`<div class="metadata">${icon(hen?'animal':'leaf')}${hen?'Chuồng gà · 08:00':'Nhà gỗ · 10:00'}</div>
      <h1>${hen?'Gà Mè':'Khay hoa'}</h1><p>${hint}</p><div class="choices">${buttons}</div>${btn('back','Hủy','close','minor')}`,'actions direct')
  }
  const list=btn('water','Tưới','water','primary')+btn('inspect','Xem cây','leaf')+btn('feed','Bón phân','seed','',s.fed?'disabled':'')+btn('harvest','Thu hoạch','basket','','disabled')
  return `<i class="cross"></i>`+panel(`<div class="metadata">${icon('leaf')} Luống 05 · Ẩm ${s.water}%</div>
    <h1>Dâu tây</h1><div class="choices">${s.style==='prompt'?btn('water','E · Tưới','water','primary')+btn('expand','Thêm thao tác','more'):list}</div>
    <p>Chưa thể thu hoạch vì quả chưa chín.${s.fed?' Đã bón phân.':''}</p>${btn('back','Hủy','close','minor')}`,'actions '+s.style)
}
function bag(){
  const src=s.source,dst=1-src,stock=s.stocks[src],other=s.stocks[dst]
  const matches=catalog.map((x,i)=>i).filter(i=>stock[i]&&(!s.filter||catalog[i][2]===s.filter))
  const id=matches.includes(s.selected)?s.selected:matches[0]
  const x=catalog[id],qty=s.qty
  const fits=x&&used(other.map((v,i)=>i===id?v+qty:v))<=capacity[dst]
  const names=['Túi','Kho']
  const detail=x?`<div class="itemhead">${itemArt(x[0])}<div><small>${groups[x[2]]}</small><h2>${x[1]}</h2></div></div>
    <p>Túi <b>${s.stocks[0][id]}</b> · Kho <b>${s.stocks[1][id]}</b></p>
    <div class="quantity">${btn('less','−','','',`aria-label="Giảm số lượng" ${qty===1?'disabled':''}`)}<b>${qty}</b>
    ${btn('plus','+','','',`aria-label="Tăng số lượng" ${qty>=stock[id]?'disabled':''}`)+btn('max','Tất cả')}</div>
    <p>${fits?`${names[src]} → ${names[dst]} · Sau chuyển <b>${stock[id]-qty} / ${other[id]+qty}</b>`:names[dst]+' đã đầy.'}</p>
    <div class="row">${btn('transfer',s.busy?'Đang chuyển…':src?'Lấy':'Cất',src?'bag':'box','primary',!fits||s.busy?'disabled':'')}
    ${src===0&&x[2]===1&&!s.pending?btn('equip','Trang bị','hand'):''}</div>`:'<p>Chưa có vật phẩm trong nhóm này.</p>'
  return panel(`${title('Túi đồ và kho','bag')}
    <div class="spread"><div class="stock">
      <div class="row">${names.map((n,i)=>btn('source'+i,`${n} · ${used(s.stocks[i])}/${capacity[i]}`,i?'box':'bag','',choose(i===src)+(s.pending&&i?' disabled':''))).join('')}${coins()}</div>
      ${s.pending?'<p>Cất hết một chồng để dành chỗ cho cá.</p>':''}
      ${tabs('filter',groups,s.filter)}
      <div class="grid">${matches.map(i=>`<button data-act="item${i}" ${choose(i===id)} class="item" aria-label="${catalog[i][1]} × ${stock[i]}" title="${catalog[i][1]}">${itemArt(catalog[i][0])}<b>${stock[i]}</b></button>`).join('')}
      ${'<div class="empty"></div>'.repeat(Math.max(0,12-matches.length))}</div>
      <details><summary>Đàn vật nuôi · 3 gà</summary>Đã thu 2 trứng.</details>
    </div><aside>${detail}</aside></div>`,'inventory wide')
}
function settings(){
  const p=s.prefs
  const contents=[
    toggle('tutorial','Gợi ý khi vào vườn',p.tutorial)+toggle('assist','Hỗ trợ thao tác',p.assist),
    select('quality','Chất lượng',['Thấp','Vừa','Cao'],p.quality),
    toggle('audio','Bật âm thanh',p.audio)+slider('volume','Âm lượng tổng',0,100)+btn('audioTest','Thử tình huống bị chặn','sound'),
    select('look','Góc nhìn',['Kéo để xoay','Mouse Look'],p.look)+slider('sensitivity','Độ nhạy',1,100)+slider('fov','Góc nhìn (FOV)',50,100)+toggle('dynamic','FOV động',p.dynamic)+btn('keys','Gán phím','controls'),
    select('mode','Giảm chuyển động toàn cục',['Theo hệ điều hành','Bật','Tắt'],s.mode)+
    (reduced()?'<p class="notice">Đang giảm toàn cục. Thức giấc dùng cảnh tĩnh nếu bật. Giữ nguyên lựa chọn từng nhóm.</p>':'')+
    motions.map((label,i)=>toggle('move'+i,label,s.moves[i])+(i===0?'<small>Chỉ giảm lắc khi đi, tiếp đất và câu cá.</small>':'')).join('')
  ]
  return panel(`${title('Cài đặt','gear')}<div class="spread">
    <div class="categories">${config.map((x,i)=>btn('tab'+i,x,['leaf','screen','sound','controls','wind'][i],'',choose(s.tab===i))).join('')}</div>
    <aside><h2>${config[s.tab]}</h2>${contents[s.tab]}</aside></div>`,'prefs wide')
}
function fishing(){
  return panel(`<div class="catch"><div class="specimen">${itemArt('fish')}</div>
    <div><small>${icon('fish')} Vừa câu được</small><h1>Cá hồi vân</h1><p class="measure">42,5 cm　·　1,15 kg</p>
    ${s.failed?'<p role="alert">Lưu thất bại. Cá vẫn đang chờ.</p>':s.busy?'<p role="status">Đang lưu…</p>':full()?'<p>Túi đồ đã đầy.</p>':'<p>Còn '+(24-used(s.stocks[0]))+' ô trong túi.</p>'}</div></div>
    <footer class="row">${full()?btn('bag','Mở kho','box'):''}
    ${btn('keep',s.failed?'Thử giữ lại':'Giữ cá','basket','primary',s.busy||full()?'disabled':'')}
    ${btn('release','Thả cá','fish','',s.busy?'disabled':'')}</footer>`,'fishing')
}
function journal(){
  const list=entries[s.page],x=list[s.entry]
  return panel(`${title('Nhật ký ven hồ','book')}
    ${tabs('page',pages,s.page)}
    <div class="spread"><div class="records">
    ${[...list,null].map((v,i)=>btn('entry'+i,v?itemArt(v[0])+v[1]:'Chưa khám phá','','record',choose(i===s.entry)+(v?'':' disabled'))).join('')}
    </div><aside class="entry">${itemArt(x[0])}
    <small>${mark()} Đã khám phá</small><h2>${x[1]}</h2><p>${x[2]}</p>
    ${s.page===3?'<p>'+(s.entry>=2?'Không đủ nguyên liệu.':'Có đủ nguyên liệu trong túi.')+'</p>':''}</aside></div>`,'journal wide')
}

const dialogCopy={
  new:['Chơi mới','Tạo nông trại mới trong bản mẫu. Nếu đã có bản lưu, bản hiện tại sẽ được thay thế.','Chơi mới'],
  restore:['Khôi phục bản lưu','Dùng bản trước khi thay thế lúc 08:10 thay cho bản 12:00. Mở lại tại nhà gỗ.','Khôi phục'],
  overwrite:['Ghi đè dữ liệu','Dùng tệp mẫu lúc 09:15 thay cho bản 12:00. Mở lại tại nhà gỗ.','Ghi đè'],
  release:['Thả cá','Bạn có muốn thả con cá này không?','Thả cá'],
  audioTest:['Chưa phát được âm thanh','Âm thanh đang bật. Trình duyệt cần một thao tác để phát.','Thử lại']
}
function confirmation(){
  const [heading,desc,yes]=dialogCopy[s.dialog]
  return `<div class="veil"><section role="alertdialog" aria-modal="true" aria-labelledby="question" aria-describedby="reason" class="paper confirm">
    ${icon('warn')}<h2 id="question">${heading}</h2><p id="reason">${desc}</p>
    <div class="row">${btn('cancel','Hủy','back')+btn('yes',yes,'check',s.dialog==='audioTest'?'primary':'danger')}</div></section></div>`
}
function kit(){
  return panel(`${title(names[theme])}
    <h2>Bảng màu</h2><div class="row">${Array.from({length:5},(_,i)=>`<div class="swatch"><i style="background:var(--c${i})"></i>${getComputedStyle(document.documentElement).getPropertyValue('--c'+i)}</div>`).join('')}</div>
    <h2>${['Nunito','Fraunces + Nunito','Lora + Nunito']['abc'.indexOf(theme)]}</h2>
    <h1>Thức giấc</h1><h2>Chuyển động và trợ năng</h2><p>Bạn có muốn thả con cá này không?</p>
    <small>Lưu và khôi phục · Túi đồ đã đầy.</small>
    <h2>Biểu tượng</h2><div class="icons">${Object.entries(icons).map(([id,name])=>`<span>${icon(id)}${name}</span>`).join('')}</div>
    <h2>Thành phần</h2><div class="row">${btn('demo','Tiếp tục','play','primary')+btn('notice','Thông báo')+btn('overwrite','Ghi đè','warn','danger')+plain('back','close')+btn('off','Đang lưu…','','','disabled')}</div>
    ${tabs('tab',config,s.tab)}${toggle('audio','Âm thanh',s.prefs.audio)}
    <label class="setting"><input type="checkbox" data-field="checked" ${s.checked?'checked':''}> Thức giấc</label>
    ${slider('volume','Âm lượng',0,100)+select('quality','Đồ họa',['Thấp','Vừa','Cao'],s.prefs.quality)}
    <div class="grid"><button data-act="sample" class="item" aria-label="Dâu tây" ${choose(s.kit)}>${itemArt('strawberry')}<b>3</b></button><div class="empty"></div></div>
    ${hotbar()}<div class="row">${btn('tip','Chú giải','leaf')+btn('action','E · Tưới','water')+btn('new','Mở hộp thoại')}</div>
    <p class="notice" role="tooltip" hidden>Giữ E để tưới cây.</p><progress value="65" max="100" aria-label="Tiến độ"></progress>
    <p>${icon('restore')} Đang tải…</p><p class="notice">${icon('warn')} Không đủ nguyên liệu.</p><p>${mark()} Đã cất 3 quả.</p>`,'library wide')
}
const views={menu,hud,pause,bag,action,settings,fish:fishing,journal,kit,
  saves:()=>panel(title('Lưu và khôi phục','save')+`<p>${s.menu==='broken'?'Bản hiện tại không đọc được. Hãy xuất bản lỗi trước khi khôi phục.':'Bản hiện tại · 12:00 · Nhà gỗ'}</p><div class="menuitems">
  ${s.menu==='broken'?btn('export','Xuất bản lỗi','save'):btn('manual','Lưu ngay','save','primary')}
  ${btn('restore','Bản trước khi thay thế · 08:10','restore')+btn('overwrite','Nhập tệp mẫu · 09:15','book')}</div>`),
  about:()=>panel(title('Giới thiệu')+vista(theme)+'<h2>Slow Life</h2><p>Một nông trại nhỏ, một hồ nước yên tĩnh và những buổi sáng giữa rừng thông Đà Lạt.</p><small>Lakeside Farm Retreat · Bản mẫu 10.1</small>'),
  weather:()=>panel(title('Thời tiết và thời gian','cloud')+`<h2>Đà Lạt · ${skyData[1]}</h2><p>${skyData[2]} · Mô phỏng</p><p>Đồng hồ môi trường độc lập với tiến trình nông trại.</p>`),
  keys:()=>panel(title('Gán phím','controls')+'<p>E · Tương tác</p><p>I · Túi đồ</p><p>Esc · Quay lại</p><p>1–6 · Dụng cụ</p><small>Minh họa bố cục. Chưa đổi phím trong game.</small>')
}
function background(){
  const scenes={day:'path',rain:'wet',night:'night'}
  const home=['menu','about'].includes(s.screen)||s.stack.some(x=>x[0]==='menu')
  const path=s.screen==='action'&&s.subject?'../shared/'+s.subject+'.webp':home?'../../../09.8B/refinement/'+scenes[sky]+'.webp':'../shared/'+(s.pending?'V4':'V2')+'-'+sky+'.webp'
  document.body.style.backgroundImage='url("'+(window.photos?.[path]||path)+'")'
}
function notice(message){
  const div=document.querySelector('#toast')
  clearTimeout(toastTimer)
  div.textContent=message
  div.hidden=!message
  if(message)toastTimer=setTimeout(()=>{div.hidden=true},2600)
}
function sync(message=''){
  if(parent!==window)parent.postMessage({kind:'sl-view',state:s,message},'*')
}
function motion(){
  document.documentElement.classList.toggle('still',!animations||reduced())
}
function draw(focus='',transition='',broadcast=true){
  const prev=app.querySelector('.paper'), scroll=prev?.scrollTop||0
  motion()
  background()
  app.className=s.screen+' '+transition
  app.innerHTML=views[s.screen]()
  if(s.dialog){
    app.firstElementChild.inert=true
    app.insertAdjacentHTML('beforeend',confirmation())
  }
  const current=app.querySelector('.paper')
  if(current && !['open','return'].includes(transition))current.scrollTop=scroll
  if(s.screen==='bag') app.dataset.item=catalog.findIndex((x,i)=>s.stocks[s.source][i]&&(!s.filter||s.filter===x[2])&&el('item'+i)?.getAttribute('aria-pressed')==='true')
  const target=s.dialog?el('cancel'):el(focus)||app.querySelector('[data-field="'+focus+'"]')||
    (s.screen==='hud'?el('act'):s.screen==='fish'?el(full()?'bag':'keep'):app.querySelector('button:not(:disabled)'))
  if(broadcast&&focus&&target&&!target.disabled){
    target.focus({preventScroll:true})
    if(current&& !s.dialog)target.scrollIntoView({block:'nearest'})
  }
  if(broadcast)sync()
}
function go(id,via=id){
  s.stack.push([s.screen,via])
  s.screen=id
  draw('first','open')
}
function leave(){
  if(s.screen==='action'&&s.subject){s.lifted=false;s.angle=0;s.subject=''}
  if(s.dialog){
    const from=s.dialog
    s.dialog=''
    draw(from)
  }else if(s.screen==='fish')notice('Chọn Giữ cá hoặc Thả cá để tiếp tục.')
  else if(s.screen==='menu')return
  else if(s.screen==='hud'){
    if(s.picking){s.picking=false;draw('slot2')}else go('pause')
  }else{
    const [id,from]=s.stack.pop()||['menu','first']
    s.screen=id
    draw(from,'return')
  }
}
function resume(){
  s.screen='hud';s.stack=[];s.picking=false
  draw('act','return')
}
function feedback(text){
  notice(text)
  sync(text)
}
function commit(done){
  s.busy=true
  app.inert=true
  draw()
  setTimeout(()=>{
    app.inert=false
    s.busy=false
    if(s.screen==='bag')lockedUntil=performance.now()+220
    done()
  },420)
}
function transfer(){
  const id=Number(app.dataset.item),src=s.stocks[s.source],dst=s.stocks[1-s.source],q=s.qty
  if(!src[id]||q<1||q>src[id]||(s.source&&s.pending)||used(dst.map((v,i)=>v+(i===id?q:0)))>capacity[1-s.source])return
  commit(()=>{
    src[id]-=q;dst[id]+=q
    s.qty=1
    draw(src[id]?'item'+id:'back')
    feedback(`Đã ${s.source?'lấy':'cất'} ${q} · ${catalog[id][1]} · Túi ${s.stocks[0][id]} / Kho ${s.stocks[1][id]}`)
  })
}
function decide(keep){
  if(!s.pending||keep&&full())return
  s.failed=false
  commit(()=>{
    if(keep)s.stocks[0][9]++
    s.pending=false
    resume()
    feedback(keep?'Đã giữ cá hồi vân.':'Đã thả cá về hồ.')
  })
}
function perform(id){
  if(id==='water')s.water=Math.min(100,s.water+40)
  if(id==='feed')s.fed=true
  if(s.screen==='action')leave()
  feedback(id==='water'?'Đã tưới · Ẩm '+s.water+'%':id==='feed'?'Đã bón phân.':'Dâu tây · Đang lớn · Ẩm '+s.water+'%')
}
function act(id){
  if(s.busy||(performance.now()<lockedUntil&&id==='transfer')||el(id)?.disabled)return
  if(s.dialog){
    if(id==='cancel')return leave()
    if(id!=='yes')return
    const key=s.dialog
    s.dialog=''
    if(key==='release')return decide(false)
    if(key==='audioTest'){draw(key);return feedback('Đã thử phát lại · Mô phỏng')}
    if(s.screen==='kit'){draw(key);return feedback('Đã xác nhận bản mẫu.')}
    return commit(()=>{s.menu='save';resume();feedback('Đã mở nông trại mẫu.')})
  }
  if(id==='back')return leave()
  if(id==='lift'){s.lifted=true;return draw('place','turn')}
  if(id==='rotate'){s.angle=(s.angle+90)%360;return draw('rotate','turn')}
  if(id==='pet'||id==='place'){leave();return feedback(id==='pet'?'Mè rúc vào tay bạn.':'Đã đặt khay hoa.')}
  if(id==='home'){s.screen='menu';s.stack=[];return draw('resume','return')}
  if(id==='resume'){const first=s.screen==='menu';resume();if(first&&s.prefs.tutorial)feedback('Kéo để nhìn · E để dùng · Q để chọn');return}
  if(Object.hasOwn(dialogCopy,id)){s.dialog=id;return draw('cancel','dialog')}
  if(Object.hasOwn(views,id)){
    if(id==='bag'){s.source=0;s.filter=0;s.selected=0;s.qty=s.pending&&full()?s.stocks[0][0]:1}
    return go(id)
  }
  if(id==='transfer')return transfer()
  if(id==='keep')return decide(true)
  if(['water','feed','inspect'].includes(id))return perform(id)
  if(id==='act'||id==='touch'){
    if(s.slot===2 && s.seed===8 && s.fed)return feedback('Đã bón phân cho cây này.')
    if(s.slot===3)return perform('water')
    if(s.slot===2&&s.seed===8&&!s.fed)return perform('feed')
    if(s.slot===0)return perform('inspect')
    return feedback(['','Đất đã xới.','Luống đã có cây.','','Quả chưa chín.','Cần đứng bên hồ để câu.'][s.slot])
  }
  if(id==='equip'){s.slot=2;s.seed=[0,1,8][Number(app.dataset.item)-5];resume();return feedback('Đã chọn '+supplies[s.seed])}
  if(id==='tip'){const tip=app.querySelector('[role=tooltip]');tip.hidden=!tip.hidden;return}
  if(id==='manual'||id==='export'||id==='notice'||id==='demo')return feedback('Đã hoàn tất · Mô phỏng')
  const n=Number(id.slice(-1))
  if(id.startsWith('slot')){s.slot=n;s.picking=n===2&&!s.picking}
  if(id.startsWith('seed')){s.seed=n;s.picking=false}
  if(id.startsWith('source')){s.source=n;s.filter=0;s.qty=1}
  if(id.startsWith('filter')){s.filter=n;s.qty=1}
  if(id.startsWith('item')){s.selected=n;s.qty=1}
  if(id==='less')s.qty--
  if(id==='plus')s.qty++
  if(id==='max')s.qty=s.stocks[s.source][Number(app.dataset.item)]
  if(id.startsWith('tab'))s.tab=n
  if(id.startsWith('move'))s.moves[n]=!s.moves[n]
  if(id.startsWith('page')){s.page=n;s.entry=0}
  if(id.startsWith('entry'))s.entry=n
  if(id==='sample')s.kit=!s.kit
  if(id==='expand')s.style='list'
  if(Object.hasOwn(s.prefs,id))s.prefs[id]=!s.prefs[id]
  const target=id.startsWith('seed')?'slot2':id==='expand'?'water':id==='less'&&s.qty===1?'plus':id==='plus'&&s.qty===s.stocks[s.source][Number(app.dataset.item)]?'less':id
  draw(target,/^(tab|source|page|filter|entry|expand)/.test(id)?'turn':'')
  if(id.startsWith('seed'))feedback('Đã chọn '+supplies[n])
}
app.addEventListener('click',e=>{
  const control=e.target.closest('[data-act]')
  if(control && (e.detail<2 || ['plus','less'].includes(control.dataset.act)))act(control.dataset.act)
})
app.addEventListener('input',e=>{
  const id=e.target.dataset.field
  if(id==='mode')s.mode=Number(e.target.value)
  else if(id==='checked')s.checked=e.target.checked
  else if(id in s.prefs)s.prefs[id]=Number(e.target.value)
  if(e.target.type==='range'){e.target.previousElementSibling.value=e.target.value;sync()}
  else draw(id)
})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&e.shiftKey&&parent!==window){
    e.preventDefault()
    parent.postMessage({kind:'sl-focus'},'*')
    return
  }
  if(e.ctrlKey||e.metaKey||e.altKey||s.busy)return
  if(e.repeat&&['Enter',' ','Escape'].includes(e.key)){e.preventDefault();return}
  if(e.key==='Escape'){e.preventDefault();return leave()}
  if(e.key==='Tab' && (s.dialog||s.screen!=='hud')){
    const nodes=[...(app.querySelector('.veil')||app).querySelectorAll('button:enabled,input,select,summary')].filter(x=>x.offsetWidth)
    if(!nodes.length)return
    const first=nodes[0],last=nodes.at(-1)
    if(!nodes.includes(document.activeElement)||document.activeElement===(e.shiftKey?first:last)){
      e.preventDefault();(e.shiftKey?last:first).focus()
    }
  }
  if(s.dialog||e.repeat||e.target.matches('select,input'))return
  const k=e.key.toLowerCase()
  if(s.screen==='action'&&k==='e'){
    e.preventDefault()
    return act(s.subject==='hen'?'pet':s.subject==='flowers'?s.lifted?'place':'lift':'water')
  }
  if(s.screen==='hud'){
    const id={i:'bag',j:'journal',e:'act',q:'action'}[k]||(/^[1-6]$/.test(k)?'slot'+(Number(k)-1):'')
    if(id){e.preventDefault();act(id)}
  }else if(s.screen==='bag'&&k==='i')leave()
})
os.addEventListener('change',motion)
window.addEventListener('message',e=>{
  if(e.source!==parent||parent===window||(!window.fixtureQuery&&e.origin!==location.origin))return
  if(e.data?.kind==='sl-motion'){animations=e.data.value;motion()}
  if(e.data?.kind==='sl-back'&&!s.busy)leave()
  if(e.data?.kind==='sl-sync'&&e.data.state && Object.hasOwn(views,e.data.state.screen)){
    s=e.data.state
    app.inert=s.busy
    draw('','',false)
    notice(e.data.message)
  }
})
draw('','open',false)

