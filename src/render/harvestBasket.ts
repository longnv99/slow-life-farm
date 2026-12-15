import { DoubleSide, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { crops, type CropId } from '../farm/config'
import type { Effect } from '../farm/session'
import { basketAngle } from './implements'
import { harvestGeometry } from './plants'

// Positions in the unrotated weave, in millimetres. Leave the handle free.
const seats = [
  [-34, 0],
  [34, 0],
  [-50, 60],
  [0, 69],
  [50, 60],
  [50, -60],
  [0, -69],
  [-50, -60],
] as const
export const harvestDisplay = { idleSeconds: 60, fadeSeconds: 20, maxItems: 8 }

function smooth(value: number) {
  const t = Math.min(1, Math.max(0, value))
  return t * t * (3 - 2 * t)
}

export function harvestBasket(options: Partial<typeof harvestDisplay> = {}) {
  const { idleSeconds, fadeSeconds, maxItems } = { ...harvestDisplay, ...options }
  const limit = Math.min(seats.length, Math.max(0, Math.floor(maxItems)))
  const group = new Group()
  group.rotation.x = basketAngle
  type Fruit = Mesh<ReturnType<typeof harvestGeometry>, MeshStandardMaterial>
  // Hidden meshes stay in the rig for disposal and reuse. At most one
  // geometry per crop and one active mesh per seat, independent of yield.
  const pool: Fruit[] = []
  const queue: { mesh: Fruit; base: number; from: number; fadeAt: number }[] = []
  const vertex = new Vector3()
  let cursor = 0
  let seen: Effect | undefined
  let last = 0,
    interval = 0

  function obtain(crop: CropId) {
    const free = pool.find((m) => !m.visible && m.name === crop)
    if (free) return free
    const geometry = pool.find((m) => m.name === crop)?.geometry ?? harvestGeometry(crop)
    const material = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.79 })
    const mesh = new Mesh(geometry, material)
    mesh.name = crop
    pool.push(mesh)
    group.add(mesh)
    return mesh
  }

  function animate(now: number) {
    while (queue.length && now >= queue[0]!.fadeAt + interval) queue.shift()!.mesh.visible = false
    for (const item of queue) {
      const { mesh, base, from, fadeAt } = item
      const enter = smooth((now - last) / 0.38)
      const leave = interval > 0 ? smooth((now - fadeAt) / interval) : 0
      const alpha = (from + (1 - from) * enter) * (1 - leave)
      mesh.position.z = base - 0.011 * (1 - alpha)
      mesh.material.opacity = alpha
      const fading = alpha < 1
      if (mesh.material.transparent !== fading) {
        mesh.material.transparent = fading
        mesh.material.depthWrite = !fading
        mesh.material.needsUpdate = true
      }
    }
  }

  function update(effect: Effect | undefined, now: number) {
    if (effect !== seen && effect?.action === 'pick' && limit > 0) {
      // Settle the previous window before restarting. A partial fade
      // reverses softly. Items already gone cannot be resurrected.
      animate(effect.start)
      last = effect.start
      for (let i = 0; i < Math.min(limit, crops[effect.crop].yield); i++) {
        if (queue.length === limit) queue.shift()!.mesh.visible = false
        const mesh = obtain(effect.crop)
        const [x, y] = seats[cursor]!
        mesh.scale.setScalar(y ? 0.77 : 0.93)
        mesh.rotation.set(effect.crop === 'carrot' ? 0.27 : 0.14, 0.11, cursor * 2.4, 'ZXY')
        // Sit the lowest point of each tilted model just above the weave,
        // with room for the final 11 mm of travel. Solve only on insertion.
        const pos = mesh.geometry.attributes.position!
        let height = -Infinity
        for (let j = 0; j < pos.count; j++) {
          vertex.fromBufferAttribute(pos, j).applyQuaternion(mesh.quaternion).multiply(mesh.scale)
          const radius = Math.hypot(x / 1000 + vertex.x, (y / 1000 + vertex.y) / 1.29)
          // The wall flares 3.2 mm per 10 mm of height.
          const wall = -0.216 + (radius - 0.086) / 0.32
          height = Math.max(height, Math.max(y ? -0.196 : -0.2, wall + 0.012) - vertex.z)
        }
        mesh.position.set(x / 1000, y / 1000, height)
        mesh.material.opacity = 0
        mesh.visible = true
        queue.push({ mesh, base: mesh.position.z, from: 0, fadeAt: 0 })
        cursor = (cursor + 1) % limit
      }
      interval = Math.max(0, fadeSeconds) / queue.length
      queue.forEach((item, i) => {
        item.from = item.mesh.material.opacity
        item.fadeAt = last + idleSeconds + i * interval
      })
    }
    seen = effect
    if (queue.length) animate(now)
  }

  return { group, update }
}
