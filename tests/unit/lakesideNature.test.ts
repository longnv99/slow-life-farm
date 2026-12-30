import { Group, InstancedMesh, Matrix4, PerspectiveCamera, Vector3, type PlaneGeometry, type ShaderMaterial } from 'three'
import { describe, expect, it, vi } from 'vitest'
import { FarmAudio } from '../../src/audio/farm'
import { disposeScene } from '../../src/render/graphics'
import { fireflies } from '../../src/render/living/fireflies'
import type { NatureFrame } from '../../src/render/living/frame'
import { mist } from '../../src/render/living/mist'
import { Atmosphere } from '../../src/world/atmosphere'
import { bank, land } from '../../src/world/layout'

function frame(): NatureFrame {
  const camera = new PerspectiveCamera(70,16/9,.04,350)
  camera.position.set(0,land.level+1.65,-5.8)
  camera.lookAt(-3,1.25,-10.5)
  camera.updateMatrixWorld()
  return {
    camera, player: camera.position, world: new Group(), level: 'low', sky: new Atmosphere(),
    sound: new FarmAudio(), dt: 0, time: 0, reduced: false, strength: 1, seed: 133,
  }
}

describe('13.3 lakeside nature', () => {
  it('keeps a bounded moving colony on Low, stills it on Reduce Motion and culls it out of reach', () => {
    const f = frame(), lights = fireflies()
    const mesh = lights.group.children[0] as InstancedMesh
    const pool = mesh.instanceMatrix
    lights.update(f)
    expect(mesh.count).toBeGreaterThan(1)
    expect(mesh.count).toBeLessThanOrEqual(pool.count)
    const pose = () => Array.from(pool.array.slice(0,mesh.count*16))
    const first = pose()
    expect(first[10]).not.toBe(first[26]) // independent pulses
    f.dt = .5
    lights.update(f)
    expect(pose()[12]).not.toBe(first[12])
    const moving = pose()
    f.reduced = true
    lights.update(f)
    expect(pose()).toEqual(moving)
    f.camera.position.set(68,2,60)
    f.camera.updateMatrixWorld()
    lights.update(f)
    expect(lights.group.visible).toBe(false)
    expect(mesh.count).toBe(0)
    expect(mesh.instanceMatrix).toBe(pool)
    disposeScene(lights.group)
  })

  it('holds every layer on water across levels and drifts with wind only when allowed', () => {
    const f = frame(), fog = mist()
    const mesh = fog.group.children[0] as InstancedMesh<PlaneGeometry,ShaderMaterial>
    const uniforms = mesh.material.uniforms
    f.dt = 1
    f.sky.value.windX = -.8
    fog.update(f)
    expect(uniforms.drift!.value.x).toBeCloseTo(-.8)
    f.reduced = true
    expect(mesh.count).toBeGreaterThan(1)
    expect(fog.group.position.y+land.level).toBe(0)
    const m = new Matrix4()
    for (const level of ['low','medium','high'] as const) {
      f.level = level
      fog.update(f)
      for (let i=0; i<mesh.count; i++) {
        mesh.getMatrixAt(i,m)
        for (const side of [-.5,.5]) {
          const edge = new Vector3(side,-.5,0).applyMatrix4(m)
          expect(edge.y).toBeCloseTo(0)
          expect(bank(edge.x,edge.z)).toBeLessThan(-land.level)
        }
      }
    }
    expect(uniforms.drift!.value.x).toBeCloseTo(-.8)
    disposeScene(fog.group)
  })

  it.each([{ name:'fireflies', make:fireflies },{ name:'mist', make:mist }])('stops the draw and releases the pool for $name', ({ make }) => {
    const effect = make(), f = frame()
    const mesh = effect.group.children[0] as InstancedMesh<PlaneGeometry,ShaderMaterial>
    const disposals = [mesh,mesh.geometry,mesh.material].map(item => vi.spyOn(item,'dispose'))
    effect.update(f)
    expect(effect.group.visible).toBe(true)
    f.strength = 0
    effect.update(f)
    expect(effect.group.visible).toBe(false)
    disposeScene(effect.group)
    for (const spy of disposals) expect(spy).toHaveBeenCalledTimes(1)
  })
})
