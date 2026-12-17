import {
  CanvasTexture,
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
  pending.push(() => paintGround(canvas, grain))
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  const detail = new CanvasTexture(grain)
  detail.wrapS = detail.wrapT = RepeatWrapping
  detail.repeat.set(48, 48)
  detail.anisotropy = 4
  const material = new MeshStandardMaterial({ map, bumpMap: detail, bumpScale: 0.018, roughness: 1 })
  const roofs = air.shelter.zones.map(r => new Vector4(r.x,r.z,r.halfX,r.halfZ))
  const moisture = { value: 0 }
  function update() {
    moisture.value = air.wetness
    air.shelter.zones.forEach((r,i) => { roofs[i]!.z = air.shelter.active(i) ? r.halfX : -1 })
  }
  material.onBeforeCompile = (shader) => {
    shader.uniforms.roofs = { value: roofs }
    shader.uniforms.damp = moisture
    shader.vertexShader = 'varying vec2 field;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\nfield = position.xz;')
    shader.fragmentShader = `varying vec2 field;
      uniform float damp;
      uniform vec4 roofs[${roofs.length}];
    ` + shader.fragmentShader
    shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
      #include <roughnessmap_fragment>
      float wet = .62 * (1.-smoothstep(.86,1.35,abs(field.x))) *
        (1.-smoothstep(1.72,2.33,abs(field.y+8.75)));
      if (damp > .001) {
        wet = max(wet, damp);
        for (int i=0; i<${roofs.length}; i++) {
          vec2 d = abs(field-roofs[i].xy)-roofs[i].zw;
          wet *= smoothstep(.0,.075,max(d.x,d.y));
        }
      }
      diffuseColor.rgb *= 1.-.31*wet;
      roughnessFactor -= .47*wet;
    `)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      '#include <map_fragment>\ndiffuseColor.rgb *= texture2D(bumpMap,vBumpMapUv).r * 1.48;',
    )
  }
  // Concentric strips keep vertices on the irregular bank without tessellating flat fields.
  const geo = new BufferGeometry()
  const vertices: number[] = [],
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
      uv.push(0.5 + x / 200, 0.5 - z / 200)
      const k = i * row.length + j,
        l = k - row.length
      if (i && j) indices.push(l - 1, l, k - 1, l, k, k - 1)
    }
  }
  geo.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geo.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  geo.setIndex(indices)
  geo.computeVertexNormals()
  const mesh = new Mesh(geo, material)
  mesh.receiveShadow = true
  return { mesh, update, moisture }
}
