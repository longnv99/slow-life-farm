import { Group, InstancedMesh, Matrix4, PerspectiveCamera, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { FarmAudio } from '../../src/audio/farm'
import { disposeScene } from '../../src/render/graphics'
import { butterflies } from '../../src/render/living/butterflies'
import type { NatureFrame } from '../../src/render/living/frame'
import { Atmosphere } from '../../src/world/atmosphere'
import { land } from '../../src/world/layout'

function fixture(count=1) {
  const world=new Group()
  const blooms=new InstancedMesh(undefined,undefined,count)
  blooms.name='bush'
  const matrix=new Matrix4()
  for (let i=0;i<count;i++)
    blooms.setMatrixAt(i,matrix.makeTranslation(i-(count-1)/2,0,count===1 ? -2 : -5))
  world.add(blooms)
  const camera=new PerspectiveCamera(92,16/9,.04,350)
  camera.position.set(0,land.level+1.65,0)
  camera.lookAt(0,1.45,-3)
  camera.updateMatrixWorld()
  const f:NatureFrame={ camera, player:{ x:0,z:0 }, world, level:'low', sky:new Atmosphere(),
    sound:new FarmAudio(), dt:1/30, time:0, reduced:false, strength:1, seed:133 }
  const wings=butterflies()
  const mesh=wings.group.children[0] as InstancedMesh
  function advance(frames:number) {
    for (let i=0;i<frames;i++) {
      f.time+=f.dt
      wings.update(f)
    }
  }
  function position() {
    mesh.getMatrixAt(0,matrix)
    return new Vector3().setFromMatrixPosition(matrix)
  }
  return { f, mesh, camera, position, advance, group:wings.group, blooms }
}

describe('13.3 butterflies',()=>{
  it('rests on a real flower, rises away from the player and leaves a quiet interval on Low',()=>{
    const { f, mesh, advance, position, group }=fixture()
    advance(30)
    expect(mesh.count).toBe(1)
    const perched=position()
    expect(perched.y).toBeCloseTo(.92)
    expect(perched.z).toBeCloseTo(-1.73)
    const beat=mesh.geometry.getAttribute('beat')
    const initial=beat.getX(0)
    advance(10)
    expect(beat.getX(0)).not.toEqual(initial)
    expect(perched.distanceTo(position())).toBeLessThan(.001)
    f.player.z=-1.15
    advance(12)
    expect(position().y).toBeGreaterThan(perched.y+.35)
    expect(position().z).toBeLessThan(perched.z-.5)
    advance(60)
    expect(mesh.count).toBe(0)
    f.player.z=2
    advance(30)
    expect(mesh.count).toBe(0)
    advance(310)
    expect(mesh.count).toBe(1)
    disposeScene(group,f.world)
  })

  it('keeps the approach response but softens the retreat with Reduce Motion',()=>{
    function displacement(reduced:boolean) {
      const { f, advance, position, group }=fixture()
      f.reduced=reduced
      advance(30)
      const z=position().z
      f.player.z=-1.15
      advance(10)
      const travel=z-position().z
      disposeScene(group,f.world)
      return travel
    }
    const reduced=displacement(true)
    expect(reduced).toBeGreaterThan(.1)
    expect(displacement(false)).toBeGreaterThan(reduced*2)
  })

  it('Auto quality keeps a reordered daisy and follows its shorter Low crown',()=>{
    const { f, mesh, blooms, advance, position, group }=fixture()
    blooms.name='bloom'
    blooms.setMatrixAt(0,new Matrix4().makeTranslation(0,0,-8))
    f.level='high'
    advance(30)
    const high=f.world, perched=position()
    expect(perched.y).toBeCloseTo(.301)
    const packed=new InstancedMesh(undefined,undefined,2)
    packed.name='bloom'
    packed.setMatrixAt(0,new Matrix4().makeTranslation(0,0,-25))
    packed.setMatrixAt(1,new Matrix4().makeTranslation(0,0,-8))
    const low=new Group().add(packed)
    f.level='low'
    f.world=low
    // Before the first live tick the new batch still covers the spawn point.
    packed.count=0
    f.dt=0
    advance(1)
    expect(position().distanceTo(perched)).toBeLessThan(.001)
    packed.count=2
    f.dt=1/60
    advance(1)
    expect(position().y).toBeCloseTo(.245,2)
    advance(6)
    expect(mesh.count).toBe(1)
    // At 8 m a Low daisy is about 81% of its full height.
    expect(position().y).toBeCloseTo(.245,2)
    expect(position().z).toBeCloseTo(-7.965,2)
    f.level='medium'
    f.world=high
    advance(6)
    expect(position().distanceTo(perched)).toBeLessThan(.001)
    disposeScene(group,high,low)
  })

  it('Auto quality lifts off a missing flower, fades and visits again when the meadow returns',()=>{
    const { f, mesh, blooms, advance, position, group }=fixture()
    blooms.name='bloom'
    f.level='high'
    advance(30)
    const high=f.world, perched=position()
    const packed=new InstancedMesh(undefined,undefined,2)
    packed.name='bloom'
    packed.setMatrixAt(0,new Matrix4().makeTranslation(0,0,-25))
    packed.setMatrixAt(1,new Matrix4().makeTranslation(0,0,-2))
    packed.count=1 // The old matrix remains outside the draw range.
    const low=new Group().add(packed)
    f.world=low
    f.level='low'
    advance(3)
    expect(mesh.count).toBe(1)
    expect(position().y).toBeGreaterThan(perched.y+.1)
    advance(27)
    const fade=mesh.geometry.getAttribute('beat').getZ(0)
    expect(fade).toBeGreaterThan(0)
    expect(fade).toBeLessThan(1)
    advance(60)
    expect(mesh.count).toBe(0)
    // A different site is free while the previous flower is cooling down.
    blooms.setMatrixAt(0,new Matrix4().makeTranslation(0,0,-5))
    f.level='high'
    f.world=high
    advance(60)
    expect(mesh.count).toBe(1)
    expect(position().z).toBeLessThan(-3)
    disposeScene(group,high,low)
  })

  it('reuses one bounded draw, fades with weather and respects paused and reversed views',()=>{
    const { f, mesh, advance, camera, group }=fixture(7)
    const buffer=mesh.instanceMatrix
    for (const level of ['low','medium','high'] as const) {
      f.level=level
      advance(45)
      expect(mesh.count).toBe({low:3,medium:5,high:7}[level])
      expect(mesh.instanceMatrix).toBe(buffer)
    }
    const held=buffer.array.slice()
    f.dt=0
    f.strength=.4
    advance(8)
    expect(buffer.array).toEqual(held)
    expect(mesh.geometry.getAttribute('beat').getZ(0)).toBeCloseTo(.4)
    camera.lookAt(0,2,5)
    camera.updateMatrixWorld()
    advance(1)
    expect(mesh.count).toBe(0)
    camera.lookAt(0,1.45,-3)
    camera.updateMatrixWorld()
    f.strength=0
    advance(1)
    expect(group.visible).toBe(false)
    disposeScene(group,f.world)
  })
})
