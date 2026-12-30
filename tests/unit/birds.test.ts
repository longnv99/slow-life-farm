import { CanvasTexture, Group, PerspectiveCamera, SkinnedMesh } from 'three'
import { describe, expect, it, vi } from 'vitest'
import { FarmAudio } from '../../src/audio/farm'
import { disposeScene } from '../../src/render/graphics'
import { birds } from '../../src/render/living/birds'
import type { NatureFrame } from '../../src/render/living/frame'
import { PineForest } from '../../src/render/pine'
import { Atmosphere } from '../../src/world/atmosphere'
import { land } from '../../src/world/layout'

function fixture() {
  const camera = new PerspectiveCamera(85,16/9,.04,350)
  camera.position.set(.15,land.level+1.65,-17.8)
  camera.lookAt(1.35,land.level+1.1,-18.55)
  camera.updateMatrixWorld()
  const frame: NatureFrame = {
    camera, player:camera.position.clone(), level:'low', sky:new Atmosphere(), seed:53,
    sound:new FarmAudio(), time:0, strength:1, dt:0, reduced:false, world:new Group(),
  }
  const flock = birds()
  function advance(dt: number) {
    frame.dt = dt
    frame.time += dt
    flock.update(frame)
  }
  return { frame, camera, group:flock.group, advance }
}

describe('13.3 sparrows',()=>{
  it('takes off from the dock, waits for the player to leave and lands again on Low',()=>{
    const { frame, group, advance } = fixture()
    const sound = vi.spyOn(frame.sound,'perchedBird')
    advance(.1)
    const bird = group.children[0] as SkinnedMesh
    expect(bird.position.y).toBeCloseTo(1.013)
    expect(sound).toHaveBeenLastCalledWith(expect.objectContaining({ x:1.35,z:-18.55 }))
    const head = bird.skeleton.bones[1]!
    const yaw = head.rotation.y
    advance(2)
    expect(head.rotation.y).not.toEqual(yaw)
    frame.player.x = .88
    advance(.1)
    advance(.32)
    expect(bird.position.y).toBeGreaterThan(1.56)
    expect(bird.position.x).toBeGreaterThan(1.35)
    expect(sound).toHaveBeenLastCalledWith(undefined)
    advance(2)
    expect(group.visible).toBe(false)
    advance(45)
    expect(group.visible).toBe(false)
    frame.player.z = -15
    advance(.1)
    expect(group.visible).toBe(false)
    advance(1.75)
    expect(group.visible).toBe(true)
    expect(group.children[0]).toBe(bird)
    expect(bird.position.y).toBeCloseTo(1.013)
    disposeScene(group)
  })

  it('shares the fence pair geometry, culls and fades, and stills the pose for reduced motion',()=>{
    const { camera, frame, group, advance } = fixture()
    camera.position.set(21,land.level+1.65,3)
    camera.lookAt(21,land.level+.96,4.5)
    camera.updateMatrixWorld()
    frame.player = camera.position
    frame.reduced = true
    advance(.1)
    const first = group.children[0] as SkinnedMesh
    const head = first.skeleton.bones[1]!.quaternion.clone()
    expect(group.children).toHaveLength(1)
    frame.level = 'high'
    advance(1.8)
    const second = group.children[1] as SkinnedMesh
    expect(second.geometry.attributes.position).toBe(first.geometry.attributes.position)
    expect(head.equals(first.skeleton.bones[1]!.quaternion)).toBe(true)
    camera.lookAt(21,land.level+.96,-3)
    camera.updateMatrixWorld()
    advance(.1)
    expect(group.visible).toBe(false)
    camera.lookAt(21,land.level+.96,4.5)
    camera.updateMatrixWorld()
    frame.strength = .4
    advance(.1)
    expect(group.visible).toBe(true)
    expect(first.material).toHaveProperty('opacity',.4)
    frame.strength = 0
    advance(.1)
    expect(group.visible).toBe(false)
    const cleanup = vi.spyOn(first.skeleton,'dispose')
    disposeScene(group)
    expect(cleanup).toHaveBeenCalledOnce()
  })

  it('uses the first bare branch of the actual host pine, outside the trunk',()=>{
    const { camera, frame, group, advance } = fixture()
    const forest = new PineForest([{x:-14,z:-8,h:10}],true,new CanvasTexture())
    const anchor = forest.lowerBough(-14,-8)!
    expect(Math.hypot(anchor.x+14,anchor.z+8)).toBeGreaterThan(.21)
    frame.world.add(forest)
    camera.position.set(-14,land.level+1.65,-5)
    camera.lookAt(anchor.x,anchor.y+land.level,anchor.z)
    camera.updateMatrixWorld()
    frame.player = camera.position
    advance(.1)
    expect(group.children[0]!.position.distanceTo(anchor)).toBeLessThan(.06)
    disposeScene(group,frame.world)
  })
})
