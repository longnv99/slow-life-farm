import { DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial,
  PlaneGeometry, SRGBColorSpace, type Group } from 'three'
import { body, brass, flax, half, honey, oak, tintParts, type Workshop } from './workshop'

// Weave the motifs once into a mipmapped swatch. Bake shallow contact
// under the three seats and table legs into the same texels.
function kilim(group:Group,a:Workshop) {
  const size=256, bytes=new Uint8Array(size*size*4)
  const legs=[body('fireside'),body('coffee-table'),body('sofa')]
  const ink=[59,53,54], wool=[219,166,102], madder=[149,66,40], olive=[114,95,59]
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const edge=Math.min(i,j,size-1-i,size-1-j)
    const u=Math.abs(i%32-15.5), v=Math.abs(j%32-15.5)
    const ring=u+v
    const flower=Math.min(u,v)<2 || Math.abs(u-v)<1.4
    const color=edge<2 || edge===6 || edge===19 || edge===21 ? wool
      : edge<5 || edge===17 ? madder
      : edge<17 ? (Math.abs((Math.max(Math.abs(i-128),Math.abs(j-128))===Math.abs(i-128)?j:i)%12-6)
        +Math.abs(edge-11)<4 ? wool : ink)
      : ring<4 ? wool : ring<10 ? (flower ? olive : ink)
      : ring<11 || ring>30 ? wool : ring>24 ? ink : madder
    // The rug faces the door (half turn about Y). Sample texel centres.
    const x=3.943-(i+.5)*3.53/size,z=3.944+(j+.5)*2.998/size
    let tint=.81+a.random()*.25+(i%2)*.055
    for(const b of legs) {
      const dx=Math.abs(x-b.x)-b.w/2, dz=Math.abs(z-b.z)-b.d/2
      tint*=1-.52*Math.max(0,Math.min(1,(.2-Math.max(dx,dz))*2.72))
      tint*=1-.82*Math.max(0,1-((dx+.136)**2+(dz+.136)**2)*57)
    }
    bytes.set([color[0]!*tint,color[1]!*tint,color[2]!*tint,255],4*(j*size+i))
  }
  const map=new DataTexture(bytes,size,size)
  map.generateMipmaps=map.needsUpdate=true
  map.minFilter=LinearMipmapLinearFilter
  map.magFilter=LinearFilter
  map.colorSpace=SRGBColorSpace
  map.anisotropy=4
  const rug=new Mesh(new PlaneGeometry(3.53,2.998).rotateX(-half).rotateY(Math.PI).translate(2.178,.023,5.443),
    new MeshStandardMaterial({map,roughness:1}))
  rug.receiveShadow=true
  group.add(rug)
  for(let i=0;i<84;i++)for(const s of [-1,1])
    a.box('#d8ae73',2.178+s*1.787,.022,3.96+i*.0354,.061+a.random()*.028,.005,.018)
  return rug
}

export function parlor(a:Workshop,parent:Group) {
  const {cloth,board}=a
  for(const id of ['sofa','fireside']) {
    const {x,z,w}=body(id)
    const sofa=id==='sofa', c=sofa ? '#ffe3b8' : '#827335'
    // Build the armchair in the same local frame, then bake the turn into
    // vertices, including its piping and feet, before merging.
    const pieces=[a.wood,a.cloth,a.metal]
    const starts=pieces.map(p=>p.pieces.length)
    board(oak,0,.283,0,w-.08,.123,.784)
    for(const s of [-1,1]) {
      const end=s*(w/2-.06)
      for(const t of [-1,1]) {
        board(oak,end,.319,t*.353,.083,.598,.087)
        a.rod(brass,end,.057,t*.353,.061,.062)
      }
      board(honey,end,.633,0,.104,.073,.832)
      cloth.cushion(c,end-s*.044,.544,.015,.158,.24,.671)
    }
    const count=sofa ? 2 : 1
    const width=(w-.232)/count
    for (let i=0;i<count;i++) {
      const u=(i-(count-1)/2)*width
      cloth.cushion(c,u,.422,-.038,width,.214,.739)
      cloth.cushion(c,u,sofa ? .627 : .703,.293,width+.028,.245,sofa ? .515 : .648,-1.309)
    }
    if (!sofa) cloth.cushion('#e69733',.071,.698,.025,.475,.214,.438,-1.29,-.21,.13,true)
    if(sofa){
      // Tuck both pillows against the back, behind the lap on either seat.
      for (const s of [-1,1])
        cloth.cushion(s<0 ? '#b15429' : '#a8a05c',s*.55,.696,.187,.422,.168,.375,-1.33,s*.105,s*.103,true)
      // A checked throw follows the arm, bending at each edge.
      const cover=(u:number,v:number):[number,number,number]=>{
        const t=Math.min(1,Math.max(0,(u-.38)*3.6))
        return [-w/2-.025+.199*t+.023*Math.sin(u*3),.704-.54*Math.max(0,.38-u,u-.66)+.014*Math.cos(v*19+u),
          -.365+.556*v+.027*Math.cos(u*7)]
      }
      cloth.sheet('#617553',20,18,.89,.55,cover)
      for(let j=0;j<7;j++)for(const across of [true,false])
        cloth.sheet(flax,2,20,.023,.89,(u,v)=>{
          const t=.034+j*.15+.039*u
          const [x,y,z]=across ? cover(t,v) : cover(v,t)
          return [x+.009*((across?t:v)-.5),y+.008,z]
        })
    }
    if (sofa) tintParts(cloth,starts[1]!,'sofa')
    for(const [i,p] of pieces.entries())
      for(const g of p.pieces.slice(starts[i])) g.rotateY(sofa ? 0 : -1.21).translate(x,0,z)
  }
  const {x,z,h}=body('coffee-table')
  for(let i=-3;i<=3;i++) {
    const span=1.116*Math.sqrt(1-(i/3.56)**2)
    board(i%2 ? honey : '#c48148',x,h-.041,z+i*.138,span,.082,.137)
  }
  for(const s of [-1,1])for(const t of [-1,1])
    a.rod(oak,x+s*.308,.245,z+t*.251,.077,.456,-t*.12,s*.074,.051)
  a.vase(x+.373,h,z,.885)
  return kilim(parent,a)
}
