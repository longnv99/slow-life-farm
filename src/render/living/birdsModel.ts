import {
  Bone, BufferGeometry, Color, Float32BufferAttribute, Matrix4, MeshStandardMaterial,
  Skeleton, SkinnedMesh, Sphere, Uint8BufferAttribute, Vector3,
} from 'three'

// Joint-local coordinates in millimetres. The same chestnut-capped tree
// sparrow and feather pivots serve every perch. The beak points along +Z.
const primaries = 7
const torso = 0, neck = 1, fan = 2, legs = 3
const shoulder = (side: number) => side < 0 ? 4 : 5+primaries
type Section = [number, number, number, number, number, number]
const cream = 0xffeed5, chestnut = 0xaa5930, cocoa = 0x784025, ink = 0x281e20

export function sparrowShape() {
  const xyz: number[] = [], rgb: number[] = [], joints: number[] = []
  const silhouette: number[] = [], details: number[] = []
  const shade = new Color()
  // Elliptical cross sections along Y (body and legs) or Z (bill and feathers).
  // Rings share their edge normals and vary in width and curvature independently.
  function loft(joint: number, rings: Section[], count: number, vertical = false,
    paint?: (row: number, forward: number, base: number) => number, fine = false) {
    const triangles = fine ? details : silhouette
    for (const [row, [x,y,z,w,d,base]] of rings.entries()) {
      const start = xyz.length/3
      for (let i=0; i<count; i++) {
        const a = 2*Math.PI*i/count, r = Math.sin(a)
        xyz.push(x+w*Math.cos(a), vertical ? y : y+d*r, vertical ? z-d*r : z)
        shade.setHex(paint ? paint(row,-r,base) : base)
        const tint = .92+.08*Math.cos(i*3.7+row*1.2)
        rgb.push(shade.r*tint,shade.g*tint,shade.b*tint)
        joints.push(joint,0,0,0)
        if (!row) continue
        const p = start+i, q = start+(i+1)%count
        triangles.push(p-count,q-count,p,q-count,q,p)
      }
    }
  }
  loft(torso, [
    [0,-49,-7,1,1,0xe2c6a3], [0,-44,-7,23,33,0xe2c6a3], [0,-32,-10,36,53,0xf5dcb6],
    [0,-12,-13,44,66,0xf2d9b9], [0,7,-11,45,72,cream], [0,22,-4,40,64,cream],
    [0,36,7,33,50,cream], [0,49,15,23,35,0xf6e1c1], [0,52,15,1,1,cream],
  ], 16,true,(row,f,base) => {
    if (row>=6 && f>.91) return ink
    if (row>=3 && f<-.35) return row>4 ? cocoa : 0xbe8150
    return base
  })
  loft(neck, [
    [0,-26,3,2,1,cream], [0,-19,4,29,30,cream], [0,-11,2,36,38,cream],
    [0,-3,1,38,41,cream], [0,4,0,38,42,chestnut], [0,10,-1,37,41,chestnut],
    [0,19,-2,34,37,0xbb6535], [0,29,-4,27,29,chestnut], [0,36,-5,16,17,0xc37749],
    [0,39,-6,.1,.1,0xbd6c3e],
  ],20,true,(row,f,base) => {
    if (row<5 && f>.9) return ink
    if (row>=4 && row<=5 && f>.27) return 0x462922
    if (row<4 && f<-.54) return cocoa
    if ((row===2 || row===3) && Math.abs(f)<.22) return 0x352725
    return base
  })
  loft(neck,[[0,4,35,11,9,ink],[0,5,44,10,8,0x362625],[0,4,60,.4,.4,0x836043]],8)
  loft(neck,[[0,2,36,9,4,ink],[0,1,44,8,3,0xd49c60],[0,4,58,.1,.1,0x9a6237]],6,false,undefined,true)
  loft(fan,[[0,-24,-101,4,1,0xe0ad73],[0,-21,-95,13,3,0x8e522e],
    [0,-8,-51,15,5,0x643a21],[0,0,0,13,7,cocoa]],8)
  for (const s of [-1,1]) {
    const eye = 32*s
    loft(neck,[[eye,8,14,.1,.1,ink],[eye,8,18,6,6,0x120f0d],[eye,8,22,6,6,0x140e0e],
      [eye,8,26,.2,.2,ink]],8)
    const light = 37*s
    loft(neck,[[light,10,20,1,1,cream],[light,10,22,1.7,1.6,0xffffff],
      [light,10,24,.1,.1,cream]],5,false,undefined,true)
    const foot = 6*s
    loft(legs,[[14*s,2,foot,2,2,cocoa],[14*s,17,foot-7,2.3,2.3,0xa55932],
      [14*s,40,3,4,4,cocoa]],6,true)
    for (const toe of [-1,0,1]) {
      const x = s*14+toe*8, z = foot+(toe ? 17 : 22)
      loft(legs,[[s*14,.2,foot-10,.4,.4,cocoa],[s*14,3,foot,2.4,2.5,0xb46237],
        [x,3,z-4,1.5,1.8,0xcf7d4a],[x,.2,z,.25,.25,cocoa]],5,false,undefined,true)
    }
    loft(fan,[[19*s,-26,-100,1,1,cream],[18*s,-24,-96,8,2,0xb77c4e],
      [12*s,-10,-51,14,4,0x60331e],[7*s,0,0,12,6,0x8b4f2f]],8)
    const wing = shoulder(s)
    // Arch the vane over the ribcage, returning the tips to the tail.
    // The short, pale-tipped coverts ride on the underlying primaries.
    const arch = (d: number) => s*22*(1-Math.exp(-d/16))*Math.cos((d-30)*.0135)
    for (let i=0; i<primaries; i++) {
      const d = 133-i*6-i*i*.65
      loft(wing+1+i, [
        [arch(d),0,-d,.3,1,0xe6bd85],[arch(d-6),0,6-d,2,7,0xb77740],
        [arch(d*.74),0,-d*.74,2,9,i%2 ? 0x532f1f : 0x6a4027],
        [arch(d*.63),0,-d*.63,2,10,0x693817],
        [arch(d*.6),0,-d*.6,2,10,0xf6dfb6],[arch(d*.54),0,-d*.54,3,11,cocoa],
        [arch(19),0,-19,4,10,0xae6331],[0,0,0,.3,.2,cocoa],
      ],6,false,(_,edge,color)=>edge>.67 ? 0xd49c60 : color)
      if (i%2) continue
      const tip = 54-i*1.6
      loft(wing+1+i,[
        [arch(tip)+4*s,0,-tip,.2,.5,0xf8deab],
        [arch(tip-4)+5*s,0,4-tip,2,7,0xf6d69b],
        [arch(tip-8)+5*s,0,8-tip,3,10,0x693819],
        [arch(27)+4*s,0,-27,4,12,0x9e5527],
        [arch(15)+3*s,0,-15,5,13,0xbb7143],
        [0,0,4,2,5,0xab6138],
      ],6,false,(_,edge,color)=>edge>.67 ? 0xe3b47a : color,true)
    }
  }
  const weights = new Uint8Array(joints.length)
  for (let i=0;i<weights.length;i+=4) weights[i] = 255
  const position = new Float32BufferAttribute(xyz,3), color = new Float32BufferAttribute(rgb,3)
  const skinIndex = new Uint8BufferAttribute(joints,4), skinWeight = new Uint8BufferAttribute(weights,4,true)
  const source = new BufferGeometry()
  source.setAttribute('position',position)
  source.setIndex(silhouette.concat(details))
  source.computeVertexNormals()
  const normal = source.getAttribute('normal')
  // The draw range is per bird, the vertex and index buffers are shared.
  return () => {
    const geometry = new BufferGeometry()
    geometry.setIndex(source.index)
    geometry.setAttribute('normal',normal)
    geometry.setAttribute('position',position)
    geometry.setAttribute('color',color)
    geometry.setAttribute('skinIndex',skinIndex)
    geometry.setAttribute('skinWeight',skinWeight)
    const material = new MeshStandardMaterial({ vertexColors:true, roughness:.89, transparent:true })
    const mesh = new SkinnedMesh(geometry,material)
    mesh.name = 'tree sparrow'
    mesh.scale.setScalar(.001)
    mesh.receiveShadow = true
    mesh.boundingSphere = new Sphere(new Vector3(0,79,0),218)
    const bones = Array.from({length:shoulder(1)+primaries+1},()=>new Bone())
    const body = bones[torso]!, head = bones[neck]!, tail = bones[fan]!, feet = bones[legs]!
    mesh.add(body,feet)
    body.add(head,tail)
    body.position.y = 78
    head.position.set(0,40,24)
    tail.position.set(0,2,-53)
    for (const side of [-1,1]) {
      const at = shoulder(side), wing = bones[at]!
      body.add(wing)
      wing.position.set(36*side,18,25)
      for (let i=1;i<=primaries;i++) wing.add(bones[at+i]!)
    }
    mesh.bind(new Skeleton(bones,bones.map(()=>new Matrix4())),new Matrix4())
    let previous = -1
    function wings(open: number, stroke: number, near: boolean) {
      geometry.setDrawRange(0,near ? source.index!.count : silhouette.length)
      for (let s=-1;s<=1;s+=2) {
        const at = shoulder(s)
        bones[at]!.rotation.z = s*stroke
        if (previous===open) continue
        for (let i=0; i<primaries; i++) {
          const feather = bones[at+1+i]!, u = i/(primaries-1)
          feather.position.x = s*(1-open)*(2+6*Math.sin(u*Math.PI))
          feather.rotation.set((1-open)*(-.22-.53*u),
            s*((1-open)*.15-open*(1.77-1.19*u)), s*open*1.51,'YXZ')
        }
      }
      previous = open
    }
    return { mesh, body, head, tail, feet, wings }
  }
}
