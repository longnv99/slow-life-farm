import {
  BufferGeometry, DoubleSide, Matrix4, Mesh, ShaderMaterial, Vector2, Vector3, Vector4, type Ray, type Texture,
} from 'three'
import { sculpt } from './sculpt'
import { tankLimit } from '../../fishing/aquarium'
import { expectedWeight } from '../../fishing/catalog'

export function fullness(speciesId: number, cm: number, grams: number) {
  return Math.max(.86,Math.min(1.16,Math.sqrt(grams/expectedWeight(speciesId,cm))))
}

export function shoal(skin: Texture | null, models?: ArrayBuffer) {
  const poses = Array.from({length:tankLimit},()=>new Matrix4())
  const motions = Array.from({length:tankLimit},()=>new Vector4())
  // Signed turn rate and fin type. The landing rig leaves both at zero.
  const bends = Array.from({length:tankLimit},()=>new Vector2())
  const day = {value:1}
  const material = new ShaderMaterial({
    vertexColors:true, side:DoubleSide,
    uniforms:{
      poses:{value:poses}, motions:{value:motions}, bends:{value:bends}, day, scales:{value:skin},
    },
    vertexShader:`
      attribute float slot;
      attribute vec2 flex;
      uniform mat4 poses[${tankLimit}];
      uniform vec4 motions[${tankLimit}];
      uniform vec2 bends[${tankLimit}];
      varying vec4 tint;
      varying vec2 tile;
      varying vec3 surface;
      void main() {
        int i=int(slot);
        vec4 swim=motions[i];
        vec2 bend=bends[i];
        vec3 p=position;
        // A ray undulates the edges of the disc and trails a flexible whip.
        bool ray=bend.y>1.5;
        float spine=ray ? max(0.,p.x)*1.4 : max(0.,p.x+.28);
        float stroke=swim.x-4.7*spine;
        float beat=sin(stroke);
        float wave=sin(ray ? .85*swim.x-10.*p.x-1.8*abs(p.z) : .67*swim.x-7.*p.x+4.*p.y);
        float fan=(bend.y>0. ? min(1.9*swim.y,.117) : min(swim.y,.15))*wave;
        // Let the head lead. Trade the tail stroke for a curved spine in a
        // turn, with less deflection at the tips of broad paired fins.
        float curve=bend.x*max(0.,.14-abs(p.z));
        float slope=2.*spine*curve;
        p.z+=spine*spine*(curve+(1.-.84*abs(bend.x))*swim.y*beat);
        p.x-=spine*slope*slope/6.;
        p.y+=abs(p.y)*.48*swim.y*cos(stroke)*spine;
        // Bettas fold the soft fin rays on a power stroke and fan out at rest.
        if (bend.y==1.) p.y*=1.-min(1.,abs(flex.x))*max(0.,swim.y-.02)*1.8;
        if (flex.x>2.) p.y+=fan*(flex.x-3.)*.09;
        else {
          p.z+=fan*flex.x*.12;
          p.y+=abs(flex.x)*fan*.072;
        }
        vec4 eye=modelViewMatrix*poses[i]*vec4(p,1.);
        vec3 bentNormal=normal;
        bentNormal.xz+=vec2(-normal.z,normal.x)*slope;
        vec3 n=normalMatrix*mat3(poses[i])*bentNormal;
        n/=max(length(n),.0001);
        n*=sign(dot(n,-eye.xyz));
        float key=max(0.,dot(n,vec3(-.28,.74,.61)));
        float rim=1.-abs(dot(n,normalize(eye.xyz)));
        float gloss=max(0.,dot(n,vec3(-.15,.51,.845)));
        float ridge=max(0.,-flex.y);
        float sheen=pow(gloss,19.)*(.22+.045*beat);
        surface=vec3(sheen+ridge*.082,flex.y,swim.z*rim);
        vec3 fill=mix(vec3(.41,.49,.58),vec3(.66,.72,.76),.5+.5*n.y);
        tint=vec4(color*(fill+.76*key+ridge*.17),swim.w);
        tint.rgb+=rim*rim*.155*vec3(1.,.83,.51);
        tile=uv;
        gl_Position=projectionMatrix*eye;
      }
    `,
    fragmentShader:`
      uniform sampler2D scales;
      uniform float day;
      varying vec4 tint;
      varying vec2 tile;
      varying vec3 surface;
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
        c*=mix(vec3(.68,.87,1.08),vec3(1.),day);
        // Follow the fins without an outline pass or extra mesh.
        c+=vec3(1.,.78,.29)*smoothstep(.37,.82,surface.z);
        gl_FragColor=vec4(c,1.);
        #include <colorspace_fragment>
      }
    `,
  })
  const mesh = new Mesh(new BufferGeometry(),material)
  mesh.frustumCulled = false
  mesh.visible = false
  let full: BufferGeometry | undefined, coarse: BufferGeometry | undefined
  let nearPlan: false | readonly boolean[] = false
  let ids: string[] = []
  function reset(forms:string[]) {
    ids = forms
    full?.dispose()
    coarse?.dispose()
    full = coarse = undefined
    mesh.visible = false
  }
  function detail(simple:boolean | readonly boolean[]) {
    if (!models) throw new Error('Fish meshes must be loaded before displaying a catch')
    // At most one close-up batch and one distant batch, even across profile changes.
    if (simple === true) mesh.geometry = coarse ??= sculpt(models,ids,true)
    else {
      if (simple !== nearPlan) {
        full?.dispose()
        full = undefined
        nearPlan = simple
      }
      mesh.geometry = full ??= sculpt(models,ids,simple)
    }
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
      const motion=motions[i]!, bend=bends[i]!, disc=bend.y>1.5
      const spine=disc ? Math.max(0,out.x)*1.4 : Math.max(0,out.x+.28)
      const stroke=motion.x-4.7*spine
      const spread=flex.getX(j)
      const wave=(bend.y>0 ? Math.min(1.9*motion.y,.117) : Math.min(motion.y,.15))*
        Math.sin(disc ? .85*motion.x-10*out.x-1.8*Math.abs(out.z) : .67*motion.x-7*out.x+4*out.y)
      const curve=bend.x*Math.max(0,.14-Math.abs(out.z))
      const slope=2*spine*curve
      out.z+=spine*spine*(curve+(1-.84*Math.abs(bend.x))*motion.y*Math.sin(stroke))
      out.x-=spine*slope*slope/6
      out.y+=Math.abs(out.y)*.48*motion.y*Math.cos(stroke)*spine
      if (bend.y===1) out.y*=1-Math.min(1,Math.abs(spread))*Math.max(0,motion.y-.02)*1.8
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
  return { reset, detail, hit, mesh, poses, motions, bends, day, dispose }
}
