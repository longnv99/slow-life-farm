import { BufferGeometry, Float32BufferAttribute, type Group, type Texture } from 'three'
import { Parts } from './parts'

// Unit extrusion along X. Flat bevels catch grazing light without subdivisions
// along the grain. End caps have their own normals and UV island.
export function timberSection() {
  const g = new BufferGeometry()
  const outline = [[-.46,-.5],[.46,-.5],[.5,-.46],[.5,.46],[.46,.5],[-.46,.5],[-.5,.46],[-.5,-.46]] as const
  const position: number[] = [], uv: number[] = [], indices: number[] = []
  for (const [i, a] of outline.entries()) {
    const b = outline[(i+1)%8]!
    for (const [y,z] of [a,b]) for (const x of [-.5,.5]) {
      position.push(x,y,z)
      uv.push(x,y+z)
    }
    const n = i*4
    indices.push(n,n+2,n+1, n+1,n+2,n+3)
  }
  for (const s of [-1,1]) {
    const n = position.length/3
    for (const [y,z] of outline) {
      position.push(s*.5,y,z)
      uv.push(y,z)
    }
    for (let j=1; j<7; j++) indices.push(n,n+j+(s<0?1:0),n+j+(s>0?1:0))
  }
  g.setAttribute('position', new Float32BufferAttribute(position,3))
  g.setAttribute('uv', new Float32BufferAttribute(uv,2))
  g.setIndex(indices)
  g.computeVertexNormals()
  return g
}

// Moving assemblies bake metre UVs once, so the grain stays with its joint.
export class Millwork extends Parts {
  board(color: string, x: number, y: number, z: number, w: number, h: number, d: number, rz = 0) {
    const g = timberSection()
    const vertical = h > w && h >= d, deep = d > w && d > h
    const length = vertical ? h : deep ? d : w
    const a = vertical ? w : h, b = deep ? w : d
    const p = g.getAttribute('position'), uv = g.getAttribute('uv')
    const seed = this.pieces.length
    for (let i=0; i<p.count; i++) {
      const u = i < 32 ? length*p.getX(i) : a*p.getY(i)
      const v = (i < 32 ? a*p.getY(i) : 0) + b*p.getZ(i)
      uv.setXY(i, u*.42+(seed*.317)%1, v*.84+(seed*.583)%1)
    }
    if (vertical) g.rotateZ(Math.PI/2)
    if (deep) g.rotateY(-Math.PI/2)
    this.add(g,color,x,y,z,w,h,d,0,0,rz)
  }

  build(parent: Group, map: Texture | null, finish?: 'rough' | 'front' | 'back') {
    // Bake wear into moving stock before merging. Leave the room side of
    // the door (-Z exterior) and the rear shutter (+Z exterior) untouched.
    if (finish) for (const piece of this.pieces) {
      const colors = piece.getAttribute('color'), p = piece.getAttribute('position')
      for (let i=0; i<colors.count; i++) {
        if (finish !== 'rough' && p.getZ(i)*(finish === 'front' ? -1 : 1) <= 0) continue
        const bevel = Math.floor(i/4)%2 === 1
        const tone = i >= 32 ? .69 : bevel ? 1.38 : .94
        colors.setXYZ(i,colors.getX(i)*tone,colors.getY(i)*tone,colors.getZ(i)*tone)
      }
    }
    const mesh = this.finish(parent)
    mesh.material.map = mesh.material.bumpMap = map
    mesh.material.bumpScale = .0045
    mesh.material.roughness = finish === 'rough' ? .87 : .75
    return mesh
  }
}
