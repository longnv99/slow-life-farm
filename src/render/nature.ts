import { bank, bodies, generator, paths, type Body } from '../world/layout'
import type { Batch } from './batch'
import { nearPier } from './terrainDetail'

function hydrangea(b: Batch, x: number, z: number, size: number, base = 0) {
  b.put('bush', '#35582a', x, base + 0.26 * size, z, size, 0.78 * size, size)
  const color = b.random() > 0.5 ? '#86aae0' : '#ba9bdc'
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4,
      r = size * (0.1 + b.random() * 0.45)
    const y = size * (0.09 + b.random() * 0.44)
    b.put(
      'bush',
      i % 3 ? '#3c6837' : '#789545',
      x + Math.sin(a) * r,
      base + y,
      z + Math.cos(a) * r,
      0.48 * size,
      0.14 * size,
      0.7 * size,
      -0.52,
      a,
      0,
      0.6 + y * 0.83,
    )
  }
  for (let j = 0; j < 6; j++) {
    const a = j * 2.4,
      r = Math.sqrt(j) * size * 0.22
    const cx = x + Math.sin(a) * r,
      cz = z + Math.cos(a) * r,
      cy = base + size * (0.85 - j * 0.05)
    for (let i = 0; i < 13; i++) {
      const angle = i * 2.4,
        t = i / 13,
        k = size * 0.2 * Math.sqrt(t)
      b.put(
        'bloom',
        color,
        cx + k * Math.sin(angle),
        cy + size * 0.19 * (1 - t),
        cz + k * Math.cos(angle),
        size * 0.17,
        size * 0.155,
        size * 0.18,
        0,
        angle,
        0,
        1.55 - t * 0.97,
      )
    }
  }
}

function pine(b: Batch, x: number, z: number, h: number, near: boolean) {
  const random = b.random
  b.put('log', '#73482d', x, h * 0.38, z, h * 0.042, h * 0.76, h * 0.042)
  const hue = random() > 0.52 ? '#315744' : '#456844'
  const a = random() * Math.PI
  for (let j = 0; j < (near ? 3 : 2); j++) {
    b.put(
      'pine',
      hue,
      x,
      h * 0.59,
      z,
      0.44 * h,
      h * 0.94,
      1,
      0,
      a + j * (near ? 1.05 : 1.57),
      0,
      0.78 + random() * 0.45,
    )
  }
  if (near)
    for (let i = 0; i < 16; i++) {
      const angle = i * 2.4,
        size = h * (0.135 - i * 0.006)
      b.put(
        'log',
        '#583c29',
        x + Math.sin(angle) * size * 0.48,
        h * (0.29 + i * 0.031),
        z + Math.cos(angle) * size * 0.48,
        0.068,
        size,
        0.068,
        1.32,
        angle,
      )
    }
}

function besidePath(x: number, z: number) {
  for (const line of paths)
    for (let i = 1; i < line.length; i++) {
      const [a, c] = line[i - 1]!,
        [e, f] = line[i]!,
        u = e - a,
        v = f - c
      const t = Math.min(1, Math.max(0, ((x - a) * u + (z - c) * v) / (u * u + v * v)))
      if ((x - a - u * t) ** 2 + (z - c - v * t) ** 2 < 1.44) return true
    }
  return false
}

function lawn(b: Batch, low: boolean) {
  const rand = generator(901)
  const blocked = bodies.filter((s: Body) => s.kind !== 'pine' && s.kind !== 'stone')
  for (let j = 0; j < (low ? 1700 : 4100); j++) {
    const x = rand() * 84 - 42,
      z = rand() * 108 - 70,
      shore = bank(x, z)
    if (
      shore < 0 ||
      ((x - 36) / 2.45) ** 2 + ((z - 5.25) / 1.65) ** 2 < 1 ||
      Math.abs(shore - 4.8) < 1.2 ||
      besidePath(x, z) ||
      (Math.abs(x) < 5.1 && z < 10 && z > -2) ||
      (x > 9 && x < 19 && z > -4 && z < 18) ||
      (x < -13 && x > -23 && z > 1 && z < 11) ||
      (x > 21 && x < 29 && z > 9 && z < 15) ||
      blocked.some((body) => Math.abs(body.x - x) < body.w / 2 && Math.abs(body.z - z) < body.d / 2)
    )
      continue
    const height = shore < 1.2 ? 0.76 : 0.1 + rand() * 0.26
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4,
        r = rand() * 0.22
      const y = height * (rand() * 0.66 + 0.34)
      b.put(
        'blade',
        i % 2 ? '#6c8738' : '#a6aa46',
        x + r * Math.sin(a),
        y * 0.36,
        z + r * Math.cos(a),
        0.05,
        y,
        0.063,
        0.75 * rand(),
        a,
      )
      if (j % 13 === 1 && i < 3)
        b.put(
          'bloom',
          j % 2 ? '#fff2bc' : '#efad29',
          x + r * Math.sin(a),
          y * 0.78,
          z + r * Math.cos(a),
          0.08,
          0.042,
          0.08,
        )
    }
  }
}

export function nature(b: Batch, low: boolean) {
  for (const { kind, x, z, w, h, d } of bodies) {
    if (kind === 'pine') pine(b, x, z, h, Math.abs(x) < 38 && z > -24)
    if (kind === 'stone') {
      // Consume the original pair even when terrain now owns the mesh.
      const yaw = b.random(), tint = .64 + b.random() * .75
      if (!nearPier(x,z)) b.put('rock', '#78735f', x, h * .29, z, w, h * 1.3, d, .1, yaw, .13, tint)
    }
  }
  for (let i = 0; i < 200; i++) {
    const side = i % 2 ? 1 : -1,
      t = b.random() * 160 - 80,
      edge = side * (76.8 + 5 * b.random())
    pine(b, i % 4 < 2 ? t : edge, i % 4 < 2 ? edge : t, 7 + b.random() * 11, false)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) hydrangea(b, (2.55 + i * 0.86) * s, -2.44, 0.76 + b.random() * 0.53)
    for (let i = 0; i < 4; i++) hydrangea(b, (2.28 + i * 0.84) * s, -7.6, 0.74 + b.random() * 0.57)
    for (let i = 0; i < 3; i++) hydrangea(b, 14 + s * 4.1, 5.1 + i, 0.91)
    for (let i = 0; i < 4; i++) hydrangea(b, -18 + s * (2.59 + i * 0.66), 0.96, 0.79)
    hydrangea(b, s * 3.61, -1.14, 0.72, 1)
  }
  // Short, uneven grazing patches between the lane and the sheltered pens.
  const meadow = generator(161)
  for (let j = 0; j < (low ? 640 : 1430); j++) {
    const x = -40.8 + meadow() * 23.6,
      z = 14.6 + meadow() * 16
    if (Math.abs(z - 25) < 0.55 || besidePath(x, z)) continue
    const height = 0.06 + 0.13 * meadow() + 0.04 * Math.sin(x * 2 + z)
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4
      const px = x + 0.09 * Math.sin(a),
        pz = z + 0.09 * Math.cos(a)
      b.put(
        'blade',
        i % 3 ? '#82973c' : '#b1b55a',
        px,
        height * 0.41,
        pz,
        0.033,
        height,
        0.028,
        0.19 + meadow() * 0.49,
        a,
      )
      if (i === 1 && j % 9 === 0)
        b.put('bloom', j % 2 ? '#fff3d1' : '#edb345', px, height * 0.85, pz, 0.064, 0.037, 0.064)
    }
  }
  lawn(b, low)
}
