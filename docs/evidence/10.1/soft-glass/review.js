'use strict'
const lab=document.querySelector('#lab'),form=document.querySelector('#choices'),fields=form.elements
const settingsInURL=Object.fromEntries(new URLSearchParams(location.search))
const review=document.querySelector('#review')

const options=list=>Object.entries(list).map(([k,t])=>`<option value="${k}">${t}</option>`).join('')
const stateOptions=()=>fields.state.innerHTML=options({'':'Mẫu chuẩn',...variants[fields.screen.value]})
fields.screen.innerHTML=options(screens)
fields.screen.onchange=stateOptions
function init(){
 const src=window.frameConfig||settingsInURL
 for(const key of ['screen','state','sky','place','scale','blur','size','fit']){
   if(key==='state')stateOptions()
   if(src[key]&&[...fields[key].options].some(o=>o.value===src[key]))fields[key].value=src[key]
 }
 review.hidden=!!window.frameConfig||'clean' in src
 start()
}
function fitFrame(){
 const frame=document.querySelector('iframe')
 if(!frame)return
 const k=fields.fit.value==='fit'?Math.min(innerWidth/frame.width,innerHeight/frame.height,1):1
 frame.style.transform='scale('+k+')'
 frame.style.left=Math.max(0,(innerWidth-frame.width*k)/2)+'px'
 frame.style.top=Math.max(0,(innerHeight-frame.height*k)/2)+'px'
}
function start(){
 const cfg=Object.fromEntries(new FormData(form))
 document.querySelector('#viewport')?.remove()
 document.body.classList.toggle('framed',!!cfg.size)
 app.inert=!!cfg.size
 if(!cfg.size)return reset(cfg)
 clearTimeout(timer);clearTimeout(notice)
 document.querySelector('#toast').textContent=''
 const viewport=document.createElement('div')
 viewport.id='viewport'
 const f=document.createElement('iframe')
 const [width,height]=cfg.size.split('×')
 f.width=width;f.height=height
 f.title='Slow Life · '+cfg.size
 cfg.size=''
 const doc=document.cloneNode(true)
 doc.querySelector('#app').replaceChildren()
 doc.querySelector('#app').inert=false
 doc.body.className=''
 const inline=doc.createElement('script')
 inline.textContent='window.frameConfig='+JSON.stringify(cfg)
 doc.head.append(inline)
 f.srcdoc='<!doctype html>'+doc.documentElement.outerHTML
 viewport.append(f);document.body.append(viewport)
 fitFrame()
 f.onload=()=>f.focus()
}
function showLab(){
 if(window.frameConfig)return parent.document.querySelector('#review').click()
 if(lab.open)lab.close()
 else lab.showModal()
}
review.onclick=showLab
document.querySelector('#cancelLab').onclick=()=>lab.close()
form.onsubmit=e=>{e.preventDefault();lab.close();review.blur();start()}
addEventListener('resize',fitFrame)
addEventListener('keydown',e=>{
 if(e.key==='F2'){e.preventDefault();showLab()}
})
init()
