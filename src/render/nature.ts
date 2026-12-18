import { bank, bodies, generator, paths, land, buildings } from '../world/layout'
import { pond } from '../world/ground'
import type { Batch } from './batch'
import { PineForest, type Pine } from './pine'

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

const segments = paths.flatMap(line => line.slice(1).map(([x,z], i) => {
  const [a,c] = line[i]!
  const u = x-a, v = z-c
  return { a, c, u, v, lengthSq: u*u+v*v,
    left: Math.min(x,a), right: Math.max(x,a), top: Math.min(z,c), bottom: Math.max(z,c) }
}))

function laneDistance(x: number, z: number, shore: number, lanes = segments) {
  let squared = (shore - land.trail) ** 2
  for (const { a, c, u, v, lengthSq } of lanes) {
    const t = clamp(((x-a)*u+(z-c)*v)/lengthSq)
    squared = Math.min(squared, (x-a-u*t)**2 + (z-c-v*t)**2)
  }
  return Math.sqrt(squared)
}

const clamp = (x: number) => Math.min(1, Math.max(0, x))

// Match the existing flower bend even after the surrounding tuft fades out.
function stalk(b: Batch, x: number, z: number, h: number) {
  b.put('bloom', '#708538', x, h*.49, z, .014, h*1.06, .014)
}

// Keep the existing wildflower seed and placement until the flower pass.
function wildflowers(b: Batch, low: boolean) {
  const rand = generator(901)
  const blocked = bodies.filter(s => s.kind !== 'pine' && s.kind !== 'stone')
  for (let j = 0; j < (low ? 1700 : 4100); j++) {
    const x = rand() * 84 - 42,
      z = rand() * 108 - 70,
      shore = bank(x, z)
    if (
      shore < 0 ||
      ((x - 36) / 2.45) ** 2 + ((z - 5.25) / 1.65) ** 2 < 1 ||
      laneDistance(x, z, shore) < 1.2 ||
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
      rand() // original blade inclination
      if (j % 13 === 1 && i < 3) {
        stalk(b, x + r * Math.sin(a), z + r * Math.cos(a), y * .78)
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
  const meadow = generator(161)
  for (let j = 0; j < (low ? 640 : 1430); j++) {
    const x = -40.8 + meadow() * 23.6,
      z = 14.6 + meadow() * 16
    if (Math.abs(z - 25) < 0.55 || laneDistance(x, z, Infinity) < 1.2) continue
    const height = 0.06 + 0.13 * meadow() + 0.04 * Math.sin(x * 2 + z)
    for (let i = 0; i < 6; i++) {
      const a = i * 2.4
      const px = x + 0.09 * Math.sin(a),
        pz = z + 0.09 * Math.cos(a)
      meadow()
      if (i === 1 && j % 9 === 0) {
        stalk(b, px, pz, height * .85)
        b.put('bloom', j % 2 ? '#fff3d1' : '#edb345', px, height * 0.85, pz, 0.064, 0.037, 0.064)
      }
    }
  }
}

export function groundCover(b: Batch, low: boolean) {
  const roots: number[] = []
  const tile = 10
  for (let row = -8; row < 8; row++) for (let col = -8; col < 8; col++) {
    const cx = (col+.5)*tile, cz = (row+.5)*tile
    // Limit candidates away from the farm. Tile seeds keep neighbouring
    // samples independent of rejection counts, density and draw order.
    const lakeside = Math.abs(bank(cx,cz)) < 15
    const farm = Math.abs(cx) < 46 && cz > -20 && cz < 40
    const candidates = lakeside || farm ? 930 : 150
    const random = generator(901 + ((row+8)*16+col+8)*7919)
    // No trail beyond 4 m affects the density, edge height or exclusion.
    const pad = tile/2 + 4
    const lanes = segments.filter(s => cx+pad >= s.left && cx-pad <= s.right &&
      cz+pad >= s.top && cz-pad <= s.bottom)
    const nearby = bodies.filter(body => Math.abs(body.x-cx) < 11 && Math.abs(body.z-cz) < 11)
    for (let j = 0; j < candidates; j++) {
      const x = (col+random())*tile, z = (row+random())*tile
      const shore = bank(x,z)
      if (Math.max(Math.abs(x), Math.abs(z)) >= land.half || shore < .08 ||
        (Math.abs(x) < 1.45 && z < -10.3) || (Math.abs(x) < 5.2 && z > -2 && z < 10.2) ||
        buildings.some(s => Math.abs(x-s.x) < s.w/2+.1 && Math.abs(z-s.z) < s.d/2+.1) ||
        ((x-pond.x)/(pond.rx+.1))**2 + ((z-pond.z)/(pond.rz+.1))**2 < 1) continue
      const pasture = x > -41 && x < -17 && z > 14 && z < 36
      const duck = x > 32 && x < 40 && z > 2 && z < 15
      const chicken = x > 20 && x < 30 && z > 4.5 && z < 10
      if ((duck && z > 10.5) || (pasture && z > 30.9)) continue
      const path = laneDistance(x,z,shore,lanes)
      if (path < .62) continue
      let shade = 0, blocked = false
      for (const s of nearby) {
        const dx = Math.abs(x-s.x), dz = Math.abs(z-s.z)
        if (s.kind === 'pine') shade = Math.max(shade, 1-(dx*dx+dz*dz)/(s.h*.28)**2)
        if (dx < s.w/2+.06 && dz < s.d/2+.06) { blocked = true; break }
      }
      if (blocked) continue
      const patch = .5 + .21*Math.sin(1.7*x+z) + .19*Math.cos(2.6*z-.8*x) + .1*Math.sin(.8*x-4*z)
      const wet = clamp((2.25-shore)*.65), edge = clamp((path-.62)*1.6)
      const seed = random()
      const pen = duck || chicken || (pasture && z > 23)
      const tended = Math.abs(x) < 9 && z > -4 && z < 14 || x > 8 && x < 30 && z > -4 && z < 20
      const near = clamp((9-shore)/6)
      const margin = clamp((4-path)/2.5)
      const density = Math.max(150/930, near, margin*.51, pasture ? .83 : 0)
      const rate = candidates === 150 ? 1 : density
      if (seed > rate*(.16+.74*patch+.5*wet)*(.3+.7*edge)*(pen ? .52 : 1)) continue
      const straw = pen && random() < .37
      const litter = straw || random() < shade*.66
      const leafy = random() < .09 + shade*.37 + wet*.16
      const dry = random() < .086*(1-wet)
      const growth = pen ? .32 : tended ? .47 : pasture ? .55+.39*patch : 1
      const height = litter ? .012 : leafy ? .055+.02*random() : Math.max(.05,
        (.11+.14*patch+.18*random()+.23*wet)*(.32+.68*edge)*(1-.33*shade)*growth)
      const width = litter ? .18 : leafy ? .15 : .18+.28*height
      const color = straw ? '#caaa64' : litter ? '#985f37' : leafy ? '#588343' : dry ? '#b09355' :
        wet > .45 ? '#568848' : shade > .25 ? '#628344' : patch > .58 ? '#839944' : '#969f45'
      const angle = patch * Math.PI + random() * (wet > .5 ? 3.3 : 6.28)
      const tint = .73+random()*.51
      if (low && j % 3 === 0) continue
      b.put('blade',color,x,-.002,z,width,height,width,0,angle,0,tint)
      if (!litter) roots.push(x,z,width*1.27)
    }
  }
  return roots
}

export function nature(b: Batch, low: boolean) {
  const trees: Pine[] = []
  for (const tree of bodies) {
    const { kind, x, z } = tree
    if (kind === 'pine') {
      trees.push(tree)
      // Preserve the original hue, orientation, and two or three card draws.
      const draws = Math.abs(x) < 38 && z > -24 ? 5 : 4
      for (let j = 0; j < draws; j++) b.random()
    }
    if (kind === 'stone') {
      // Keep the original sequence for scenery after the last shoreline rock.
      b.random()
      b.random()
    }
  }
  for (let i = 0; i < 200; i++) {
    const side = i % 2 ? 1 : -1,
      t = b.random() * 160 - 80,
      edge = side * (76.8 + 5 * b.random())
    const x = i % 4 < 2 ? t : edge, z = i % 4 < 2 ? edge : t, h = 7 + b.random() * 11
    trees.push({ x, z, h })
    for (let j = 0; j < 4; j++) b.random()
  }
  b.group.add(new PineForest(trees, low))
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) hydrangea(b, (2.55 + i * 0.86) * s, -2.44, 0.76 + b.random() * 0.53)
    for (let i = 0; i < 4; i++) hydrangea(b, (2.28 + i * 0.84) * s, -7.6, 0.74 + b.random() * 0.57)
    for (let i = 0; i < 3; i++) hydrangea(b, 14 + s * 4.1, 5.1 + i, 0.91)
    for (let i = 0; i < 4; i++) hydrangea(b, -18 + s * (2.59 + i * 0.66), 0.96, 0.79)
    hydrangea(b, s * 3.61, -1.14, 0.72, 1)
  }
  wildflowers(b, low)
  return groundCover(b, low)
}
