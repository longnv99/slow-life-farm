import { readFileSync } from 'node:fs'
import { Mesh, SkinnedMesh, Texture, Vector3 } from 'three'
import { expect, it } from 'vitest'
import { createCatModel, type CatPose } from '../../src/render/cat'

const data = Uint8Array.from(readFileSync('src/render/cat/calico.bin')).buffer

it('cat model reuses one skin across three LODs and drops the contact shadow at distance', () => {
  const cat = createCatModel(data, new Texture())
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
  const cat = createCatModel(data, new Texture())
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

it('cat model keeps the calico UVs and binds every vertex through the full curl', () => {
  const source = new Texture()
  const cat = createCatModel(data, source)
  const skin = cat.root.children.find(child => child instanceof SkinnedMesh)!
  const { geometry, skeleton } = skin
  const count = new Uint16Array(data)[0]!
  const uv = geometry.getAttribute('uv')
  const joints = geometry.getAttribute('skinIndex')
  const weights = geometry.getAttribute('skinWeight')
  let left = 1, right = 0, error = 0
  for (let i = 0; i < count; i++) {
    left = Math.min(left, uv.getX(i))
    right = Math.max(right, uv.getX(i))
    const total = weights.getX(i) + weights.getY(i) + weights.getZ(i) + weights.getW(i)
    error = Math.max(error, Math.abs(total - 1))
  }
  expect(right - left).toBeGreaterThan(.9)
  expect(error).toBeLessThan(1e-6)
  expect(Math.max(...joints.array)).toBeLessThan(skeleton.bones.length)
  expect(Math.max(...geometry.index!.array)).toBeLessThan(uv.count)
  expect(skin.material.map.flipY).toBe(false)
  expect(source.flipY).toBe(true)
  const point = new Vector3()
  for (const pose of ['walk', 'jump', 'sit', 'curl', 'sleep'] as const) {
    cat.update(pose, 1, 2, 0, .42)
    cat.root.updateMatrixWorld()
    let radius = 0
    for (let i = 0; i < count; i++) radius = Math.max(radius, skin.getVertexPosition(i, point).length())
    expect(radius).toBeLessThan(.7)
    expect(radius).toBeGreaterThan(.12)
  }
  cat.dispose()
})
