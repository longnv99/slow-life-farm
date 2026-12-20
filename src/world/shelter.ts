import type { Farm } from '../farm/farm'
import { bodies, buildings, paddocks } from './layout'

// Dimensions in metres above land.level. Also consumed by the scenery builder.
export const gable = { slope: .52, eave: .66, overhang: .73 }
export const awning = { x: 0, z: .08, width: 10.55, depth: 4.7, height: 3.49, pitch: -.09 }
export const canopy = {
  halfZ: awning.depth/2*Math.cos(awning.pitch), top: awning.height+.085, tilt: -Math.tan(awning.pitch),
}
export const barnRoof = (duck: boolean) => ({
  z: duck ? 12.6 : 33, h: duck ? 2.38 : 3.15, pitch: .232,
})
type Roof = {
  id: string
  x: number
  z: number
  halfX: number
  halfZ: number
  top: number
  slope: number
  tilt: number
  requires?: 'goat' | 'sheep' | 'cow'
}
const stall = bodies.find(b => b.id === 'stall')!
const roofs: Roof[] = buildings.map(b => ({
  id: b.id, x: b.x, z: b.z, halfX: b.w/2 + gable.eave, halfZ: b.d/2 + gable.overhang,
  top: b.h + b.w/2 * gable.slope + .08, slope: gable.slope, tilt: 0,
}))
roofs.push({
  id: 'porch', x: awning.x, z: awning.z, halfX: awning.width/2,
  ...canopy, slope: 0,
}, {
  id: 'stall', x: stall.x, z: stall.z, halfX: 1.76, halfZ: 1.15, top: stall.h + .05,
  slope: 0, tilt: Math.tan(.13),
})
for (const k of ['duck','goat','sheep','cow'] as const) {
  const b = barnRoof(k === 'duck')
  const slope = Math.tan(b.pitch)
  roofs.push({
    id: k, x: paddocks[k], z: b.z, halfX: 2 + 2.085 * Math.cos(b.pitch), halfZ: 2.72,
    top: b.h + .58 + 2 * slope, slope, tilt: 0, ...(k === 'duck' ? {} : { requires: k }),
  })
}

export class Shelter {
  readonly zones = roofs
  private enabled = roofs.map(r => !r.requires)

  sync(unlocks: Farm['unlocks']) {
    for (let i = 0; i < roofs.length; i++) {
      const key = roofs[i]!.requires
      if (key) this.enabled[i] = unlocks[key]
    }
  }

  active(i: number) { return this.enabled[i] }

  roofAt(x: number, z: number) {
    let height = 0, id = ''
    for (let i = 0; i < roofs.length; i++) {
      const h = this.sample(i,x,z,0)
      if (h > height) {
        height = h
        id = roofs[i]!.id
      }
    }
    return id
  }

  private sample(i: number, x: number, z: number, pad: number) {
    const r = roofs[i]!
    const dx = Math.abs(x-r.x), dz = z-r.z
    if (dx > r.halfX+pad || Math.abs(dz) > r.halfZ+pad || !this.enabled[i]) return 0
    return r.top - Math.max(0,dx-pad)*r.slope + dz*r.tilt + pad*Math.abs(r.tilt)
  }

  // A vertical sample hits the upper roof first where porch and house overlap.
  height(x: number, z: number, pad = 0) {
    let height = 0
    for (let i = 0; i < roofs.length; i++) height = Math.max(height,this.sample(i,x,z,pad))
    return height
  }
}
