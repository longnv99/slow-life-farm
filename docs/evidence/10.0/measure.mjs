// Derive a conservative footprint from the recorded rectangles. Ignore the hidden cast action.
import {readFileSync,writeFileSync} from 'node:fs'
const read=id=>JSON.parse(readFileSync('docs/evidence/10.0/measurements/'+id+'.json'))
const masks={}
for(const file of ['desk','touch','phone','lake','home','animals','garden']){
 const d=read(file)
 for(const [name,v] of Object.entries(d.layout)){
  if(v.panel)continue
  const rects=v.masks.filter(r=>!(name.endsWith('-float')&&r.name==='Quăng cần'))
  const hit=(x,y)=>rects.some(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)
  const target=d.events.find(e=>e.label.startsWith('float')&&e.extra&&e.extra[0]===v.width/2)?.extra
  const cx=v.width/2,cy=v.height/2
  let covered=0,center=0,box=0
  for(let x=2;x<v.width;x+=4)for(let y=2;y<v.height;y+=4){
   if(!hit(x,y))continue
   covered++
   if(Math.abs(x-cx)<22&&Math.abs(y-cy)<22)center++
   if(target&&Math.abs(x-target[0])<12&&Math.abs(y-target[1])<12)box++
  }
  masks[name]={pct:+(covered*1600/(v.width*v.height)).toFixed(2),centerPx:center*16,...(name.endsWith('-float')?{target,boxPx:box*16}:{})}
 }
}
function lum(hex){
 return hex.match(/../g).reduce((s,c,i)=>{
  const v=parseInt(c,16)/255
  return s+[.2126,.7152,.0722][i]*(v<=.04045?v/12.92:((v+.055)/1.055)**2.4)
 },0)
}
const contrast={}
for(const pair of ['23433a f5f1e8','ffffff 254e40','edb263 f5f1e8','edb263 254e40','314d42 f7e7ba','ffe4ad 854417','fff9e8 244b40','234333 fae9c0']){
 const [a,b]=pair.split(' ').map(lum)
 contrast[pair]=+((Math.max(a,b)+.05)/(Math.min(a,b)+.05)).toFixed(2)
}
writeFileSync('docs/evidence/10.0/measurements/derived.json',JSON.stringify({contrast,masks},null,1))
