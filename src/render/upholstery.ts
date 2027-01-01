import {
  CatmullRomCurve3, DataTexture, DoubleSide, Group, LinearFilter, LinearMipmapLinearFilter,
  PlaneGeometry, RepeatWrapping, SphereGeometry, TubeGeometry, Vector3,
} from 'three'
import { generator } from '../world/layout'
import { Parts } from './parts'

// Reweave the shared swatch on a finish change only. Repeat every 25 cm
// and filter the individual threads in the mip chain, even on Low.
export function weave(tex:DataTexture, finish:number) {
  const {width:n,data:pixels}=tex.image
  if (!pixels) return
  const random=generator(119)
  for (let y=0;y<n;y++) for (let x=0;x<n;x++) {
    const grain=random(), a=x*Math.PI/8, b=y*Math.PI/8
    let v
    if (finish===1) {
      // Velvet pile, with broad changes of nap.
      v=180+grain*32+18*Math.sin(a*.5+Math.sin(b*.25))+6*Math.cos(2*a+b*.5)
    } else if (finish===2) {
      // Light satin twill. A long float crosses several warp threads.
      v=235+grain*18-((x+2*y)%8===0 ? 21 : 0)
    } else if (finish===3) {
      // A knitted column has two slanting arms with a dark trough between.
      const row=Math.cos(2*b-3*Math.abs(Math.sin(a*.5)))
      v=169+grain*39+24*row+18*Math.cos(a)
    } else {
      const rib=(x+y)%4===0 ? 30 : 0
      const yarn=((x>>2)+(y>>2))%2 ? x : y
      v=219+grain*35-rib-(yarn%4===0 ? 45 : 0)
    }
    const i=(x+n*y)*4
    pixels[i]=pixels[i+1]=pixels[i+2]=v
    pixels[i+3]=255
  }
  tex.needsUpdate=true
}

export function linen() {
  const n=128, tex=new DataTexture(new Uint8Array(n*n*4),n,n)
  weave(tex,0)
  tex.wrapS = tex.wrapT = RepeatWrapping
  tex.generateMipmaps = true
  tex.magFilter = LinearFilter
  tex.minFilter = LinearMipmapLinearFilter
  return tex
}

const power = (value: number, n: number) => Math.sign(value)*Math.abs(value)**n
type Surface = (u: number,v: number) => [number,number,number]

export class Upholstery extends Parts {
  sheet(color: string, cols: number, rows: number, width: number, length: number, drape: Surface) {
    const g = new PlaneGeometry(1,1,cols,rows)
    const p = g.getAttribute('position'), uv = g.getAttribute('uv')
    for (let i=0;i<p.count;i++) {
      const u = uv.getX(i), v = uv.getY(i)
      p.setXYZ(i,...drape(u,v))
      uv.setXY(i,u*width*4,v*length*4)
    }
    g.computeVertexNormals()
    this.add(g,color,0,0,0,1,1,1)
  }

  // A pinched equator, overfilled faces and creases following the seams.
  // Dimensions are full widths. Local +Y is the cushion normal.
  cushion(color:string,x:number,y:number,z:number,w:number,h:number,d:number,
    rx=0,ry=0,rz=0,soft=false) {
    const g = new SphereGeometry(1,32,soft ? 16 : 10)
    const p = g.getAttribute('position'), uv = g.getAttribute('uv')
    const shape = soft ? .43 : .31
    const edge = (a:number) => [power(-Math.cos(a),shape),power(Math.sin(a),shape)] as const
    for (let i=0;i<p.count;i++) {
      const a = uv.getX(i)*Math.PI*2, t = p.getY(i)
      const [u,v] = edge(a)
      const crease = Math.sin(13*a+2*t)*Math.sin(7*a-t)*Math.sin(3*a)
      const gather = soft ? Math.pow(Math.max(0,Math.cos(9*a+Math.sin(a*5)+t)),5) : 0
      const r = (1-t*t)**(soft ? .34 : .17)*(1+(soft ? .042 : .012)*crease-.036*Math.exp(-t*t*75))
      const hollow = soft ? .155*Math.max(0,t)**24 : 0
      const lift = power(t,soft ? .78 : .44)*(1+(crease*.11-gather*.21)*(1-t*t))-hollow
      p.setXYZ(i,u*r*.5,lift*.5,v*r*.5)
      uv.setXY(i,u*r*4*w,v*r*4*d+t*h*2)
    }
    g.computeVertexNormals()
    const normal=g.getAttribute('normal')
    for (let i=0;i<p.count;i++) {
      if (i<33 || i>=p.count-33) normal.setXYZ(i,0,Math.sign(p.getY(i)),0)
    }
    this.add(g,color,x,y,z,w,h,d,rx,ry,rz)
    const points = Array.from({length:40},(_,i)=>{
      const a = i*Math.PI/20
      const [u,v] = edge(a)
      const seam = .484+(soft ? .017 : .005)*Math.sin(13*a)*Math.sin(7*a)*Math.sin(3*a)
      return new Vector3(u*w*seam,0,v*d*seam)
    })
    this.add(new TubeGeometry(new CatmullRomCurve3(points,true),40,.006,4,true),
      color,x,y,z,1,1,1,rx,ry,rz)
  }

  sew(group:Group,map:DataTexture) {
    const m = this.finish(group)
    m.material.map = m.material.bumpMap = map
    m.material.bumpScale = .0018
    m.material.roughness = .96
    m.material.side = DoubleSide
    return m
  }
}
