import {
  CatmullRomCurve3, Color, DoubleSide, Float32BufferAttribute, Group, InstancedBufferAttribute,
  InstancedMesh, Mesh, MeshLambertMaterial, MeshPhongMaterial, Object3D, PlaneGeometry, TubeGeometry,
  Vector3, type Texture, type Vector4,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { ivyPot, picture } from '../world/cabin'
import { generator } from '../world/layout'
import type { Level } from './adaptive'
import { foliageShader, type Foliage } from './foliage'
import { ivyPlanter } from './ivyPlanter'

// Displace each node and its attached petiole together in cabin metres. The
// tendril tips bend with the travelling front, never with the player's feet.
const gust = foliageShader + `
  vec3 deflect(vec3 site, float weight) {
    float wave = windWave(site.xz,weight*.85,site.y*3.);
    return vec3(breeze.y,0.,breeze.z*.48) * (weight*wave*.029);
  }
`

function leaves(atlas:Texture, motion:Foliage, skyState:{value:Vector4}) {
  const mat = new MeshPhongMaterial({
    map:atlas, side:DoubleSide, alphaTest:.44, shininess:37, specular:0x172011,
  })
  mat.onBeforeCompile = shader => {
    Object.assign(shader.uniforms,motion,{ skyState })
    shader.vertexShader = gust + `
      attribute vec3 sprout;
      varying vec2 blade;
    ` + shader.vertexShader.replace('#include <uv_vertex>',`
      #include <uv_vertex>
      blade = uv;
      vMapUv = .5*(uv+sprout.xy);
    `).replace('#include <project_vertex>',`
      vec3 root = instanceMatrix[3].xyz;
      vec3 tip = (instanceMatrix*vec4(transformed,1.)).xyz;
      float flutter = windWave(root.xz,.2+sprout.z,root.x*6.);
      float freeLength = length(tip-root);
      tip += deflect(root,sprout.z);
      tip.xz += breeze.yz * freeLength * flutter * .057;
      vec4 mvPosition = modelViewMatrix * vec4(tip,1.);
      gl_Position = projectionMatrix * mvPosition;
    `)
    shader.fragmentShader = 'varying vec2 blade; uniform vec4 skyState; uniform float damp;\n' +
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
  }
  return mat
}

type Point = [number,number,number]
export function windowIvy(level: Level, atlas: Texture, motion: Foliage, skyState:{value:Vector4}) {
  const low = level==='low'
  const random = generator(1345)
  const planter = ivyPlanter(level)
  planter.setAttribute('flex',new Float32BufferAttribute(new Float32Array(planter.attributes.position!.count),1))
  const pieces = [planter]
  const shoots: { root:Vector3; size:number; angle:number; flex:number; young:boolean }[] = []
  const point = ([x,y,z]:Point) => new Vector3(picture.left+x,y,z)
  function stem(knots:Point[], radius:number, sides:number, steps:number, tone:string, hanging=false) {
    const line = new CatmullRomCurve3(knots.map(point))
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
      flex.push(hanging ? t*t : 0)
    }
    tube.setAttribute('color',new Float32BufferAttribute(colors,3))
    tube.setAttribute('flex',new Float32BufferAttribute(flex,1))
    pieces.push(tube)
    return line
  }
  // Start below the soil surface, pass in front of the
  // projecting sill and follow the left jamb to the underside of the lintel.
  const trunk:Point[] = [
    [0,.39,ivyPot.z],[.015,.54,1.52],[-.021,.73,1.724],[.022,.92,1.71],[0,1.12,1.737],
    [-.024,1.33,1.727],[.021,1.57,1.716],[-.012,1.85,1.729],[0,2.12,1.737],
    [.02,2.35,1.714],[-.013,2.56,1.73],[.03,2.81,1.699],[.115,2.956,1.659],
    [.26,3.012,1.673],[.57,3.044,1.679],[.99,3.008,1.65],[1.36,3.02,1.659],[1.69,2.958,1.69],
  ]
  stem(trunk,.017,low?5:7,low?46:78,'#84542e')
  stem(trunk.slice(0,15).map(([x,y,z],i)=>[x+.019*Math.sin(i*2.3),y,z-.014]),.007,4,low?34:65,'#aa7845')
  for (const y of [1.12,2.12]) {
    // Two turns of hemp with a short loop tucked back into the binding.
    for (const h of [y-.008,y+.008]) stem([
      [-.055,h,1.758],[-.048,h,1.72],[.002,h,1.701],[.049,h,1.72],[.055,h,1.758],
    ],.006,4,10,'#e9be7d')
    stem([[0,y,1.703],[-.065,y+.021,1.691],[-.087,y,1.695],[-.063,y-.01,1.697],
      [-.01,y,1.701],[-.052,y-.033,1.696]],.005,4,12,'#dcae6b')
  }
  for (const [i,size,angle] of [[1,.105,.85],[2,.131,-.54],[3,.118,.69],[5,.17,.45],[6,.115,-.95],
    [7,.227,.83],[9,.193,.91],[10,.17,-.6],[11,.246,.83],[12,.236,.51],[14,.213,-.71],[15,.18,.62]] as const) {
    const root = point(trunk[i]!)
    // A short petiole sets each fixed blade clear of the moulding.
    const tip = root.clone()
    tip.z -= i===1 ? .025 : i===6 || i===7 ? .04 : .07
    const start = trunk[i]!
    stem([start,[start[0],start[1],tip.z]],.004,4,2,'#879338')
    shoots.push({root:tip,size:size*1.08,angle,flex:0,young:size<.13})
  }
  // Different arcs and node spacing, dropping on either side of the mullion.
  const trails: [number, Point[], number, number][] = [
    [13,[[.31,2.77,1.723],[.404,2.45,1.763],[.361,2.18,1.748],[.386,1.97,1.776],[.334,1.755,1.731]],11,.247],
    [14,[[.53,2.86,1.699],[.587,2.63,1.681],[.618,2.399,1.699],[.711,2.29,1.718]],7,.201],
    [15,[[.894,2.84,1.724],[.948,2.525,1.762],[1.034,2.34,1.784],[.984,2.153,1.744]],8,.239],
    // One strand bows away from the pane, just into the seated upper-left
    // field of view. The return shoot stays short to leave open sky beside it.
    [16,[[1.266,2.855,1.705],[1.304,2.568,1.747],[1.393,2.264,1.69],
      [1.302,1.987,1.693],[1.368,1.745,1.68],[1.296,1.514,1.642]],11,.218],
    [17,[[1.642,2.852,1.714],[1.537,2.791,1.742],[1.496,2.71,1.751]],3,.12],
  ]
  for (const [i,knots,count,width] of trails) {
    const line = stem([trunk[i]!,...knots],width*.039,low?3:5,count*(low?2:3),'#765129',true)
    for (let k=0;k<count;k++) {
      const node = (k+.42)/count
      // The new growth on the low strand has shorter internodes.
      const t = i===16 ? 1-(1-node)**1.71 : node
      const angle = ((k+i)%2 ? 1 : -1)*(.22+.64*random())
      const size = width*(1.1-.86*node**1.6)*(.91+.2*random())
      shoots.push({root:line.getPointAt(t),size,angle,flex:t*t,young:size<.135 || node>.68})
    }
  }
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
  const blade = new PlaneGeometry(1,1,low?2:4,low?2:4)
  const p = blade.getAttribute('position')
  for (let i=0;i<p.count;i++) {
    const x=p.getX(i), y=p.getY(i)-.28
    p.setXYZ(i,x,y,.14*Math.abs(x)-.19*y*y)
  }
  blade.computeVertexNormals()
  const canopy = new InstancedMesh(blade,leaves(atlas,motion,skyState),shoots.length)
  const sprout:number[] = [], transform = new Object3D()
  for (const [i,{root,size,angle,flex,young}] of shoots.entries()) {
    transform.position.copy(root)
    const atFrame = !flex || root.y>2.89
    transform.rotation.set(atFrame ? .11 : -.22+.45*random(),(random()-.5)*(atFrame ? .33 : .83),angle,'ZXY')
    transform.scale.set(size,size*(.93+.22*random()),size)
    transform.updateMatrix()
    canopy.setMatrixAt(i,transform.matrix)
    canopy.setColorAt(i,new Color(1.08+random()*.25,1.02+random()*.22,.92+random()*.26))
    sprout.push(i%2,young?0:1,flex)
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
