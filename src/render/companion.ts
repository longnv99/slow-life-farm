import { Quaternion, Vector3, type Texture, type PerspectiveCamera } from 'three'
import type { CatAgent } from '../companion/ai'
import { land } from '../world/layout'
import { createCatModel } from './cat'
import { createKibble } from './cat/kibble'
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
    root.visible = show || cat.petTime < 2
    const feeding = root.visible && lod !== 2 && cat.mode === 'eat'
    if (food) {
      if (!feeding) food.mesh.visible = false
      else food.mesh.rotation.y = cat.feedYaw - cat.yaw
    }
    if (!root.visible) {
      previous = -1
      return
    }
    const dt = time - last
    const interval = lod === 2 ? (cat.speed > 1.35 ? .1 : .2) : lod === 1 ? .05 : .001
    if (previous === lod && dt + 1e-6 < interval) return
    model.update(cat.pose, time, Math.min(.35,dt), lod, cat.jumpProgress, cat.speed, Math.max(0, cat.travel - travel), mouth, cat.elapsed, cat.greetingTime)
    if (feeding) {
      food ??= createKibble(root)
      food.update(cat.elapsed,cat.feedYaw)
    }
    travel = cat.travel
    last = time
    previous = lod
  }
  function dispose() {
    food?.dispose()
    model.dispose()
  }
  return {root, head:model.head, update, dispose}
}
