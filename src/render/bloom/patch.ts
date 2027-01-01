import { Box3, BufferAttribute, BufferGeometry, Color, DataUtils, Float16BufferAttribute, Sphere, Vector3, type Texture, type Group } from 'three'

export type Plant = (add:(name:string, patch:Patch, range:number, atlas?:Texture)=>void, low:boolean, pending?:Array<()=>void>)=>void
const seasons = { always:0, cherry:1, spring:2, jacaranda:2, summer:3, autumn:4 }
type Paint = string | Color

export type Nectar = { at:Vector3; flex:number; season:number }
export const nectar = new WeakMap<Group,Nectar[]>()

// Only the corolla folds into its own attachment
// point between seasons, leaving the calyx, foliage and woody stems intact.
export class Patch {
  readonly perches:Nectar[]=[]
  private positions:number[]=[]
  private colors:number[]=[]
  private indices:number[]=[]
  private pivots?:number[]
  private traits:number[]=[]
  private uv?:number[]
  private anchor = new Vector3()
  private pigment = new Color()
  private lastColor?:Paint
  private season = -1
  private phase = -1
  private shift = 0
  readonly sphere=new Sphere()
  get count() { return this.positions.length/3 }
  get indexCount() { return this.indices.length }

  bloom(kind:keyof typeof seasons, anchor:Vector3, variation=.5, nectarFlex?:number) {
    this.anchor.copy(anchor)
    this.season=seasons[kind]
    this.shift=variation
    this.phase=-1
    if(nectarFlex!==undefined) this.perches.push({at:anchor.clone(),flex:nectarFlex,season:this.season})
  }
  fall(phase:number) { this.phase=phase }
  green() { this.season=this.phase=-1 }

  vertex(pos:Vector3, color:Paint, flex=0, u=0, v=0) {
    // Repeated CSS colours otherwise run through the parser per vertex.
    const c=this.pigment
    if(typeof color!=='string' || color!==this.lastColor) c.set(color)
    this.lastColor=color
    this.positions.push(pos.x,pos.y,pos.z)
    this.colors.push(c.r,c.g,c.b)
    if(this.season>0) this.pivots??=new Array(this.positions.length-3).fill(0)
    this.pivots?.push(this.anchor.x,this.anchor.y,this.anchor.z)
    this.traits.push(flex,this.season,this.shift,this.phase)
    if(u || v) this.uv??=new Array((this.count-1)*2).fill(0)
    this.uv?.push(u,v)
    return this.positions.length/3-1
  }
  tri(a:number,b:number,c:number) { this.indices.push(a,b,c) }
  quad(a:number,b:number,c:number,d:number) { this.indices.push(a,b,c,a,c,d) }

  stem(from:Vector3,to:Vector3,radius:number,color:Paint,start=0,end=0,sides=4) {
    const axis=to.clone().sub(from).normalize()
    const side=new Vector3(0,0,1)
    if(Math.abs(axis.z)>.9) side.set(1,0,0)
    side.cross(axis).normalize().multiplyScalar(radius)
    const first=this.count, d=new Vector3(), point=new Vector3()
    for(let i=0;i<sides;i++) {
      d.copy(side).applyAxisAngle(axis,i*Math.PI*2/sides)
      const k=this.vertex(point.copy(from).add(d),color,start)
      this.vertex(point.copy(to).add(d),color,end)
      const next=first+(i+1)%sides*2
      this.quad(k,next,next+1,k+1)
    }
  }

  // Bake both adjacent beds directly into the final arrays. Keep world
  // coordinates and atlas edges at full precision. Half floats preserve
  // linear tints above 1, signed plant types and per-flower phases.
  geometry(other?:Patch) {
    const g=new BufferGeometry()
    const count=this.count+(other?.count??0)
    const position=new Float32Array(3*count)
    const pivot=this.pivots || other?.pivots ? new Float32Array(position.length) : position
    const uv=this.uv ? new Float32Array(2*count) : undefined
    const colors=new Float16BufferAttribute(3*count,3)
    const traits=new Float16BufferAttribute(4*count,4)
    const length=this.indexCount+(other?.indexCount??0)
    const indices=count<65535 ? new Uint16Array(length) : new Uint32Array(length)
    const copy=(part:Patch, start:number, index:number)=>{
      position.set(part.positions,start*3)
      if(part.pivots) pivot.set(part.pivots,start*3)
      if(part.uv) uv!.set(part.uv,start*2)
      for(let i=0;i<part.colors.length;i++) colors.array[start*3+i]=DataUtils.toHalfFloat(part.colors[i]!)
      for(let i=0;i<part.traits.length;i++) traits.array[start*4+i]=DataUtils.toHalfFloat(part.traits[i]!)
      for(let i=0;i<part.indexCount;i++) indices[index+i]=part.indices[i]!+start
      const points=position.subarray(start*3,(start+part.count)*3)
      new Box3().setFromArray(points).getCenter(part.sphere.center)
      let r2=0
      const v=new Vector3()
      for(let i=0;i<points.length;i+=3)
        r2=Math.max(r2,v.fromArray(points,i).distanceToSquared(part.sphere.center))
      part.sphere.radius=Math.sqrt(r2)
    }
    copy(this,0,0)
    if(other) copy(other,this.count,this.indexCount)
    g.setAttribute('position',new BufferAttribute(position,3))
    g.setAttribute('pivot',pivot===position ? g.getAttribute('position') : new BufferAttribute(pivot,3))
    g.setAttribute('color',colors)
    g.setAttribute('traits',traits)
    if(uv) g.setAttribute('uv',new BufferAttribute(uv,2))
    g.setIndex(new BufferAttribute(indices,1))
    g.computeVertexNormals()
    const normals=g.getAttribute('normal').array
    const packed=new Int16Array(normals.length)
    for(let i=0;i<packed.length;i++) packed[i]=Math.round(normals[i]!*32767)
    g.setAttribute('normal',new BufferAttribute(packed,3,true))
    return g
  }
}
