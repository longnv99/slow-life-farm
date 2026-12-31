// Render inventory and journal portraits from the actual game meshes. Reuse
// the raw atlas pixels to avoid applying WebP compression twice.
import {Buffer} from 'node:buffer'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createServer} from 'vite'
import {Vector3, Euler} from 'three'
import {forms, data} from './scales.mjs'

const server=await createServer({configFile:false,server:{middlewareMode:true,hmr:false},appType:'custom'})
const [{anatomy},{sculpt}]=await Promise.all([
 server.ssrLoadModule('/src/render/aquatics/anatomy.ts'),
 server.ssrLoadModule('/src/render/aquatics/sculpt.ts')
]).finally(()=>server.close())
const models=Uint8Array.from(readFileSync('src/render/aquatics/sculpt.bin')).buffer

// Orthographic rasterization with a depth buffer, three samples per axis.
const W=160,H=144,S=3, bytes=Buffer.alloc(W*H*4*forms.length),Z=Array(W*H*S*S).fill(-100000),tile=Buffer.alloc(W*H*4*S*S)
const rgba=(x,y)=>4*(x+y*W*S)
const {min,max,round,floor,pow}=Math
for(let f=0;f<forms.length;f++){
 const mesh=sculpt(models,forms[f],false) ?? anatomy(forms[f],false)
 const A=mesh.attributes,ray=forms[f].startsWith('28'),euler=new Euler(ray?1.28:.05,.14,.065)
 const pl=mesh.attributes.position
 const ps=Array.from({length:pl.count},(_,i)=>{
   const p=new Vector3().fromBufferAttribute(pl,i).applyEuler(euler)
   const n=new Vector3().fromBufferAttribute(A.normal,i).applyEuler(euler)
   const c=new Vector3().fromBufferAttribute(A.color,i)
   return {x:p.x,y:-p.y,z:p.z, c:c.toArray().map(k=>pow(k,.454545454545)),n:n.toArray(), u:A.uv.getX(i),v:1-A.uv.getY(i)}
 })
 const extent=(k)=>[Math.min(...ps.map(p=>p[k])),Math.max(...ps.map(p=>p[k]))]
 const [l,r]=extent('x'),[t,b]=extent('y')
 const scale=S*Math.min((W-9)/(r-l),(H-9)/(b-t))
 for(const p of ps){p.x=(p.x-(l+r)*.5)*scale+W*S*.5;p.y=(p.y-(t+b)*.5)*scale+H*S*.5}
 tile.fill(0);Z.fill(-100000)
 for(let k=0;k<mesh.index.count;k+=3){
   const [p,q,r]=[0,1,2].map(i=>ps[mesh.index.getX(i+k)])
   const det=(q.y-r.y)*(p.x-r.x)+(r.x-q.x)*(p.y-r.y)
   if(!det)continue
   const x0=floor(min(p.x,q.x,r.x)),x1=Math.ceil(max(p.x,q.x,r.x))
   const y0=floor(min(p.y,q.y,r.y)),y1=Math.ceil(max(p.y,q.y,r.y))
   for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++){
    const a=((q.y-r.y)*(x-r.x)+(r.x-q.x)*(y-r.y))/det
    const b=((r.y-p.y)*(x-r.x)+(p.x-r.x)*(y-r.y))/det
    const c=1-a-b
    if(a<0||b<0||c<0)continue
    const z=a*p.z+b*q.z+c*r.z
    const i=x+y*W*S
    if(z<Z[i])continue
    Z[i]=z
    const u=a*p.u+b*q.u+c*r.u,v=a*p.v+b*q.v+c*r.v
    const nx=a*p.n[0]+b*q.n[0]+c*r.n[0],ny=a*p.n[1]+b*q.n[1]+c*r.n[1],nz=a*p.n[2]+b*q.n[2]+c*r.n[2]
    const bright=.82+.25*max(0,.72*ny+.6*Math.abs(nz)-.21*nx)
    const gloss=48*pow(max(0,.51*ny+.845*Math.abs(nz)-.15*nx),13)
    for(let j=0;j<3;j++){
      const col=(a*p.c[j]+b*q.c[j]+c*r.c[j])*(u<0?255:data[(floor(u*1880)+floor(v*1008)*1880)*3+j])
      tile[i*4+j]=min(255,round(col*bright+gloss*(u<0?.18:1)))
    }
    tile[i*4+3]=255
   }
 }
 for(let x=0;x<W;x++)for(let y=0;y<H;y++){
   const off=((floor(f/10)*H+y)*W*10+(f%10)*W+x)*4
   const c=[0,0,0];let n=0
   for(let i=0;i<S;i++)for(let j=0;j<S;j++){
     const a=rgba(x*S+i,y*S+j)
     if(tile[a+3]===0)continue
     for(let k=0;k<3;k++)c[k]+=tile[a+k]
     n++
   }
   for(let k=0;k<3;k++)bytes[off+k]=round(c[k]/max(1,n))
   bytes[off+3]=round(255*n/S/S)
 }
}
execFileSync('convert',['-size',W*10+'x'+H*9,'-depth','8','rgba:-','-quality','88','src/render/aquatics/portraits.webp'],{input:bytes})
