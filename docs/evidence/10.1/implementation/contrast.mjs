/* global structuredClone, document, NodeFilter, getComputedStyle, console */
import {open,close,fixture} from '../../09.9/studio.mjs'
import {writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const {PNG}=createRequire(import.meta.url)('../../../../node_modules/playwright-core/lib/utilsBundle.js')
const lum=rgb=>rgb.map(c=>c/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)
const rgb=(img,x,y)=>Array.from(img.data.subarray((y*img.width+x)*4,(y*img.width+x)*4+3))
const delta=(a,b)=>Math.max(...a.map((k,i)=>Math.abs(k-b[i])))
const report={focus:contrast([16,43,25],[255,249,223]),slider:contrast([40,63,38],[255,244,219]),results:{}}
const farm=structuredClone(fixture)
farm.inventory.strawberry=12
try{
 const {page:p,read,aim,porch,key,change,errors}=await open('V2','low',{farm})
 const snap=async()=>PNG.sync.read(await p.screenshot())
 await porch();await aim(0,-.105)
 for(const [axis,target] of [['z',-5],['x',17.1],['z',-3.53]]){
  const delta=target-(await read()).eye[axis]
  await key(axis==='x'?'d':delta>0?'s':'w',Math.round(Math.abs(delta)*60/2.65)+1,16)
 }
 await p.addStyleTag({content:'.no-type dialog *{-webkit-text-fill-color:transparent!important;text-shadow:none!important}'})
 for(const sky of ['day','night','rain','solid']){
   const info=report.results[sky]={}
   if(sky==='solid')await p.evaluate(()=>document.documentElement.dataset.glass='solid')
   else await change(sky)
   await aim(Math.atan2(.19,-1.53),-.79,1615,true)
   for(const screen of ['pause','bag','uproot','save']){
     const click=name=>p.getByRole('button',{name,exact:true}).click({timeout:5000})
     if(screen==='uproot')await click('Nhổ cây')
     else await p.keyboard.press(screen==='bag'?'i':'Escape')
     if(screen==='save'){await click('Lưu & khôi phục');await click('Tạo nông trại mới')}
     if(screen==='bag')await click('Dâu tây')
     const regions=await p.evaluate(async()=>{
       await document.fonts.ready
       const text=[],walk=document.createTreeWalker(document.querySelector('dialog[open]'),NodeFilter.SHOW_TEXT)
       while(walk.nextNode()){
         const node=walk.currentNode,el=node.parentElement
         if(!node.data.trim()||el.closest('option,svg'))continue
         const r=document.createRange()
         r.selectNodeContents(node)
         const style=getComputedStyle(el)
         const big=parseFloat(style.fontSize)>=(+style.fontWeight>=700?18.667:24)
         for(const rect of r.getClientRects())text.push({label:node.data.trim(),box:rect.toJSON(),color:style.color.match(/\d+/g).map(Number),big})
       }
       return text
     })
     const original=await snap()
     await p.evaluate(()=>document.body.classList.add('no-type'))
     const glass=await snap()
     const row=info[screen]={}
     function low(key,label,ratio){
       if(!row[key]||row[key].ratio>ratio)row[key]={label,ratio}
     }
     for(const {label,box,color,big} of regions){
       for(let y=Math.max(0,Math.floor(box.top));y<Math.min(768,box.bottom);y++)for(let x=Math.max(0,Math.floor(box.left));x<Math.min(1366,box.right);x++){
         const before=rgb(original,x,y),under=rgb(glass,x,y)
         if(delta(before,under)<24||delta(before,color)>18)continue
         low(big?'large':'normal',label,contrast(color,under))
       }
     }
     console.log(sky,screen,row)
     await p.evaluate(()=>document.body.classList.remove('no-type'))
     if(screen==='save')await click('Hủy')
     await p.keyboard.press('Escape')
     writeFileSync('test-results/cozy/contrast.json',JSON.stringify({...report,errors},null,1))
   }
 }
}finally{await close()}
