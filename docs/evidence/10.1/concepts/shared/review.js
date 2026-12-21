'use strict'
const by=id=>document.getElementById(id)
const themes={A:'Forest Whisper',B:'Lakeside Journal',C:'Mist & Timber'}
const notes={
 A:'Tìm nhanh hành động chính, dễ đọc trên màn nhỏ. Bản sắc thủ công nhẹ nhất.',
 B:'Minh họa và giấy khâu gắn với căn nhà. Sổ mở hai trang cần thêm chiều ngang.',
 C:'Khung tối làm nổi cảnh đêm. Cần kiểm độ đọc trên vùng trời sáng và màn hình yếu.'
}
const labels={menu:'01 · Menu chính',hud:'02 · Trong vườn',pause:'03 · Tạm dừng',bag:'04 · Túi đồ và kho',action:'05 · Hành động',settings:'06 · Cài đặt',fish:'07 · Kết quả câu cá',journal:'08 · Nhật ký',kit:'Thư viện UI'}
const examples={
 menu:{save:'Có bản lưu',none:'Chưa có bản lưu',loading:'Đang tải',broken:'Cần phục hồi'},
 hud:{default:'Đang tưới',seed:'Chọn vật tư'},
 bag:{default:'Có đồ',empty:'Túi trống',full:'Túi đầy'},
 action:{list:'Danh sách',prompt:'Gợi ý trực tiếp',radial:'Vòng tròn',hen:'Gà Mè · 08:00',flowers:'Khay hoa · 10:00'},
 settings:{default:'Chuyển động',controls:'Điều khiển'},
 fish:{default:'Còn chỗ',full:'Túi đầy',saving:'Đang lưu',error:'Lưu thất bại',confirm:'Xác nhận thả'},
 journal:{default:'Cây trồng',cook:'Công thức'}
}
const mobile=matchMedia('(max-width:940px),(max-height:600px)')
const opt=(id,dict)=>by(id).replaceChildren(...Object.entries(dict).map(([k,label])=>new Option(label,k)))
const on=id=>by(id).getAttribute('aria-pressed')==='true'
const press=(el,value)=>el.setAttribute('aria-pressed',value)
const frames=()=>[...by('wall').querySelectorAll('iframe')]
let active='A',saved=null
function resize(){
  for(const frame of frames()){
    const box=frame.parentElement,space=box.parentElement
    const width=space.clientWidth,height=space.clientHeight
    const scale=on('pixel')?1:Math.min(width/frame.width,height/frame.height)
    frame.style.transform='scale('+scale+')'
    const w=frame.width*scale,h=frame.height*scale
    Object.assign(box.style,{width:w+'px',height:h+'px',left:Math.max(0,(width-w)/2)+'px',top:Math.max(0,(height-h)/2)+'px'})
  }
}
const observer=new ResizeObserver(resize)
function show(reset=true){
  if(reset||saved?.state.busy)saved=null
  by('sky').disabled=['hen','flowers'].includes(by('state').value)
  const keys=(!mobile.matches&&by('compare').value)||active
  for(const b of by('themes').children)press(b,keys.includes(b.value))
  by('notes').innerHTML=keys.length===1?`<b>${themes[keys]}</b>${notes[keys]}`:'Thao tác trên một mẫu để đối chiếu cùng trạng thái. Chọn A, B hoặc C để xem riêng.'
  const [w,h]=by('size').value.split('×')
  const query=new URLSearchParams({screen:by('screen').value,state:by('state').value,sky:by('sky').value,motion:on('motion')?'on':'off'})
  observer.disconnect()
  by('wall').replaceChildren()
  for(const key of keys){
    const article=document.createElement('article')
    article.innerHTML=(keys.length>1?`<strong>${key}　${themes[key]}</strong>`:'')+'<div class="space"><div class="fit"></div></div>'
    const frame=document.createElement('iframe')
    frame.title=themes[key]
    frame.width=w
    frame.height=h
    frame.addEventListener('load',()=>{if(saved)frame.contentWindow.postMessage(saved,'*')})
    if(window.offline)frame.srcdoc=window.offline(key,query.toString())
    else frame.src='concept-'+key.toLowerCase()+'/index.html?'+query
    article.querySelector('.fit').append(frame)
    by('wall').append(article)
    observer.observe(article.querySelector('.space'))
  }
  resize()
}
function screenChanged(){
  opt('state',examples[by('screen').value]||{default:'Mặc định'})
  show()
}
function single(k){active=k;by('compare').value='';show(false)}
function options(value){
  document.body.classList.toggle('options',value)
  by('options').setAttribute('aria-expanded',value)
}
for(const [key,title] of Object.entries(themes)){
  const b=document.createElement('button')
  b.innerHTML=`<b>${key}</b><span>${title}</span>`
  b.value=key
  b.setAttribute('aria-label',title)
  b.onclick=()=>single(key)
  by('themes').append(b)
}
by('screen').onchange=screenChanged
by('compare').onchange=()=>show(false)
by('state').onchange=()=>show()
by('sky').onchange=by('size').onchange=()=>show(false)
by('reset').onclick=()=>show()
by('kit').onclick=()=>{by('screen').value='kit';screenChanged()}
by('pixel').onclick=()=>{press(by('pixel'),!on('pixel'));resize()}
by('motion').onclick=()=>{
  press(by('motion'),!on('motion'))
  for(const f of frames())f.contentWindow.postMessage({kind:'sl-motion',value:on('motion')},'*')
}
const cinema=v=>{
  options(false)
  document.body.classList.toggle('cinema',v)
  by('options').textContent=v?'Thu nhỏ':'Tùy chọn'
  resize()
}
by('full').onclick=async()=>{
  cinema(true)
  try{await document.documentElement.requestFullscreen()}catch{/* CSS fallback */}
}
function shrink(){
  if(document.fullscreenElement)document.exitFullscreen()
  cinema(false)
}
by('options').onclick=()=>document.body.classList.contains('cinema')?shrink():options(!document.body.classList.contains('options'))
document.onfullscreenchange=()=>cinema(!!document.fullscreenElement)
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(document.body.classList.contains('cinema'))shrink()
    else if(document.body.classList.contains('options'))options(false)
    else frames()[0]?.contentWindow.postMessage({kind:'sl-back'},'*')
  }
})
window.addEventListener('message',event=>{
  if(!frames().some(f=>f.contentWindow===event.source))return
  if(event.data?.kind==='sl-focus'){
    shrink()
    by('themes').querySelector('button[aria-pressed=true]').focus()
    return
  }
  if(event.data?.kind!=='sl-view')return
  saved={...event.data,kind:'sl-sync'}
  for(const f of frames())if(f.contentWindow!==event.source)f.contentWindow.postMessage(saved,'*')
})
mobile.addEventListener('change',()=>show(false))
opt('screen',labels)
if(mobile.matches)by('size').value=innerHeight>innerWidth?'390×844':'667×375'
screenChanged()
