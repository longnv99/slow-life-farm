import { CanvasTexture, DoubleSide, Mesh, MeshBasicMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import { awning, barnRoof, gable } from '../world/shelter'
import { pond } from '../world/ground'
import { paddocks, bodies, buildings, type Body } from '../world/layout'
import { Batch, type Maps } from './batch'
import { yard, regions, pens, species } from '../animals/config'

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
  ctx.font = 'bold 62px Cambria, serif'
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
  const slope = gable.slope,
    span = w / 2 + gable.eave
  const ridge = h + (w / 2) * slope
  const pitch = Math.atan(slope)
  const glass = id === 'glass'
  for (const s of [-1, 1]) {
    const a = -s * pitch,
      sx = x + (s * span) / 2,
      sy = ridge - (span * slope) / 2
    const width = span / Math.cos(pitch)
    b.put(glass ? 'pane' : 'box', roof, sx, sy, z, width, 0.13, d + 2 * gable.overhang, 0, 0, a)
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
    const { h, base = 0 } = wall
    const horizontal = wall.w > wall.d
    const count = glass ? 1 : Math.ceil(h / 0.24)
    for (let i = 0; i < count; i++)
      b.put(
        glass ? 'pane' : 'plank',
        glass ? '#b2e8e1' : color,
        wall.x,
        base + ((i + 0.5) * h) / count,
        wall.z,
        wall.w,
        h / count - 0.003,
        wall.d,
        0,
        0,
        0,
        0.84 + b.random() * 0.26,
      )
    const n = wall.id === 'cabin-lintel' || wall.id === 'cabin-sill' ? 1 : Math.ceil(Math.max(wall.w, wall.d) / 1.5)
    for (let i = 0; i <= n; i++)
      b.board(
        glass ? '#436158' : beam,
        wall.x + (horizontal ? wall.w * (i / n - 0.5) : 0),
        base + h / 2,
        wall.z + (horizontal ? 0 : wall.d * (i / n - 0.5)),
        0.25,
        h,
        0.25,
      )
  }
  for (const s of [-1, 1]) {
    b.board(trim, x + (s * (door + 0.12)) / 2, h / 2, front, 0.16, h, 0.34)
    if (!glass && id !== 'coop') windowFrame(b, x + (s * (w + door)) / 4, front - 0.19, 1.6)
    if (id === 'cabin' && s === 1) windowFrame(b, x + s * 2.6, z + d / 2 - 0.18, 1.65)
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
    b.put('box', '#866455', -3.45, 4.85, 2.67, 1.04, 3.1, 0.89)
    b.put('box', '#60473a', -3.45, 6.35, 2.67, 1.26, 0.22, 1.05)
    for (let i = 0; i < 13; i++) b.board('#c48a53', 0, -0.043, -1.84 + i * 0.31, 10.2, 0.12, 0.304)
    b.put('box', '#365354', awning.x, awning.height, awning.z, awning.width, 0.16, awning.depth, awning.pitch)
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
    for (const bed of id === 'broom' ? yard.beds : [])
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
    // The handle and bristles move together in the flock pass.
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
  if (id === 'valve') {
    b.put('log', '#347268', x, 0.48, z, 0.55, 0.96, 0.55)
    for (const y of [0.12, 0.87]) b.put('log', trim, x, y, z, 0.58, 0.062, 0.58)
    b.put('log', '#bb6832', x, 1.03, z, 0.11, 0.22, 0.11)
    b.put('log', '#92613b', x, 1.26, z + 0.28, 0.07, 2.52, 0.07)
    b.put('box', '#92613b', x, 2.49, z + 0.28, 5.85, 0.067, 0.067)
    label(b, x, 0.61, z - 0.29, 0.61, 'Tưới')
    for (const p of bodies.filter((p) => p.kind === 'plot' && p.id.startsWith('glass-'))) {
      b.put('log', '#995729', p.x, 2.39, p.z, 0.066, 0.18, 0.066)
      b.put('pot', '#d7954d', p.x, 2.32, p.z, 0.17, 0.055, 0.17)
      if (p.z < 12) b.put('box', '#785634', p.x, 2.49, 14.55, 0.056, 0.061, 6.45)
    }
    return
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
      kind === 'nest' ? '#b88139' : dark,
      x,
      kind === 'trough' ? 0.025 : h * 0.44,
      z,
      w,
      kind === 'trough' ? 0.05 : 0.86 * h,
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
        const height = kind === 'stall' || (kind === 'bench' && t === (id === 'porch-seat' || id === 'fireside' ? 1 : -1)) ? h : top
        b.board(beam, x + s * (w / 2 - 0.1), height / 2, z + t * (d / 2 - 0.1), 0.12, height, 0.12)
      }
    for (let i = 0; i < 5; i++)
      b.board('#b97c4b', x, top - 0.055, z + ((i - 2) * d) / 5, w, 0.11, d / 5 - 0.009)
    if (kind === 'bench')
      for (let i = 0; i < 2; i++) b.board('#a76132', x, 0.83 + 0.18 * i, z + (id === 'porch-seat' || id === 'fireside' ? d : -d) / 2, w, 0.16, 0.1)
    if (id === 'fireside') {
      b.board('#914936', x, .57, z, 1.06, .12, .72)
      for (const s of [-1, 1]) b.board('#edbf7a', x+s*.41, .635, z, .034, .015, .69)
      b.board('#99432f', -1.87, .024, 5.07, 1.75, .014, 2.1)
      for (const s of [-1,1]) {
        b.board('#e1ad6a', -1.87+s*.79, .033, 5.07, .028, .004, 1.98)
        for (const offset of [.82,.95]) b.board('#e1ad6a',-1.87,.033,5.07+s*offset,1.68,.004,.037)
        for (let i=-12;i<=12;i++) b.board('#d3ab85',-1.87+i*.067,.024,5.07+s*1.09,.037,.011,.085)
      }
    }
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
    if (id === 'cabinet') {
      b.board(dark, x, .47, z, w - .08, .94, d - .04)
      for (const side of [-1, 1]) {
        b.board('#a16740', x + side * .37, .31, z - .38, .71, .55, .04)
        b.put('pot', '#edb854', x + side * .14, .44, z - .42, .07, .08, .07)
      }
    } else if (id === 'kitchen') {
      b.put('pot', '#6c9485', x - 0.28, top + 0.129, z, 0.3, 0.25, 0.3)
      b.put('pot', '#f5d7ab', x + 0.18, top + 0.07, z + 0.09, 0.17, 0.14, 0.17)
    }
  }
}

export function structures(b: Batch) {
  buildings.forEach((house) => building(b, house))
  bodies.forEach((body) => {
    if (body.kind === 'plot' && body.x > 19) return
    furnishing(b, body)
  })
  for (const s of [-1, 1]) {
    for (let j = 0; j < 9; j++) b.board('#bd9463', 14 + s * 3.83, 0.13 + j * 0.27, 14, 0.09, 0.037, 7.9)
    for (let j = 0; j < 6; j++) {
      const z = 10.64 + j * 1.33
      b.board('#6d836f', 14 + s * 3.83, 2.4, z, 0.07, 0.7, 0.06, 0.7 * s)
      b.put('pot', '#ac542e', 14 + s * 3.54, 2.04, z, 0.29, 0.22, 0.29)
      for (let n = 0; n < 13; n++) {
        const a = n * 2.4,
          x = 14 + s * 3.54 + Math.cos(a) * 0.132
        b.put(
          'bush',
          n % 2 ? '#6d9843' : '#45773d',
          x,
          2.13 + 0.046 * Math.cos(n),
          z + 0.14 * Math.sin(a),
          0.15,
          0.18,
          0.17,
        )
        if (n % 2)
          b.put('bloom', j % 2 ? '#ffb78d' : '#e07772', x, 2.22, z + 0.14 * Math.sin(a), 0.115, 0.107, 0.12)
      }
    }
  }
  for (let j = 0; j < 21; j++) b.board('#b79062', 14, 0.01, 10.2 + j * 0.37, 1.18, 0.026, 0.358)
  b.put('pool', '#599da2', pond.x, pond.height-.037, pond.z, pond.rx*2, .074, pond.rz*2)
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24
    b.put(
      'rock',
      i % 3 ? '#a49774' : '#777965',
      36 + 2.16 * Math.cos(a),
      0.041,
      5.25 + 1.37 * Math.sin(a),
      0.32,
      0.115,
      0.28,
    )
    const phase = b.random() * Math.PI * 2,
      r = Math.sqrt(b.random())
    b.put(
      'box',
      '#b1e0da',
      36 + 1.97 * r * Math.cos(phase),
      0.052,
      5.25 + 1.18 * r * Math.sin(phase),
      0.04 + b.random() * 0.19,
      0.004,
      0.015,
    )
  }
}

export function extensions(maps: Maps) {
  const wheel = new Batch(maps)
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    wheel.put('box', '#d26028', Math.cos(a) * .22, 0, Math.sin(a) * .22, .06, .04, .191, 0, -a)
    if (i < 2) wheel.put('box', '#a7441d', 0, 0, 0, .43, .027, .041, 0, i * Math.PI / 2)
  }
  wheel.put('log', '#efaf59', 0, .036, -.22, .052, .08, .052)
  const valve = wheel.finish()
  const tap = bodies.find(b => b.id === 'valve')!
  valve.position.set(tap.x, 1.15, tap.z)
  const parts = [25, 37].map((first) => {
    const b = new Batch(maps)
    for (const body of bodies) {
      const n = Number(body.id.slice(5))
      if (body.id.startsWith('plot-') && n >= first && n < first + 12) furnishing(b, body)
    }
    return b.finish()
  })
  const door = new Batch(maps)
  for (const s of [-1, 1]) {
    door.board(beam, s * 0.89, 1.25, 0, 0.108, 2.5, 0.14)
    door.board('#487167', 0, 1.25 + s * 1.17, 0, 1.8, 0.15, 0.14)
    door.put('pane', '#a8cccc', s * 0.45, 1.25, 0, 0.88, 2.4, 0.06)
  }
  door.board(beam, 0, 1.25, 0, 0.085, 2.5, 0.1)
  door.board(dark, 0, 1.46, 0, 1.7, 0.43, 0.24)
  label(door, 0, 1.46, -0.129, 1.65, 'Mở tại quầy')
  const entry = door.finish()
  entry.position.set(14, 0, 10)
  const barns = pens.map((k) => {
    const b = new Batch(maps),
      x = paddocks[k],
      duck = k === 'duck',
      { z, h, pitch } = barnRoof(duck)
    const roof = duck ? '#844431' : k === 'goat' ? '#9f5834' : k === 'cow' ? '#52655b' : '#8c5947'
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) b.board(beam, x + s * 3.8, h / 2, z + t * 2, 0.17, h, 0.17)
      b.board(beam, x, h, z + s * 2, 7.76, 0.19, 0.21)
      b.board(trim, x + s * 3.35, h - 0.41, z - 2, 1.15, 0.113, 0.18, -s * 0.79)
      for (let i = 0; i < 17; i++)
        b.put('plank', roof, x + s * 2, h + 0.51, z - 2.56 + i * 0.32, 4.17, 0.117, 0.316, 0, 0, -s * pitch)
      b.board(trim, x + s * 2, h + 0.51, z - 2.76, 4.18, 0.186, 0.14, -s * 0.232)
    }
    for (let j = 0; j < 8; j++) b.board('#ba7748', x, 0.16 + j * 0.254, z + 2, 7.46, 0.238, 0.15)
    b.board(dark, x, h + 0.14, z - 2.08, 2.28, 0.58, 0.23)
    label(b, x, h + 0.14, z - 2.21, 2.21, 'Chuồng ' + species[k].name.toLowerCase())
    for (const bed of regions[k].beds) {
      const size = duck ? 0.56 : 1
      for (let i = 0; i < 170; i++) {
        const a = i * 2.4,
          r = size * Math.sqrt(b.random())
        b.put(
          'box',
          i % 2 ? '#c89243' : '#efbf65',
          bed.x + r * Math.cos(a),
          0.018 + 0.02 * b.random(),
          bed.z + r * Math.sin(a),
          size * 0.26,
          0.023,
          0.063,
          0,
          a * 4,
        )
      }
    }
    return b.finish()
  })
  return { parts, entry, barns, valve }
}
