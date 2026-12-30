import { Quaternion, Vector3, type Texture, type PerspectiveCamera } from 'three'
import type { CatAgent } from '../companion/ai'
import { land } from '../world/layout'
import { createCatModel } from './cat'
import { createKibble } from './cat/kibble'
import { biteStart } from '../companion/voice'
import type { Level } from './adaptive'

export function companion(mesh: ArrayBuffer, coat: Texture) {
  const model = createCatModel(mesh, coat)
  const { root } = model
  // Adult house cat, approximately 27 cm at the shoulder.
  root.scale.setScalar(1.16)
  const offset = new Vector3(), inverse = new Quaternion()
  let food: ReturnType<typeof createKibble> | undefined
  let last = -Infinity, previous = -1, travel = 0
  function update(cat: CatAgent, camera: PerspectiveCamera, level: Level, time: number, mouth = 0) {
    root.position.set(cat.x,cat.y,cat.z)
    root.rotation.y = cat.yaw
    // Conservative camera-space bounds. Do not skip a crown being followed
    // by the hand when the player looks away in the middle of a stroke.
    offset.set(cat.x, land.level + cat.y + .23, cat.z).sub(camera.position)
    const distance = offset.lengthSq()
    const low = level === 'low'
    const lod = distance < (low ? 2.25 : level === 'medium' ? 16 : 36) ? 0 :
      distance < (low ? 36 : 144) ? 1 : 2
    offset.applyQuaternion(inverse.copy(camera.quaternion).invert())
    const margin = .68
    const height = -offset.z / camera.projectionMatrix.elements[5]!
    const show = offset.z < margin && Math.abs(offset.y) < height + 2*margin &&
      Math.abs(offset.x) < height*camera.aspect + 3*margin
    // Turning away with a full hand still needs the kibble, but the
    // offscreen skeleton can skip its update as usual.
    const animate = show || cat.petTime < 2
    const feeding = lod !== 2 && cat.mode === 'eat' && (animate || cat.elapsed < biteStart)
    root.visible = animate || feeding
    if (food && !feeding) food.mesh.visible = false
    // The hand drives the food even on frames that skip an LOD tick.
    const meal = feeding ? (food ??= createKibble(root)) : undefined
    if (!animate) {
      previous = -1
      return meal
    }
    const dt = time - last
    const interval = lod === 2 ? (cat.speed > 1.35 || cat.play.stage === 'swat' ? .1 : .2) : lod === 1 ? .05 : .001
    if (previous === lod && dt + 1e-6 < interval) return meal
    model.update(cat.pose, time, Math.min(.35,dt), lod, cat.jumpProgress, cat.speed,
      Math.max(0, cat.travel - travel), mouth, cat.elapsed, cat.greetingTime, cat.play)
    travel = cat.travel
    last = time
    previous = lod
    return meal
  }
  function dispose() {
    food?.dispose()
    model.dispose()
  }
  return {root, head:model.head, update, dispose, get landing() { return food?.landing }}
}
