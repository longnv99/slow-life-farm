import { BufferGeometry, Color, Float32BufferAttribute, Vector3, type Texture, type Group } from 'three'

export type Plant = (add:(name:string, patch:Patch, range:number, atlas?:Texture)=>void, low:boolean)=>void
const seasons = { always:0, cherry:1, spring:2, jacaranda:2, summer:3, autumn:4 }
type Paint = string | Color

export type Nectar = { at:Vector3; flex:number; season:number }
export const nectar = new WeakMap<Group,Nectar[]>()

// One indexed mesh per bed. Only the corolla folds into its own attachment
// point between seasons, leaving the calyx, foliage and woody stems intact.
export class Patch {
  readonly perches:Nectar[]=[]
  private positions:number[]=[]
  private colors:number[]=[]
  private indices:number[]=[]
  private pivots:number[]=[]
  private traits:number[]=[]
  private uv:number[]=[]
  private anchor = new Vector3()
  private pigment = new Color()
  private season = -1
  private phase = -1
  private shift = 0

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
    const c=this.pigment.set(color)
    this.positions.push(pos.x,pos.y,pos.z)
    this.colors.push(c.r,c.g,c.b)
    this.pivots.push(this.anchor.x,this.anchor.y,this.anchor.z)
    this.traits.push(flex,this.season,this.shift,this.phase)
    this.uv.push(u,v)
    return this.positions.length/3-1
  }
  tri(a:number,b:number,c:number) { this.indices.push(a,b,c) }
  quad(a:number,b:number,c:number,d:number) { this.indices.push(a,b,c,a,c,d) }

  stem(from:Vector3,to:Vector3,radius:number,color:Paint,start=0,end=0,sides=4) {
    const axis=to.clone().sub(from).normalize()
    const side=new Vector3(0,0,1)
    if(Math.abs(axis.z)>.9) side.set(1,0,0)
    side.cross(axis).normalize().multiplyScalar(radius)
    const first=this.positions.length/3
    for(let i=0;i<sides;i++) {
      const d=side.clone().applyAxisAngle(axis,i*Math.PI*2/sides)
      const k=this.vertex(from.clone().add(d),color,start)
      this.vertex(to.clone().add(d),color,end)
      const next=first+(i+1)%sides*2
      this.quad(k,next,next+1,k+1)
    }
  }

  geometry(mapped=false) {
    const g=new BufferGeometry()
    g.setAttribute('position',new Float32BufferAttribute(this.positions,3))
    g.setAttribute('color',new Float32BufferAttribute(this.colors,3))
    g.setAttribute('pivot',new Float32BufferAttribute(this.pivots,3))
    g.setAttribute('traits',new Float32BufferAttribute(this.traits,4))
    if(mapped) g.setAttribute('uv',new Float32BufferAttribute(this.uv,2))
    g.setIndex(this.indices)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
  }
}
