import { shrub } from './flowers'
import { bank, bodies, generator, paths, land, buildings } from '../world/layout'
import { borders } from './terrainDetail'
import { groundAt, pond } from '../world/ground'
import { gap, nearby } from '../world/navigation'
import type { Batch } from './batch'
import { PineForest, type Pine } from './pine'

function hydrangea(b: Batch, x: number, z: number, size: number, base = 0) {
  shrub(b,x,z,size,base,b.random()>.5)
  // Preserve scenery and animal seeds after the two random draws per original leaf.
  for (let i=0;i<44;i++) b.random()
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

const underPier = (x: number,z: number) => Math.abs(x) < 1.45 && z < -10.3 && z >= land.dockEnd

function daisy(b: Batch, x: number, z: number, h: number, gold: boolean) {
  const angle = x*183+z*47
  const scale = .97+.23*Math.cos(angle)
  const hue = gold ? Math.sin(angle) > .3 ? '#f59538' : '#ffc64f' :
    Math.sin(angle) > .2 ? '#ffdfbb' : '#fff9e5'
  b.put('bloom',hue,x,0,z,scale,Math.max(.14,h+.068)/.28,scale,0,angle)
}

// Both fields keep their original seed streams, including rejected blades.
export function wildflowers(b: Batch, low: boolean) {
  const rand = generator(901)
  const blocked = bodies.filter(s => s.kind !== 'pine' && s.kind !== 'stone')
  // Recheck the actual stem after the cluster offset. Try the same patch
  // without consuming any of the random stream for later clusters.
  const stems: number[] = []
  function plant(x: number, z: number, height: number, gold: boolean) {
    for (let i=0; i<6; i++) {
      const a = x*17+z*11+i*2.4
      const px = x+.12*i*Math.sin(a), pz = z+.12*i*Math.cos(a)
      const shore = bank(px,pz)
      if (shore < .08 || underPier(px,pz) || laneDistance(px,pz,shore) < 1 ||
          ((px-pond.x)/(pond.rx+.1))**2 + ((pz-pond.z)/(pond.rz+.1))**2 < 1 ||
          buildings.some(s => Math.abs(px-s.x)<s.w/2+.1 && Math.abs(pz-s.z)<s.d/2+.1) ||
          nearby(px,pz).some(s => gap(px,pz,s) < .06**2)) continue
      let crowded = false
      for (let k=0; k<stems.length; k+=2) {
        if ((px-stems[k]!)**2+(pz-stems[k+1]!)**2 < .078**2) { crowded = true; break }
      }
      if (crowded) continue
      stems.push(px,pz)
      daisy(b,px,pz,height,gold)
      break
    }
  }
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
        plant(x+r*Math.sin(a),z+r*Math.cos(a),y*.78,j%2===0)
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
        plant(px,pz,height*.85,j%2===0)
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
    const neighbors = bodies.filter(body => Math.abs(body.x-cx) < Math.max(11,pad+body.w/2) &&
      Math.abs(body.z-cz) < Math.max(11,pad+body.d/2))
    for (let j = 0; j < candidates; j++) {
      const x = (col+random())*tile, z = (row+random())*tile
      const shore = bank(x,z)
      if (Math.max(Math.abs(x), Math.abs(z)) >= land.half || shore < .08 ||
        underPier(x,z) || (Math.abs(x) < 5.2 && z > -2 && z < 10.2) ||
        buildings.some(s => Math.abs(x-s.x) < s.w/2+.1 && Math.abs(z-s.z) < s.d/2+.1) ||
        ((x-pond.x)/(pond.rx+.1))**2 + ((z-pond.z)/(pond.rz+.1))**2 < 1) continue
      const pasture = x > -41 && x < -17 && z > 14 && z < 36
      const duck = x > 32 && x < 40 && z > 2 && z < 15
      const chicken = x > 20 && x < 30 && z > 4.5 && z < 10
      if ((duck && z > 10.5) || (pasture && z > 30.9)) continue
      const path = laneDistance(x,z,shore,lanes)
      if (path < .62) continue
      let shade = 0, blocked = false
      for (const s of neighbors) {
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
      const verge = clamp(Math.min(x+41,-17-x,z-14,36-z)/1.8)
      const growth = pen ? .32 : tended ? .47 : 1-verge*(.45-.39*patch)
      const height = litter ? .012 : leafy ? .055+.02*random() : Math.max(.05,
        (.11+.14*patch+.18*random()+.23*wet)*(.32+.68*edge)*(1-.33*shade)*growth)
      const width = litter ? .18 : leafy ? .15 : .18+.28*height
      const color = straw ? '#caaa64' : litter ? '#985f37' : leafy ? '#588343' : dry ? '#b09355' :
        wet > .45 ? '#568848' : shade > .25 ? '#628344' : patch > .58 ? '#839944' : '#969f45'
      const angle = patch * Math.PI + random() * (wet > .5 ? 3.3 : 6.28)
      const tint = .73+random()*.51
      if (low && j % 3 === 0) continue
      if (Math.abs(x)<1.6 && z>-10.5 && z< -2 && groundAt(x,z).material!=='soil') continue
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
    for (const [x,z,size] of borders[s<0 ? 0 : 1])
      hydrangea(b,x,z,size*(.91+.18*b.random()))
    // One fewer shrub per bank, preserving the downstream farm sequence.
    for (let i=0;i<46;i++) b.random()
    for (let i = 0; i < 3; i++) hydrangea(b, 14 + s * 4.1, 5.1 + i, 0.91)
    for (let i = 0; i < 4; i++) hydrangea(b, -18 + s * (2.59 + i * 0.66), 0.96, 0.79)
    hydrangea(b, s * 3.61, -1.14, .54, .68)
  }
  // Low ribbons of sedge, scattered daisies and mossy pebbles below
  // the shrub canopy. Keep the east-west crossing and sign clear.
  const verge=generator(433)
  for(const [u,v] of [[-1.6,-3.35],[1.43,-3.14],[3.93,-2.66],[-3.99,-2.95],
    [-1.52,-6.73],[1.86,-6.84],[-3.57,-7.22],[1.39,-9.17]] as const) {
    for(let i=0;i<19;i++) {
      const x=u+(verge()-.5)*.86, z=v+(verge()-.5)*.79
      const h=.14+verge()*.26
      if(i<3) b.put('rock',i ? '#71624b':'#72704e',x,.01,z,h,.44*h,h*.78,.1,6*x)
      if(i%4===0) daisy(b,x,z,h*.81,i===4)
      b.put('blade',i%3 ? '#84913c':'#657638',x,0,z,.23,h,.23,0,verge()*6)
    }
  }
  for(let i=0;i<135;i++) {
    const x=verge()*2.12-1.06,z=-3.04-verge()*7.3
    if (groundAt(x,z).material!=='soil') continue
    if (i%3) b.put('blade','#778341',x,0,z,.072,.027+.043*verge(),.072,0,i)
    else b.put('rock','#927758',x,0,z,.061,.025,.043,.2,i)
  }
  wildflowers(b, low)
  return groundCover(b, low)
}
