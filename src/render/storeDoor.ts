import {
  BoxGeometry, BufferGeometry, CylinderGeometry, ExtrudeGeometry, Float32BufferAttribute,
  Group, Mesh, MeshStandardMaterial, Shape,
} from 'three'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { Parts } from './parts'
import { woodMap } from './wood'
import grain from './storePine.webp'

// Metres from the hinge towards the latch. Both faces share through knots.
// The two banks of ten planks include contact shade for the rails and braces.
const pivot = .965, latch = pivot + .79
const rails = [.158, 1.17, 2.35]
const braces = [[.243, 1.082], [1.258, 2.265]] as const

function timber(side: number) {
  const xyz: number[] = [], uv: number[] = [], colors: number[] = [], indices: number[] = []
  // Two end sections, optionally sheared so the shoulder seats flat against a rail.
  function board(strip: number, u: number, y: number, du: number, dy: number,
    width: number, depth: number, z: number, shear = 0, tint = 1) {
    const plank = strip < 20
    const length = Math.hypot(du, dy)
    const bevel = plank ? .005 : .005
    const left = plank ? strip%10*88 : 880+(strip-20)*48
    const bottom = plank && strip >= 10 ? 512 : 0
    const flip = strip !== 21 && !plank && (y > 1.3 || side < 0)
    const ring = (d: number, edge: number) => [
      [edge,edge,d], [width-edge,edge,d], [width-edge,length-edge,d], [edge,length-edge,d],
    ] as const
    type Corner = readonly [number,number,number]
    const face = (a: Corner,b: Corner,c: Corner,d: Corner, light: number) => {
      const first = xyz.length/3
      for (const [s,t,h] of [a,b,c,d]) {
        const across = s-width/2
        const along = t+across*shear
        const height = y+(dy*along-du*across)/length
        xyz.push(side*(pivot-u-(du*along+dy*across)/length), height, z+h)
        uv.push((left+2.5+(plank?83:43)*(strip===21 && side<0 ? 1-s/width : s/width))/1024,
          (bottom+2.5+(plank?507:1019)*(flip?1-t/length:t/length))/1024)
        // Only age the outward face. Rain splash mutes the foot, and the
        // projecting edges lose more of their red stain than recessed stock.
        const outside = z+h < 0
        const splash = outside ? Math.max(0,1-height/.54) : 0
        const rubbed = outside && light>1 ? .17 : 0
        const tone = light*tint*(1-.32*splash+rubbed)
        colors.push(tone,tone*(1+.12*splash+rubbed*.55),tone*(1+.27*splash+rubbed))
      }
      for (const i of side < 0 ? [0,1,2,0,2,3] : [0,2,1,0,3,2]) indices.push(first+i)
    }
    const a = ring(-depth/2, bevel), b = ring(-depth/2+bevel,0)
    const c = ring(depth/2-bevel,0), d = ring(depth/2,bevel)
    face(a[3],a[2],a[1],a[0],1)
    face(d[0],d[1],d[2],d[3],1)
    for (let i=0;i<4;i++) {
      const j = (i+1)%4
      face(a[i]!,a[j]!,b[j]!,b[i]!,1.23)
      face(b[i]!,b[j]!,c[j]!,c[i]!,plank ? .36 : .61)
      face(c[i]!,c[j]!,d[j]!,d[i]!,1.23)
    }
  }
  const pitch = 1.897/10
  for (let i=0;i<10;i++)
    board(i+(side>0?10:0), .033+(i+.5)*pitch,.022,0,2.47,pitch,.061,0)
  for (const face of [-1,1]) {
    rails.forEach((y,i) => board(20+i,.035,y,1.889,0,i===1?.174:.168,.029,face*.045,0,.91))
    for (const [lo,hi] of braces) {
      const rise = hi-lo
      board(lo<1?22:20,.198,lo,1.51,rise,.13,.025,face*.043,1.51/rise,.74)
    }
  }
  const g = new BufferGeometry()
  g.setAttribute('position',new Float32BufferAttribute(xyz,3))
  g.setAttribute('uv',new Float32BufferAttribute(uv,2))
  g.setAttribute('color',new Float32BufferAttribute(colors,3))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}


// Forged straps, worn brass grips and the fixed half of each hinge.
// Hardware is baked once per moving part, no separate mesh per screw.
const iron = '#424444', scale = '#675044', rim = '#9b7044', brass = '#d49a52'
const halfTurn = Math.PI/2

function ironwork(side: number, jamb: Parts) {
  const p = new Parts()
  const x = (u: number) => side*(pivot-u)
  const turned = (r: number, taper = 1, steps = 8) => new CylinderGeometry(taper*r,r,1,steps)
  const pin = (y: number, dy: number, radius: number, h: number, color: string) =>
    jamb.add(turned(radius),color,side*1.94,y+dy,1.69,1,h,1)
  for (const y of rails) {
    p.add(turned(.028),iron,x(0),y,0,1,.096,1)
    for (const sign of [-1,1]) {
      pin(y, sign*.061,.026,.026,scale)
      pin(y, sign*.078,.019,.008,rim)
      jamb.add(new BoxGeometry(),iron,side*1.94,y+sign*.061,1.642,.043,.02,.096)
    }
  }
  for (const f of [-1,1]) {
    function stud(u: number,y: number,z: number,r: number, color: string, slot = false) {
      p.add(turned(r,.78,6),color,x(u),y,f*(z+.003),1,.006,1,f*halfTurn)
      if (slot) p.add(new BoxGeometry(),'#392f2a',x(u),y,f*(z+.0062),r*1.17,.002,.0006,0,0,y*11)
    }
    const plate = (path: Shape,u: number,y: number) => {
      const g = new ExtrudeGeometry(path,{depth:.003,bevelSize:.0016,bevelThickness:.001,bevelSegments:1,curveSegments:3})
      const bevel = mergeVertices(g)
      p.add(bevel,iron,x(u),y,f*.0604,1,1,1,0,f<0?Math.PI:0)
      // Burnished edges and patches of warm scale on the rolled iron.
      const paint = bevel.getAttribute('color'), n = bevel.getAttribute('normal')
      for (let i=0;i<paint.count;i++) {
        const wear = Math.abs(n.getZ(i)) < .98
        const k = .5+.5*Math.sin(i*4.75+y*31+side)
        const shade = wear ? 1.9+k : .72+.34*k
        paint.setXYZ(i,paint.getX(i)*shade+.044*k*k,paint.getY(i)*shade,paint.getZ(i)*shade*.91)
      }
    }
    for (const y of rails) {
      // The return wraps the narrow edge, clear of the stationary knuckles.
      p.add(new BoxGeometry(),iron,x(.019),y,f*.034,.026,.06,.057)
      const strap = new Shape()
      const shape = [[.018,.031],[.12,.031],[.16,.023],[.42,.016],[.46,.029],[.515,0]] as const
      strap.moveTo(-side*f*.018,.031)
      for (const sign of [1,-1]) {
        for (const [u,h] of sign>0 ? shape.slice(1) : [...shape].reverse().slice(1))
          strap.lineTo(-side*f*u,sign*h)
      }
      plate(strap,0,y)
      for (const u of [.092,.282,.46]) {
        stud(u,y,.064,.016,scale)
        stud(u,y,.070,.011,rim,true)
      }
      for (const u of [.7,1.27,1.875]) stud(u,y,.0595,.009,scale)
    }
    for (const [lo,hi] of braces) for (const t of [.08,.92])
      stud(.198+t*1.51,lo+t*(hi-lo),.0555,.01,scale)

    const shield = new Shape()
    shield.moveTo(0,.082)
    for (const sign of [1,-1]) {
      shield.lineTo(.046*sign,.066*sign)
      shield.quadraticCurveTo(.028*sign,0,.046*sign,-.066*sign)
      shield.lineTo(0,-.082*sign)
    }
    plate(shield,latch,1.17)
    for (const sign of [-1,1]) {
      const y = 1.17+sign*.057
      for (const a of [-1,1]) stud(latch+.031*a,y,.064,.0065,rim,true)
      p.add(turned(.023,.79,10),rim,x(latch),y,f*.07,1,.012,1,f*halfTurn)
      p.add(turned(.012),brass,x(latch),y,f*.086,1,.023,1,f*halfTurn)
      p.oval(rim,x(latch),y,f*.099,.016,.016,.016,0,0,0,8)
      p.add(turned(.009,.72,8),brass,x(latch),y,f*.114,1,.004,1,f*halfTurn)
      p.add(turned(.014),scale,x(latch),y-sign*.021,f*.099,1,.005,1)
      p.add(turned(.017),brass,x(latch),y-sign*.014,f*.099,1,.007,1)
    }
    p.add(turned(.013,1,14),'#f4c176',x(latch),1.17,f*.099,1,.095,1)
  }
  return p
}

export function storeDoors(group: Group) {
  const map = typeof document === 'undefined' ? null : woodMap(grain)
  const wood = new MeshStandardMaterial({
    vertexColors: true, map, bumpMap: map, bumpScale: .0045, roughness: .76,
  })
  const steel = new MeshStandardMaterial({ vertexColors: true, roughness: .52, metalness: .42 })
  function hardware(parts: Parts) {
    const mesh = new Mesh(mergeGeometries(parts.pieces),steel)
    mesh.receiveShadow = true
    return mesh
  }
  const jamb = new Parts()
  const leaves = [-1,1].map(side => {
    const leaf = new Mesh(timber(side),wood)
    leaf.receiveShadow = true
    group.add(leaf)
    leaf.add(hardware(ironwork(side,jamb)))
    return leaf
  })
  // The head stop sits in front of the sweep, just below the existing lintel.
  jamb.add(new BoxGeometry(),'#573427',0,2.506,1.57,3.75,.09,.102)
  jamb.add(new BoxGeometry(),'#946340',0,2.46,1.57,3.75,.016,.088)
  const fixed = hardware(jamb)
  // Already under the lintel. A shadow texel here spans most of the moulding.
  fixed.receiveShadow = false
  fixed.position.x = -18
  group.add(fixed)
  return leaves
}
