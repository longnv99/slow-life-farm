import { readFileSync } from 'node:fs'
import { Mesh, SkinnedMesh, Texture, Vector3 } from 'three'
import { expect, it } from 'vitest'
import { createCatModel, type CatPose } from '../../src/render/cat'

const data = Uint8Array.from(readFileSync('src/render/cat/bug.bin')).buffer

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

it('cat model keeps the coat UVs and binds every vertex through the full curl', () => {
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

it.each([20, 60])('cat model plants each paw through walk and run at %i Hz', hz => {
  for (const [pose, speed] of [['walk', .83], ['run', 2.52]] as const) {
    const cat = createCatModel(data, new Texture())
    cat.root.scale.setScalar(1.16)
    const skin = cat.root.children.find(child => child instanceof SkinnedMesh)!
    const weights = skin.geometry.getAttribute('skinWeight')
    const joints = skin.geometry.getAttribute('skinIndex')
    const rest = skin.geometry.getAttribute('position')
    // Track the same sole vertex in world space across a whole stance.
    // Re-selecting the lowest vertex on each frame can hide a sliding paw.
    const soles = ['Front.R', 'Hind.R', 'Front.L', 'Hind.L'].map(name => {
      const bone = skin.skeleton.getBoneByName(name)
      expect(bone).toBeDefined()
      let vertex = -1
      for (let i = 0; i < rest.count; i++) {
        for (let j = 0; j < 4; j++) {
          if (weights.getComponent(i, j) > .99 && skin.skeleton.bones[joints.getComponent(i, j)] === bone &&
            (vertex < 0 || rest.getY(i) < rest.getY(vertex))) vertex = i
        }
      }
      expect(vertex).toBeGreaterThanOrEqual(0)
      return { name, vertex, anchor: new Vector3(), stance: 0, strides: 0, drift: 0, lift: 0, min: Infinity }
    })
    const p = new Vector3()
    for (let frame = 0; frame < hz * 1.5; frame++) {
      // Include a display tick with no ground travel despite the last known speed.
      const travel = frame === 0 || frame === hz / 2 ? 0 : speed / hz
      cat.root.position.z += travel
      cat.update(pose, frame / hz, 1 / hz, 0, 0, speed, travel)
      cat.root.updateMatrixWorld()
      for (const sole of soles) {
        skin.getVertexPosition(sole.vertex, p).applyMatrix4(skin.matrixWorld)
        sole.lift = Math.max(sole.lift, p.y)
        sole.min = Math.min(sole.min, p.y)
        sole.stance = p.y <= .002 ? sole.stance + 1 : 0
        if (sole.stance === 1) sole.anchor.copy(p)
        if (sole.stance === 2) sole.strides++
        if (sole.stance > 1) sole.drift = Math.max(sole.drift, p.distanceTo(sole.anchor))
      }
    }
    for (const sole of soles) {
      const label = pose + ' ' + sole.name
      expect(sole.strides, label).toBeGreaterThanOrEqual(2)
      expect(sole.min, label).toBeGreaterThanOrEqual(-.005)
      expect(sole.lift, label).toBeGreaterThan(pose === 'walk' ? .035 : .06)
      expect(sole.drift, label).toBeLessThan(.003)
    }
    cat.dispose()
  }
})

it('cat model rests within 5 mm of the cushion throughout a sleeping breath', () => {
  const cat = createCatModel(data, new Texture())
  cat.root.scale.setScalar(1.16)
  cat.root.position.y = .641
  const skin = cat.root.children.find(child => child instanceof SkinnedMesh)!
  const p = new Vector3()
  for (let frame = 0; frame <= 8; frame++) {
    cat.update('sleep', frame / 4, .25, 0)
    cat.root.updateMatrixWorld()
    let floor = Infinity
    for (let i = 0; i < skin.geometry.getAttribute('position').count; i++) {
      skin.getVertexPosition(i, p).applyMatrix4(skin.matrixWorld)
      floor = Math.min(floor, p.y - cat.root.position.y)
    }
    expect(floor).toBeGreaterThanOrEqual(-.005)
    expect(floor).toBeLessThanOrEqual(.005)
  }
  cat.dispose()
})

it('cat model anchors whisker roots but lets the tips trail a turn only at close range', () => {
  const cat = createCatModel(data, new Texture())
  const skin = cat.root.children.find(child => child instanceof SkinnedMesh)!
  const indices = skin.geometry.getAttribute('skinIndex')
  const weights = skin.geometry.getAttribute('skinWeight')
  const position = skin.geometry.getAttribute('position')
  const brush = skin.skeleton.getBoneByName('Whiskers.R')!
  const slot = skin.skeleton.bones.indexOf(brush)
  expect(slot).toBeGreaterThan(0)
  let root = -1, tip = -1
  for (let i = 0; i < position.count; i++) {
    if (indices.getY(i) !== slot || position.getZ(i) < .03) continue
    if (weights.getY(i) === 0) root = i
    if (weights.getY(i) > .99) tip = i
  }
  expect(root).toBeGreaterThan(0)
  expect(tip).toBeGreaterThan(0)
  function sample(yaw: number, lod: 0 | 1) {
    cat.root.rotation.y = yaw
    cat.update('sit', 2, .05, lod)
    cat.root.updateMatrixWorld()
    return [skin.getVertexPosition(root, new Vector3()), skin.getVertexPosition(tip, new Vector3())] as const
  }
  const [anchor, end] = sample(0, 0)
  const [fixed, bent] = sample(.4, 0)
  expect(anchor.distanceTo(fixed)).toBeLessThan(.00001)
  expect(end.distanceTo(bent)).toBeGreaterThan(.003)
  const { start, count } = skin.geometry.drawRange
  const near = skin.geometry.index!.array.slice(start, start + count)
  expect(near.includes(tip)).toBe(true)
  const held = brush.quaternion.clone()
  sample(1, 1)
  expect(brush.quaternion.equals(held)).toBe(true)
  const mid = skin.geometry.drawRange
  expect(skin.geometry.index!.array.slice(mid.start, mid.start + mid.count).includes(tip)).toBe(false)
  cat.dispose()
})

it('cat model follows the meow envelope with the skinned chin and hides the mouth at distance', () => {
  const cat = createCatModel(data, new Texture())
  const skin = cat.root.children.find(child => child instanceof SkinnedMesh)!
  const { geometry, skeleton } = skin
  const jaw = skeleton.bones.indexOf(skeleton.getBoneByName('Jaw')!)
  const mouth = skeleton.bones.indexOf(skeleton.getBoneByName('Mouth')!)
  const slots = geometry.getAttribute('skinIndex')
  const weights = geometry.getAttribute('skinWeight')
  const rest = geometry.getAttribute('position')
  let chin = -1
  for (let i = 0; i < rest.count; i++) {
    if (slots.getW(i) !== jaw || weights.getW(i) < .95) continue
    if (chin < 0 || rest.getZ(i) > rest.getZ(chin)) chin = i
  }
  expect(chin).toBeGreaterThan(0)
  function sample(lod: 0 | 1 | 2, voice?: number) {
    cat.update('sit', 2.5, .05, lod, 0, 0, 0, voice)
    cat.root.updateMatrixWorld()
    const { start, count } = geometry.drawRange
    const active = geometry.index!.array.slice(start, start + count)
    expect(active.some((i: number) => slots.getX(i) === mouth)).toBe(lod !== 2)
    return skin.getVertexPosition(chin, new Vector3())
  }
  const closed = sample(0)
  const partial = sample(0, .5)
  const open = sample(0, 1)
  expect(closed.y - partial.y).toBeGreaterThan(.003)
  expect(partial.y - open.y).toBeGreaterThan(.003)
  expect(open.distanceTo(closed)).toBeLessThan(.03)
  expect(sample(1, 1).distanceTo(open)).toBeLessThan(.00001)
  expect(sample(2, 1).distanceTo(closed)).toBeLessThan(.00001)
  expect(sample(0).distanceTo(closed)).toBeLessThan(.00001)
  cat.dispose()
})
