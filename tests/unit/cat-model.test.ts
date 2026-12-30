import { Mesh, SkinnedMesh, Vector3 } from 'three'
import { expect, it } from 'vitest'
import { createCatModel, type CatPose } from '../../src/render/cat'

it('cat model reuses one skin across three LODs and drops the contact shadow at distance', () => {
  const cat = createCatModel()
  const meshes = cat.root.children.filter(child => child instanceof Mesh)
  const skin = meshes.find(child => child instanceof SkinnedMesh)!
  const shadow = meshes.find(child => child !== skin)!
  expect(meshes).toHaveLength(2)
  expect(skin.castShadow || shadow.castShadow).toBe(false)
  const geometry = skin.geometry
  const counts = ([0, 1, 2, 0] as const).map(lod => {
    cat.update('walk', 1, .05, lod, 0, .73)
    expect(skin.geometry).toBe(geometry)
    expect(shadow.visible).toBe(lod < 2)
    const { start, count } = geometry.drawRange
    expect(start + count).toBeLessThanOrEqual(geometry.index!.count)
    return count
  })
  expect(counts[0]).toEqual(counts[3])
  expect(counts[0]).toBeGreaterThan(counts[1]!)
  expect(counts[1]).toBeGreaterThan(counts[2]!)
  expect(counts[2]).toBeGreaterThan(0)
  cat.dispose()
})

it('cat model curls under the hand, breathes and nuzzles without standing or moving its root', () => {
  const cat = createCatModel()
  const crown = new Vector3()
  const origin = new Vector3(3, .65, 7)
  cat.root.position.copy(origin)
  cat.root.rotation.y = -3.4
  let t = 0
  function animate(pose: CatPose, frames: number) {
    for (let frame = 0; frame < frames; frame++) {
      cat.update(pose, t += 1 / 30, 1 / 30, 0, frame / frames)
      cat.head.getWorldPosition(crown)
      expect(crown.distanceTo(origin)).toBeLessThan(.55)
    }
    return crown.y - origin.y
  }
  for (const pose of ['idle', 'eat', 'walk', 'run', 'jump', 'sit', 'rub', 'sit', 'curl'] as const)
    animate(pose, 30)
  const sleeping = animate('sleep', 120)
  expect(sleeping).toBeGreaterThan(.12)
  expect(sleeping).toBeLessThan(.19)
  const initial = crown.clone()
  animate('sleep', 15)
  expect(crown.distanceTo(initial)).toBeGreaterThan(.0001)
  expect(animate('snuggle', 40)).toBeLessThan(.21)
  expect(crown.distanceTo(initial)).toBeGreaterThan(.003)
  expect(cat.root.position).toEqual(origin)
  expect(cat.root.rotation.y).toBe(-3.4)
  expect(animate('idle', 60)).toBeGreaterThan(.28)
  cat.dispose()
})
