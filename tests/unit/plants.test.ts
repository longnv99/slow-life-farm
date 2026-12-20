import { expect, it } from 'vitest'
import { crops, varieties } from '../../src/farm/config'
import { plantGeometry } from '../../src/render/plants'

it.each(varieties)('builds four valid, distinct %s stage meshes', (id) => {
  const heights = []
  for (const stage of ['seeded', 'sprout', 'growing', 'mature'] as const) {
    const geo = plantGeometry(id, stage)
    for (const attr of Object.values(geo.attributes)) expect(attr.array.every(Number.isFinite)).toBe(true)
    expect(geo.index!.array.every((i) => i < geo.attributes.position!.count)).toBe(true)
    geo.computeBoundingBox()
    const height = geo.boundingBox!.max.y * crops[id].assets[stage]
    expect(height).toBeGreaterThan(0)
    heights.push(height)
    console.log(id, stage, geo.index!.count / 3, 'triangles/plant', geo.index!.count / 3 * crops[id].rows ** 2, 'triangles/plot')
    geo.dispose()
  }
  expect(new Set(heights).size).toBe(4)
})

it.each(['tomato','strawberry'] as const)('VA-05 %s rotates fruit on three flushes in both LODs', id => {
  for (const low of [false,true]) {
    for (const phase of ['growing','mature'] as const) {
      const signatures = new Set<string>()
      for (let n=0; n<crops[id].harvests; n++) {
        const geo = plantGeometry(id,phase,low,n)
        const position = geo.attributes.position!
        const color = geo.attributes.color!
        let x = 0, z = 0
        for (let i=0; i<position.count; i++) {
          x += position.getX(i)*color.getX(i)
          z += position.getZ(i)*color.getY(i)
        }
        signatures.add(x+','+z)
        geo.dispose()
      }
      expect(signatures.size).toBe(3)
    }
  }
})
