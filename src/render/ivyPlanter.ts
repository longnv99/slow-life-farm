import { BufferGeometry, Color, Float32BufferAttribute, LatheGeometry, Vector2 } from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ivyPot } from '../world/cabin'
import { generator } from '../world/layout'
import type { Level } from './adaptive'

// One continuous section from the saucer foot to the inside of the rolled rim.
// Radius, height above the cabin floor, clay colour, optional moss coverage.
const profile: [number, number, number, number?][] = [
  [.146,.004,0x48281b], [.161,.011,0x965133], [.172,.047,0xc47650],
  [.171,.052,0xeb996d], [.159,.052,0xc7754e], [.153,.028,0x713922],
  [.138,.028,0x462618], [.141,.055,0x80472c,.82], [.145,.077,0xa4603a,.72],
  [.149,.102,0xb56742,.36], [.153,.13,0xbd714d], [.182,.332,0x9d4e32],
  [.182,.344,0x803a23], [.201,.347,0xa65536], [.206,.353,0xce7650],
  [ivyPot.radius,.421,0xc9724d], [.202,.427,0xf2a77d], [.183,.427,0xe58d64],
  [.178,.421,0xa15035], [.176,.39,0x63341f],
]

export function ivyPlanter(level: Level): BufferGeometry {
  const sides = { low:16, medium:24, high:32 }[level]
  const section = profile.map(([r,y]) => new Vector2(r,y))
  const pot = new LatheGeometry(section,sides)
  const uv = pot.getAttribute('uv')
  const paint = new Color(), moss = new Color(0x747a30)
  const colors: number[] = []
  for (let i=0;i<=sides;i++) {
    const angle = 2*Math.PI*(i%sides)/sides
    let distance = 0
    for (const [j,[,,clay,cover]] of profile.entries()) {
      if (j) distance += section[j]!.distanceTo(section[j-1]!)
      uv.setXY(i*profile.length+j,1.12*i/sides,distance)
      paint.setHex(clay)
      if (cover) paint.lerp(moss,Math.min(1,cover*(.78+.43*Math.cos(5*angle)+.29*Math.sin(9*angle+j))))
      colors.push(paint.r,paint.g,paint.b)
    }
  }
  pot.setAttribute('color',new Float32BufferAttribute(colors,3))

  // A shallow mound darkens against the rim. Embed small chips in the surface.
  const soil = new BufferGeometry()
  const points: number[] = [], tint: number[] = [], tex: number[] = [], indices: number[] = []
  function vertex(x:number,y:number,z:number,color:number) {
    points.push(x,y,z)
    tex.push(x,z)
    paint.setHex(color)
    tint.push(paint.r,paint.g,paint.b)
    return points.length/3-1
  }
  vertex(0,.4,0,0x493223)
  for (let i=0;i<sides;i++) {
    const a = i*2*Math.PI/sides
    vertex(.178*Math.sin(a),.394,.178*Math.cos(a),0x24190f)
    indices.push(0,i+1,1+(i+1)%sides)
  }
  const random = generator(134)
  for (let i=0;i<2*sides;i++) {
    const r = .16*Math.sqrt(random()), angle = 2*Math.PI*random()
    const x = r*Math.sin(angle), z = r*Math.cos(angle)
    const w = .004+.008*random(), y = .4-.034*r
    const k = vertex(x,y+w*.54,z, i%4 ? 0x816345 : 0x453822)
    for (let j=0;j<3;j++) {
      const a = angle+j*2*Math.PI/3
      vertex(x+w*Math.sin(a),y-.002,z+w*Math.cos(a),0x332216)
      indices.push(k,k+j+1,k+1+(j+1)%3)
    }
  }
  soil.setAttribute('position',new Float32BufferAttribute(points,3))
  soil.setAttribute('uv',new Float32BufferAttribute(tex,2))
  soil.setAttribute('color',new Float32BufferAttribute(tint,3))
  soil.setIndex(indices)
  soil.computeVertexNormals()
  // The sill brackets project to z=1.675. Leave 8 mm behind the rim.
  return mergeGeometries([pot,soil]).translate(ivyPot.x,0,ivyPot.z)
}
