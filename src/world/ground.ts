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
const plots = bodies.filter(b => b.kind === 'plot' && b.id.startsWith('plot-'))
const floors = buildings.map(b => {
  const material = b.id === 'glass' ? 'soil' : 'wood'
  return {
    ...b,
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
    if (Math.abs(z - front) <= player.radius + 0.12) return b.entrance
    if (z > front && z <= b.z + b.d / 2) return b.floor
  }
  if (Math.abs(x) <= 5.1 && z >= -2 && z < 2) return porch
  if (x > 8 && x < 31 && z > -4 && z < 5)
    for (const plot of plots)
      if (Math.abs(x - plot.x) <= plot.w / 2 && Math.abs(z - plot.z) <= plot.d / 2) return soil
  return onPath(x, z) ? path : grass
}
