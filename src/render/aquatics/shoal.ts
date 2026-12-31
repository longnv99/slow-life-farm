import {
  BufferAttribute, BufferGeometry, DoubleSide, Matrix4, Mesh, ShaderMaterial, Vector3, Vector4, type Ray, type Texture,
} from 'three'
import { anatomy } from './anatomy'
import { tankLimit } from '../../fishing/aquarium'
import { expectedWeight } from '../../fishing/catalog'

// One buffer per LOD and one draw for the school, even for completely
// different silhouettes. Rebuild only on a change of occupants.
function join(forms: string[], coarse: boolean) {
  const shapes = new Map<string, BufferGeometry>()
  const parts = forms.map(id => {
    if (!shapes.has(id)) shapes.set(id, anatomy(id, coarse))
    return shapes.get(id)!
  })
  const vertices = parts.reduce((n,g) => n + g.attributes.position!.count, 0)
  const geometry = new BufferGeometry()
  for (const name of ['position','uv','color','normal']) {
    const size = name==='uv' ? 2 : 3
    const data = new Float32Array(vertices*size)
    let offset = 0
    for (const part of parts) {
      const source = part.attributes[name]!.array
      data.set(source,offset)
      offset += source.length
    }
    geometry.setAttribute(name,new BufferAttribute(data,size))
  }
  const Index = vertices > 65535 ? Uint32Array : Uint16Array
  const indices = new Index(parts.reduce((n,g)=>n+g.index!.count,0))
  const slots = new Uint8Array(vertices)
  let start = 0, offset = 0
  for (const [i,part] of parts.entries()) {
    const count = part.attributes.position!.count
    slots.fill(i,start,start+count)
    for (const j of part.index!.array) indices[offset++] = j + start
    start += count
  }
  geometry.setIndex(new BufferAttribute(indices,1))
  geometry.setAttribute('slot',new BufferAttribute(slots,1))
  geometry.computeBoundingBox()
  return geometry
}

export function fullness(speciesId: number, cm: number, grams: number) {
  return Math.max(.86,Math.min(1.16,Math.sqrt(grams/expectedWeight(speciesId,cm))))
}

export function shoal(skin: Texture | null) {
  const poses = Array.from({length:tankLimit},()=>new Matrix4())
  const motions = Array.from({length:tankLimit},()=>new Vector4())
  const day = {value:1}
  const material = new ShaderMaterial({
    vertexColors:true, side:DoubleSide,
    uniforms:{
      poses:{value:poses}, motions:{value:motions}, day, scales:{value:skin},
    },
    vertexShader:`
      attribute float slot;
      uniform mat4 poses[${tankLimit}];
      uniform vec4 motions[${tankLimit}];
      varying vec4 tint;
      varying vec2 tile;
      varying float sparkle;
      void main() {
        int i=int(slot);
        vec4 swim=motions[i];
        vec3 p=position;
        float spine=max(0.,p.x+.28);
        float stroke=swim.x-4.7*spine;
        p.z+=spine*spine*swim.y*sin(stroke);
        p.y+=abs(p.y)*.06*sin(stroke+1.4)*spine;
        vec4 eye=modelViewMatrix*poses[i]*vec4(p,1.);
        vec3 n=normalMatrix*mat3(poses[i])*normal;
        n/=max(length(n),.0001);
        n*=sign(dot(n,-eye.xyz));
        float key=max(0.,dot(n,vec3(-.28,.74,.61)));
        float rim=1.-abs(dot(n,normalize(eye.xyz)));
        float gloss=max(0.,dot(n,vec3(-.15,.51,.845)));
        sparkle=pow(gloss,13.)*.19;
        tint=vec4(color*(.68+.63*key),swim.w);
        tint.rgb+=rim*rim*(.09+swim.z*.9)*vec3(1.,.83,.51)+swim.z*vec3(.16,.09,.01);
        tile=uv;
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader:`
      uniform sampler2D scales;
      uniform float day;
      varying vec4 tint;
      varying vec2 tile;
      varying float sparkle;
      void main() {
        vec3 dye=texture2D(scales,tile).rgb;
        vec3 c=tint.rgb;
        if(tile.x>=0.) {
          // A sparse screen door leaves the skeleton of the glass catfish
          // visible without adding a transparent draw or a per-fish depth sort.
          if(tint.a>.5 && mod(gl_FragCoord.x+gl_FragCoord.y,3.)<1.) discard;
          c=c*dye+sparkle;
        }
        gl_FragColor=vec4(c*mix(vec3(.68,.87,1.08),vec3(1.),day),1.);
        #include <colorspace_fragment>
      }
    `,
  })
  const mesh = new Mesh(new BufferGeometry(),material)
  mesh.frustumCulled = false
  mesh.visible = false
  let full: BufferGeometry | undefined, coarse: BufferGeometry | undefined
  let ids: string[] = []
  function reset(forms:string[]) {
    ids = forms
    full?.dispose()
    coarse?.dispose()
    full = coarse = undefined
    mesh.visible = false
  }
  function detail(simple:boolean) {
    mesh.geometry = simple ? coarse ??= join(ids,true) : full ??= join(ids,false)
    mesh.visible = true
    return mesh.geometry.boundingBox!
  }
  // Run only on a tap. Mirror the shader's tail flex for the intersected
  // triangles so overlapping bodies resolve to the frontmost visible UID.
  function hit(ray: Ray) {
    const { index, attributes } = mesh.geometry
    if (!index) return
    const slot = attributes.slot!, points = attributes.position!
    const a=new Vector3(), b=new Vector3(), c=new Vector3(), point=new Vector3()
    function skinVertex(out:Vector3, j:number, i:number) {
      out.fromBufferAttribute(points,j)
      const motion=motions[i]!, spine=Math.max(0,out.x+.28)
      const stroke=motion.x-4.7*spine
      out.z+=spine*spine*motion.y*Math.sin(stroke)
      out.y+=Math.abs(out.y)*.06*Math.sin(stroke+1.4)*spine
      out.applyMatrix4(poses[i]!)
    }
    let nearest=Infinity, picked:number | undefined
    for (let k=0;k<index.count;k+=3) {
      const j=index.getX(k), i=slot.getX(j)
      skinVertex(a,j,i)
      skinVertex(b,index.getX(k+1),i)
      skinVertex(c,index.getX(k+2),i)
      if (!ray.intersectTriangle(a,b,c,false,point)) continue
      const distance=point.distanceToSquared(ray.origin)
      if (distance<nearest) {
        nearest=distance
        picked=i
      }
    }
    return picked
  }
  function dispose() {
    reset([])
    material.dispose()
  }
  return { reset, detail, hit, mesh, poses, motions, day, dispose }
}
