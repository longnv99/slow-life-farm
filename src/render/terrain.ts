import {
  CanvasTexture,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  Vector4,
  Mesh,
  MeshStandardMaterial,
  BufferGeometry,
  Float32BufferAttribute,
  RepeatWrapping,
} from 'three'
import { generator, land, radius } from '../world/layout'

import type { Pose } from '../world/navigation'
import { flags, landing, pathStart, paving } from '../world/ground'
import type { Surroundings } from '../world/surroundings'
import { addStones, fieldSpan, packGrain, paintVerge, stones } from './terrainDetail'

function paintGrain(grain: HTMLCanvasElement) {
  // State of the D92 grain sequence after the old colour map was painted.
  const random = generator(411937905)
  const brush = grain.getContext('2d', { willReadFrequently: true })!
  brush.fillStyle = '#aaaaaa'
  brush.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 76000; i++) {
    brush.fillStyle = random() < 0.45 ? '#18110a44' : '#fffffe55'
    brush.fillRect(random() * 512, random() * 512, random() * 5 + 0.6, random() * 2 + 0.5)
  }
}

export function terrain(air: Surroundings, size: number, pending: Array<() => void>, roots: number[], lanternLevels = {value:new Vector4(0,0,0,0)}) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const grain = document.createElement('canvas')
  grain.width = grain.height = 512
  const rocks = stones()
  pending.push(() => {
    paintGrain(grain)
    paintVerge(canvas, rocks, roots)
    detail.image.data = packGrain(grain)
    detail.needsUpdate = true
  })
  const map = new CanvasTexture(canvas)
  map.anisotropy = 4
  const detail = new DataTexture(null, 512, 512)
  detail.flipY = detail.generateMipmaps = true
  detail.minFilter = LinearMipmapLinearFilter
  detail.magFilter = LinearFilter
  detail.wrapS = detail.wrapT = RepeatWrapping
  detail.repeat.set(48, 48)
  detail.anisotropy = 4
  const material = new MeshStandardMaterial({ map, bumpMap: detail, bumpScale: 0.018 })
  const roofs = air.shelter.zones.map(r => new Vector4(r.x,r.z,r.halfX,r.halfZ))
  const moisture = { value: 0 }
  const contact = { shelter:air.shelter, map, feet: { value: new Vector4() } }
  function update(pose: Pose) {
    contact.feet.value.set(pose.x, pose.z, 1, 1-Math.min(1,Math.max(0,pose.lift-pose.surface.height)*2))
    moisture.value = air.wetness
    air.shelter.zones.forEach((r,i) => { roofs[i]!.z = air.shelter.active(i) ? r.halfX : -1 })
  }
  material.onBeforeCompile = (shader) => {
    shader.uniforms.lanternLevels = lanternLevels
    shader.uniforms.walker = contact.feet
    shader.uniforms.beds = { value: flags.map(row => new Vector4(...row)) }
    shader.uniforms.slabs = { value: paving.map(p => new Vector4(p.x,p.z,p.w/2,p.d/2)) }
    shader.uniforms.roofs = { value: roofs }
    shader.uniforms.damp = moisture
    shader.vertexShader = 'attribute vec3 ground; varying vec2 field; varying float groundUp; varying vec4 relief;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', `#include <begin_vertex>
      field = position.xz;
      groundUp = normal.y;
      relief = vec4(ground, position.y);`)
    // The map stores linear weights, not albedo. Do not sample it twice.
    shader.fragmentShader = shader.fragmentShader.replace('#include <map_fragment>', '')
    shader.fragmentShader = `varying vec2 field;
      varying float groundUp;
      varying vec4 relief;
      uniform vec4 walker, lanternLevels;
      uniform float damp;
      uniform vec4 beds[${flags.length}];
      uniform vec4 slabs[${paving.length}];
      uniform vec4 roofs[${roofs.length}];
    ` + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
      float roughnessFactor = roughness;
      float wet = .62 * (1.-smoothstep(.86,1.35,abs(field.x))) *
        (1.-smoothstep(1.72,2.33,abs(field.y+8.75)));
      if (damp > .001) {
        wet = max(wet, damp);
        for (int i=0; i<${roofs.length}; i++) {
          vec2 d = abs(field-roofs[i].xy)-roofs[i].zw;
          wet *= smoothstep(.0,.075,max(d.x,d.y));
        }
      }
      float rock = step(.01,relief.y);
      vec4 grain = texture2D(bumpMap,vBumpMapUv);
      vec4 fleck = texture2D(bumpMap,mat2(.8,.6,-.6,.8)*vBumpMapUv*1.79);
      float patchTone = texture2D(bumpMap,field*.091).g;
      float variation = .5*grain.g + .24*fleck.g + .26*patchTone;
      vec3 mask = texture2D(map, .5+field*vec2(1.,-1.)/${fieldSpan}.).rgb;
      float litter = smoothstep(.08,.91,mask.b+.55*(variation-.5));
      float wear = mask.r + .76*(variation-.5) + .24*(grain.b-.5);
      float path = smoothstep(.34,.59,wear);
      float fringe = 1.-smoothstep(.02,.36,abs(wear-.47));
      float shore = 1.-smoothstep(.06,1.14,relief.x + 1.35*(variation-.5));
      float slope = 1.-smoothstep(.65,.97,groundUp);
      float soil = max(path,max(shore,slope*.65));
      float grit = mix(grain.a,fleck.a,.39) - .5;
      float chip = smoothstep(.035,.22,grit);
      float fibre = mix(grain.b,fleck.b,.26)-.5;
      float heightNoise = .53*(grain.r-.67) + .31*(fleck.r-.67);
      vec3 turf = mix(vec3(.052,.10,.033),vec3(.245,.286,.072),smoothstep(.21,.74,variation));
      turf = mix(turf,vec3(.149,.088,.036),litter*.78);
      turf *= 1.+1.75*fibre;
      vec3 earth = mix(vec3(.206,.084,.041),vec3(.508,.304,.154),smoothstep(.26,.73,variation+.11*wear));
      earth = mix(earth,vec3(.208,.145,.096),shore*.82);
      vec3 surface = mix(turf,earth,soil);
      float gravel = max(shore,max(fringe,.56*path));
      vec3 mineral = mix(vec3(.106,.088,.078),vec3(.396,.346,.261),smoothstep(.12,.82,grain.g));
      surface = mix(surface,mineral,chip*gravel);
      float straw = smoothstep(.74,.93,grain.b)*(.12+.57*fringe+.26*(1.-path));
      surface = mix(surface,vec3(.55,.32,.102),straw*(1.+.56*litter));
      surface *= 1.+min(0.,grit)*gravel*2.6;
      // The joints between the five paving stones are smaller than one
      // field texel. Resolve them against the actual footprints in metres.
      float slab = 0.;
      // Oblique beds match groundAt. Keep mineral flecks and moss out
      // of the contact decision so wet boot marks stay on the dirt.
      if (abs(field.x)<1.15 && field.y>${pathStart} && field.y<${landing.front}) {
        float front = ${pathStart};
        for (int i=0; i<${flags.length}; i++) {
          vec4 bed = beds[i];
          float back = bed.x+field.x*bed.y;
          if (field.y>back+.34) continue;
          if (bed.y!=0.) back += .053*sin(field.x*6.3+bed.x*5.);
          if (field.y>back) { front = back; continue; }
          float skew = (field.y-bed.x+.27)*(.14+bed.y*2.)+.035*sin(13.*field.y);
          float split = field.x-bed.z-skew;
          float rim = bed.w-abs(field.x-.39*bed.z+.38*skew);
          float side = min(rim,abs(split));
          float endGap = min(field.y-front,back-field.y);
          float corner = .114+.038*sin(field.y*7.+field.x*6.);
          float edge = min(min(side,endGap),.7*(side+endGap)-corner)-.034;
          float tone = fract(bed.z*7.3+float(i)*.37+.41*step(0.,split));
          float bevel = smoothstep(.0,.046,edge+.058*(variation-.5)+.02*grit);
          slab = smoothstep(-.009,.009,edge);
          vec3 slate = mix(vec3(.19,.164,.14),vec3(.44,.32,.23),tone);
          slate = mix(slate,mineral,.32)*(.58+.79*variation+grit*.54);
          slate *= .53+.47*bevel+.34*(1.-bevel)*step(endGap,field.y-front);
          float growth = smoothstep(.2,.68,grain.g+.19*fibre+.14*patchTone);
          vec3 mossBed = mix(earth*.54,turf*.89,growth);
          mossBed = mix(mossBed,mineral,chip*.83);
          surface = mix(surface,mossBed,smoothstep(-.21,.055,rim+.14*fibre));
          surface = mix(surface,slate,slab)*(.64+.36*smoothstep(.0,.027,abs(edge)));
          break;
        }
      }
      if (abs(field.x-slabs[0].x)<1. && abs(field.y-slabs[2].y)<1.5) {
        float dist = 1.;
        for (int i=0; i<${paving.length}; i++) {
          vec2 q = abs(field-slabs[i].xy)-slabs[i].zw+.068;
          dist = min(dist,length(max(q,0.))+min(max(q.x,q.y),0.)-.068);
        }
        slab = 1.-smoothstep(-.009,.008,dist);
        surface *= .54+.46*smoothstep(.0,.04,abs(dist));
        surface = mix(surface,mineral*(.72+.21*patchTone),
          slab*(.58+.42*smoothstep(.0,.028,-dist)));
      }
      // Rock foot occlusion and mottled lichens. The logical bank stays fixed.
      float moss = smoothstep(.51,.72,grain.g+.26*(patchTone-.5))*(1.-smoothstep(.14,.76,relief.z));
      vec3 stone = mix(mineral*relief.y, turf*.66,moss)*(.33+.67*smoothstep(-.14,.53,relief.z));
      surface = mix(surface*mask.g,stone,rock);
      vec2 offset = field-walker.xy;
      surface *= 1.-.33*walker.w*(1.-smoothstep(.0,.32,dot(offset,offset)));
      surface *= .80+.34*patchTone+1.24*heightNoise;
      // Fade the non-playable grass bank into the pine belt beyond the trail.
      float hills = smoothstep(75.,93.,max(abs(field.x),abs(field.y)));
      diffuseColor.rgb = mix(surface,vec3(.044,.088,.093)*(.61+variation),hills);
      vec2 d = field-vec2(1.255,-10.5);
      vec2 steps = field-vec2(1.26,-1.8);
      float amber = lanternLevels.z*max(0.,1.-dot(d,d)*.131)/(1.+dot(d,d))
        + lanternLevels.x*max(0.,1.-dot(steps,steps)*.094)/(1.6+dot(steps,steps));
      totalEmissiveRadiance += diffuseColor.rgb*vec3(1.,.435,.113)*amber*1.7;
      float waterline = 1.-smoothstep(-.39,.09,relief.w+.19*relief.x+.21*(variation-.5));
      wet = max(wet,waterline);
      // Pores and joints hold water longer than the crowns of the stones.
      float hard = max(rock,slab);
      float film = wet*(.73+.27*smoothstep(.21,.69,1.-variation-.36*grit));
      float stain = mix(.29+.24*soil,.37,hard)*film;
      diffuseColor.rgb *= 1.-stain*vec3(1.03,1.,.94);
      roughnessFactor -= .055*soil+.105*(rock+slab)+.19*grit;
      roughnessFactor = max(.36,roughnessFactor-film*(.24+.13*soil+.15*hard));
      float reliefHeight = .24*heightNoise+.15*variation+.08*slab+
        (1.-rock)*(.35*gravel*grit+.14*fibre*(1.-soil));
    `)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `vec2 gradient = dHdxy_fwd()+vec2(dFdx(reliefHeight),dFdy(reliefHeight));
       normal = perturbNormalArb(-vViewPosition, normal, gradient, faceDirection);`,
    )
  }
  // Concentric strips keep vertices on the irregular bank without tessellating flat fields.
  const geo = new BufferGeometry()
  const vertices: number[] = [],
    surface: number[] = [],
    uv: number[] = [],
    indices: number[] = []
  const segments = 384
  for (let i = 0; i <= segments; i++) {
    const a = (i / segments) * Math.PI * 2,
      u = Math.sin(a),
      v = Math.cos(a)
    const edge = (half: number) =>
      Math.min(half / Math.abs(u), (half - Math.sign(v) * land.lakeZ) / Math.abs(v))
    const r = radius(a)
    const row = [
      [r - 1, -1],
      [r, 0],
      [r + 0.35, 0],
      [edge(75), 0],
      [edge(85), 2 + Math.cos(a * 23)],
      [edge(100), 6 + Math.sin(a * 17) * 2 + Math.cos(a * 34)],
    ]
    for (let j = 0; j < row.length; j++) {
      const [distance, y] = row[j]!
      const x = u * distance!,
        z = land.lakeZ + v * distance!
      vertices.push(x, y!, z)
      surface.push(distance! - r, 0, 0)
      uv.push(0.5 + x / 200, 0.5 - z / 200)
      const k = i * row.length + j,
        l = k - row.length
      if (i && j) indices.push(l - 1, l, k - 1, l, k, k - 1)
    }
  }
  addStones(rocks, vertices, uv, surface, indices)
  geo.setAttribute('ground', new Float32BufferAttribute(surface, 3))
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh = new Mesh(geo, material)
  mesh.receiveShadow = true
  return { mesh, update, moisture, contact }
}
