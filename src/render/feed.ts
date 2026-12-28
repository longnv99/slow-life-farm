import { BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, Group, Mesh, MeshStandardMaterial } from 'three'
import { species, type Species } from '../animals/config'
import { progress, stations, touchAt, type Gesture } from '../animals/gesture'
import { generator } from '../world/layout'

export const floor = .05

export function poured(amount:number, g:Gesture, age:number) {
  if (amount <= g.before || g.intent.state === 'failed' || g.intent.state === 'cancelled' ||
      g.intent.state === 'denied') return amount
  return g.before + (amount-g.before)*progress((age-touchAt[g.kind]-.26)/.32)
}

// Keep the established reach of each rig at every whole serving. During a
// pour the first serving grows from the boards, including the mound relief.
export function surface(k: Species, amount: number, food: boolean) {
  const count = Math.max(1, amount)
  const height = k === 'chicken' ? .096 + count*.021 + (food ? .043 : .02)
    : (k === 'duck' ? .156 : k === 'cow' ? .48 : .31)
      + (k === 'duck' ? .09 : .19)*(count/species[k].capacity-1) + (food ? .058 : .033)
  return floor + (height-floor)*Math.min(1,amount)
}

export function feedPile(parent: Group, k: Species, low: boolean) {
  const station = stations.get(k === 'chicken' ? 'grain' : k+'-food')!
  const hay = k !== 'duck' && k !== 'chicken'
  const random = generator(345 + Math.round(station.x*10))
  const w = station.w-.078, d = station.d-.078
  const depth = surface(k,species[k].capacity,true)-floor
  const mound = (x:number,z:number) => {
    const ridge = Math.max(0,1-(2*z/d)**2)*(1-(2*x/w)**4)
    return depth - .014 + ridge*(hay ? .061 : .041)
      + .008*Math.sin(x*11+z*4) + .005*Math.cos(24*z-6*x)
  }
  const base = new BoxGeometry(w,1,d,low ? 22 : 40,1,low ? 9 : 16)
  const p = base.getAttribute('position')
  const vertices:number[] = [], colors:number[] = [], indices = Array.from(base.index!.array)
  const tint = new Color()
  function vertex(x:number,y:number,z:number,shade:number) {
    vertices.push(x,y,z)
    colors.push(tint.r*shade,tint.g*shade,tint.b*shade)
  }
  tint.set(hay ? '#827333' : '#ac6c31')
  for(let i=0;i<p.count;i++) {
    const x=p.getX(i), z=p.getZ(i), top=p.getY(i)>0
    vertex(x, top ? mound(x,z) : 0,z,top ? .64+random()*.55 : .31)
  }
  // Folded blades and faceted kernels share the mound's index buffer.
  const palette = hay ? ['#a9a350','#b5ac56','#797f33','#e3bd62','#697533','#edcf87']
    : ['#edb552','#ffcc62','#b97630','#e2a04e','#ffdf99','#f6c380']
  // A folded pair of triangles on Low replaces each four-sided seed.
  // Jitter one centre per cell so neighbouring rows never leave bare patches.
  const folded = low && !hay
  const columns = 90, rows = 24
  const total = folded ? columns*rows : hay ? (low ? 562 : 1170) : 2270
  for(let i=0;i<total;i++) {
    const a=random()*Math.PI, c=Math.cos(a), s=Math.sin(a)
    const length=folded ? .022+random()*.018 : hay ? .04+random()*.103 : .014+random()*.023
    const width=hay ? .004+random()*.007 : length*(.38+.34*random())
    const u = folded ? (i%columns+random())/columns : random()
    const v = folded ? (Math.floor(i/columns)+random())/rows : random()
    const x=(u-.5)*(w-2*length), z=(v-.5)*(d-2*Math.max(width,length*Math.abs(s)))
    const y=mound(x,z)-.002, n=vertices.length/3
    tint.set(palette[Math.floor(random()*palette.length)]!)
    const dx=c*length, dz=s*length
    if (folded) {
      const ridge = y + width*.51
      vertex(x-dx,ridge-.005,z-dz,.68)
      vertex(x-s*width,mound(x-s*width,z+c*width)-.004,z+c*width,.46)
      vertex(x+dx,ridge+.002,z+dz,.95)
      vertex(x+s*width,mound(x+s*width,z-c*width)-.004,z-c*width,.61)
      indices.push(n,n+1,n+2,n,n+2,n+3)
      continue
    }
    vertex(x-dx,mound(x-dx,z-dz)-.003,z-dz,.67)
    vertex(x-s*width,y,z+c*width,.91)
    vertex(x+dx,mound(x+dx,z+dz)-.003,z+dz,.8)
    vertex(x+s*width,y,z-c*width,.6)
    vertex(x,y+(hay ? .009+random()*.023 : width*1.05),z,.85+.24*random())
    for(let j=0;j<4;j++) indices.push(n+j,n+(j+1)%4,n+4)
  }
  const geometry = new BufferGeometry()
  geometry.setIndex(indices)
  geometry.setAttribute('position',new Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new Float32BufferAttribute(colors,3))
  geometry.computeVertexNormals()
  const mesh = new Mesh(geometry,new MeshStandardMaterial({vertexColors:true,roughness:.91}))
  mesh.position.set(station.x,floor,station.z)
  mesh.receiveShadow = true
  parent.add(mesh)
  return (height:number) => {
    mesh.visible = height>floor
    mesh.scale.y = (height-floor)/depth
  }
}
