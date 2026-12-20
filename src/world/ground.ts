import { bank, bodies, buildings, land, paths, player } from './layout'

export type Surface = {
  height: number // relative to land.level, like the feet and interaction proxies
  ceiling: number
  normal: { x: number; y: number; z: number }
  material: 'wood' | 'soil' | 'grass' | 'stone'
  wet: boolean
  support: string
}
export type Ground = (x: number, z: number) => Surface

const flat = (material: Surface['material'], support: string, ceiling = Infinity): Surface => ({
  material, support, height: 0, ceiling, wet: false, normal: { x: 0, y: 1, z: 0 },
})
const deck = flat('wood', 'dock')
const porch = flat('wood', 'porch', 2.65)
const grass = flat('grass', 'field')
const path = flat('soil', 'path')
const soil = flat('soil', 'garden')
export const pond = { x: 36, z: 5.25, rx: 2.215, rz: 1.41, height: .05 }
export function inPond(x: number, z: number) {
  return ((x - pond.x) / pond.rx)**2 + ((z - pond.z) / pond.rz)**2 < .89**2
}
export const paving = Array.from({ length: 5 }, (_, i) => ({
  x: 14 + (i%2 ? .036 : -.036), z: 7.13 + i*.47, w: 1.24, d: .45,
}))
const stone = flat('stone', 'paving')
// The existing room and pier share a datum. Two shallow treads rise
// above the exposed approach, then drain back to deck level under cover.
export const landing = { x: -.26, width: 2.56, front: -2.92, tread: .46, rise: .075, run: .94 }
const pitch = 2*landing.rise/landing.run
const length = Math.hypot(1,pitch)
const ramp = { ...porch, normal: { x:0, y:1/length, z:pitch/length } }
export const treads = [1,2].map(i => ({
  ...porch, height:i*landing.rise, z:landing.front+(i-.5)*landing.tread,
}))
export const flags = { start:-10.5, crossing:-5, row:.5, width:.79, bend:-.18, joint:.038 }
function flagstone(x:number,z:number) {
  if (Math.abs(z-flags.crossing)<.5) return false
  const row = Math.floor((z-flags.start)/flags.row)
  const v = Math.abs(z-flags.start-(row+.5)*flags.row)
  const u = Math.abs(x-flags.bend*Math.sin(row*1.26))
  const dx = Math.max(0,Math.abs(u-flags.width*.5)-flags.width*.5+.13)
  const dz = Math.max(0,v-flags.row*.5+.13)
  return dx*dx+dz*dz < (.13-flags.joint)**2
}
const wetStone = { ...stone, wet:true }
const waterside = { ...path, wet: true }
const shallows = { ...grass, wet: true, support: 'pond' }
const plots = bodies.filter(b => b.kind === 'plot' && b.id.startsWith('plot-'))
const floors = buildings.map(b => {
  const material = b.id === 'glass' ? 'soil' : 'wood'
  return {
    ...b,
    board: flat('wood', b.id, b.h),
    threshold: flat('wood', b.id, Math.min(2.58, b.h - 0.04) - 0.03),
    floor: flat(material, b.id, b.h),
    entrance: flat(material, b.id, Math.min(2.58, b.h - 0.04) - 0.03),
  }
})

function onPath(x: number, z: number) {
  if (Math.abs(bank(x, z) - land.trail) <= 1) return true
  for (const line of paths) {
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1]!, b = line[i]!
      const dx = b[0] - a[0], dz = b[1] - a[1]
      const t = Math.max(0, Math.min(1, ((x-a[0])*dx + (z-a[1])*dz) / (dx*dx + dz*dz)))
      if ((x-a[0]-t*dx)**2 + (z-a[1]-t*dz)**2 <= 1) return true
    }
  }
  return false
}

// Logical support only. Decorative boards and the terrain texture never displace the feet.
export const groundAt: Ground = (x, z) => {
  if (Math.abs(x) <= 1.32 && z >= land.dockEnd && z <= -10.5) return deck
  for (const b of floors) {
    if (Math.abs(x - b.x) > b.w / 2) continue
    const front = b.z - b.d / 2
    const board = b.id === 'glass' && Math.abs(x - b.x) <= .59 && z >= 10.021 && z <= 17.779
    if (Math.abs(z - front) <= player.radius + 0.12) return board ? b.threshold : b.entrance
    if (z > front && z <= b.z + b.d / 2) return board ? b.board : b.floor
  }
  if (Math.abs(x-landing.x) <= landing.width/2 && z >= landing.front && z < -2+landing.run) {
    if (z < -2) return treads[z < landing.front+landing.tread ? 0 : 1]!
    return { ...ramp, height: pitch*(landing.run-2-z) }
  }
  if (Math.abs(x)<1 && z>flags.start && z<landing.front && flagstone(x,z)) return z < -7 ? wetStone : stone
  if (Math.abs(x) <= 5.1 && z >= -2 && z < 2) return porch
  if (x > 8 && x < 31 && z > -4 && z < 5)
    for (const plot of plots)
      if (Math.abs(x - plot.x) <= plot.w / 2 && Math.abs(z - plot.z) <= plot.d / 2) return soil
  if (x > 33 && x < 39 && inPond(x,z)) return shallows
  if (Math.abs(x-14) < .7 && z > 6 && z < 10)
    for (const p of paving)
      if (Math.abs(x-p.x) <= p.w/2 && Math.abs(z-p.z) <= .235) return stone
  if (!onPath(x,z)) return grass
  return Math.abs(x) <= 1 && z < -7 && z > -10.51 ? waterside : path
}
