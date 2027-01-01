import { understory } from './understory'
import { DoubleSide, Mesh, MeshLambertMaterial, Sphere, Vector4, type Frustum, type FrustumArray, type Group, type Texture } from 'three'
import { foliageShader, type Foliage } from '../foliage'
import { landscapeLayer } from '../graphics'
import { nectar, type Nectar, type Patch, type Plant } from './patch'
import { transmission } from './seasons'
import { porch } from './porch'
import { garden } from './garden'
import { trees } from './trees'

interface Bed { name:string; patch:Patch; reach:number; exposure:number }

function bedMaterial(motion:Foliage, a:Bed, b:Bed, map?:Texture) {
  const settings=new Vector4(a.reach,a.exposure,b.reach,b.exposure)
  const split=a.patch.count
  const material=new MeshLambertMaterial({
    side:DoubleSide,vertexColors:true,map:map??null,alphaTest:map ? .27 : 0,
  })
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,motion,{bed:{value:settings},split:{value:split}})
    shader.vertexShader=foliageShader+`
      uniform vec4 seasons;
      uniform vec4 bed;
      uniform int split;
      uniform float falling;
      attribute vec3 pivot;
      attribute vec4 traits;
      varying float petal, coverage, exposure;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
      vec2 params=gl_VertexID<split ? bed.xy : bed.zw;
      float reach=params.x;
      exposure=params.y;
      float type=traits.y;
      petal=step(0.,type);
      float season=type<.5 ? 1. : type<1.5 ? seasons.x : type<2.5 ? seasons.y :
                   type<3.5 ? seasons.z : seasons.w;
      float size=smoothstep(.57*traits.z,.43+.57*traits.z,season);
      vec3 transformed=mix(pivot,position,size);
      coverage=1.-smoothstep(.8*reach,reach,distance(brush.xz,position.xz));
      float wave=windWave(transformed.xz,.32*transformed.y,transformed.x);
      // Sprays taper to a bare twig, unlike the heads on flexible stalks.
      float flex=reach>50. ? size*traits.x : traits.x;
      transformed.xz+=flex*wave*breeze.yz;
      transformed.y-=flex*.32*damp*exposure;
      if(traits.w>=0.){
        float t=fract(falling*.145+traits.w);
        float drift=t*8.+37.*traits.w;
        float show=step(0.,falling)*(1.-smoothstep(.85,1.,t));
        transformed=pivot+(position-pivot)*size*show;
        transformed.xz+=t*(.54*breeze.yz+.48*vec2(sin(drift),cos(drift*1.3)));
        transformed.y+=.13*sin(drift)*t-t*pivot.y;
      }
    `)
    shader.fragmentShader='varying float petal, coverage, exposure; uniform float damp;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        if(coverage<1. && coverage<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))) discard;
        diffuseColor.rgb*=1.-.15*damp*exposure;
      `).replace('#include <opaque_fragment>',transmission)
  }
  return material
}

// A pair can show either half or both in one contiguous range. Select it
// per camera, before WebGLRenderer uploads or submits the static index.
function site(bed:Bed, padding:number) {
  const sphere=bed.patch.sphere
  sphere.radius+=padding
  return {sphere, limit:(bed.reach+sphere.radius+.5)**2, active:true}
}
type Site=ReturnType<typeof site>
function cullPair(mesh:Mesh, a:Site, b:Site, split:number) {
  const temp=new Sphere()
  const total=mesh.geometry.index!.count
  const shown=(s:Site, frustum:Frustum | FrustumArray)=>
    s.active && frustum.intersectsSphere(temp.copy(s.sphere).applyMatrix4(mesh.matrixWorld))
  mesh.intersectsFrustum=frustum=>{
    const first=shown(a,frustum), second=shown(b,frustum)
    const start=first ? 0 : split
    mesh.geometry.setDrawRange(start,(second ? total : split)-start)
    return first || second
  }
}

const pairs:Record<string,string>={cherry:'jacaranda',porch:'ferns',straw:'tithonia',cosmos:'gerbera'}

export function plantBeds(world:Group, motion:Foliage, low:boolean, pending?:Array<()=>void>) {
  const perches:Nectar[]=[]
  nectar.set(world,perches)
  const beds: Array<{mesh:Mesh,a:Site,b?:Site}>=[]
  const waiting=new Map<string,Bed>()
  const add:Parameters<Plant>[0]=(name,patch,reach,map)=>{
    perches.push(...patch.perches)
    const exposure=name==='gerbera' || name==='dry-basket' ? 0 : name==='porch' ? .48 : 1
    const bed={name,patch,reach,exposure}
    const partner=pairs[name]
    if(partner) {
      waiting.set(partner,bed)
      return
    }
    const first=waiting.get(name)
    waiting.delete(name)
    const geometry=first ? first.patch.geometry(patch) : patch.geometry()
    const mesh=new Mesh(geometry,bedMaterial(motion,first??bed,bed,map))
    mesh.name=first ? first.name+'+'+name : name
    mesh.receiveShadow=true
    const padding=map ? 2 : .4
    const a=site(first??bed,padding)
    geometry.boundingSphere=a.sphere.clone()
    if(first) {
      const b=site(bed,padding)
      geometry.boundingSphere.union(b.sphere)
      cullPair(mesh,a,b,first.patch.indexCount)
      beds.push({mesh,a,b})
    } else beds.push({mesh,a})
    if(reach>50) mesh.layers.enable(landscapeLayer)
    world.add(mesh)
  }
  for(const plant of [trees,porch,garden,understory]) plant(add,low,pending)
  if(waiting.size) throw Error('Missing flower bed partner')
  return (x:number,z:number)=>{
    for(const {mesh,a,b} of beds) {
      a.active=(x-a.sphere.center.x)**2+(z-a.sphere.center.z)**2<=a.limit
      if(b) b.active=(x-b.sphere.center.x)**2+(z-b.sphere.center.z)**2<=b.limit
      mesh.visible=a.active || !!b?.active
    }
  }
}
