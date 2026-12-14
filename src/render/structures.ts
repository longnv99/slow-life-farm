import { CanvasTexture, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import { bodies, buildings, type Body } from '../world/layout'
import type { Batch } from './batch'
import { yard } from '../animals/config'

const trim = '#f3d6a0',
  beam = '#814929',
  dark = '#533b2e'
function label(b: Batch, x: number, y: number, z: number, w: number, text: string, front = true) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 128
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#29483b'
  ctx.fillRect(0, 0, 512, 128)
  ctx.strokeStyle = ctx.fillStyle = '#ffe1a8'
  ctx.lineWidth = 4
  ctx.strokeRect(8, 8, 496, 112)
  ctx.textAlign = 'center'
  ctx.font = 'bold 62px Georgia'
  ctx.fillText(text, 256, 85, 460)
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  const mesh = new Mesh(new PlaneGeometry(w, w / 4), new MeshBasicMaterial({ map, side: DoubleSide }))
  mesh.rotation.y = front ? Math.PI : 0
  mesh.position.set(x, y, z)
  b.group.add(mesh)
}

function windowFrame(b: Batch, x: number, z: number, y: number) {
  b.put('box', '#365054', x, y, z, 1.66, 1.29, 0.12)
  for (const s of [-1, 1]) {
    b.board(trim, x + s * 0.87, y, z, 0.11, 1.5, 0.2)
    b.board(trim, x, y + s * 0.7, z, 1.9, 0.12, 0.23)
    for (let i = 0; i < 4; i++) b.board('#496657', x + s * 1.18, y - 0.51 + i * 0.34, z, 0.49, 0.32, 0.16)
  }
  b.board(trim, x, y, z, 0.055, 1.32, 0.16)
  b.board(trim, x, y, z, 1.68, 0.055, 0.17)
  b.board(beam, x, y - 0.78, z, 2.04, 0.1, 0.38)
}

function roof(b: Batch, house: (typeof buildings)[number]) {
  const { x, z, w, d, h, roof, id } = house
  const slope = 0.52,
    span = w / 2 + 0.66
  const ridge = h + (w / 2) * slope
  const pitch = Math.atan(slope)
  const glass = id === 'glass'
  for (const s of [-1, 1]) {
    const a = -s * pitch,
      sx = x + (s * span) / 2,
      sy = ridge - (span * slope) / 2
    const width = span / Math.cos(pitch)
    b.put(glass ? 'pane' : 'box', roof, sx, sy, z, width, 0.13, d + 1.46, 0, 0, a)
    for (let i = 0; i <= Math.ceil(d + 1.46) * 2; i++) {
      const at = z - (d + 1.46) / 2 + (i * (d + 1.46)) / (Math.ceil(d + 1.46) * 2)
      b.put('box', glass ? '#42605a' : roof, sx, sy + 0.075, at, width, 0.065, 0.06, 0, 0, a, 0.69)
    }
    b.board(beam, x + s * span, ridge - span * slope - 0.05, z, 0.16, 0.26, d + 1.5)
    for (const end of [-1, 1]) {
      const face = z + end * (d / 2 + 0.77)
      b.board(trim, sx, sy, face, width + 0.12, 0.22, 0.16, a)
      b.board(beam, x + (s * w) / 2, h / 2, z + (end * d) / 2, 0.27, h, 0.28)
    }
  }
  for (const end of [-1, 1]) {
    const face = z + (end * d) / 2
    const steps = Math.ceil((ridge - h) / 0.16)
    for (let i = 0; i < steps; i++) {
      b.put(
        glass ? 'pane' : 'plank',
        house.color,
        x,
        h + i * 0.16 + 0.08,
        face,
        w * (1 - i / steps),
        0.16,
        0.19,
      )
    }
    b.board(beam, x, h, face, w, 0.23, 0.32)
    b.board(trim, x, (ridge + h) / 2, face, 0.14, ridge - h, 0.25)
    for (const s of [-1, 1])
      b.board(beam, x + s * w * 0.155, h + w * 0.067, face, 0.32 * w, 0.13, 0.3, s * 0.46)
  }
  b.put('box', '#4c4038', x, ridge + 0.06, z, 0.25, 0.18, d + 1.66)
}

function building(b: Batch, house: (typeof buildings)[number]) {
  const { x, z, w, d, h, id, color, door } = house
  const front = z - d / 2,
    glass = id === 'glass'
  for (const wall of bodies.filter((item) => item.kind === 'wall' && item.id.startsWith(id + '-'))) {
    const horizontal = wall.w > wall.d
    const count = glass ? 1 : Math.ceil(h / 0.24)
    for (let i = 0; i < count; i++)
      b.put(
        glass ? 'pane' : 'plank',
        glass ? '#b2e8e1' : color,
        wall.x,
        ((i + 0.5) * h) / count,
        wall.z,
        wall.w,
        h / count - 0.003,
        wall.d,
        0,
        0,
        0,
        0.84 + b.random() * 0.26,
      )
    const n = Math.ceil(Math.max(wall.w, wall.d) / 1.5)
    for (let i = 0; i <= n; i++)
      b.board(
        glass ? '#436158' : beam,
        wall.x + (horizontal ? wall.w * (i / n - 0.5) : 0),
        h / 2,
        wall.z + (horizontal ? 0 : wall.d * (i / n - 0.5)),
        0.25,
        h,
        0.25,
      )
  }
  for (const s of [-1, 1]) {
    b.board(trim, x + (s * (door + 0.12)) / 2, h / 2, front, 0.16, h, 0.34)
    if (!glass && id !== 'coop') windowFrame(b, x + (s * (w + door)) / 4, front - 0.19, 1.6)
    if (id === 'cabin') windowFrame(b, x + s * 2.6, z + d / 2 - 0.18, 1.65)
  }
  const clearance = Math.min(2.58, h - 0.04)
  b.board(beam, x, (clearance + h) / 2, front, door + 0.3, h - clearance + 0.06, 0.24)
  if (!glass) {
    const count = Math.ceil(d / 0.32)
    for (let i = 0; i < count; i++)
      b.board('#b98459', x, -0.045, z - d / 2 + ((i + 0.5) * d) / count, w, 0.12, d / count - 0.006)
  }
  const name = { cabin: 'Nhà gỗ', store: 'Nhà kho', coop: 'Nhà gà', glass: 'Nhà kính' }[id]!
  if (id !== 'cabin') label(b, x, h + 0.22, front - 0.22, 2.1, name)
  roof(b, house)
  if (id === 'cabin') {
    for (let j = 0; j < 16; j++) {
      const angle = (j * Math.PI) / 8
      b.board(trim, Math.sin(angle) * 0.54, 4.52 + Math.cos(angle) * 0.54, 1.72, 0.23, 0.095, 0.16, -angle)
    }
    b.put('pot', '#486565', 0, 4.52, 1.79, 1.08, 0.12, 1.08, -Math.PI / 2)
    b.board(trim, 0, 4.52, 1.69, 0.06, 1, 0.08)
    b.board(trim, 0, 4.52, 1.69, 1, 0.06, 0.08)
    for (const s of [-1, 1]) {
      b.board(beam, s * 1.55, 1.31, 1.8, 0.96, 2.58, 0.15)
      for (let j = 0; j < 8; j++) b.board('#507363', s * 1.55, 0.18 + j * 0.32, 1.71, 0.9, 0.3, 0.05)
      b.board(trim, s * 1.55, 1.29, 1.68, 2.53, 0.09, 0.05, 1.25 * s)
    }
    b.put('box', '#866455', -3.45, 4.85, 7, 1.04, 3.1, 0.89)
    b.put('box', '#60473a', -3.45, 6.35, 7, 1.26, 0.22, 1.05)
    for (let i = 0; i < 13; i++) b.board('#c48a53', 0, -0.043, -1.84 + i * 0.31, 10.2, 0.12, 0.304)
    b.put('box', '#365354', 0, 3.26, 0.08, 10.55, 0.16, 4.7, -0.18)
    for (let i = 0; i < 18; i++) b.put('plank', beam, -5.1 + i * 0.6, 3.11, 0.08, 0.11, 0.2, 4.64, -0.18)
    b.board(beam, 0, 2.79, -1.45, 10.19, 0.28, 0.28)
    for (const s of [-1, 1]) b.board('#975932', 2.48 * s, 2.49, -1.45, 1.04, 0.15, 0.16, 0.74 * s)
  }
}

function fence(b: Batch, body: Body) {
  const { x, z, w, d, h } = body
  const count = Math.ceil(Math.max(w, d) / 2.5)
  for (let i = 0; i <= count; i++) {
    const px = x + (w > d ? w * (i / count - 0.5) : 0),
      pz = z + (w > d ? 0 : d * (i / count - 0.5))
    b.board('#96613b', px, h / 2, pz, 0.18, h + 0.08, 0.18)
    b.put('box', trim, px, h + 0.05, pz, 0.2, 0.06, 0.2)
  }
  for (const y of [0.37, 0.8]) b.board('#bd8757', x, h * y, z, w, 0.13, d)
}

function furnishing(b: Batch, body: Body) {
  const { x, z, w, d, h, kind, id } = body
  if (kind === 'broom') {
    for (const bed of yard.beds)
      for (let i = 0; i < 75; i++) {
        const angle = i * 2.4,
          r = 0.42 * Math.sqrt(b.random())
        b.put(
          'box',
          i % 2 ? '#c88b38' : '#e4b971',
          bed.x + r * Math.cos(angle),
          0.02 + b.random() * 0.01,
          bed.z + r * Math.sin(angle),
          0.12 + b.random() * 0.14,
          0.009,
          0.016,
          0,
          angle,
          0,
        )
      }
    b.put('log', '#c69259', x, 0.91, z, 0.055, 1.36, 0.055, 0, 0, 0.14)
    for (let i = -14; i <= 14; i++)
      b.put(
        'log',
        i % 2 ? '#d6a752' : '#f3cf80',
        x + 0.098 + i * 0.012,
        0.24,
        z,
        0.035,
        0.48,
        0.08,
        0,
        0,
        i * 0.028,
      )
    b.board('#88412d', x + 0.085, 0.37, z, 0.32, 0.065, 0.11)
  }
  if (kind === 'planter') b.put('pot', '#a75b34', x, h / 2, z, w, h, d)
  if (kind === 'post') b.board(beam, x, h / 2, z, w, h, d)
  if (kind === 'fence') fence(b, body)
  if (kind === 'sign') {
    b.board(beam, x, 0.81, z, 0.17, 1.62, 0.17)
    b.board(dark, x, 1.41, z, w, 0.5, 0.2)
    label(b, x, 1.41, z - 0.106, w - 0.04, body.label!)
    label(b, x, 1.41, z + 0.106, w - 0.04, body.label!, false)
  }
  if (kind === 'plot') {
    b.put('soil', '#ffffff', x, 0.057, z, w, 0.118, d)
    for (let i = 0; i < 42; i++) {
      const size = 0.018 + b.random() ** 3 * 0.063
      b.put(
        'rock',
        i % 6 ? '#4e2e1c' : '#ac8053',
        x + (b.random() - 0.5) * (w - 0.14),
        0.113,
        z + (b.random() - 0.5) * (d - 0.14),
        size,
        size * 0.7,
        size * 0.83,
        0,
        b.random() * 4,
      )
    }
    for (const s of [-1, 1]) {
      b.board('#aa7951', x, 0.063, z + (s * d) / 2, w, 0.15, 0.045)
      b.board('#aa7951', x + (s * w) / 2, 0.063, z, 0.045, 0.15, d)
    }
  }
  if (kind === 'bed') {
    b.board(dark, x, 0.29, z, w, 0.5, d)
    b.board(beam, x, 0.57, z + d / 2, w, 1.14, 0.1)
    b.put('box', '#eee2bd', x, 0.63, z, w, 0.23, d)
    b.put('box', '#6f9182', x, 0.75, z - 0.49, w + 0.05, 0.16, d - 0.93)
    b.put('rock', '#f8e4c4', x, 0.83, z + 1, 1.76, 0.34, 0.71)
  }
  if (kind === 'crate' || kind === 'nest' || kind === 'trough') {
    if (id === 'grain' || id === 'pond') {
      b.board(beam, x, 0.34, z + d / 2, 0.074, 0.68, 0.064)
      b.board(dark, x, 0.65, z + d / 2, 0.86, 0.24, 0.072)
      label(b, x, 0.65, z + d / 2 - 0.038, 0.83, id === 'grain' ? 'Thóc' : 'Nước')
    }
    const count = Math.ceil(h / 0.22)
    for (let i = 0; i < count; i++)
      for (const s of [-1, 1]) {
        b.board('#b37b48', x, ((i + 0.5) * h) / count, z + (s * d) / 2, w, h / count - 0.023, 0.07)
        b.board('#b37b48', x + (s * w) / 2, ((i + 0.5) * h) / count, z, 0.07, h / count - 0.023, d)
      }
    b.put(
      'box',
      kind === 'nest' || id === 'hay' ? '#b88139' : dark,
      x,
      id === 'pond' || id === 'grain' ? 0.025 : h * 0.44,
      z,
      w,
      id === 'pond' || id === 'grain' ? 0.05 : 0.86 * h,
      d,
    )
    if (kind === 'nest') {
      for (let i = 0; i < 155; i++) {
        const angle = i * 2.4,
          r = 0.23 + 0.37 * b.random()
        b.put(
          'box',
          i % 2 ? '#ebba61' : '#d49738',
          x + r * Math.cos(angle),
          h * 0.88 + r * 0.2,
          z + r * Math.sin(angle),
          0.35,
          0.025,
          0.036,
          0,
          -angle + 1.45 + b.random() * 0.4,
          b.random() * 0.5 - 0.25,
        )
      }
    }
    for (const s of [-1, 1])
      for (const t of [-1, 1]) b.board(beam, x + (s * w) / 2, h / 2, z + (t * d) / 2, 0.13, h + 0.06, 0.13)
  }
  if (kind === 'table' || kind === 'bench' || kind === 'counter' || kind === 'stall') {
    const top = kind === 'bench' ? 0.51 : kind === 'stall' ? 1 : kind === 'counter' ? 1.1 : h
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const height = kind === 'stall' || (kind === 'bench' && t < 0) ? h : top
        b.board(beam, x + s * (w / 2 - 0.1), height / 2, z + t * (d / 2 - 0.1), 0.12, height, 0.12)
      }
    for (let i = 0; i < 5; i++)
      b.board('#b97c4b', x, top - 0.055, z + ((i - 2) * d) / 5, w, 0.11, d / 5 - 0.009)
    if (kind === 'bench')
      for (let i = 0; i < 2; i++) b.board('#a76132', x, 0.83 + 0.18 * i, z - d / 2, w, 0.16, 0.1)
    if (kind === 'stall') {
      for (let i = 0; i < 11; i++) {
        const color = i % 2 ? '#a94731' : '#ffe5af'
        b.put('box', color, x + (i - 5) * 0.32, h, z, 0.32, 0.09, 2.3, -0.13)
        b.put('box', color, x + (i - 5) * 0.32, h - 0.27, z - 1.12, 0.32, 0.25, 0.06)
      }
      for (let i = 0; i < 4; i++) b.board(beam, x, 0.15 + 0.23 * i, z - d / 2, w, 0.21, 0.08)
      label(b, x, 0.62, z - d / 2 - 0.05, 2.32, 'Nông sản')
    }
    if (kind === 'counter') {
      for (let i = 0; i < 7; i++) b.board('#94613e', x, 1.43 + i * 0.2, z + 0.39, w, 0.182, 0.073)
      for (let i = 0; i < 5; i++) {
        const px = x - 1.52 + i * 0.74
        b.put('log', '#daaa69', px, 1.91, z + 0.27, 0.069, 1.13, 0.069)
        b.put('box', '#48575a', px, 2.37, z + 0.22, 0.49, 0.12, 0.16)
        if (i % 2) b.put('box', '#708288', px, 2.24, z + 0.14, 0.4, 0.25, 0.055, -0.25)
        else
          for (let j = 0; j < 5; j++)
            b.put('box', '#49585c', px - 0.19 + j * 0.095, 2.23, z + 0.14, 0.025, 0.27, 0.024)
      }
    }
    if (kind === 'table') {
      b.put('pot', '#6c9485', x - 0.28, top + 0.129, z, 0.3, 0.25, 0.3)
      b.put('pot', '#f5d7ab', x + 0.18, top + 0.07, z + 0.09, 0.17, 0.14, 0.17)
    }
  }
}

export function structures(b: Batch) {
  buildings.forEach((house) => building(b, house))
  bodies.forEach((body) => furnishing(b, body))
}
