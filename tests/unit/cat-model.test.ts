import { readFileSync } from 'node:fs'
import { InstancedMesh, Matrix4, Mesh, PerspectiveCamera, SkinnedMesh, Texture, Vector3 } from 'three'
import { expect, it } from 'vitest'
import { CatAgent } from '../../src/companion/ai'
import { companion } from '../../src/render/companion'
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

it.each([20, 60])('cat model shifts weight on the cushion and plants the back feet for a stretch at %i Hz', hz => {
  const cat = createCatModel(data, new Texture())
  const skin = cat.root.children.find(child => child instanceof SkinnedMesh)!
  const foot = (name: string) => skin.skeleton.getBoneByName(name)!
  const left = foot('Front.L'), right = foot('Front.R'), hind = foot('Hind.R')
  const lod = hz === 20 ? 1 : 0
  let presses = '', last = ''
  for (let frame = 0; frame < hz*2.55; frame++) {
    const t = frame/hz
    cat.update('knead', t, 1/hz, lod, 0, 0, 0, 0, t)
    expect(Math.min(left.position.y, right.position.y)).toBeCloseTo(.014, 4)
    const side = left.position.y > .043 ? 'R' : right.position.y > .043 ? 'L' : ''
    if (side && side !== last) {
      expect((side === 'R' ? right : left).scale.x).toBeGreaterThan(1.1)
      presses += side
      last = side
    }
  }
  expect(presses).toMatch(/LRLR|RLRL/)
  cat.update('idle', 3, 2, lod)
  const anchor = hind.position.clone()
  const z = left.position.z
  const head = cat.head.getWorldPosition(new Vector3()).y
  for (let frame = 0; frame <= hz*1.6; frame++) {
    cat.update('stretch', 3+frame/hz, 1/hz, lod, 0, 0, 0, 0, frame/hz)
    expect(hind.position.distanceTo(anchor)).toBeLessThan(.001)
  }
  expect(cat.head.getWorldPosition(new Vector3()).y).toBeLessThan(head-.14)
  for (const paw of [left, right]) {
    expect(paw.position.z).toBeGreaterThan(z+.11)
    expect(paw.position.y).toBeCloseTo(.014, 4)
  }
  cat.dispose()
})

it('cat model yawns silently, touches the paw with the tongue and sweeps the cheek twice', () => {
  const cat = createCatModel(data, new Texture())
  const skin = cat.root.children.find(child => child instanceof SkinnedMesh)!
  const { geometry, skeleton } = skin
  const jaw = skeleton.getBoneByName('Jaw')!
  const tongue = skeleton.getBoneByName('Tongue')!
  const paw = skeleton.getBoneByName('Front.R')!
  const sample = (pose: CatPose, t: number, lod: 0 | 1 | 2 = 0) => {
    cat.update(pose, t+6, .2, lod, 0, 0, 0, 0, t)
    cat.root.updateMatrixWorld()
  }
  sample('yawn', 1.3)
  expect(jaw.rotation.x).toBeGreaterThan(.4)
  sample('yawn', 2.4)
  expect(jaw.rotation.x).toBe(0)
  const joints = geometry.getAttribute('skinIndex')
  const tip = new Vector3()
  for (const t of [.94, 3.04]) {
    sample('groom', t)
    let gap = Infinity
    for (let i = 0; i < joints.count; i++) {
      if (skeleton.bones[joints.getX(i)] !== tongue) continue
      gap = Math.min(gap, skin.getVertexPosition(i, tip).distanceTo(paw.position))
    }
    expect(gap).toBeLessThan(.029)
    const start = paw.position.clone()
    sample('groom', t+1.1)
    expect(paw.position.y).toBeGreaterThan(start.y+.065)
    expect(paw.position.x).toBeLessThan(start.x-.045)
    expect(jaw.rotation.x).toBe(0)
  }
  sample('groom', 3.04, 2)
  expect(jaw.rotation.x).toBe(0)
  expect(paw.position.y).toBeCloseTo(.014)
  sample('groom', 3.04, 1)
  expect(jaw.rotation.x).toBeGreaterThan(.2)
  sample('rub', 0)
  expect(jaw.rotation.x).toBe(0)
  expect(paw.position.y).toBeCloseTo(.014)
  cat.dispose()
})

it('13.1 greeting and kibble waves a lifted tail on arrival then restores the ordinary idle', () => {
  const cat = createCatModel(data, new Texture())
  const skin = cat.root.children.find(child => child instanceof SkinnedMesh)!
  const rest = skin.geometry.getAttribute('position')
  let tip = 0
  for (let i = 1; i < rest.count; i++) if (rest.getZ(i) < rest.getZ(tip)) tip = i
  function tail(greeting?: number) {
    // Hold the breathing and idle clock still to isolate the greeting.
    cat.update('idle', 1.8, .05, 0, 0, 0, 0, 0, 0, greeting)
    cat.root.updateMatrixWorld()
    return skin.getVertexPosition(tip,new Vector3())
  }
  const idle = tail()
  expect(tail(0).distanceTo(idle)).toBeLessThan(.0001)
  const left = tail(.5), right = tail(1.1)
  expect(Math.min(left.y,right.y)).toBeGreaterThan(.39)
  expect(Math.abs(left.x-right.x)).toBeGreaterThan(.13)
  expect(tail(2.2).distanceTo(idle)).toBeLessThan(.0001)
  cat.dispose()
})

it('13.1 greeting and kibble scatters toward the mouth, bounces on the porch and follows five bites', () => {
  const cat = new CatAgent()
  cat.x = cat.z = 0
  cat.feed({x:0,z:1})
  const pet = companion(data,new Texture())
  const camera = new PerspectiveCamera(70,2)
  camera.position.set(0,1.3,1)
  camera.lookAt(0,.6,0)
  const render = (t: number) => {
    cat.elapsed = t
    pet.update(cat,camera,'high',t)
    pet.root.updateMatrixWorld()
  }
  cat.yaw = Math.PI
  render(0)
  const meal = pet.root.children.find(child => child instanceof InstancedMesh)!
  const skin = pet.root.children.find(child => child instanceof SkinnedMesh)!
  const jaw = skin.skeleton.getBoneByName('Jaw')!
  const matrix = new Matrix4()
  function first() {
    meal.getMatrixAt(0,matrix)
    return new Vector3().setFromMatrixPosition(matrix).applyMatrix4(meal.matrixWorld)
  }
  expect(meal.count).toBe(1)
  expect(first().z).toBeGreaterThan(.75)
  cat.yaw = 0
  render(.48)
  expect(meal.count).toBe(10)
  expect(first().y).toBeGreaterThan(.1)
  const raised = pet.head.getWorldPosition(new Vector3()).y
  render(.55)
  const contact = first().y
  expect(contact).toBeGreaterThan(.004)
  expect(contact).toBeLessThan(.02)
  render(.62)
  expect(first().y).toBeGreaterThan(contact+.01)
  render(1)
  expect(first().y).toBeCloseTo(contact,4)
  expect(first().z).toBeCloseTo(.252*1.16,4)
  expect(pet.head.getWorldPosition(new Vector3()).y).toBeLessThan(raised-.14)
  for (let i=0;i<5;i++) {
    const t = 1.1+i*.31
    render(t)
    expect(jaw.rotation.x).toBeGreaterThan(.08)
    render(t+.12)
    expect(jaw.rotation.x).toBe(0)
    expect(meal.count).toBe(8-i*2)
  }
  expect(meal.visible).toBe(false)
  pet.dispose()
})

it('13.1 greeting and kibble reuses the scatter, hides it on interruption and skips distant meals', () => {
  const cat = new CatAgent(), pet = companion(data,new Texture())
  const camera = new PerspectiveCamera(70,2)
  camera.position.set(cat.x,.8,cat.z+2)
  cat.feed({x:cat.x,z:cat.z+1})
  pet.update(cat,camera,'low',1)
  const meal = pet.root.children.find(child => child instanceof InstancedMesh)!
  expect(meal.visible).toBe(true)
  cat.pet()
  pet.update(cat,camera,'low',1.01)
  expect(meal.visible).toBe(false)
  cat.feed()
  camera.position.z += 7
  pet.update(cat,camera,'low',2)
  expect(meal.visible).toBe(false)
  camera.position.z -= 7
  pet.update(cat,camera,'low',3)
  expect(meal.visible).toBe(true)
  expect(pet.root.children.filter(child => child instanceof InstancedMesh)).toHaveLength(1)
  pet.dispose()
  expect(meal.parent).toBeNull()
})
