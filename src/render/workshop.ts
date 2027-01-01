import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, LatheGeometry, TorusGeometry,
  TubeGeometry, Uint8BufferAttribute, Vector2, Vector3,
} from 'three'
import { bodies, generator } from '../world/layout'
import { arrangement } from './flowers'
import { Millwork } from './timber'
import { Upholstery } from './upholstery'
import { Parts } from './parts'

export const oak = '#a76439', dark = '#5e3827', honey = '#ce8445', flax = '#ffe1ac'
export const brass = '#d79b49', moss = '#898039', blue = '#35547b', cream = '#fff0cf'
export const half = Math.PI/2
export const body = (id:string) => bodies.find(b=>b.id===id)!
export type V = [number,number,number]

// Tag the assembled pieces, before their local transforms and merge. Zero
// means the original finish. The merged draw needs only one byte per vertex.
export const dyeId = { sofa:1, print:2, leaf:3, glaze:4 }
export function tintParts(parts:Parts, first:number, finish:keyof typeof dyeId) {
  for(let i=first;i<parts.pieces.length;i++) parts.pieces[i]!.userData.dye=dyeId[finish]
}

export function dyeMask({pieces}:Parts) {
  const count=pieces.reduce((n,p)=>n+p.getAttribute('position').count,0)
  const mask=new Uint8BufferAttribute(count,1)
  let start=0
  for(const part of pieces) {
    const end=start+part.getAttribute('position').count
    if (part.userData.dye) mask.array.fill(part.userData.dye,start,end)
    start=end
  }
  return mask
}

export class Workshop {
  wood = new Millwork()
  cloth = new Upholstery()
  paint = new Parts()
  metal = new Parts()
  bulbs = new Parts()
  random = generator(988)
  board = this.wood.board.bind(this.wood)

  box(color:string,x:number,y:number,z:number,w:number,h:number,d:number,rx=0,ry=0,rz=0) {
    this.paint.add(new BoxGeometry(),color,x,y,z,w,h,d,rx,ry,rz)
  }

  rod(color:string,x:number,y:number,z:number,r:number,len:number,rx=0,rz=0,foot=r) {
    this.metal.add(new CylinderGeometry(r,foot,len,12),color,x,y,z,1,1,1,rx,0,rz)
  }

  curve(color:string,r:number,points:V[]) {
    const path = new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
    this.metal.add(new TubeGeometry(path,points.length*3,r,6),color,0,0,0,1,1,1)
  }

  ring(color:string,x:number,y:number,z:number,r:number,wire:number,rx=half) {
    this.metal.add(new TorusGeometry(r,wire,4,14),color,x,y,z,1,1,1,rx)
  }

  vase(x:number,y:number,z:number,s=1) {
    const start=this.paint.pieces.length
    this.paint.add(new LatheGeometry([[0,0],[.077,0],[.113,.068],[.12,.14],[.083,.192],
      [.066,.22],[.083,.25],[.071,.25],[.057,.216]].map(p=>new Vector2(...p)),16),cream,x,y,z,s,s,s)
    tintParts(this.paint,start,'glaze')
    this.ring(blue,x,y+.235*s,z,.076*s,.006*s)
    this.paint.pieces.push(arrangement('vase').scale(s,s,s).translate(x,y,z))
    tintParts(this.paint,start+1,'leaf')
  }

  vine(x:number,y:number,z:number,scale=1) {
    const start=this.paint.pieces.length
    this.rod('#ab633b',x,y+.105,z,.143,.21,0,0,.099)
    this.ring('#da8b49',x,y+.19,z,.145,.016)
    for(let i=0;i<4;i++) {
      const dir = Math.cos(2.4*i), drop = scale*(.34+.14*i)
      const dx = x+.163*dir
      this.curve('#5f7132',.006,[[x,y+.19,z],[dx,y+.29,z+.14],[dx,y+.11,z+.29],[dx,y-drop,z+.31]])
      for(let j=0;j<9;j++) {
        const a = i*6+j*2.4, py = y+.23-(drop+.24)*j/10
        const leaf = j<3 ? .097 : .087-.004*j
        this.paint.oval(j%3 ? '#779230' : '#4c7034',dx+leaf*.76*Math.sin(a),py,z+.285+.055*Math.cos(a),
          leaf*.71,leaf,.019,-.21,a*.43,Math.sin(a),6)
      }
    }
    tintParts(this.paint,start,'leaf')
  }

  lamp(x:number,y:number,z:number,r:number) {
    this.rod(brass,x,y+.24,z,.012,.48)
    this.rod('#74482d',x,y+.024,z,r*.56,.048,0,0,r*.66)
    this.bulbs.oval('#ffbb55',x,y+.417,z,.073,.082,.073)
    const shade = new CylinderGeometry(.59,1,1,48,1,true)
    const p = shade.getAttribute('position')
    for(let i=1;i<p.count;i+=2) p.setXYZ(i,p.getX(i)*.935,p.getY(i),p.getZ(i)*.935)
    shade.computeVertexNormals()
    this.bulbs.add(shade,'#ffd588',x,y+.49,z,r,.236,r)
    this.ring(brass,x,y+.372,z,r,.009)
    this.ring(brass,x,y+.608,z,r*.59,.008)
  }
}
