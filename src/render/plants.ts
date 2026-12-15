import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three'
import { crops, type CropId } from '../farm/config'

type Phase = keyof typeof crops.lettuce.assets
const tau = Math.PI * 2
const radial = (a: number, length: number, y: number) =>
  new Vector3(Math.cos(a) * length, y, Math.sin(a) * length)

// A patch shares vertices along the blade or around a curved surface.
// Bake leaf ribs, tips and ambient shading into a single indexed plant.
class Plant {
  constructor(private low = false) {}
  positions: number[] = []
  colors: number[] = []
  indices: number[] = []

  patch(rows: number, cols: number, sample: (t: number, u: number) => [Vector3, Color]) {
    if (this.low) {
      rows = rows === 1 ? 1 : Math.max(2, Math.round(rows / 3))
      cols = rows === 1 ? 3 : Math.max(2, Math.round(cols / 3))
    }
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= cols; j++) {
        const [v, color] = sample(i / rows, j / cols)
        const n = this.positions.length / 3
        this.positions.push(v.x, v.y, v.z)
        this.colors.push(color.r, color.g, color.b)
        if (i && j) this.indices.push(n - cols - 2, n - cols - 1, n, n - cols - 2, n, n - 1)
      }
    }
  }

  stem(start: Vector3, end: Vector3, radius: number, color = '#749637') {
    const axis = end.clone().sub(start).normalize()
    const right = new Vector3(0, 0, 1).cross(axis).normalize()
    const up = axis.clone().cross(right)
    this.patch(1, 5, (t, u) => [
      start
        .clone()
        .lerp(end, t)
        .addScaledVector(right, Math.cos(tau * u) * radius)
        .addScaledVector(up, Math.sin(tau * u) * radius),
      new Color(color).multiplyScalar(0.68 + t * 0.32),
    ])
  }

  bulb(center: Vector3, radius: number, height: number, color: string, lobes = 0) {
    this.patch(lobes > 8 ? 16 : 8, lobes > 8 ? lobes * 5 : 14, (t, u) => {
      const a = u * tau
      const width = radius * Math.sin(Math.PI * t) * (1 + (lobes > 8 ? 0.086 : 0.055) * Math.cos(lobes * a))
      return [
        radial(a, width, -height * Math.cos(Math.PI * t)).add(center),
        new Color(color).multiplyScalar(
          (0.48 + 0.52 * t) * (lobes > 8 ? 0.9 + 0.19 * Math.cos(lobes * a) : 1),
        ),
      ]
    })
  }

  leaf(
    base: Vector3,
    a: number,
    length: number,
    height: number,
    width: number,
    color: string,
    curl = 0.02,
    frill = false,
  ) {
    this.patch(frill ? 14 : 6, frill ? 8 : 4, (t, u) => {
      const side = u * 2 - 1
      const wave = frill ? Math.sin(t * 32 + side * 5 + a) * 0.13 : 0
      const w = width * Math.sin(t * Math.PI) ** (frill ? 0.48 : 0.8) * (1 + wave)
      const y = height * t + curl * Math.sin(Math.PI * t) + w * (Math.abs(side) * 0.28 + wave * side * side)
      const p = radial(a, length * t - (frill ? 0.033 * t ** 4 : 0), y)
        .add(radial(a + Math.PI / 2, w * side, 0))
        .add(base)
      const tint = new Color(color).multiplyScalar((0.48 + 0.65 * t) * (1 + wave))
      if (side === 0) tint.lerp(new Color('#e1ed89'), 0.23)
      return [p, tint]
    })
  }

  finish() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(this.positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(this.colors, 3))
    geo.setIndex(this.indices)
    geo.computeVertexNormals()
    return geo
  }
}

const origin = new Vector3()
function rosette(p: Plant, mature: boolean) {
  const leaves = mature ? 20 : 8
  for (let i = 0; i < leaves; i++) {
    const inner = i / leaves
    const base = radial(i * 2.4, 0.012, 0.02 * inner)
    const color = inner < 0.35 ? '#528932' : inner < 0.68 ? '#88bd3b' : '#bbda54'
    p.leaf(
      base,
      i * 2.4,
      0.248 - inner * 0.2,
      0.06 + 0.15 * inner,
      0.096 - 0.048 * inner,
      color,
      0.034 - inner * 0.06,
      true,
    )
  }
}

function root(p: Plant, mature: boolean, color: string) {
  p.bulb(new Vector3(0, -0.016, 0), mature ? 0.061 : 0.032, 0.074, color)
  for (let i = 0; i < (mature ? 9 : 5); i++) {
    const a = i * 2.4
    const end = radial(a, 0.164 - i * 0.014, 0.2 + i * 0.026)
    p.stem(origin, end, 0.004)
    for (let j = 2; j < 7; j++) {
      for (const side of [-1, 1]) {
        const base = end.clone().multiplyScalar(j / 7)
        p.leaf(base, a + side * 1.16, 0.08 - j * 0.006, 0.038, 0.014, i % 2 ? '#609739' : '#438039', 0.008)
      }
    }
  }
}

function vine(p: Plant, mature: boolean, color: string) {
  const top = new Vector3(0.03, 0.83, 0)
  p.stem(origin, top, 0.014, '#658630')
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4
    const base = top.clone().multiplyScalar(0.19 + i * 0.072)
    const branch = radial(a, 0.237 - i * 0.009, 0.095)
    p.stem(base, base.clone().add(branch), 0.006)
    for (const side of [-1, 1]) {
      for (let j = 1; j <= 3; j++) {
        const node = base.clone().addScaledVector(branch, j / 3)
        p.leaf(
          node,
          a + side * (1.55 - j * 0.32),
          0.127 - j * 0.01,
          -0.054,
          0.043,
          i % 2 ? '#4a853a' : '#38733a',
          0.024,
        )
      }
    }
    if (i % 3 !== 1) continue
    for (let j = 0; j < 3; j++) {
      const center = base
        .clone()
        .addScaledVector(branch, 0.9)
        .add(radial(a + j * 2.1, 0.069, -0.084 - j * 0.026))
      p.stem(base.clone().addScaledVector(branch, 0.7), center, 0.004)
      const r = mature ? 0.069 - j * 0.006 : 0.033
      p.bulb(center, r, r * 0.95, mature ? (j === 2 ? '#fa792a' : color) : '#98b941', 6)
      for (let k = 0; k < 5; k++)
        p.leaf(
          center.clone().add(new Vector3(0, r, 0)),
          k * 1.257,
          r * 0.74,
          -0.012,
          0.009,
          mature ? '#548036' : '#ffce42',
          0.008,
        )
    }
  }
}

function bloom(p: Plant, base: Vector3, tint: string, radius: number) {
  for (let i = 0; i < 5; i++) p.leaf(base, (i * tau) / 5, radius, 0.008, radius * 0.43, tint, 0.003)
  p.bulb(base, radius * 0.32, 0.013, '#ffb32f')
}

function berry(p: Plant, fruit: Vector3, color: string) {
  p.patch(12, 18, (t, u) => {
    const seed = Math.cos(u * tau * 6 + t * 10) * Math.cos(t * Math.PI * 6) > 0.89
    return [
      radial(u * tau, 0.052 * Math.sin(t * Math.PI) ** 0.66 * (1.28 - t * 0.6), 0.014 - t * 0.11).add(fruit),
      new Color(seed ? '#ffe078' : color).multiplyScalar(1 - t * 0.47),
    ]
  })
  for (let j = 0; j < 5; j++) p.leaf(fruit, (j * tau) / 5, 0.041, -0.016, 0.011, '#689031', 0.019)
}

function berries(p: Plant, mature: boolean) {
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4
    const tip = radial(a, 0.098, 0.13 + 0.03 * Math.sin(a))
    p.stem(origin, tip, 0.004)
    for (const j of [-1, 0, 1])
      p.leaf(tip, a + j * 0.95, 0.109, 0.027, 0.048, i % 2 ? '#447e3a' : '#277344', 0.032, true)
    const fruit = radial(a + 0.86, 0.164, 0.107)
    p.stem(tip, fruit, 0.003)
    if (!mature || i === 1) bloom(p, fruit, '#fffceb', 0.041)
    else {
      berry(p, fruit, i === 2 ? '#fe7750' : '#ef1530')
    }
  }
}

function cabbage(p: Plant, mature: boolean) {
  for (let i = 0; i < 12; i++)
    p.leaf(
      origin,
      i * 2.4,
      0.359 - i * 0.009,
      0.09 + i * 0.017,
      0.156,
      i % 2 ? '#57945c' : '#689e67',
      -0.025,
      true,
    )
  if (!mature) return
  p.bulb(new Vector3(0, 0.213, 0), 0.162, 0.17, '#b3d670', 5)
  for (let i = 0; i < 9; i++)
    p.patch(12, 12, (t, u) => {
      const side = u * 2 - 1
      const a = i * 2.4 + side * 1.29 * Math.sin(t * Math.PI) ** 0.54
      const r = (0.265 - i * 0.01 + 0.017 * Math.cos(3 * side)) * Math.sin(t * (1.69 + 0.12 * i) + 0.33)
      const pt = radial(
        a,
        r,
        0.228 - 0.215 * Math.cos(t * (1.69 + 0.12 * i) + 0.33) + 0.012 * Math.sin(a * 7) * t,
      )
      return [
        pt,
        new Color(side === 0 ? '#d3efa2' : i < 3 ? '#598e60' : i < 6 ? '#8db757' : '#b5d879').multiplyScalar(
          0.36 + t * 0.71 + 0.088 * Math.cos(9 * side),
        ),
      ]
    })
}

function sunflowerHead(low = false) {
  const face = new Plant(low)
  for (let i = 0; i < 39; i++) {
    const a = i * 2.4
    face.leaf(
      radial(a, 0.074, 0),
      a,
      0.153 - 0.018 * (i % 3),
      Math.sin(a * 6) * 0.044,
      0.032,
      i % 2 ? '#ffcc21' : '#ff9d09',
      0.016,
    )
  }
  face.bulb(origin, 0.115, 0.044, '#64351c', 10)
  for (let i = 0; i < 40; i++) {
    const r = Math.sqrt(i / 40) * 0.107
    face.stem(
      radial(i * 2.4, r, 0),
      radial(i * 2.4, r, 0.052 - r * r * 2.3),
      0.009,
      i % 2 ? '#a85a15' : '#412417',
    )
  }
  return face
}

function sunflower(p: Plant, mature: boolean) {
  const crown = new Vector3(0, 1.28, 0)
  p.stem(origin, crown, 0.019)
  for (let i = 0; i < 11; i++) {
    const base = new Vector3(0, 0.19 + i * 0.09, 0)
    p.leaf(base, i * 2.4, 0.31 - 0.011 * i, -0.1, 0.112, i % 2 ? '#608535' : '#508340', 0.121)
  }
  if (!mature) {
    p.bulb(crown, 0.081, 0.106, '#809d29', 8)
    for (let i = 0; i < 9; i++) p.leaf(crown, (i * tau) / 9, 0.104, 0.089, 0.026, '#c4bc30')
    return
  }
  const mesh = sunflowerHead().finish().rotateX(1.04).translate(0, crown.y, 0)
  const offset = p.positions.length / 3
  for (const index of mesh.index!.array) p.indices.push(index + offset)
  p.positions.push(...mesh.attributes.position!.array)
  p.colors.push(...mesh.attributes.color!.array)
  mesh.dispose()
}

function potato(p: Plant, mature: boolean) {
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4
    const tip = radial(a, 0.199, 0.39 + Math.sin(a) * 0.093)
    p.stem(origin, tip, 0.009)
    for (let j = 2; j < 7; j++)
      for (const s of [-1, 1])
        p.leaf(
          tip.clone().multiplyScalar(j / 7),
          a + s * 1.17,
          0.159,
          -0.041,
          0.058,
          j % 2 ? '#538b31' : '#478134',
          0.038,
        )
    if (mature) {
      p.bulb(radial(a, 0.157, -0.017), 0.085, 0.067, '#d09d56', 3)
      if (i % 2 === 0) tip.y *= 0.86
    } else bloom(p, tip, '#d1b9ff', 0.05)
    p.leaf(tip, a, 0.116, mature ? -0.09 : 0.04, 0.052, mature ? '#98a23c' : '#86b05e', 0.028)
  }
}

function pumpkin(p: Plant, mature: boolean) {
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4,
      tip = radial(a, 0.39, 0.084)
    p.stem(origin, tip, 0.015)
    for (let j = 1; j < 4; j++)
      p.leaf(
        tip.clone().multiplyScalar(j / 3),
        a + 1.23 * j,
        0.219,
        0.091,
        0.131,
        i % 2 ? '#407d39' : '#699834',
        0.05,
        true,
      )
    if (i % 4 === 0) bloom(p, radial(a, 0.41, 0.214), '#ffaa00', 0.103)
  }
  for (const side of [-1, 1]) {
    const center = new Vector3(0.274 * side, mature ? 0.192 : 0.099, 0.143 * side)
    const r = mature ? 0.245 : 0.099
    p.bulb(center, r, r * 0.84, mature ? '#fa7910' : '#9da542', 12)
    p.stem(center, center.clone().add(new Vector3(0.052, r + 0.057, 0.03)), 0.026, '#677123')
  }
}

// Reuse the garden meshes without the vine, stalk or soil. One local
// model per variety, sized to fit the pockets of the woven basket.
export function harvestGeometry(id: CropId) {
  const { model, color } = crops[id]
  const p = new Plant(model === 'rosette' || model === 'head')
  if (model === 'rosette') rosette(p, true)
  if (model === 'head') cabbage(p, true)
  if (model === 'berry') berry(p, origin, color)
  if (model === 'vine' || model === 'squash') {
    p.bulb(origin, 0.034, 0.029, color, model === 'vine' ? 6 : 12)
    p.stem(new Vector3(0, 0.025, 0), new Vector3(0.005, 0.042, 0), 0.004, '#546e24')
    if (model === 'vine')
      for (let i = 0; i < 6; i++)
        p.leaf(new Vector3(0, 0.03, 0), (i * tau) / 6, 0.024, -0.008, 0.005, '#78942b', 0.004)
  }
  if (model === 'tuber') p.bulb(origin, 0.032, 0.024, color, 3)
  if (model === 'root') {
    p.patch(10, 14, (t, u) => [
      radial(u * tau, 0.025 * t ** 0.65 * Math.sin(Math.PI * t) ** 0.2, 0.093 * t),
      new Color(color).multiplyScalar(0.65 + 0.42 * t),
    ])
    for (let i = 0; i < 7; i++)
      p.leaf(new Vector3(0, 0.089, 0), i * 2.4, 0.017, 0.023, 0.007, '#5b952e', 0.004)
  }
  const geometry = (model === 'sun' ? sunflowerHead(true) : p).finish().center()
  geometry.computeBoundingBox()
  const box = geometry.boundingBox!
  const diameter = model === 'berry' ? 0.048 : model === 'root' ? 0.044 : 0.07
  const scale = diameter / Math.max(box.max.x - box.min.x, box.max.z - box.min.z)
  return geometry.scale(scale, scale, scale).rotateX(Math.PI / 2)
}

export function plantGeometry(id: CropId, phase: Phase, low = false) {
  const { model, color } = crops[id]
  const p = new Plant(low)
  if (phase === 'seeded') {
    p.bulb(origin, 0.071, 0.031, '#805436')
    if (model === 'tuber') p.bulb(origin, 0.044, 0.05, color, 3)
    else
      for (let i = 0; i < (model === 'squash' ? 2 : 3); i++)
        p.bulb(
          radial(i * 2.1, 0.021, 0.03),
          model === 'berry' ? 0.006 : 0.011,
          model === 'sun' ? 0.017 : 0.007,
          model === 'sun' ? '#494133' : '#e7c585',
        )
  } else if (phase === 'sprout') {
    const tip = new Vector3(0, 0.093, 0)
    p.stem(origin, tip, 0.006)
    for (const angle of model === 'tuber' || model === 'berry' ? [0, 2.1, 4.2] : [0, Math.PI])
      p.leaf(tip, angle, 0.092, 0.021, model === 'root' ? 0.018 : 0.041, '#85be3b', 0.025)
    p.leaf(tip, 1.2, 0.03, 0.056, 0.019, '#b4d753', 0.008)
  } else {
    const mature = phase === 'mature'
    if (model === 'rosette') rosette(p, mature)
    if (model === 'root') root(p, mature, color)
    if (model === 'berry') berries(p, mature)
    if (model === 'head') cabbage(p, mature)
    if (model === 'sun') sunflower(p, mature)
    if (model === 'tuber') potato(p, mature)
    if (model === 'squash') pumpkin(p, mature)
    if (model === 'vine') vine(p, mature, color)
  }
  return p.finish()
}
