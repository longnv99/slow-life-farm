import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three'
import { crops, type CropId } from '../farm/config'

type Phase = keyof typeof crops.lettuce.assets
const tau = Math.PI * 2
const radial = (a: number, length: number, y: number) =>
  new Vector3(Math.cos(a) * length, y, Math.sin(a) * length)

// A patch shares vertices along the blade or around a curved surface.
// Bake leaf ribs, tips and ambient shading into a single indexed plant.
class Plant {
  positions: number[] = []
  colors: number[] = []
  indices: number[] = []

  patch(rows: number, cols: number, sample: (t: number, u: number) => [Vector3, Color]) {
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
    this.patch(8, 14, (t, u) => {
      const a = u * tau
      const width = radius * Math.sin(Math.PI * t) * (1 + 0.055 * Math.cos(lobes * a))
      return [
        radial(a, width, -height * Math.cos(Math.PI * t)).add(center),
        new Color(color).multiplyScalar(0.48 + 0.52 * t),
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

export function plantGeometry(id: CropId, phase: Phase) {
  const { model, color } = crops[id]
  const p = new Plant()
  if (phase === 'seeded') {
    p.bulb(origin, 0.071, 0.031, '#805436')
    for (let i = 0; i < 3; i++) p.bulb(radial(i * 2.1, 0.021, 0.03), 0.011, 0.007, '#e7c585')
  } else if (phase === 'sprout') {
    const tip = new Vector3(0, 0.093, 0)
    p.stem(origin, tip, 0.006)
    for (const angle of [0, Math.PI])
      p.leaf(tip, angle, 0.092, 0.021, model === 'root' ? 0.018 : 0.041, '#85be3b', 0.025)
    p.leaf(tip, 1.2, 0.03, 0.056, 0.019, '#b4d753', 0.008)
  } else {
    const mature = phase === 'mature'
    if (model === 'rosette') rosette(p, mature)
    if (model === 'root') root(p, mature, color)
    if (model === 'vine') vine(p, mature, color)
  }
  return p.finish()
}
