import {
  BufferGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute, Group,
  DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, MeshStandardMaterial, RepeatWrapping, Vector3,
} from 'three'
import { landscapeLayer } from './graphics'
import { foliageShader, foliageUniforms, type Foliage } from './foliage'
import { generator, type Body } from '../world/layout'

export type Pine = Pick<Body, 'x' | 'z' | 'h'> & { replaced?:boolean }
const tau = Math.PI * 2
const radial = (angle: number) => new Vector3(Math.sin(angle), 0, Math.cos(angle))
const up = new Vector3(0, 1, 0)

// Long plates break into shorter scales. Wrap the fissures at both edges of the UV tile.
function bark(ctx: CanvasRenderingContext2D) {
  const random = generator(103)
  ctx.fillStyle = '#402c26'
  ctx.fillRect(0, 0, 256, 512)
  for (let layer = 0; layer < 2; layer++) {
    const width = layer ? 7 : 16
    for (let i = 0; i < (layer ? 970 : 295); i++) {
      const x = random() * 256, y = random() * 512
      const w = width * (.45 + random()), h = w * (1.6 + random() * 4)
      const path = new Path2D()
      const drift = random() - .5
      for (let j = 0; j < 16; j++) {
        const t = j * tau / 16
        path.lineTo(x + w * (.34 + .27 * random()) * Math.cos(t) + drift * w * Math.sin(t),
          y + h * (.42 + .12 * random()) * Math.sin(t))
      }
      path.closePath()
      const light = 29 + random() * 24
      ctx.fillStyle = `hsl(${15 + random() * 14} 25% ${light}%)`
      ctx.globalAlpha = layer ? .37 : .95
      ctx.lineWidth = layer ? .6 : 1.7
      ctx.strokeStyle = '#392922'
      for (const dx of [0, x < 128 ? 256 : -256]) {
        for (const dy of [0, y < 256 ? 512 : -512]) {
          if (Math.abs(x + dx - 128) > 128 + w * 1.2 || Math.abs(y + dy - 256) > 256 + h) continue
          ctx.setTransform(1, 0, 0, 1, dx, dy)
          ctx.fill(path)
          ctx.stroke(path)
        }
      }
    }
  }
  ctx.resetTransform()
  ctx.globalAlpha = .29
  for (let j = 0; j < 12000; j++) {
    ctx.fillStyle = j % 2 ? '#f9ddac' : '#251812'
    ctx.fillRect(random() * 256, random() * 512, .35 + random(), 1 + random() ** 3 * 8)
  }
}

// One cutout is a spray of shoots, not a whole crown. Its base is UV (.5, 0).
function spray(ctx: CanvasRenderingContext2D) {
  const random = generator(171)
  ctx.lineCap = 'round'
  for (let i = 0; i < 42; i++) {
    const a = (random() - .5) * 2.45
    const y = 250 - random() * 140
    const len = Math.min(103, y - 12) * (.46 + random() * .54)
    const x = 128 + (random() - .5) * (250 - y) * .48
    ctx.beginPath()
    ctx.moveTo(128, 254)
    ctx.lineTo(x, y)
    ctx.lineTo(x + Math.sin(a) * len, y - Math.cos(a) * len)
    ctx.lineWidth = 2
    ctx.strokeStyle = '#777777'
    ctx.stroke()
    for (let j = 0; j < 62; j++) {
      const f = j / 62
      const px = x + Math.sin(a) * len * f, py = y - Math.cos(a) * len * f
      const b = a + (random() - .5) * 2.6
      const l = 6 + random() * 17
      const shade = Math.floor(111 + 75 * f + 67 * random())
      ctx.strokeStyle = `rgb(${shade},${shade},${shade})`
      ctx.lineWidth = .9 + random() * 1.9
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(px + Math.sin(b) * l, py - Math.cos(b) * l)
      ctx.stroke()
    }
  }
}

// Bark repeats down the left half. Mirror the shoots on the right, with
// transparent gutters so the bark doesn't bleed through along grazing edges.
function atlas() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 512
  const ctx = tile.getContext('2d', { willReadFrequently: true })!
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, 256, 512)
  ctx.clip()
  bark(ctx)
  ctx.restore()
  ctx.save()
  ctx.beginPath()
  ctx.rect(270, 0, 228, 512)
  ctx.clip()
  ctx.translate(256, 0)
  spray(ctx)
  ctx.translate(256, 256)
  ctx.scale(-1, 1)
  spray(ctx)
  ctx.restore()
  const map = new CanvasTexture(tile)
  map.wrapT = RepeatWrapping
  map.anisotropy = 2
  return map
}

const height = 13.38
const forms = [
  { seed: 235689, spread: .19, skirt: .335, leader: .98, boughs: 29 },
  { seed: 1845, spread: .172, skirt: .41, leader: .78, boughs: 26 },
  { seed: 739, spread: .148, skirt: .31, leader: .52, boughs: 30 },
]

// Both levels consume the same random sequence. At the seam the additional
// shoots contract into their parent branch, leaving the same primary sprays.
export function pineGeometry(variant: number, detail: boolean) {
  const { seed, spread, skirt, leader, boughs } = forms[variant]!
  const random = generator(seed)
  const xyz: number[] = [], uv: number[] = [], colors: number[] = [], indices: number[] = []
  const normals: number[] = [], shoot: number[] = []
  const h = height, radius = h * .021
  const perch = new Vector3()
  const angle = random() * tau, lean = radial(angle), side = radial(angle + Math.PI / 2)
  const tilt = h * (.025 + random() * .055)
  const axis = (t: number) => new Vector3(0, t * h, 0)
    .addScaledVector(lean, tilt * t * t)
    .addScaledVector(side, Math.sin(t * 7) * h * .026 * t)
  const tint = new Color('#385f4a').lerp(new Color('#6a883e'), random() * .72)

  function wood(p: Vector3, n: Vector3, u: number, v: number, value: number, collapse?: Vector3) {
    xyz.push(p.x, p.y, p.z)
    normals.push(n.x, n.y, n.z)
    colors.push(value, value * .93, value * .84)
    uv.push(.012 + u * .476, v)
    if (collapse) shoot.push(p.x - collapse.x, p.y - collapse.y, p.z - collapse.z, 0)
    else shoot.push(0, 0, 0, 0)
  }

  function limb(points: Vector3[], radii: number[], count: number, trunk = false, collapse?: Vector3) {
    let along = 0
    for (const [i, center] of points.entries()) {
      const tangent = points[Math.min(i + 1, points.length - 1)]!.clone()
        .sub(points[Math.max(0, i - 1)]!).normalize()
      const right = tangent.clone().cross(trunk ? side : up).normalize()
      const front = right.clone().cross(tangent)
      if (i) along += center.distanceTo(points[i - 1]!)
      const base = xyz.length / 3
      for (let j = 0; j <= count; j++) {
        const a = j * tau / count
        const ridge = Math.sin(7 * a + center.y * .58) + .55 * Math.sin(11 * a - center.y)
        const r = radii[i]! * (trunk ? 1 + (.035 + .093 * Math.max(0, 1 - center.y)) * ridge : 1)
        const n = right.clone().multiplyScalar(Math.sin(a)).addScaledVector(front, Math.cos(a))
        const p = center.clone().addScaledVector(n, r)
        const value = trunk ? .48 + .49 * Math.min(1, Math.max(0, center.y)) + .08 * ridge : .72
        wood(p, n, j / count, along / (trunk ? 2.8 : 1.1), value, collapse)
        if (i && j) {
          const k = base + j, prev = k - count - 1
          indices.push(prev - 1, prev, k, prev - 1, k, k - 1)
        }
      }
    }
  }

  const levels = detail ? [-.012, .008, .027, .068, .14, .22, .32, .42, .52, .62, .72, .82, .91, .99]
    : [-.012, .14, .42, .72, .99]
  limb(levels.map(axis), levels.map(t => radius * (1.07 - t * 1.04 + .35 * Math.exp(-55 * t))), detail ? 24 : 5, true)
  for (let i = 0; i < 7; i++) {
    const dir = radial(i * 2.4 + angle)
    const end = radius * (1.75 + random() * 1.45)
    if (detail) limb([new Vector3(0, radius * 1.8, 0), dir.clone().multiplyScalar(radius).setY(.1),
      dir.clone().multiplyScalar(end * .72).setY(-.005), dir.multiplyScalar(end).setY(-.07)],
    [radius * .53, radius * .55, .074, .025], 8, false, new Vector3())
  }

  function needles(origin: Vector3, az: number, size: number, lift: number, light: number, collapse?: Vector3) {
    const dir = radial(az), across = radial(az + Math.PI / 2)
    const length = dir.clone().setY(lift).normalize().multiplyScalar(size)
    const roll = (random() - .5) * 1.55
    if (collapse && !detail) return
    const width = across.applyAxisAngle(length.clone().normalize(), roll).multiplyScalar(size * .48)
    const base = xyz.length / 3
    for (let j = 0; j < 4; j++) {
      const r = j % 2 ? 1 : -1, t = j < 2 ? 0 : 1
      const offset = length.clone().multiplyScalar(t).addScaledVector(width, r)
      const p = origin.clone().add(offset)
      const n = dir.clone().addScaledVector(across, r * .61).setY(.53 + t).normalize()
      xyz.push(p.x, p.y, p.z)
      normals.push(n.x, n.y, n.z)
      uv.push(.526 + (j % 2) * .448, (roll > 0 ? .51 : .01) + .48 * t)
      colors.push(tint.r * light * (.59 + t * .75), tint.g * light * (.64 + t * .6), tint.b * light * (.63 + t * .34))
      if (collapse) shoot.push(p.x - collapse.x, p.y - collapse.y, p.z - collapse.z, -t)
      else shoot.push(-offset.x * .48, -offset.y * .48, -offset.z * .48, t)
    }
    indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3)
  }

  for (let i = 0; i < boughs; i++) {
    const f = (i + random() * .6) / boughs
    const t = skirt + (.96 - skirt) * f
    const az = angle + i * 2.4 + random() * .9
    const dir = radial(az), cross = radial(az + 1.57)
    const len = h * spread * (.58 + .65 * random()) * Math.sqrt(1 - f ** 1.6) *
      (1 - (1 - leader) * f)
    const root = axis(t)
    const bend = root.clone().addScaledVector(dir, len * .47)
      .addScaledVector(up, len * (.29 * f - .17 + random() * .23))
    const tip = bend.clone().addScaledVector(dir, len * .53).addScaledVector(cross, (random() - .5) * .52)
      .addScaledVector(up, len * (.10 + f * .29 + random() * .27))
    const thick = radius * (.09 + .14 * (1 - f))
    // A bare span of the lowest limb, before the first tuft of needles.
    if (!i) perch.lerpVectors(root,bend,.76).addScaledVector(up,thick*.69)
    if (detail) limb([root, bend, tip], [thick, thick * .62, .012], 6)
    else {
      // At this range the woody core occupies only a couple of pixels.
      const base = xyz.length / 3
      wood(root.clone().addScaledVector(up, -thick), dir, .5, 0, .7)
      wood(root.clone().addScaledVector(up, thick), dir, .5, 0, .7)
      wood(bend.clone().addScaledVector(up, -thick * .62), dir, .5, .5, .7)
      wood(bend.clone().addScaledVector(up, thick * .62), dir, .5, .5, .7)
      wood(tip, dir, .5, 1, .7)
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2, base + 2, base + 3, base + 4)
    }
    const scale = h * (.066 + random() * .041) * (1 - .36 * f)
    const light = (.82 + .59 * f) * (.74 + .55 * random())
    for (let j = 0; j < 5; j++) {
      const fork = bend.clone().lerp(tip, j / 5)
      const a = az + (j % 2 ? 1 : -1) * (.68 + random() * .85)
      const bud = fork.clone().addScaledVector(radial(a), scale * (.18 + random() * .35))
        .addScaledVector(up, scale * (random() * .42 - .1))
      if (detail) limb([fork, bud], [thick * .43, .005], 4, false, fork)
      needles(fork, a, scale * 1.1, .25 + random(), light * .85, j === 1 || j === 4 ? undefined : fork)
      needles(bud, a - .42, scale * .86, .27 + random(), light, fork)
      needles(bud, a + .63, scale * .8, .56 + random() * 1.65, light * 1.12, fork)
    }
    needles(tip, az, scale, .48 + f, light * 1.17)
  }
  for (let i = 0; i < 9; i++) {
    const bud = axis(.935 + random() * .04)
    needles(bud, i * 2.4, .065 * h, 1 + random(), 1.25, i > 4 ? bud : undefined)
  }

  const g = new BufferGeometry()
  g.userData.perch = perch
  g.setIndex(indices)
  g.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new Float32BufferAttribute(colors, 3))
  g.setAttribute('normal', new Float32BufferAttribute(normals, 3))
  g.setAttribute('shoot', new Float32BufferAttribute(shoot, 4))
  g.computeBoundingSphere()
  g.boundingSphere!.radius += 2
  return g
}

function pineMaterial(map: CanvasTexture, motion: Foliage, range: number, close: Int32Array) {
  const material = new MeshStandardMaterial({
    vertexColors: true, map, bumpMap: map, bumpScale: .023,
    alphaTest: .32, side: DoubleSide, roughness: .93,
  })
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, motion)
    shader.uniforms.closeTrees = { value: close }
    shader.uniforms.range = { value: range }
    shader.vertexShader = foliageShader + `
      uniform float range;
      uniform ivec4 closeTrees[${close.length / 4}];
      attribute vec4 shoot;
      attribute float pineId;
    ` + shader.vertexShader.replace('void main() {', `void main() {
        if (pineId >= 0.) {
          int tree = int(pineId);
          int bits = closeTrees[tree >> 7][(tree >> 5) & 3];
          vec4 center = modelViewMatrix * vec4(instanceMatrix[3].xyz + vec3(0.,8.,0.),1.);
          if ((bits & (1 << (tree & 31))) != 0 || center.z > 16.) {
            gl_Position = vec4(2.,2.,2.,1.);
            return;
          }
        }`).replace('#include <begin_vertex>', `#include <begin_vertex>
        vec2 base = instanceMatrix[3].xz;
        float phase = dot(base, vec2(.58,.24));
        float fade = smoothstep(range - 10., range - 2., distance(base, brush.xz));
        transformed -= fade * shoot.xyz;
        float age = smoothstep(2.4, 8., transformed.y);
        transformed.xz *= 1. + age * .16 * sin(phase * 2.1);
        transformed.xz += age * vec2(.22 * cos(phase), .31 * sin(phase));
        if (uv.x > .5) vColor.rgb *= .85 + .25 * cos(phase * 1.46);`)
      .replace('#include <project_vertex>', `
        vec4 mvPosition = instanceMatrix * vec4(transformed, 1.);
        float scale = instanceMatrix[1].y;
        float wave = windWave(base, .53 + .48*scale, phase);
        float flex = shoot.w < 0. ? 1. - fade : shoot.w;
        float tip = .032 * flex * sin(2.7*breeze.x - dot(mvPosition.xz, vec2(1.3,.9)));
        float anchor = max(0., (transformed.y - 2.) / 13.38);
        if (flex > 0. && mvPosition.y < max(feet.x,feet.y) + 2.) {
          vec2 d = mvPosition.xz-brush.xz, t = mvPosition.xz-tail.xz;
          vec2 force = pressure(d,t,.48) * overlap(mvPosition.y,mvPosition.y);
          mvPosition.xz += flex * (.31*d*force.x + .16*t*force.y);
        }
        mvPosition.xz += breeze.yz * (.17 * scale * wave * anchor * anchor + tip);
        float crown = smoothstep(1.,13.,mvPosition.y);
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;`)
      .replace('#include <fog_vertex>', `#include <fog_vertex>
        #ifdef USE_FOG
          // Valley fog sits below the crowns. Retain distance haze above it.
          vFogDepth *= 1.06 - .32*crown;
        #endif`)
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <map_fragment>', `#include <map_fragment>
        if (vMapUv.x < .5) diffuseColor.rgb = sRGBTransferEOTF(vec4(diffuseColor.rgb, 1.)).rgb;`)
      .replace('#include <normal_fragment_maps>', `
        if (vMapUv.x < .5) {
          #include <normal_fragment_maps>
        } else {
          normal *= faceDirection;
        }`)
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        if (vMapUv.x > .5) reflectedLight.directSpecular *= .09;`)
  }
  return material
}

type Placement = Pine & { matrix: Matrix4; tint: Color }

function placements(trees: Pine[]) {
  const groups: Placement[][] = forms.map(() => [])
  const random = generator(925)
  for (const tree of trees) {
    const index = Math.floor(random() * forms.length)
    const scale = tree.h / height
    const matrix = new Matrix4().makeRotationY(random() * tau)
    const width = scale * (.96 + random() * .08)
    matrix.scale(new Vector3(width, scale, width))
    matrix.setPosition(tree.x, 0, tree.z)
    const tint = new Color().setRGB(.84 + .32 * random(), .87 + .23 * random(), .77 + .35 * random())
    if (tree.replaced) continue // keep the placement seed for all later trees
    groups[index]!.push({ ...tree, matrix, tint })
  }
  return groups
}

// Far trees stay in immutable batches and cast a stable shadow. One bit per
// tree excludes the detailed instances from the far pass, including the mirror.
export class PineForest extends Group {
  readonly motion = foliageUniforms()
  private readonly stands
  private readonly range: number
  private readonly close: Int32Array
  private readonly low: boolean
  private throughGlass = false
  private lastX = Infinity
  private lastZ = Infinity

  constructor(trees: Pine[], low: boolean, map = atlas()) {
    super()
    this.low=low
    this.range = low ? 18 : 24
    this.close = new Int32Array(Math.max(1, Math.ceil(trees.length / 128)) * 4)
    const material = pineMaterial(map, this.motion, this.range, this.close)
    let first = 0
    this.stands = placements(trees).map((items, index) => {
      const create = (detail: boolean) => {
        const mesh = new InstancedMesh(pineGeometry(index, detail), material, items.length)
        const ids = Float32Array.from(items, (_, i) => detail ? -1 : first + i)
        mesh.geometry.setAttribute('pineId', new InstancedBufferAttribute(ids, 1))
        mesh.name = 'pine'
        mesh.castShadow = !detail
        mesh.receiveShadow = true
        if (low) mesh.layers.enable(landscapeLayer)
        this.add(mesh)
        return mesh
      }
      const near = create(true), far = create(false)
      near.instanceMatrix.setUsage(DynamicDrawUsage)
      near.count = 0
      near.visible = false
      if (items.length) {
        near.setColorAt(0, items[0]!.tint)
        near.instanceColor!.setUsage(DynamicDrawUsage)
      }
      far.visible = items.length > 0
      for (const [i, item] of items.entries()) {
        far.setMatrixAt(i, item.matrix)
        far.setColorAt(i, item.tint)
      }
      first += items.length
      return { items, near }
    })
    this.updateRange(0, 0)
  }

  isDetailed(id: number) {
    return (this.close[id >> 5]! & (1 << (id & 31))) !== 0
  }

  lowerBough(x: number, z: number) {
    for (const { items, near } of this.stands) {
      const tree = items.find(t => t.x === x && t.z === z)
      if (!tree) continue
      const point: Vector3 = near.geometry.userData.perch.clone()
      // Match the variation in pineMaterial. The lower limb has negligible sway.
      const phase = x*.58 + z*.24
      const t = Math.min(1, Math.max(0,(point.y-2.4)/5.6))
      const age = t*t*(3-2*t), scale = 1+age*.16*Math.sin(phase*2.1)
      point.x = point.x*scale+age*.22*Math.cos(phase)
      point.z = point.z*scale+age*.31*Math.sin(phase)
      return point.applyMatrix4(tree.matrix)
    }
  }

  updateRange(x: number, z: number) {
    // Interior Low views see the grove through the facade. Use the same
    // silhouette as distant trees, keeping their existing shadow casters.
    const cabin = this.low && Math.abs(x)<5 && z>2.25 && z<10
    if(cabin && this.throughGlass) return
    const moved = cabin!==this.throughGlass || (x-this.lastX)**2 + (z-this.lastZ)**2 >= .25
    if (moved) {
      this.throughGlass=cabin
      this.lastX = x
      this.lastZ = z
    }
    let first = 0
    for (const { items, near } of this.stands) {
      if (moved) {
        let changed = false
        for (let i = 0; i < items.length; i++) {
          const tree = items[i]!, id = first+i
          const wasClose = this.isDetailed(id)
          const radius = this.range + Number(wasClose)
          const close = !cabin && (x-tree.x)**2 + (z-tree.z)**2 <= radius * radius
          if (close === wasClose) continue
          changed = true
          const word = id >> 5, mask = 1 << (id & 31)
          const bits = this.close[word]!
          this.close[word] = close ? bits | mask : bits & ~mask
        }
        if (changed) {
          near.count = 0
          for (let i = 0; i < items.length; i++) {
            if (!this.isDetailed(first+i)) continue
            const tree = items[i]!
            near.setMatrixAt(near.count, tree.matrix)
            near.setColorAt(near.count++, tree.tint)
          }
          near.visible = near.count > 0
          if (near.visible) near.computeBoundingSphere()
        }
      }
      first += items.length
      if (!near.visible) continue
      // Keep the small active prefix streaming. Intermittent writes stall
      // ANGLE when it has previously drawn from a static buffer on Iris Xe.
      near.instanceMatrix.clearUpdateRanges()
      near.instanceMatrix.addUpdateRange(0, near.count * 16)
      near.instanceMatrix.needsUpdate = true
      near.instanceColor!.clearUpdateRanges()
      near.instanceColor!.addUpdateRange(0, near.count * 3)
      near.instanceColor!.needsUpdate = true
    }
  }
}
