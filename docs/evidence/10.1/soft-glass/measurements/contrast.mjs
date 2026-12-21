// Match glyph cores to the backdrop rendered with only text paint suppressed.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
const {PNG}=createRequire(import.meta.url)('../../../../../node_modules/playwright-core/lib/utilsBundle.js')
const b=await chromium.launch()
const p=await b.newPage({viewport:{width:1366,height:768}})
const report={browser:b.version(),results:{}}
const lum=rgb=>rgb.map(c=>c/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
const contrast=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)
const rgb=(img,x,y)=>Array.from(img.data.subarray((y*img.width+x)*4,(y*img.width+x)*4+3))
const delta=(a,b)=>Math.max(...a.map((k,i)=>Math.abs(k-b[i])))
const snap=async()=>PNG.sync.read(await p.screenshot())
try{
 await p.goto('http://127.0.0.1:4411/10.1/soft-glass/review.html?clean')
 await p.addStyleTag({content:'.no-type #app *{-webkit-text-fill-color:transparent!important;text-shadow:none!important}'})
 for(const sky of ['day','night','rain']){
   const info=report.results[sky]={}
   for(const screen of ['menu','hud','bag','pause','settings','action']){
     if(process.env.CASES&&!process.env.CASES.split(',').includes(screen))continue
     const regions=await p.evaluate(async cfg=>{
       document.body.classList.remove('no-type')
       reset(cfg)
       const bg=getComputedStyle(document.querySelector('#world')).backgroundImage
       const img=new Image();img.src=bg.slice(5,-2);await img.decode()
       await document.fonts.ready
       const text=[],walk=document.createTreeWalker(app,NodeFilter.SHOW_TEXT)
       while(walk.nextNode()){
         const node=walk.currentNode,el=node.parentElement
         if(!node.data.trim()||el.closest('.logo,option,svg'))continue
         const r=document.createRange()
         r.selectNodeContents(node)
         const style=getComputedStyle(el)
         const big=parseFloat(style.fontSize)>=(+style.fontWeight>=700?18.667:24)
         for(const rect of r.getClientRects())text.push({label:node.data.trim(),box:rect.toJSON(),color:style.color.match(/\d+/g).map(Number),big})
       }
       return text
     },{screen,sky})
     const original=await snap()
     await p.evaluate(()=>document.body.classList.add('no-type'))
     const glass=await snap()
     const row=info[screen]={}
     function low(key,label,ratio){
       if(!row[key]||row[key].ratio>ratio)row[key]={label,ratio}
     }
     for(const {label,box,color,big} of regions){
       let n=0
       for(let y=Math.max(0,Math.floor(box.top));y<Math.min(768,box.bottom);y++)for(let x=Math.max(0,Math.floor(box.left));x<Math.min(1366,box.right);x++){
         const before=rgb(original,x,y),under=rgb(glass,x,y)
         if(delta(before,under)<24||delta(before,color)>18)continue
         n++
         low(big?'large':'normal',label,contrast(color,under))
       }
       if(!n)(row.unmeasured??=[]).push(label)
     }
     if(screen==='settings'){
       const box=await p.locator('.switch').first().boundingBox()
       const rail=rgb(original,Math.round(box.x+box.width*.27),Math.round(box.y+box.height*.5))
       const knob=rgb(original,Math.round(box.x+box.width*.74),Math.round(box.y+box.height*.5))
       low('component','switch',contrast(rail,knob))
     }
     if(screen==='hud'){
       const box=await p.locator('.mark.pause').boundingBox()
       const bar=rgb(original,Math.round(box.x+box.width*7/24),Math.round(box.y+box.height/2))
       low('component','pause',contrast(bar,rgb(original,Math.round(box.x+box.width/2),Math.round(box.y+box.height/2))))
     }
     if(screen==='menu'){
       await p.keyboard.press('Tab')
       const box=await p.locator(':focus-visible').boundingBox()
       const shot=await snap(),x=Math.round(box.x+box.width*.6),y=Math.floor(box.y)
       low('focus','outline / rim',contrast(rgb(shot,x,y-4),rgb(shot,x,y-1)))
     }
   }
 }
}finally{await b.close()}
writeFileSync(process.argv[2]||'measurements/contrast.json',JSON.stringify(report,(_,v)=>typeof v==='number'?+v.toFixed(3):v,2)+'\n')
for(const [sky,group] of Object.entries(report.results))for(const [screen,row] of Object.entries(group)){
 for(const [key,value] of Object.entries(row))if(key==='unmeasured'||value.ratio<(key==='normal'?4.5:3))console.log(sky,screen,key,value)
}
