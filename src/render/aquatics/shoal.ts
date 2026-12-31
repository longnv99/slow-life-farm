import {
  BufferAttribute, BufferGeometry, DoubleSide, Matrix4, Mesh, ShaderMaterial, Vector3, Vector4, type Ray, type Texture,
} from 'three'
import { sculpt } from './sculpt'
import { anatomy } from './anatomy'
import { tankLimit } from '../../fishing/aquarium'
import { expectedWeight } from '../../fishing/catalog'

// One buffer per LOD and one draw for the school, even for completely
// different silhouettes. Rebuild only on a change of occupants.
function join(forms: string[], coarse: boolean, models?: ArrayBuffer) {
  const shapes = new Map<string, BufferGeometry>()
  const parts = forms.map(id => {
    if (!shapes.has(id)) shapes.set(id, (models && sculpt(models,id,coarse)) ?? anatomy(id,coarse))
    return shapes.get(id)!
  })
  const vertices = parts.reduce((n,g) => n + g.attributes.position!.count, 0)
  const geometry = new BufferGeometry()
  for (const name of ['position','uv','color','normal','flex']) {
    const size = name==='uv' || name==='flex' ? 2 : 3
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

export function shoal(skin: Texture | null, models?: ArrayBuffer) {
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
      attribute vec2 flex;
      uniform mat4 poses[${tankLimit}];
      uniform vec4 motions[${tankLimit}];
      varying vec4 tint;
      varying vec2 tile;
      varying vec2 surface;
      void main() {
        int i=int(slot);
        vec4 swim=motions[i];
        vec3 p=position;
        float spine=max(0.,p.x+.28);
        float stroke=swim.x-4.7*spine;
        float beat=sin(stroke);
        float wave=sin(.67*swim.x-7.*p.x+4.*p.y);
        float fan=min(swim.y,.15)*wave;
        p.z+=spine*spine*swim.y*beat;
        p.y+=abs(p.y)*.48*swim.y*cos(stroke)*spine;
        if (flex.x>2.) p.y+=fan*(flex.x-3.)*.09;
        else {
          p.z+=fan*flex.x*.12;
          p.y+=abs(flex.x)*fan*.072;
        }
        vec4 eye=modelViewMatrix*poses[i]*vec4(p,1.);
        vec3 n=normalMatrix*mat3(poses[i])*normal;
        n/=max(length(n),.0001);
        n*=sign(dot(n,-eye.xyz));
        float key=max(0.,dot(n,vec3(-.28,.74,.61)));
        float rim=1.-abs(dot(n,normalize(eye.xyz)));
        float gloss=max(0.,dot(n,vec3(-.15,.51,.845)));
        float ridge=max(0.,-flex.y);
        float sheen=pow(gloss,19.)*(.22+.045*beat);
        surface=vec2(sheen+ridge*.082,flex.y);
        vec3 fill=mix(vec3(.41,.49,.58),vec3(.66,.72,.76),.5+.5*n.y);
        tint=vec4(color*(fill+.76*key+ridge*.17),swim.w);
        tint.rgb+=rim*rim*(.155+swim.z*.9)*vec3(1.,.83,.51)+swim.z*vec3(.16,.09,.01);
        tile=uv;
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader:`
      uniform sampler2D scales;
      uniform float day;
      varying vec4 tint;
      varying vec2 tile;
      varying vec2 surface;
      void main() {
        vec3 dye=texture2D(scales,tile).rgb;
        vec3 c=tint.rgb;
        if(tile.x>=0.) {
          // A sparse screen door leaves the skeleton of the glass catfish
          // visible without adding a transparent draw or a per-fish depth sort.
          if(tint.a>.5 && mod(gl_FragCoord.x+gl_FragCoord.y,3.)<1.) discard;
          c=c*dye+surface.x*vec3(.79,.93,1.);
          // Glints follow the staggered crescents of the skin atlas.
          // Fade them below pixel size and bypass the pattern on Low.
          if(surface.y>0.) {
            vec2 st=mod(vec2(tile.x,1.-tile.y)*vec2(1880.,1008.),vec2(188.,112.));
            st=(st-vec2(5.))/vec2(178.,66.);
            bool deep=surface.y>64.;
            vec2 grid=st*vec2(deep ? surface.y-64. : surface.y,deep ? 16. : 8.);
            float clarity=1.-smoothstep(.18,.65,max(fwidth(grid.x),fwidth(grid.y)));
            float h=fract(grid.y)-.5;
            float arc=fract(grid.x+.5*mod(floor(grid.y),2.)+.81*h*h);
            float shine=max(0.,1.-abs(arc-.25)*5.)*max(0.,1.-abs(h+.14)*2.);
            float detail=clarity*smoothstep(.24,.32,st.x);
            c+=detail*(shine*(.072+surface.x)*vec3(.82,.95,1.)-.13*step(arc,.14)*c);
          }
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
    mesh.geometry = simple ? coarse ??= join(ids,true,models) : full ??= join(ids,false,models)
    mesh.visible = true
    return mesh.geometry.boundingBox!
  }
  // Run only on a tap. Mirror the shader's tail flex for the intersected
  // triangles so overlapping bodies resolve to the frontmost visible UID.
  function hit(ray: Ray) {
    const { index, attributes } = mesh.geometry
    if (!index) return
    const slot = attributes.slot!, points = attributes.position!, flex = attributes.flex!
    const a=new Vector3(), b=new Vector3(), c=new Vector3(), point=new Vector3()
    function skinVertex(out:Vector3, j:number, i:number) {
      out.fromBufferAttribute(points,j)
      const motion=motions[i]!, spine=Math.max(0,out.x+.28)
      const stroke=motion.x-4.7*spine
      const spread=flex.getX(j)
      const wave=Math.min(motion.y,.15)*Math.sin(.67*motion.x-7*out.x+4*out.y)
      out.z+=spine*spine*motion.y*Math.sin(stroke)
      out.y+=Math.abs(out.y)*.48*motion.y*Math.cos(stroke)*spine
      if (spread>2) out.y+=wave*(spread-3)*.09
      else {
        out.z+=wave*spread*.12
        out.y+=wave*Math.abs(spread)*.072
      }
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
