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
  SRGBColorSpace,
} from 'three'
import { bodies, generator, paths, trail, land, radius } from '../world/layout'

import { paving } from '../world/ground'
import type { Surroundings } from '../world/surroundings'
import { addStones, packGrain, paintVerge, stones } from './terrainDetail'

function paintGround(canvas: HTMLCanvasElement, grain: HTMLCanvasElement) {
  const random = generator(613)
  const size = canvas.width
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.scale(size / 200, size / 200)
  ctx.translate(100, 100)
  ctx.fillStyle = '#818d48'
  ctx.fillRect(-100, -100, 200, 200)
  function dab(x: number, z: number, r: number, color: string) {
    const gradient = ctx.createRadialGradient(x, z, 0, x, z, r)
    gradient.addColorStop(0, color)
    gradient.addColorStop(1, color.slice(0, 7) + '00')
    ctx.fillStyle = gradient
    ctx.fillRect(x - r, z - r, 2 * r, 2 * r)
  }
  for (let i = 0; i < 5400; i++) {
    dab(
      random() * 180 - 90,
      random() * 180 - 90,
      random() * 4 + 0.3,
      random() < 0.5 ? '#39593780' : '#c7b34d72',
    )
  }
  ctx.lineCap = ctx.lineJoin = 'round'
  for (const line of [...paths, trail]) {
    ctx.beginPath()
    for (const [x, z] of line) ctx.lineTo(x, z)
    for (let i = 6; i >= 0; i--) {
      ctx.lineWidth = 1.48 + i * 0.27
      ctx.strokeStyle = i ? '#be915942' : '#c89c69'
      ctx.stroke()
    }
    for (let j = 1; j < line.length; j++) {
      const [a, b] = line[j - 1]!,
        [x, z] = line[j]!
      const length = Math.hypot(x - a, z - b)
      for (let k = 0; k < length * 35; k++) {
        const t = random(),
          u = ((random() - 0.5) * 2.9) / length
        const cx = a + (x - a) * t + (z - b) * u,
          cz = b + (z - b) * t - (x - a) * u
        dab(cx, cz, 0.11 + random() * 0.33, random() < 0.48 ? '#89543466' : '#ebc48880')
      }
    }
  }
  // Set the flagstones flush with the path. They share its grain, light and rain mask.
  for (const p of paving) {
    const left = p.x-p.w/2, front = p.z-p.d/2
    ctx.beginPath()
    ctx.roundRect(left,front,p.w,p.d,.095)
    ctx.fillStyle = Math.sin(p.z*7) > 0 ? '#888678' : '#78776b'
    ctx.fill()
    ctx.strokeStyle = '#493928'
    ctx.lineWidth = .057
    ctx.stroke()
    ctx.fillStyle = '#f3e3b981'
    ctx.fillRect(left+.09,front+.03,p.w-.18,.054)
  }
  for (const b of bodies) {
    if (b.kind === 'pine') dab(b.x, b.z, b.h * 0.32, '#352a1fce')
    else {
      ctx.fillStyle = '#40261855'
      ctx.fillRect(b.x - b.w / 2 - 0.06, b.z - b.d / 2 - 0.06, b.w + 0.12, b.d + 0.12)
    }
  }
  const brush = grain.getContext('2d', { willReadFrequently: true })!
  brush.fillStyle = '#aaaaaa'
  brush.fillRect(0, 0, 512, 512)
  for (let i = 0; i < 76000; i++) {
    brush.fillStyle = random() < 0.45 ? '#18110a44' : '#fffffe55'
    brush.fillRect(random() * 512, random() * 512, random() * 5 + 0.6, random() * 2 + 0.5)
  }
}

export function terrain(air: Surroundings, size: number, pending: Array<() => void>) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const grain = document.createElement('canvas')
  grain.width = grain.height = 512
  const rocks = stones()
  const mask = document.createElement('canvas')
  mask.width = 512
  mask.height = 384
  const verge = new CanvasTexture(mask)
  pending.push(() => {
    paintGround(canvas, grain)
    paintVerge(mask, rocks)
    detail.image.data = packGrain(grain)
    detail.needsUpdate = true
  })
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  const detail = new DataTexture(null, 512, 512)
  detail.flipY = detail.generateMipmaps = true
  detail.minFilter = LinearMipmapLinearFilter
  detail.magFilter = LinearFilter
  detail.wrapS = detail.wrapT = RepeatWrapping
  detail.repeat.set(48, 48)
  detail.anisotropy = 4
  const material = new MeshStandardMaterial({ map, roughnessMap: verge, bumpMap: detail, bumpScale: 0.018 })
  const roofs = air.shelter.zones.map(r => new Vector4(r.x,r.z,r.halfX,r.halfZ))
  const moisture = { value: 0 }
  function update() {
    moisture.value = air.wetness
    air.shelter.zones.forEach((r,i) => { roofs[i]!.z = air.shelter.active(i) ? r.halfX : -1 })
  }
  material.onBeforeCompile = (shader) => {
    shader.uniforms.roofs = { value: roofs }
    shader.uniforms.damp = moisture
    shader.vertexShader = 'attribute vec3 ground; varying vec2 field; varying vec4 relief;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', `#include <begin_vertex>
      field = position.xz;
      relief = vec4(ground, position.y);`)
    shader.fragmentShader = `varying vec2 field;
      varying vec4 relief;
      uniform float damp;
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
      // Feather the two arms of the prototype back into the existing farm.
      vec2 edge = abs(field-vec2(0.,-9.)) - vec2(5.8,6.4);
      vec2 yard = abs(field-vec2(9.,-4.)) - vec2(10.,3.25);
      float area = 1.-smoothstep(.0,2.9,min(max(edge.x,edge.y),max(yard.x,yard.y)));
      float rock = step(.01,relief.y);
      area = max(area,rock);
      vec4 grain = texture2D(bumpMap,vBumpMapUv);
      vec4 fleck = texture2D(bumpMap,mat2(.8,.6,-.6,.8)*vBumpMapUv*1.79);
      float patchTone = texture2D(bumpMap,field*.091).g;
      float variation = .5*grain.g + .24*fleck.g + .26*patchTone;
      vec2 mask = texture2D(roughnessMap,(field-vec2(-9.,5.))/vec2(32.,-24.)).rg;
      float wear = mask.r + .76*(variation-.5) + .24*(grain.b-.5);
      float path = smoothstep(.34,.59,wear);
      float fringe = 1.-smoothstep(.02,.36,abs(wear-.47));
      float shore = 1.-smoothstep(.06,1.14,relief.x + 1.35*(variation-.5));
      float soil = max(path,shore);
      float grit = mix(grain.a,fleck.a,.39) - .5;
      float chip = smoothstep(.035,.22,grit);
      float fibre = mix(grain.b,fleck.b,.26)-.5;
      float heightNoise = .53*(grain.r-.67) + .31*(fleck.r-.67);
      vec3 turf = mix(vec3(.052,.10,.033),vec3(.245,.286,.072),smoothstep(.21,.74,variation));
      turf *= 1.+1.75*fibre;
      vec3 earth = mix(vec3(.206,.084,.041),vec3(.508,.304,.154),smoothstep(.26,.73,variation+.11*wear));
      earth = mix(earth,vec3(.208,.145,.096),shore*.82);
      vec3 surface = mix(turf,earth,soil);
      float gravel = max(shore,max(fringe,.56*path));
      vec3 mineral = mix(vec3(.106,.088,.078),vec3(.396,.346,.261),smoothstep(.12,.82,grain.g));
      surface = mix(surface,mineral,chip*gravel);
      float straw = smoothstep(.74,.93,grain.b)*(.12+.57*fringe+.26*(1.-path));
      surface = mix(surface,vec3(.55,.32,.102),straw);
      surface *= 1.+min(0.,grit)*gravel*2.6;
      // Rock foot occlusion and mottled lichens. The logical bank stays fixed.
      float moss = smoothstep(.51,.72,grain.g+.26*(patchTone-.5))*(1.-smoothstep(.14,.76,relief.z));
      vec3 stone = mix(mineral*relief.y, turf*.66,moss)*(.33+.67*smoothstep(-.14,.53,relief.z));
      surface = mix(surface*mask.g,stone,rock);
      surface *= .80+.34*patchTone+1.24*heightNoise;
      diffuseColor.rgb = mix(diffuseColor.rgb*grain.r*1.48,surface,area);
      float waterline = 1.-smoothstep(-.39,.09,relief.w+.19*relief.x+.21*(variation-.5));
      wet = max(wet,area*waterline);
      diffuseColor.rgb *= 1.-wet*(.31+area*(.14+.22*(.5-variation)));
      roughnessFactor -= .47*wet + area*(.055*soil+.105*rock+.19*grit);
      float reliefHeight = area*(.24*heightNoise+.15*variation+
        (1.-rock)*(.35*gravel*grit+.14*fibre*(1.-soil)));
    `)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_maps>',
      `vec2 slope = dHdxy_fwd()+vec2(dFdx(reliefHeight),dFdy(reliefHeight));
       normal = perturbNormalArb(-vViewPosition, normal, slope, faceDirection);`,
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
  return { mesh, update, moisture }
}
