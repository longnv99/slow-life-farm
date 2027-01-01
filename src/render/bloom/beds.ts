import { understory } from './understory'
import { DoubleSide, Mesh, MeshLambertMaterial, type Group, type Texture } from 'three'
import { foliageShader, type Foliage } from '../foliage'
import { landscapeLayer } from '../graphics'
import { nectar, type Nectar, type Plant } from './patch'
import { transmission } from './seasons'
import { porch } from './porch'
import { garden } from './garden'
import { trees } from './trees'

function bedMaterial(motion:Foliage, range:number, exposure:number, map?:Texture) {
  const material=new MeshLambertMaterial({
    side:DoubleSide,vertexColors:true,map:map??null,alphaTest:map ? .27 : 0,
  })
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,motion,{reach:{value:range},exposure:{value:exposure}})
    shader.vertexShader=foliageShader+`
      uniform vec4 seasons;
      uniform float reach, falling, exposure;
      attribute vec3 pivot;
      attribute vec4 traits;
      varying float petal, coverage;
    `+shader.vertexShader.replace('#include <begin_vertex>',`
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
    shader.fragmentShader='varying float petal, coverage; uniform float damp, exposure;\n'+shader.fragmentShader
      .replace('#include <color_fragment>',`
        #include <color_fragment>
        if(coverage<1. && coverage<=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))) discard;
        diffuseColor.rgb*=1.-.15*damp*exposure;
      `).replace('#include <opaque_fragment>',transmission)
  }
  return material
}

export function plantBeds(world:Group, motion:Foliage, low:boolean) {
  const perches:Nectar[]=[]
  nectar.set(world,perches)
  const beds: Array<{mesh:Mesh,x:number,z:number,limit:number}>=[]
  const add:Parameters<Plant>[0]=(name,patch,range,map)=>{
    perches.push(...patch.perches)
    const geometry=patch.geometry(!!map)
    const exposure=name==='gerbera' || name==='dry-basket' ? 0 : name==='porch' ? .48 : 1
    const mesh=new Mesh(geometry,bedMaterial(motion,range,exposure,map))
    mesh.name=name
    mesh.receiveShadow=true
    const sphere=geometry.boundingSphere!
    sphere.radius+=map ? 2 : .4
    if(range>50) mesh.layers.enable(landscapeLayer)
    beds.push({mesh,x:sphere.center.x,z:sphere.center.z,limit:(range+sphere.radius+.5)**2})
    world.add(mesh)
  }
  for(const plant of [trees,porch,garden,understory]) plant(add,low)
  return (x:number,z:number)=>{
    for(const bed of beds) bed.mesh.visible=(x-bed.x)**2+(z-bed.z)**2<=bed.limit
  }
}
