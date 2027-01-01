import { foliageUniforms } from '../../src/render/foliage'
import { nectar, Patch } from '../../src/render/bloom/patch'
import { Group, InstancedMesh, Matrix4, PerspectiveCamera, Vector3 } from 'three'
import { describe, expect, it } from 'vitest'
import { ButterflyPlay, playSeconds } from '../../src/companion/play'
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
      f.cat?.play.tick(f.dt)
      f.cat?.play.beginFrame(f.reduced,f.cat,f.seed)
      wings.update(f)
    }
  }
  function position() {
    mesh.getMatrixAt(0,matrix)
    return new Vector3().setFromMatrixPosition(matrix)
  }
  return { f, mesh, camera, position, advance, group:wings.group, blooms }
}

function withBug() {
  const scene=fixture()
  scene.blooms.name='bloom'
  const play=new ButterflyPlay()
  // Face +X, 65 cm from the real daisy centre.
  const cat={ x:-.638, y:0, z:-1.957, yaw:Math.PI/2, play }
  scene.f.cat=cat
  scene.advance(30)
  return { ...scene, cat, play }
}

describe('13.3 butterflies',()=>{
  it('BLOOM-15 only settles on open flowers, then leaves when petals drop',()=>{
    const { f, mesh, advance, position, group }=fixture()
    const foliage=foliageUniforms()
    f.foliage=foliage
    foliage.seasons.value.set(1,0,0,0)
    const patch=new Patch()
    patch.bloom('spring',new Vector3(.3,.8,-2),.5,.05)
    nectar.set(f.world,patch.perches)
    advance(30)
    expect(mesh.count).toBe(0)
    foliage.seasons.value.set(0,1,0,0)
    // Whichever visitor returns first can still be mid-flight. Require
    // a continuous half-second rest on the real tip within one full tour.
    let perched=0
    for(let i=0;i<450 && perched<15;i++) {
      advance(1)
      perched=mesh.count===1 && position().distanceTo(new Vector3(.3,.821,-2))<.002 ? perched+1 : 0
    }
    expect(perched).toBe(15)
    expect(position().x).toBeCloseTo(.3)
    expect(position().y).toBeCloseTo(.821)
    foliage.seasons.value.set(0,0,0,1)
    advance(90)
    expect(mesh.count).toBe(0)
    disposeScene(group,f.world)
  })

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

  it('Bug follows the actual butterfly outside the lens, then narrowly misses it on Low',()=>{
    const { f, mesh, camera, cat, play, advance, position, group }=withBug()
    const flower=position()
    camera.lookAt(0,2,3)
    camera.updateMatrixWorld()
    advance(1)
    expect(mesh.count).toBe(0)
    expect(play.available).toBe(true)
    play.target=0
    play.enter('watch')
    advance(27)
    play.enter('stalk')
    advance(174)
    expect(new Vector3(play.x,play.y,play.z).distanceTo(flower)).toBeLessThan(.001)
    camera.lookAt(0,1.45,-3)
    camera.updateMatrixWorld()
    play.enter('crouch')
    advance(Math.floor(playSeconds.crouch*30))
    const paw=new Vector3(cat.x+.42,cat.y+.37,cat.z-.05*play.side)
    expect(position().distanceTo(paw)).toBeLessThan(.035)
    play.enter('swat')
    advance(7)
    expect(play.available).toBe(false)
    expect(position().distanceTo(paw)).toBeGreaterThan(.08)
    expect(position().distanceTo(paw)).toBeLessThan(.22)
    expect(position().y).toBeGreaterThan(paw.y)
    advance(12)
    play.enter('follow')
    advance(28)
    expect(mesh.count).toBe(1)
    expect(position().distanceTo(paw)).toBeGreaterThan(1)
    expect(new Vector3(play.x,play.y,play.z).distanceTo(position())).toBeLessThan(.001)
    const before=position()
    f.dt=0
    f.level='medium'
    advance(2)
    expect(position().distanceTo(before)).toBeLessThan(.001)
    f.dt=1/30
    f.reduced=true
    advance(1)
    expect(position().distanceTo(before)).toBeLessThan(.08)
    advance(65)
    expect(mesh.count).toBe(0)
    disposeScene(group,f.world)
  })

  it.each(['player','cancel','rain','Auto'])('Bug yields to %s during the approach without snapping back',reason=>{
    const { f, mesh, play, advance, position, group }=withBug()
    play.target=0
    play.enter('crouch')
    advance(16)
    const before=position(), world=f.world
    if (reason==='cancel') play.enter('idle')
    if (reason==='rain') f.strength=.89
    if (reason==='player') f.player={x:before.x,z:before.z+.6}
    if (reason==='Auto') f.world=new Group()
    advance(1)
    expect(play.available).toBe(false)
    expect(mesh.count).toBe(1)
    expect(position().distanceTo(before)).toBeLessThan(.23)
    expect(position().y).toBeGreaterThan(before.y)
    advance(55)
    expect(mesh.count).toBe(0)
    disposeScene(group,world,f.world)
  })

  it('Bug watches under Reduce Motion without redirecting flight or claiming a reused slot',()=>{
    const { f, play, advance, position, group }=withBug()
    const control=fixture()
    control.blooms.name='bloom'
    control.advance(30)
    f.reduced=control.f.reduced=true
    play.target=0
    play.enter('watch')
    advance(390)
    control.advance(390)
    expect(position().distanceTo(control.position())).toBeLessThan(.001)
    f.strength=0
    advance(1)
    f.strength=1
    advance(36)
    expect(play.available).toBe(false)
    disposeScene(group,f.world,control.group,control.f.world)
  })

  it('Bug passing close to an unselected butterfly prompts an ordinary takeoff',()=>{
    const { cat, play, advance, position, group, f }=withBug()
    const before=position()
    cat.x=before.x-.26
    advance(6)
    expect(play.stage).toBe('idle')
    expect(play.available).toBe(false)
    expect(position().y).toBeGreaterThan(before.y+.2)
    expect(position().x).toBeGreaterThan(before.x+.5)
    disposeScene(group,f.world)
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
