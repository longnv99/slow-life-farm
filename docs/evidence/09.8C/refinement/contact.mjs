/* global process,console */
import {createServer} from 'vite'
import {Vector3} from 'three'
import {writeFileSync} from 'node:fs'
const root=process.argv[2]==='B'?'/test-results/7e9d76d':''
const vite=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
const load=path=>vite.ssrLoadModule(root+'/src/'+path+'.ts')
const {hands}=await load('render/hands')
const {furniture}=await load('render/fixtures')
const {Wake}=await load('world/wake')
const {FarmSession}=await load('farm/session')
const {land}=await load('world/layout')
const rig=hands(),room=furniture(),g=room.group.getObjectByName('bed quilt').geometry
const pos=g.getAttribute('position')
function grid(){
 const cells=new Map(),key=(x,z)=>1000*x+z
 const point=i=>new Vector3().fromBufferAttribute(pos,g.index?g.index.getX(i):i)
 for(let i=0;i<(g.index?.count??pos.count);i+=3){
  const a=point(i),b=point(i+1),c=point(i+2)
  const bottom=k=>Math.floor(25*Math.min(a[k],b[k],c[k]))
  const top=k=>Math.floor(25*Math.max(a[k],b[k],c[k]))
  for(let x=bottom('x');x<=top('x');x++)for(let z=bottom('z');z<=top('z');z++){
   const n=key(x,z)
   if(!cells.has(n))cells.set(n,[])
   cells.get(n).push([a,b,c])
  }
 }
 return mesh=>{
 const attr=mesh.geometry.getAttribute('position'),p=new Vector3()
 let gap=Infinity,at
 for(let i=0;i<attr.count;i++){
  p.fromBufferAttribute(attr,i).applyMatrix4(mesh.matrixWorld)
  const list=cells.get(key(Math.floor(p.x*25),Math.floor(p.z*25)))
  if(!list)continue
  for(const [a,b,c] of list){
   const d=(b.x-a.x)*(c.z-a.z)-(c.x-a.x)*(b.z-a.z)
   if(Math.abs(d)<1e-12)continue
   const u=((p.x-a.x)*(c.z-a.z)-(c.x-a.x)*(p.z-a.z))/d
   const v=((b.x-a.x)*(p.z-a.z)-(p.x-a.x)*(b.z-a.z))/d
   if(u<0||v<0||u+v>1)continue
   const dy=p.y-land.level-(a.y+u*(b.y-a.y)+v*(c.y-a.y))
   if(dy<gap){gap=dy;at=p.toArray()}
  }
 }
 return {gap,at,n:attr.count}
 }
}
const trace=[]
for(let i=163;i<350;i++){
 const t=i/100
 room.drape(t,true);rig.uncover(t);rig.group.updateMatrixWorld()
 const test=grid()
 for(const side of ['left','right']){
 const r=rig[side]
 trace.push({t,side,hand:test(r.hand),arm:test(r.arm),sleeve:test(r.sleeve),upper:r.elbow.distanceTo(r.shoulder),lower:r.elbow.distanceTo(r.arm.position)})
 }
}
const s=new FarmSession(()=>{}),w=new Wake()
s.status='ready'
w.advance(s,0,true,false)
const eye=t=>{w.elapsed=t;const e=w.view(70);return [e.x,e.y,e.z,e.yaw,e.pitch]}
const h=.0001,diff=(a,b)=>a.map((x,i)=>(x-b[i])/h)
const v=t=>diff(eye(t+h),eye(t)),a=t=>diff(v(t+h),v(t))
const at=t=>({t,eye:eye(t),v:v(t),a:a(t)})
const joints=[0,1.04,1.45,2.69,2.72,3.42,3.82,3.90,4.08,4.21,4.95,.48,.55,1.09,1.64,1.71,2.31,2.43,2.73,2.76,2.85,2.89,3.77,3.8,3.91,4.04,4.11,4.14,4.89,4.98,5]
const bounds=joints.map(t=>[at(t-.001),at(t),at(t+.001)])
const peaks={}
for(const hz of [15,24,30,60,120]){
 const frames=Array.from({length:5*hz+1},(_,i)=>at(i/hz))
 peaks[hz]=['v','a'].flatMap(k=>[[0,3],[3,5]].map(([a,b])=>Math.max(...frames.map(f=>Math.hypot(...f[k].slice(a,b))))))
}
writeFileSync('test-results/contact-'+process.argv[2]+'.json',JSON.stringify({trace,bounds,peaks}))
console.log(peaks)
await vite.close()
