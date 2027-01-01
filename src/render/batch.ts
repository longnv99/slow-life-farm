import { awning, canopy } from '../world/shelter'
import { chimney, entry, ivyPot, mattress, picture, sash } from '../world/cabin'
import { woodMap } from './wood'
import { signboards, type Sign } from './signage'
import grain from './highlandPine.webp'
import { pond } from '../world/ground'
import { timberSection } from './timber'
import { hydrangeaGeometry, daisyGeometry } from './flowers'
import {
  BoxGeometry,
  BufferAttribute,
  CanvasTexture,
  Color,
  CylinderGeometry,
  SphereGeometry,
  DodecahedronGeometry,
  Group,
  InstancedMesh,
  InstancedBufferAttribute,
  MeshStandardMaterial,
  Object3D,
  RepeatWrapping,
  ShaderChunk,
  SRGBColorSpace,
  type BufferGeometry,
  type Material,
  type Texture,
  Matrix4,
} from 'three'
import { fieldSpan } from './terrainDetail'
import type { lighting } from './lighting'
import type { terrain } from './terrain'
import { generator, land } from '../world/layout'
import { pineTexture } from './shore'
import { grassGeometry } from './grass'

function paintSoil(tile: HTMLCanvasElement) {
  const rand = generator(420)
  const c = tile.getContext('2d', { willReadFrequently: true })!
  c.fillStyle = '#67412a'
  c.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 32000; i++) {
    const x = rand() * 512,
      y = rand() * 512,
      size = 1 + rand() ** 4 * 8
    c.fillStyle = rand() > 0.47 ? '#23130d77' : '#a16a3a77'
    c.beginPath()
    c.ellipse(x, y, size, size * (0.43 + rand() * 0.6), rand() * 3, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#f1bb7445'
    c.fillRect(x - size * 0.5, y - size * 0.65, size, 1)
  }
  // Bake scattered grit, a dark contact edge and a small lit facet into
  // the existing soil/bump tile. No geometry or per-frame texture updates.
  for (let i = 0; i < 290; i++) {
    const x = rand() * 512, y = rand() * 512
    const size = 1 + 3.5 * rand() ** 3
    const angle = Math.PI * rand()
    c.fillStyle = '#2414089c'
    c.beginPath()
    c.ellipse(x, y + .7, size * 1.21, size * .86, angle, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = rand() > .8 ? '#b6a186b0' : '#ac7a51ae'
    c.beginPath()
    c.ellipse(x, y, size, size * .72, angle, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#f1d7a480'
    c.fillRect(x - .45 * size, y - .48 * size, size * .7, .8)
  }
}

// Each map has a fixed seed and sampler. Own one set for the lifetime of the scene.
export function createMaps(pending: Array<() => void>) {
  function tile(width: number, paint: (canvas: HTMLCanvasElement) => void) {
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = 512
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    pending.push(() => paint(canvas))
    return map
  }
  const wood: Texture = woodMap(grain)
  wood.wrapS = wood.wrapT = RepeatWrapping
  return { wood, pine: pineTexture(), soil: tile(512, paintSoil) }
}

export type Maps = ReturnType<typeof createMaps> & { signs?: MeshStandardMaterial }

// Grade and optional outward axis, packed into three signed bytes per plank.
type Finish = readonly [number, number, number]
const grades = { plain: 0, smooth: 1, rough: 2 }
// A short vertical section with a 13% bevel on each side of the top.
const capFinish: Finish = [3, 0, 0]
type Instance = { finish?: Finish; matrix: Matrix4; color: Color; bind?: (mesh: InstancedMesh, index: number) => void }

// A moving prop can share the scenery draws. Upload just its contiguous
// instances when the pivot changes, keeping each part's original local pose.
export class BatchJoint extends Group {
  private parts: { local: Matrix4; mesh: InstancedMesh; index: number }[] = []
  private transform = new Matrix4()

  include(item: Instance) {
    const local = item.matrix.clone()
    this.updateMatrix()
    item.matrix.premultiply(this.matrix)
    item.bind = (mesh, index) => this.parts.push({ local, mesh, index })
  }

  sync() {
    this.updateMatrix()
    for (const { local, mesh, index } of this.parts) {
      mesh.setMatrixAt(index, this.transform.multiplyMatrices(this.matrix, local))
      mesh.instanceMatrix.addUpdateRange(index * 16, 16)
      mesh.instanceMatrix.needsUpdate = true
    }
  }
}
type Shape =
  | 'riverStone'
  | 'soil'
  | 'plank'
  | 'box'
  | 'log'
  | 'pot'
  | 'rock'
  | 'bush'
  | 'pane'
  | 'bloom'
  | 'blade'

export class Batch {
  signs: Sign[] = []
  group = new Group()
  private paint = new Object3D()
  private buckets = new Map<Shape, Instance[]>()
  random = generator(583)

  private finishGrade: Finish = [0,0,0]

  // Wall boards can be shared with the room. Keep their inward faces untreated.
  finishWood(grade: keyof typeof grades, outwardX = 0, outwardZ = 0) {
    this.finishGrade = [grades[grade], outwardX, outwardZ]
  }

  constructor(readonly maps: Maps) {}

  put(
    shape: Shape | 'cap',
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
    tint = 1,
  ) {
    this.paint.position.set(x, y, z)
    this.paint.scale.set(w, h, d)
    this.paint.rotation.set(rx, ry, rz, 'YXZ')
    // Rotate the unit extrusion before scaling along its longest axis.
    const cap = shape === 'cap'
    if (shape === 'plank' || shape === 'cap') {
      shape = 'plank'
      if (cap || (h > w && h >= d)) {
        this.paint.rotateZ(Math.PI/2)
        this.paint.scale.set(h,w,d)
      } else if (d > w && d > h) {
        this.paint.rotateY(-Math.PI/2)
        this.paint.scale.set(d,h,w)
      }
    }
    this.paint.updateMatrix()
    if (!this.buckets.has(shape)) this.buckets.set(shape, [])
    const item: Instance = { matrix: this.paint.matrix.clone(), color: new Color(color).multiplyScalar(tint) }
    if (shape === 'plank') item.finish = cap ? capFinish : this.finishGrade
    this.buckets.get(shape)!.push(item)
    return item
  }

  board(color: string, x: number, y: number, z: number, w: number, h: number, d: number, rz = 0, ry = 0) {
    this.put('plank', color, x, y, z, w, h, d, 0, ry, rz, 0.83 + this.random() * 0.26)
  }

  finish(wetness?: { value: number }, contact?: ReturnType<typeof terrain>['contact'],
    light?: ReturnType<typeof lighting>) {
    // A valve or a sliding door only uses a few shapes. Do not allocate
    // the other meshes' geometry, masks or shader materials for every batch.
    let matte: MeshStandardMaterial | undefined
    let timber: MeshStandardMaterial | undefined
    const plain = () => matte ??= new MeshStandardMaterial({ roughness: .87 })
    // Classify stationary pieces once, before upload. Moving doors have
    // local transforms and no weather uniform.
    // Share the precompiled timber program with extensions outside the initial view.
    // Otherwise the first turn blocks on separate screen and reflection programs.
    const finishTimber: Material['onBeforeCompile'] = shader => {
      shader.uniforms.damp = wetness ?? { value:0 }
      shader.uniforms.lanternLevels = light?.lanternLevels ?? { value:[0,0,0,0] }
      shader.uniforms.cabinLight = light?.cabinLight ?? {value:[0,1,0,0]}
      shader.uniforms.room = light?.room ?? { value: [0,0,0,0] }
      shader.uniforms.dayRay = light?.uniforms.sun ?? { value: [0,1,-1] }
      shader.uniforms.conditions = light?.uniforms.skyState ?? { value:[0,1,0,0] }
      shader.uniforms.openingsLight = light?.openingsLight ?? { value: [0,0,0] }
      shader.uniforms.contactMap = { value: contact?.map ?? null }
      shader.uniforms.walker = contact?.feet ?? { value: [0,0,0,0] }
      shader.vertexShader = 'attribute vec3 finishWood; varying vec2 milling; attribute float exposure; varying vec3 timber; varying float exposed;\n' + shader.vertexShader.replace(
        '#include <beginnormal_vertex>', `#include <beginnormal_vertex>
        // X points up on a post. Tip the normals before Three applies the
        // instance scale, so shallow and steep caps catch different light.
        bool cap = finishWood.x == ${capFinish[0]}.;
        if (cap) objectNormal.x += .13 * dot(abs(normal.yz), vec2(1.));`).replace(
        '#include <begin_vertex>', `#include <begin_vertex>
        if (cap) transformed.yz *= 1.-.26*(position.x+.5);
        timber = (instanceMatrix*vec4(transformed,1.)).xyz;
        vec3 span = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
        vec3 local = transformed * span;
        // Round stock has a non-negative UV island offset by two in U.
        vec2 cut = abs(normal.x) > .99 ? local.yz : vec2(local.x,local.y+local.z);
        if (uv.x > 1.5) cut = vec2(local.y,(uv.x-2.)*span.x*3.14);
        vec2 offset = fract(float(gl_InstanceID)*vec2(.317,.583));
        milling = vec2(0.);
        // A flat bevel is a separate face on the shared extrusion. Polish the
        // arris, darken the thirsty cut ends, stagger the scale between boards.
        vec2 outward = finishWood.yz;
        vec2 facing = (mat3(instanceMatrix)*normal).xz;
        if (finishWood.x > 0. && (dot(outward,outward) == 0. || dot(facing,outward) > .001)) {
          float edge = step(.1,abs(normal.y*normal.z));
          float foot = 1.-smoothstep(.04,.49,timber.y);
          milling = cap ? vec2(1., .12 + edge*.18)
                        : vec2(finishWood.x, edge*.26 - abs(normal.x)*.25 - foot*.12);
          cut *= vec2(.74+.28*offset.x, .86+.3*offset.y);
        }
        vMapUv = cut*vec2(.42,.84) + offset;
        exposed = exposure;`)
      shader.fragmentShader = 'varying vec2 milling; uniform vec3 dayRay; uniform vec4 conditions; uniform vec4 room, lanternLevels,cabinLight; uniform vec3 openingsLight; varying vec3 timber; uniform sampler2D contactMap; uniform vec4 walker; varying float exposed; uniform float damp;\n' +
        shader.fragmentShader.replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          float sunThroughGlass = 1.;
          float windowFill = .19+.81*cabinLight.y;
          roughnessFactor += (.63 - sampledDiffuseColor.g)*.19;
          // Reuse the linear pine sample. More open pores and stronger latewood
          // on sawn stock, a satin finish on the handrail and planed joinery.
          if (milling.x > 0.) {
            float grain = clamp(sampledDiffuseColor.g-.63,-.34,.24);
            float rough = milling.x-1.;
            diffuseColor.rgb *= 1.+milling.y + grain*(.18+rough*.61);
            roughnessFactor += -.16 + rough*.26 - grain*.35;
            // Only the submerged piles reach this far below the deck.
            // Wick water up the existing grain without a seam or extra map.
            if (timber.y < -.20) {
              float wet = 1.-smoothstep(.065,.2,timber.y+${land.level}+grain*.15);
              diffuseColor.rgb *= 1.-wet*vec3(.67,.61,.52);
              roughnessFactor -= wet*.32;
            }
          }
          float weather = exposed;
          // One tread straddles the drip line. Use the same footprint as rain
          // and audio instead of the plank's centre sample.
          if (abs(timber.x)<1.6 && timber.z< -2. && timber.z> -3. && timber.y<.17)
            weather = 1.-smoothstep(-.01,.01,timber.z+${canopy.halfZ-awning.z});
          float film = damp*weather*(.73+.27*(1.-sampledDiffuseColor.g));
          roughnessFactor = max(.37,roughnessFactor-film*.35);
          diffuseColor.rgb *= 1.-film*vec3(.32,.34,.31);
          // The plank floor hides the terrain. Reuse its baked green channel
          // under furniture and jambs without another decal or render pass.
          if (walker.z > .5 && abs(timber.y) < .038) {
            vec2 offset = timber.xz-walker.xy;
            float shade = .33*walker.w*(1.-smoothstep(.0,.32,dot(offset,offset)));
            float contact = texture2D(contactMap,.5+timber.xz*vec2(1.,-1.)/${fieldSpan}.).g;
            diffuseColor.rgb *= (1.-shade)*(.24+.76*contact);
          }
          // Warm spill on the boards remains visible from the window after
          // the shared close-range light fades. Both circuits are switchable.
          if (timber.z<1.994 && timber.z> -22. && abs(timber.x)<5.) {
            bool pier = timber.z< -10.;
            vec3 toLight = timber-(pier ? vec3(-1.35,1.2,-18.55) : vec3(1.26,1.318,-1.8));
            float strength = pier ? lanternLevels.y : lanternLevels.x;
            float r2 = dot(toLight,toLight);
            // Above the .019 m deck only the supporting post is this close.
            // The bronze skirt shades the bevel from the unshadowed bulb,
            // and the shaft catches bounced light rather than full spill.
            if (pier && timber.y>.02 && r2<1.5) {
              diffuseColor.rgb *= 1.-strength*.86*smoothstep(.94,.977,timber.y);
              strength *= .40;
            }
            totalEmissiveRadiance += diffuseColor.rgb*vec3(1.,.435,.113)*strength
              * (1.-smoothstep(1.,12.,r2))*1.64/(.52+r2);
          }
          if (timber.z<1.994 && timber.z> -3. && abs(timber.x)<5.25) {
            // Raised threads in the coir runner. Fade the weave at distance.
            vec2 mat = abs(timber.xz-vec2(${entry.x},1.314));
            if (timber.y>.005 && timber.y<.019 && mat.x<.796 && mat.y<.39) {
              float edge = min(.796-mat.x,.39-mat.y);
              float border = step(.038,edge)*step(edge,.083)+step(.099,edge)*step(edge,.113);
              float weave = sin(mat.y*295.)*cos(mat.x*204.)*(1.-smoothstep(.9,3.,length(vViewPosition)));
              float braid = step(.35,cos(mat.x*29.+mat.y*32.)*cos(mat.x*29.-mat.y*32.));
              diffuseColor.rgb = mix(vec3(.42,.231,.097),vec3(.115,.104,.045),max(border,.35*braid))
                *(.69+.53*sampledDiffuseColor.g+.16*weave);
            }
            float grain = clamp(sampledDiffuseColor.g-.61,-.37,.24);
            diffuseColor.rgb *= 1.+grain*.71;
            vec2 post = vec2(min(abs(abs(timber.x)-2.1),abs(abs(timber.x)-4.8)),timber.z+1.45);
            vec2 planter = vec2(abs(timber.x)-3.61,timber.z+1.14);
            vec2 vine = timber.xz-vec2(${ivyPot.x},${ivyPot.z});
            float foot = min(min(dot(post,post),dot(planter,planter)),dot(vine,vine)*3.4);
            diffuseColor.rgb *= .58+.42*smoothstep(.01,.21,foot+timber.y*timber.y);
            // Two broad pools of indirect light from the real room. Distance
            // falloff keeps the apron legible without another light or pass.
            vec2 windowGap = vec2(max(0.,abs(timber.x-(${(picture.left+picture.right)/2}))-1.68),1.94-timber.z);
            vec2 doorGap = vec2(timber.x-${entry.x},1.84-timber.z);
            float spill = windowFill*(room.x+.24*room.y)/(1.+1.32*dot(windowGap,windowGap))
              + room.x*(.56+.37*openingsLight.x)/(1.+dot(doorGap,doorGap));
            float envelope = 1.-smoothstep(2.82,3.61,timber.y);
            totalEmissiveRadiance += vec3(1.,.54,.23)*diffuseColor.rgb*spill*envelope*(.83-.54*room.z);

            vec3 offset = abs(timber-vec3(3.58,2.57,1.51));
            float bulb = float(all(lessThan(offset,vec3(.12,.16,.12))));
            float halo = 1./(1.+dot(offset,offset)*5.);
            totalEmissiveRadiance += vec3(1.,.46,.12)*lanternLevels.x*(bulb*3.3+diffuseColor.rgb*halo*1.78);
            float corner = smoothstep(.0,.38,abs(timber.z-1.918));
            diffuseColor.rgb *= .69+.31*max(corner,smoothstep(0.,.45,timber.y));
          }
          // Diffuse interreflection in the two enclosed timber rooms only.
          // Gate at the wall midplanes, including the front and back gables.
          if (walker.z > .5 && timber.y < 6.1 && abs(timber.z-6.) < 4.5) {
            vec2 pos = timber.xz-vec2(0.,6.);
            bool cabin = abs(pos.x) < 5. && abs(pos.y) < 4.;
            bool store = abs(pos.x+18.) < 4.5;
            if (cabin || (store && timber.y < 3.57)) {
              if (store) pos.x += 18.;
              vec2 gap = (cabin ? vec2(5.,4.) : vec2(4.5))-abs(pos);
              float edge = smoothstep(0.,.46,min(gap.x,gap.y));
              float foot = smoothstep(.0,.47,timber.y);
              diffuseColor.rgb *= .69+.31*max(edge,foot);
              float fade = 1.-smoothstep(2.46,3.57,timber.y);
              if (cabin) {
                float underRoof = 1.-smoothstep(5.75,6.0,timber.y+.52*abs(timber.x));
                fade = (.34+.66*fade)*underRoof;
                float junction = smoothstep(.02,.23,min(gap.x,gap.y));
                diffuseColor.rgb *= .8+.2*max(junction,1.-foot);
                if (timber.y<.04) {
                  vec2 bed = abs(timber.xz-vec2(${mattress.x},${mattress.z}))-vec2(${mattress.width/2},${mattress.length/2});
                  float base = length(max(bed,vec2(0.)));
                  float leg = length(bed+.075);
                  vec2 table = abs(timber.xz-vec2(-1.73,5.84));
                  float chair = length(vec2(abs(timber.x+.97)-.161,table.y-.79));
                  float oak = length(table-vec2(.396,.943));
                  diffuseColor.rgb *= .48+.52*smoothstep(.033,.165,min(chair,oak));
                  diffuseColor.rgb *= (.56+.44*smoothstep(0.,.29,base))*(.45+.55*smoothstep(.038,.172,leg));
                }
              }
              float entry = cabin ? openingsLight.x : dot(openingsLight.yz,vec2(.5));
              vec2 threshold = pos+vec2(cabin ? -${entry.x} : 0.,4.);
              float sky = (.07+.49*room.z)*entry/(1.+.18*dot(threshold,threshold));
              vec3 bounce = vec3(.73,.82,1.)*sky;
              if (cabin) {
                vec2 sill = pos+vec2(${-sash.x},-4.);
                bounce += vec3(.56,.73,1.)*room.w*(.06+.39*room.z)/(1.+dot(sill,sill));
                vec3 reading=timber-vec3(4.23,1.09,9.43);
                bounce += vec3(1.,.49,.14)*cabinLight.z*1.43/(.58+dot(reading,reading));
                vec3 fire = timber-vec3(${chimney.x-.94},.86,${chimney.z});
                bounce += vec3(1.,.39,.11)*room.y*.65/(1.+.42*dot(fire,fire));
                // Low-frequency window fill and a filtered projection of
                // the muntins onto the floor. Follow sun, porch and cloud
                // cover even when the shadow map cannot resolve 35 mm bars.
                vec2 windowGap = vec2(timber.x-(${(picture.left+picture.right)/2}),timber.z-2.);
                bounce += vec3(.98,.93,.87)*room.z*windowFill*1.29/(1.+.185*dot(windowGap,windowGap));
                // A soft sky reflection on the floor follows the opening
                // even when the direct sun is above the overhang.
                if (abs(timber.y)<.04) {
                  vec2 glow = vec2(windowGap.x-.14*windowGap.y,windowGap.y-1.15);
                  bounce += vec3(1.05,.94,.83)*room.z*windowFill/(1.+dot(glow,glow)*.39);
                }
                if (abs(timber.y)<.04 && dayRay.z<-.01) {
                  vec2 ray = dayRay.xy/(-dayRay.z);
                  vec2 at = vec2(timber.x,timber.y)+ray*windowGap.y;
                  float u = (at.x+${-picture.left}) /${picture.right-picture.left};
                  float blur = .019+.009*windowGap.y;
                  float pane = smoothstep(.014,.05,min(u,1.-u))
                    *smoothstep(${picture.sill},${picture.sill+.08},at.y)
                    *(1.-smoothstep(2.86,3.19,at.y+ray.y*4.22));
                  vec3 dividers = abs(at.x-vec3(${picture.bars.join(',')}));
                  float grid = min(dividers.x,min(dividers.y,dividers.z));
                  if (at.y<${picture.rail}) {
                    float frame = abs(abs(at.x+2.26-1.26*cabinLight.x)-.61);
                    grid = min(grid,frame);
                  }
                  float bars = smoothstep(.0,.035+blur,grid)*smoothstep(.0,.049+blur,abs(at.y-${picture.rail}));
                  // Project both gathered hems with the same falloff as
                  // the cloth. At full draw only diffuse sky light remains.
                  float tie = at.y-1.25;
                  float gather = .292-.155*exp(-3.5*tie*tie);
                  float hem = 2.26*(1.-gather)*cabinLight.y-.015;
                  float hemGap = hem-abs(at.x-(${(picture.left+picture.right)/2}));
                  float aperture = smoothstep(0.,.072+blur,hemGap);
                  sunThroughGlass = 1.-pane*(1.-aperture*bars);
                  float dapple = .8+.2*sin(11.*at.x+sin(7.*at.y))*sin(23.*at.y+at.x*5.);
                  bounce += vec3(3.37,2.20,1.38)*aperture*bars*pane*dapple*conditions.x*(1.-conditions.y);
                }
                bounce += vec3(1.,.605,.31)*room.x*(.18+.27*foot)/(1.+.046*dot(pos,pos));
              }
              totalEmissiveRadiance += diffuseColor.rgb*bounce*fade;
            }
          }`).replace('#include <lights_fragment_begin>',ShaderChunk.lights_fragment_begin.replace(
            'getDirectionalLightInfo( directionalLight, directLight );',
            '$&\n        directLight.color *= sunThroughGlass;'))
    }
    // Grazing angles catch the sky while plants remain visible straight through the pane.
    const finishGlass: Material['onBeforeCompile'] = shader => {
      shader.uniforms.damp = wetness ?? { value:0 }
      shader.uniforms.cabinLight = light?.cabinLight ?? {value:[0,1,0,0]}
      shader.uniforms.rainGlass = light?.glass ?? { value:[0,1,1] }
      shader.uniforms.lightState = light?.uniforms.skyState ?? { value:[1,0,0,0] }
      shader.vertexShader = 'varying vec3 pane; varying vec3 paneNormal;\n' + shader.vertexShader.replace(
        '#include <begin_vertex>', '#include <begin_vertex>\npane = (instanceMatrix*vec4(position,1.)).xyz; paneNormal = normalize(mat3(instanceMatrix)*normal);')
      shader.fragmentShader = 'uniform vec3 rainGlass; uniform vec4 lightState,cabinLight; uniform mat4 modelMatrix; varying vec3 pane; varying vec3 paneNormal; uniform float damp;\n' + shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        `
        float edge = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 3.0);
        outgoingLight = mix(outgoingLight, vec3(0.68,0.88,1.0), 0.26 + edge*0.42);
        // Thin blue-green edge and a soft sky band on the sloping panes.
        float skyBand = smoothstep(.05,.52,normal.y) * (.45 + .55*edge);
        outgoingLight += vec3(.036,.077,.085)*skyBand;
        diffuseColor.a += edge*.31 + skyBand*.038;
        if (abs(pane.z-${picture.z}.)<.01 && pane.x>${picture.left} && pane.x<${picture.right}) {
          if(pane.x>-2.89 && pane.x<-2.89+1.26*cabinLight.x && pane.y<2.71) discard;
          diffuseColor.a = .032+.34*edge;
          // Virtual images of the pendant and lamp, mirrored about the glass.
          vec3 reflected=normalize(cameraPosition-(modelMatrix*vec4(pane,1.)).xyz);
          if(reflected.z>0.){
            vec2 h=pane.xy-reflected.xy*3.84/max(.01,reflected.z)-vec2(-1.73,2.26);
            vec2 b=pane.xy-reflected.xy*2.006/max(.01,reflected.z)-vec2(-4.46,2.16);
            vec2 n=pane.xy-reflected.xy*7.43/max(.01,reflected.z)-vec2(4.23,1.09);
            float glow=cabinLight.w*(1./(1.+5.*dot(h,h))+1./(1.+19.*dot(b,b)))+cabinLight.z/(1.+14.*dot(n,n));
            outgoingLight+=vec3(1.,.56,.19)*glow;
            diffuseColor.a+=.31*glow;
          }
          // World-space beads on the fixed picture glass only. Leave the
          // line of sight to the dock clear. Low uses the static layer.
          float side = smoothstep(.26,.89,abs(pane.x+.70));
          float wet = lightState.w*side*(1.-smoothstep(3.,7.,length(vViewPosition)));
          if (wet>.003) {
            vec2 cell = pane.xy*vec2(23.,17.);
            float column = fract(sin(floor(cell.x)*43.16)*4245.3);
            float tick = rainGlass.x*(.18+column*.53);
            float trail = step(.73,column)*(1.-rainGlass.y)*(1.-rainGlass.z);
            cell.y += trail*(tick-.76*sin(tick));
            vec3 key = fract(floor(cell).xyx*vec3(.1031,.103,.0973));
            key += dot(key,key.yzx+33.33);
            vec3 seed = fract((key.xxy+key.yzz)*key.zyx);
            vec2 q = fract(cell)-.5-(seed.xy-.5)*.54;
            float size = .047+.103*seed.z+.048*trail;
            float bead = 1.-smoothstep(size*.62,size+.023,length(q));
            float streak = (1.-smoothstep(.01,.035,abs(q.x)))*smoothstep(0.,.12,q.y)
              *(1.-smoothstep(.13,.36,q.y))*trail;
            float glint = smoothstep(.18,.74,dot(q/size,vec2(-.67,-.8)));
            float cover = wet*(.76*bead+.26*streak)*smoothstep(.11+.35*rainGlass.y,.68,seed.y);
            diffuseColor.a += cover;
            outgoingLight = mix(outgoingLight,vec3(.039,.09,.13)+glint*(.42+1.6*lightState.x),cover);
          }
          outgoingLight = mix(outgoingLight,vec3(.52,.69,.81)*lightState.x,.42*edge);
        }
        // Only the outside skin of each pane. World coordinates keep the
        // menisci attached as the camera passes through the doorway.
        bool roof = paneNormal.y > .8;
        vec2 grid = (roof ? pane.xz : vec2(pane.x+pane.z,pane.y*.81))*12.;
        float aa = min(.14,length(fwidth(grid))*.39);
        if (damp > .001 && (roof || (pane.x>8. && dot(paneNormal.xz,pane.xz-14.) > 3.8))) {
          vec3 h = fract(floor(grid).xyx*vec3(.1031,.103,.0973));
          h += dot(h,h.yzx+33.33);
          vec2 seed = fract((h.xx+h.yz)*h.zy);
          vec2 p = fract(grid)-.2-.6*fract(h.xz*17.);
          float radius = (.047+.115*seed.x)*damp;
          float d = length(p);
          float bead = 1.-smoothstep(radius-aa,radius+aa,d);
          float fade = (1.-smoothstep(5.,13.,length(vViewPosition)))*
            smoothstep(.41,.7,seed.y)*damp;
          float glint = 1.-smoothstep(.0,.083+aa,length(p+vec2(.038,.055)));
          diffuseColor.a += fade*bead*.59;
          outgoingLight = mix(outgoingLight,vec3(.056,.107,.14)+glint*(.18+.59*lightState.x),fade*bead);
        }
        #include <opaque_fragment>
      `,
      )
    }
    const finishGround: Material['onBeforeCompile'] = shader => {
      shader.uniforms.room = light?.room ?? { value:[0,0,0,0] }
      shader.uniforms.film = wetness ?? {value:0}
      shader.vertexShader = 'attribute float exposure; varying vec3 rockPoint; varying float exposed;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nexposed = exposure; rockPoint = (instanceMatrix*vec4(position,1.)).xyz;')
      shader.fragmentShader = 'uniform vec4 room; varying vec3 rockPoint; varying float exposed; uniform float film;\n'+shader.fragmentShader.replace(
        '#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        diffuseColor.rgb *= 1.-.32*film*exposed;
        roughnessFactor -= .38*film*exposed;
        if (abs(rockPoint.z+1.45)<.23 && rockPoint.y<.38) {
          float foot = smoothstep(.01,.29,rockPoint.y);
          diffuseColor.rgb *= .61+.39*foot;
          totalEmissiveRadiance += vec3(.12,.054,.021)*room.x*diffuseColor.rgb;
        }`)
    }
    const wood = () => {
      if (!timber) {
        timber = new MeshStandardMaterial({ map: this.maps.wood, roughness: .72 })
        timber.onBeforeCompile = finishTimber
      }
      return timber
    }
    const create: Record<Shape, () => [BufferGeometry, Material]> = {
      plank: () => [timberSection(), wood()],
      log: () => {
        const post = new CylinderGeometry(.46, .5, 1, 9)
        const uv = post.getAttribute('uv')
        for (let i=0; i<uv.count; i++) uv.setX(i,uv.getX(i)+2)
        return [post, wood()]
      },
      pane: () => {
        const glass = new MeshStandardMaterial({
          transparent: true, opacity: .198, roughness: .23, depthWrite: false,
        })
        glass.onBeforeCompile = finishGlass
        return [new BoxGeometry(), glass]
      },
      soil: () => {
        const earth = this.maps.soil
        const soil = new MeshStandardMaterial({ map: earth, bumpMap: earth, bumpScale: .012 })
        soil.onBeforeCompile = finishGround
        return [new BoxGeometry(), soil]
      },
      rock: () => {
        const stone = new MeshStandardMaterial({ roughness: .87, vertexColors:true })
        stone.onBeforeCompile = finishGround
        const block = new DodecahedronGeometry(.56)
        const points = block.getAttribute('position')
        const colors = new Float32Array(points.count*3)
        for(let i=0;i<points.count;i++) {
          const t=.84+points.getY(i)*.56
          colors.fill(t,i*3,i*3+3)
        }
        block.setAttribute('color',new BufferAttribute(colors,3))
        return [block, stone]
      },
      riverStone: () => {
        const g = new SphereGeometry(.53,12,8)
        const p = g.getAttribute('position')
        const colors = new Float32Array(p.count*3)
        for (let i=0;i<p.count;i++) {
          const x=p.getX(i), y=p.getY(i), z=p.getZ(i)
          const grain = Math.sin(17*x+7*y)*Math.cos(11*z-3*x)
          p.setXYZ(i,x*(1+.32*y+.13*grain),y*(1+.19*grain-.24*x),z*(1-.38*x+.11*grain))
          colors.fill(.58+.69*y+.092*grain,i*3,i*3+3)
        }
        g.setAttribute('color',new BufferAttribute(colors,3))
        g.computeVertexNormals()
        // Project from below the submerged base so the grit wraps down the sides.
        const uv = g.getAttribute('uv')
        for (let i=0;i<uv.count;i++) {
          const scale = .45/Math.max(.58,.82+p.getY(i))
          uv.setXY(i,.5+scale*p.getX(i),.5+scale*p.getZ(i))
        }
        const stone = new MeshStandardMaterial({
          roughness:.84, vertexColors:true, bumpMap:this.maps.soil, bumpScale:.026,
        })
        stone.onBeforeCompile = shader => {
          shader.uniforms.waterline = { value:pond.height }
          shader.vertexShader = 'varying float bankY;\n'+shader.vertexShader.replace(
            '#include <begin_vertex>', '#include <begin_vertex>\nbankY=(instanceMatrix*vec4(position,1.)).y;')
          shader.fragmentShader = 'varying float bankY; uniform float waterline;\n'+shader.fragmentShader.replace(
            '#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
            float grit = texture2D(bumpMap,vBumpMapUv).r;
            float wet = 1.-smoothstep(.009,.055,bankY-waterline+.041*(grit-.14));
            diffuseColor.rgb *= clamp(.77+1.7*grit,.68,1.54)*(1.-.44*wet);
            roughnessFactor -= .56*wet;`)
        }
        return [g,stone]
      },
      box: () => [new BoxGeometry(), plain()],
      pot: () => [new CylinderGeometry(.5, .35, 1, 12), plain()],
      bush: () => [hydrangeaGeometry(false), plain()],
      bloom: () => [daisyGeometry(), plain()],
      blade: () => [grassGeometry(), plain()],
    }
    const add = (shape: Shape, items: Instance[], geo: BufferGeometry, mat: Material) => {
      const mesh = new InstancedMesh(geo, mat, items.length)
      if (shape==='plank' || shape==='log' || shape==='soil' || shape==='rock') {
        // Extensions without a shelter map are uniformly exposed (outdoor
        // plots) or dry (doors and stalls). Repeat one byte for the batch.
        const shelter = wetness && contact?.shelter
        const mask = new Uint8Array(shelter ? items.length : 1)
        if (shelter) {
          for (let i=0; i<items.length; i++) {
            const m = items[i]!.matrix.elements
            if (!shelter.height(m[12],m[14])) mask[i] = 255
          }
        } else if (wetness) mask[0] = 255
        geo.setAttribute('exposure',new InstancedBufferAttribute(mask,1,true,shelter ? 1 : items.length))
      }
      if (shape === 'plank' || shape === 'log') {
        const painted = items.some(item => item.finish?.[0])
        const finish = new Int8Array(painted ? items.length * 3 : 3)
        if (painted) items.forEach((item, i) => finish.set(item.finish!, i*3))
        geo.setAttribute('finishWood',new InstancedBufferAttribute(finish,3,false,painted ? 1 : items.length))
      }
      mesh.name = shape
      for (const [i, item] of items.entries()) {
        mesh.setMatrixAt(i, item.matrix)
        mesh.setColorAt(i, item.color)
        item.bind?.(mesh, i)
      }
      mesh.castShadow = !['pane', 'blade', 'bloom'].includes(shape)
      mesh.receiveShadow = shape !== 'pane'
      this.group.add(mesh)
    }
    for (const [shape, items] of this.buckets) {
      const [geo, mat] = create[shape]()
      if (shape !== 'blade') {
        add(shape, items, geo, mat)
        continue
      }
      // Split only the dense, static grass. Share one geometry and material.
      const regions = new Map<number, Instance[]>()
      for (const item of items) {
        const m = item.matrix.elements
        const key = Math.floor(m[12] / 12) * 100 + Math.floor(m[14] / 12)
        let region = regions.get(key)
        if (!region) regions.set(key, region = [])
        region.push(item)
      }
      for (const region of regions.values()) add(shape, region, geo, mat)
    }
    if (this.signs.length) {
      this.group.add(signboards(this.signs, this.maps))
      this.signs.length = 0
    }
    // Instance buffers and BatchJoint now own their own copies.
    this.buckets.clear()
    return this.group
  }
}
