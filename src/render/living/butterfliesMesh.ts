import {
  BufferGeometry, DoubleSide, DynamicDrawUsage, Float32BufferAttribute, InstancedBufferAttribute,
  InstancedMesh, MeshLambertMaterial,
} from 'three'

// Hand-shaped outlines in millimetres. The hindwing has its own hinge
// and catches up a fraction of a beat after the larger forewing.
const fore = [
  [5,-10],[16,-23],[32,-33],[49,-40],[62,-43],[69,-42],[72,-38],[72,-32],
  [69,-25],[69,-21],[65,-15],[64,-11],[59,-6],[57,-2],[49,3],[36,5],[6,0],
] as const
const hind = [
  [6,-4],[41,-4],[54,0],[56,8],[53,15],[52,21],[47,25],[45,30],[38,32],
  [35,36],[27,37],[22,39],[15,37],[11,33],[8,26],[5,12],[4,4],
] as const

function butterflyGeometry() {
  const points: number[] = [], surface: number[] = [], indices: number[] = []
  function point(x:number, y:number, z:number, u:number, v:number, part=0) {
    points.push(x*.001, y*.001, z*.001)
    surface.push(u,v,part)
    return points.length/3-1
  }
  for (const side of [-1,1]) {
    for (const outline of [hind,fore]) {
      const front = outline === fore
      const part = front ? 1 : 2
      const root = point(side*2,1,front ? -6 : -2,0,0,part)
      for (const [i,[x,z]] of outline.entries()) {
        const k = point(side*x, (front ? 1.5 : 0)-.001*x*x,z,1,i/(outline.length-1),part)
        if (i) indices.push(root,k-1,k)
      }
    }
  }
  // Rounded head, thorax and tapering abdomen, shaded in narrow bands.
  const rings = [[-16,.8],[-14,3.8],[-10,3.3],[-6,4.7],[0,3.6],[5,2.6],[17,2],[22,.5]] as const
  for (const [j,[z,r]] of rings.entries()) for (let i=0;i<6;i++) {
    const a=i*Math.PI/3
    const k=point(r*Math.cos(a),r*Math.sin(a),z,j===2 || j===5 ? .31 : .035,0)
    const n=i===5 ? k-5 : k+1
    if (j) indices.push(k-6,n-6,k,k,n-6,n)
  }
  const coarse = indices.length
  for (const side of [-1,1]) {
    for (const [i,[x,y,z,w]] of ([[2,1,-14,.42],[7,8,-24,.36],[13,11,-30,.38],[14,11,-31,1]] as const).entries()) {
      const k=point(side*x-w,y,z,.04,0)
      point(side*x+w,y,z,.04,0)
      if (i) indices.push(k-2,k-1,k,k,k-1,k+1)
    }
    for (const z of [-9,-2,4]) {
      const k=point(side*2,0,z-1,.025,0)
      point(side*2,0,z+1,.025,0)
      point(side*8,-4,z,.025,0)
      point(side*8,-4,z+1,.025,0)
      point(side*10,-11,z*1.5,.025,0)
      indices.push(k,k+1,k+2,k+2,k+1,k+3,k+2,k+3,k+4)
    }
  }
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new Float32BufferAttribute(points,3))
  geometry.setAttribute('surface',new Float32BufferAttribute(surface,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return { geometry, coarse }
}

export function butterflyMesh(capacity:number) {
  const { geometry, coarse }=butterflyGeometry()
  const motion=new InstancedBufferAttribute(new Float32Array(capacity*3),3).setUsage(DynamicDrawUsage)
  geometry.setAttribute('beat',motion)
  const material=new MeshLambertMaterial({ side:DoubleSide, transparent:true, depthWrite:false })
  material.forceSinglePass=true
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute vec3 surface, beat; varying vec3 wing;\n'+shader.vertexShader
      .replace('#include <beginnormal_vertex>',`
        wing = surface;
        vColor.a = beat.z;
        float angle = surface.z == 0. ? 0. : sign(position.x)*(surface.z == 1. ? beat.x : beat.y);
        float c = cos(angle), s = sin(angle);
        mat2 flap = mat2(c,s,-s,c);
        vec3 objectNormal = vec3(flap*normal.xy, normal.z);
      `)
      .replace('#include <begin_vertex>',`
        vec2 hinge = vec2(.002*sign(position.x),.001);
        vec3 transformed = vec3(hinge + flap*(position.xy-hinge), position.z);
      `)
    // Fan coordinates radiate from the wing root. Veins and cream spots
    // disappear below pixel scale instead of flickering in the distance.
    shader.fragmentShader='varying vec3 wing;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        diffuseColor.a *= vColor.a;
        diffuseColor.rgb = vec3(.9,.61,.39)*wing.x;
        if (wing.z > .5) {
          float r = wing.x, t = wing.y / max(.001,r);
          float detail = 1.-smoothstep(.04,.21,fwidth(r));
          float cell = t*9. + .22*r*r;
          float chamber = abs(fract(cell)-.5);
          float vein = smoothstep(.41,.49,chamber);
          float margin = smoothstep(.73,.84,r+.06*chamber);
          float rim = smoothstep(.03,.11,min(t,1.-t));
          float dotSize = length(vec2((r-.885)*9.,chamber*1.95));
          vec3 pigment = vColor.rgb * (.74+.48*r) + vec3(.09,.04,.002)*(1.-t);
          vec3 ink = vec3(.031,.016,.019);
          vec3 scales = mix(pigment,ink,detail*vein*.87);
          scales = mix(scales,ink,(1.-(1.-margin)*rim)*(.52+.48*detail));
          diffuseColor.rgb = mix(scales,vec3(1.,.88,.58),detail*(1.-smoothstep(.24,.48,dotSize)));
        }
      `)
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += .21*diffuseColor.rgb;')
  }
  const mesh = new InstancedMesh(geometry,material,capacity)
  mesh.name='Butterflies'
  mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  mesh.instanceColor=new InstancedBufferAttribute(new Float32Array(capacity*3),3).setUsage(DynamicDrawUsage)
  mesh.count=0
  return { mesh, motion, coarse }
}
