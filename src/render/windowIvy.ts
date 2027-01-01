import {
  BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Float32BufferAttribute, Group, InstancedBufferAttribute,
  InstancedMesh, Mesh, MeshLambertMaterial, MeshPhongMaterial, Object3D, PlaneGeometry, TubeGeometry,
  Vector3, type Texture,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ivyPot, picture } from '../world/cabin'
import { generator } from '../world/layout'
import type { Level } from './adaptive'
import { foliageShader, type Foliage } from './foliage'
import { ivyPlanter } from './ivyPlanter'
import type { lighting } from './lighting'

type Light = Pick<ReturnType<typeof lighting>,'cabinLight'|'lanternLevels'|'uniforms'>

// Displace each node and its attached petiole together in cabin metres. The
// tendril tips bend with the travelling front, never with the player's feet.
const gust = foliageShader + `
  vec3 deflect(vec3 site, float weight) {
    float wave = windWave(site.xz,weight*.85,site.y*3.);
    return vec3(breeze.y,0.,breeze.z*.48) * (weight*wave*.029);
  }
`

function leaves(atlas:Texture, motion:Foliage, light:Light) {
  const mat = new MeshPhongMaterial({
    map:atlas, side:DoubleSide, alphaTest:.44, shininess:28, specular:0x172011,
  })
  mat.onBeforeCompile = shader => {
    const { cabinLight, lanternLevels, uniforms:{skyState} } = light
    Object.assign(shader.uniforms,motion,{ skyState, cabinLight, lanternLevels })
    shader.vertexShader = gust + `
      attribute vec3 sprout;
      uniform vec4 cabinLight, lanternLevels;
      varying vec2 blade;
      varying float spill;
    ` + shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      blade = uv;
      vMapUv = .5*(uv+sprout.xy);
    `).replace('#include <project_vertex>',`
      vec3 root = instanceMatrix[3].xyz;
      vec3 tip = (instanceMatrix*vec4(transformed,1.)).xyz;
      // The pendant filters through the curtain. Porch light also reaches
      // the older foliage against the jamb. Both follow the actual switches.
      float open = .16+.84*cabinLight.y;
      spill = (.56*cabinLight.w*open+.29*lanternLevels.x)*(.46+.54*uv.y);
      float flutter = windWave(root.xz,.2+sprout.z,root.x*6.);
      // Signed distance interpolates to zero at the petiole between rows.
      float freeLength = length(instanceMatrix[1].xyz)*(.78-uv.y);
      tip += deflect(root,sprout.z);
      tip.xz += breeze.yz * freeLength * flutter * .057;
      vec4 mvPosition = modelViewMatrix * vec4(tip,1.);
      gl_Position = projectionMatrix * mvPosition;
    `)
    shader.fragmentShader = 'varying vec2 blade; varying float spill; uniform vec4 skyState; uniform float damp;\n' +
      shader.fragmentShader.replace('#include <specularmap_fragment>',`
        #include <specularmap_fragment>
        float wet = max(damp,skyState.w);
        diffuseColor.rgb *= 1.-.12*wet;
        specularStrength *= .36+2.8*wet;
        // Small paired lights and lower rims on a few beads, pinned to the leaf.
        if (wet>.01) {
          vec2 p = blade*vec2(6.,5.);
          vec2 cell = floor(p);
          vec2 offset = fract(sin(vec2(dot(cell,vec2(17.,31.)),dot(cell,vec2(11.,7.))))*132.73);
          vec2 q = fract(p)-.23-.54*offset;
          float r = .061+.095*offset.x;
          float aa = max(.013,length(fwidth(p))*.34);
          float bead = 1.-smoothstep(r-aa,r+aa,length(q));
          float highlight = 1.-smoothstep(0.,.065+aa,length(q-vec2(-.037,.045)));
          float fade = wet*step(.62,offset.y)*(1.-smoothstep(.1,.31,aa));
          diffuseColor.rgb *= 1.-.24*bead*fade;
          totalEmissiveRadiance += fade*bead*(highlight+.08)*vec3(.53,.64,.69)*(.28+.72*skyState.x);
        }
      `)
      .replace('#include <opaque_fragment>',`
        #if NUM_DIR_LIGHTS > 0
          float back = max(0.,-dot(normal,directionalLights[0].direction));
          outgoingLight += .105*back*diffuseColor.rgb*directionalLights[0].color;
        #endif
        float rim = 1.-abs(dot(normal,geometryViewDir));
        outgoingLight += spill*(.54+rim*rim)*vec3(1.,.52,.16)*diffuseColor.rgb;
        #include <opaque_fragment>
      `)
  }
  return mat
}

type Point = [number,number,number]
type Shoot = { node:Vector3; root:Vector3; size:number; angle:number; flex:number; young:boolean }

// Keep the free ends, including the tips beside the seat. Only thin crowded
// growth against the frame. Estimate the blade centres in the window plane.
function thinOverlaps(shoots:Shoot[]) {
  const kept:{x:number; y:number; size:number}[]=[]
  return shoots.filter(({root,angle,size,flex})=>{
    const x=root.x+.26*size*Math.sin(angle)
    const y=root.y-.26*size*Math.cos(angle)
    if (flex<.6 && kept.some(p=>(x-p.x)**2+(y-p.y)**2<(.315*(size+p.size))**2)) return false
    kept.push({x,y,size})
    return true
  })
}

// All short petioles share one staging buffer. A triangular base tapers to
// the leaf notch, avoiding a separate TubeGeometry and seam per leaf.
function petioles(shoots:Shoot[]) {
  const mesh=new BufferGeometry()
  const vertices=shoots.length*4
  const position=new Float32BufferAttribute(vertices*3,3)
  const normal=new Float32BufferAttribute(vertices*3,3)
  const color=new Float32BufferAttribute(vertices*3,3)
  const flex=new Float32BufferAttribute(vertices,1)
  const index:number[]=[]
  const axis=new Vector3(), radial=new Vector3(), up=new Vector3(0,1,0)
  const gold=new Color('#b5af53'), green=new Color('#879347')
  for (const [i,shoot] of shoots.entries()) {
    const {node,root,young}=shoot
    const hue=young ? gold : green
    const start=4*i
    axis.subVectors(root,node).normalize()
    radial.crossVectors(axis,up).normalize()
    for (let j=0;j<4;j++) {
      const k=start+j
      if (j===3) {
        position.setXYZ(k,root.x,root.y,root.z)
        normal.setXYZ(k,axis.x,axis.y,axis.z)
      } else {
        const r=young ? .004 : .0055
        position.setXYZ(k,node.x+r*radial.x,node.y+r*radial.y,node.z+r*radial.z)
        normal.setXYZ(k,radial.x,radial.y,radial.z)
        index.push(k,start+(j+1)%3,start+3)
        radial.applyAxisAngle(axis,2*Math.PI/3)
      }
      color.setXYZ(k,hue.r,hue.g,hue.b)
      flex.setX(k,shoot.flex)
    }
  }
  mesh.setAttribute('position',position)
  mesh.setAttribute('normal',normal)
  mesh.setAttribute('color',color)
  mesh.setAttribute('flex',flex)
  mesh.setAttribute('uv',new Float32BufferAttribute(vertices*2,2))
  mesh.setIndex(index)
  return mesh
}

export function windowIvy(level: Level, atlas: Texture, motion: Foliage, light:Light) {
  const low = level==='low'
  const random = generator(1345)
  const planter = ivyPlanter(level)
  planter.setAttribute('flex',new Float32BufferAttribute(new Float32Array(planter.attributes.position!.count),1))
  const pieces = [planter]
  const shoots: Shoot[] = []
  const point = ([x,y,z]:Point) => new Vector3(picture.left+x,y,z)
  function stem(knots:Vector3[], radius:number, sides:number, steps:number, tone:string, hanging=false, weight=0) {
    const line = new CatmullRomCurve3(knots)
    const tube = new TubeGeometry(line,steps,radius,sides,false)
    const p = tube.getAttribute('position'), n = tube.getAttribute('normal')
    const colors:number[] = [], flex:number[] = []
    const base = new Color(tone), tip = new Color('#9fad40')
    const tint = new Color()
    for (let i=0;i<p.count;i++) {
      const t = Math.floor(i/(sides+1))/steps
      const shrink = hanging ? t*.72 : 0
      p.setXYZ(i,p.getX(i)-n.getX(i)*radius*shrink,p.getY(i)-n.getY(i)*radius*shrink,p.getZ(i)-n.getZ(i)*radius*shrink)
      tint.copy(base).lerp(tip,hanging ? t*t : 0).multiplyScalar(.92+.21*Math.cos(i%(sides+1)*Math.PI*4/sides))
      colors.push(tint.r,tint.g,tint.b)
      flex.push(hanging ? t*t : weight)
    }
    tube.setAttribute('color',new Float32BufferAttribute(colors,3))
    tube.setAttribute('flex',new Float32BufferAttribute(flex,1))
    pieces.push(tube)
    // Attach to the straight section between rendered rings, including on Low.
    return (t:number) => {
      const i=Math.min(steps-1,Math.floor(t*steps))
      return line.getPointAt(i/steps).lerp(line.getPointAt((i+1)/steps),t*steps-i)
    }
  }
  // Start below the soil surface, pass in front of the
  // projecting sill and follow the left jamb to the underside of the lintel.
  const trunk:Point[] = [
    [0,.39,ivyPot.z],[.015,.54,1.52],[-.021,.73,1.724],[.022,.92,1.71],[0,1.12,1.737],
    [-.024,1.33,1.727],[.021,1.57,1.716],[-.012,1.85,1.729],[0,2.12,1.737],
    [.02,2.35,1.714],[-.013,2.56,1.73],[.03,2.81,1.699],[.115,2.956,1.659],
    [.26,3.012,1.673],[.57,3.044,1.679],[.93,2.99,1.65],[1.31,3.02,1.659],[1.76,2.935,1.69],
  ]
  stem(trunk.map(point),.017,low?4:6,low?36:56,'#84542e')
  stem(trunk.slice(0,15).map(([x,y,z],i)=>point([x+.019*Math.sin(i*2.3),y,z-.014])),.007,low?3:4,low?25:38,'#aa7845')
  const twine = (path:Point[],radius:number) => stem(path.map(point),radius,low?3:4,low?7:10,'#e9be7d')
  for (const y of [1.12,2.12]) {
    // Two turns of hemp with a short loop tucked back into the binding.
    for (const h of [y-.008,y+.008]) twine([
      [-.055,h,1.758],[-.048,h,1.72],[.002,h,1.701],[.049,h,1.72],[.055,h,1.758],
    ],.006)
    twine([[0,y,1.703],[-.065,y+.021,1.691],[-.087,y,1.695],[-.063,y-.01,1.697],
      [-.01,y,1.701],[-.052,y-.033,1.696]],.005)
  }

  // A short stalk lets each blade sit in front of its runner. Keep the
  // attachment and the stalk on the same wind weight as the parent node.
  function leaf(node:Vector3, size:number, angle:number, flex=0, young=false) {
    const reach=size*(.12+.16*random())
    const root=node.clone()
    root.x+=Math.sin(angle)*reach
    root.y-=Math.cos(angle)*reach*.52
    root.z-=flex ? (random()-.27)*.074 : .042
    shoots.push({node,root,size,angle,flex,young})
  }

  // Sparse growth between the ties. Paired flushes crowd the elbow before
  // spilling over the lintel, with small lateral shoots along the timber.
  for (const [i,size,angle] of [
    [1,.104,.85],[2,.13,-1.18],[3,.155,.77],[3,.104,-.62],[5,.176,.81],
    [6,.14,-.83],[6,.115,1.12],[7,.187,.62],[9,.16,-1.15],[9,.197,.74],
    [10,.166,-.57],[11,.212,.96],[11,.129,-.32],[12,.195,.22],[13,.19,-1.38],
    [14,.213,-.71],[14,.16,1.39],[15,.164,.84],[16,.191,-.97],[17,.092,1.23],
  ] as const) leaf(point(trunk[i]!),size,angle,0,size<.12)

  function lateral(node:Vector3, dx:number, dy:number, flex:number) {
    const side=Math.sign(dx)
    const elbow=node.clone().add(new Vector3(dx*.48,dy*.31+.036,-.068))
    const end=node.clone().add(new Vector3(dx,dy,-.081))
    const branch=stem([node,elbow,end],.0043,3,4,'#869143',false,flex)
    leaf(branch(.28),.167,side*.35,flex)
    leaf(branch(.5),.156,side*1.42,flex)
    leaf(branch(.8),.121,-side*.52,flex,true)
    leaf(end,.084,side*.74,flex,true)
  }
  lateral(point(trunk[7]!),.204,-.115,0)
  lateral(point(trunk[11]!),.237,-.16,0)

  // The five leaders follow distinct arcs. Signed stations are distances
  // along the curve as a fraction of its length, with sign choosing the
  // side of the stem. Preserve open intervals between clusters of new growth.
  type Trail = [joint:number, knots:Point[], nodes:number[], width:number]
  const trails:Trail[] = [
    [13,[[.37,2.794,1.658],[.454,2.62,1.638],[.419,2.44,1.697],
      [.262,2.184,1.665],[.212,2.01,1.614],[.258,1.84,1.64]],
      [.04,-.09,.15,-.22,.29,.44,-.51,.54,-.61,-.78,.82,-.9,.98],.207],
    [14,[[.53,2.889,1.682],[.61,2.789,1.652],[.699,2.684,1.58],[.65,2.51,1.601]],
      [.1,-.2,.27,-.38,.57,-.72,.84,.99],.163],
    [15,[[.827,2.84,1.73],[.816,2.769,1.737],[.907,2.56,1.758],
      [1.051,2.435,1.713],[1.044,2.24,1.677]],
      [-.09,.135,-.24,.32,.39,-.46,.69,-.78,.87,-.99],.195],
    // At rest only the last few small leaves enter the seated view.
    [16,[[1.215,2.866,1.606],[1.245,2.632,1.627],[1.428,2.325,1.701],
      [1.392,2.117,1.69],[1.312,1.993,1.687],[1.368,1.745,1.68],[1.296,1.514,1.642]],
      [.04,-.086,.133,-.198,-.265,.31,-.435,.492,-.53,.58,-.687,.76,-.823,.89,-.948,.993],.204],
    [17,[[1.676,2.951,1.678],[1.576,2.871,1.709],[1.535,2.77,1.739]],
      [.22,-.52,.754,-.98],.165],
  ]
  for (const [i,knots,nodes,width] of trails) {
    const line=stem([trunk[i]!,...knots].map(point),width*.051,low?3:5,
      knots.length*(low?2:3),'#80713d',true)
    for (const station of nodes) {
      const t=Math.abs(station)
      const angle=Math.sign(station)*(.29+1.06*random())*(t>.96 ? .35 : 1)
      const size=width*(1.09-.65*t**2.1)*(.87+.27*random())
      leaf(line(t),size,angle,t*t,t>.73 || size<.108)
    }
    if (i===15 || i===16) {
      const t=i===15 ? .46 : .28
      lateral(line(t),i===15 ? -.161 : .225,-.21,t*t)
    }
  }
  lateral(point(trunk[5]!),.132,-.18,0)
  lateral(point(trunk[16]!),.278,-.12,0)
  lateral(point(trunk[12]!),.286,-.099,0)
  leaf(point(trunk[15]!),.195,-.64)
  leaf(point(trunk[13]!),.175,.38)
  leaf(point(trunk[7]!),.125,-.61)

  const visible=low ? thinOverlaps(shoots) : shoots
  pieces.push(petioles(visible))

  const body = new MeshLambertMaterial({vertexColors:true})
  body.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,motion)
    shader.vertexShader = gust + 'attribute float flex; varying vec2 bark;\n' +
      shader.vertexShader.replace('#include <begin_vertex>',`
        vec3 transformed = position + deflect(position,flex);
        bark = uv;
      `)
    shader.fragmentShader = 'varying vec2 bark;\n' + shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 grit = bark*320.;
      float fleck = fract(sin(dot(floor(grit),vec2(17.13,54.71)))*3718.49);
      diffuseColor.rgb *= 1.+(fleck-.48)*.4*(1.-smoothstep(.5,2.8,length(fwidth(grit))));
    `)
  }
  const support = new Mesh(mergeGeometries(pieces),body)
  const rows = low ? 2 : 3
  const blade = new PlaneGeometry(1,1,low?2:4,rows)
  const p = blade.getAttribute('position')
  for (let i=0;i<p.count;i++) {
    const x=p.getX(i), y=p.getY(i)-.28
    // Cup the lobes about the midrib and roll the end away from the glass.
    // Compensate for interpolation across the row containing v=.78 so
    // that the notch meets the petiole at the local origin on either LOD.
    const curve=y*y-.22*(1/rows-.22)
    p.setXYZ(i,x+.11*curve,y,.29*Math.abs(x)-.37*curve+.21*x*y)
  }
  blade.computeVertexNormals()
  const canopy = new InstancedMesh(blade,leaves(atlas,motion,light),visible.length)
  const sprout:number[] = [], transform = new Object3D()
  let i=0
  for (const shoot of shoots) {
    const {root,size,angle,flex,young}=shoot
    transform.position.copy(root)
    const tilt = (random()-.33)*(flex ? .89 : .74)
    transform.rotation.set(tilt,(random()-.5)*(flex ? 1.48 : 1.13),angle,'ZXY')
    const width=low && flex<.6 ? 1.135*size : size
    transform.scale.set(width,width*(.93+.22*random()),width)
    const value = .76+.58*random()
    const tint=new Color(1.03+.34*random(),1.06,.81+.28*random()).multiplyScalar(value)
    const tile=random()<.5 ? 0 : 1
    // Sample even the omitted leaves so Auto preserves tilt and colour.
    if (shoot!==visible[i]) continue
    transform.updateMatrix()
    canopy.setMatrixAt(i,transform.matrix)
    canopy.setColorAt(i,tint)
    sprout.push(tile,young?0:1,flex)
    i++
  }
  blade.setAttribute('sprout',new InstancedBufferAttribute(new Float32Array(sprout),3))
  canopy.computeBoundingSphere()
  canopy.boundingSphere!.radius += .07
  canopy.name = 'ivy leaves'
  support.name = 'ivy pot and vines'
  const group = new Group().add(support,canopy)
  group.name = 'window ivy'
  return group
}
