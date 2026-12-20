import { DoubleSide, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three'
import { crops, type CropId } from '../farm/config'
import type { Effect } from '../farm/session'
import { basketAngle } from './implements'
import { harvestGeometry } from './plants'
import { harvest } from './gardenRig'
import { impact } from '../world/contact'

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
  const queue: { mesh: Fruit; base: Vector3; size: number; from: number; fadeAt: number; pick: Effect; first: boolean }[] = []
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

  function animate(now: number, gesture?: Effect, fruit?: Vector3) {
    while (queue.length && now >= queue[0]!.fadeAt + interval) queue.shift()!.mesh.visible = false
    for (const item of queue) {
      const { mesh, base, from, fadeAt } = item
      const age = gesture?.intent && gesture.intent === item.pick.intent && fruit ? now - gesture.start : Infinity
      const enter = age < .81 ? smooth((age-.665)/.145) : smooth((now - last) / 0.38)
      const leave = interval > 0 ? smooth((now - fadeAt) / interval) : 0
      let alpha = (from + (1 - from) * enter) * (1 - leave)
      mesh.position.copy(base)
      mesh.scale.setScalar(item.size)
      if (item.first && fruit && age >= impact.pick && age < .81) {
        // The very same committed mesh travels from the crop to the fingers
        // and down into its own seat. A failed write creates no travelling mesh.
        const style = harvest[crops[item.pick.crop].model]
        const drop = smooth((age-.645)/.165)
        group.worldToLocal(mesh.position.copy(fruit)).lerp(base,drop)
        const shrink = smooth((age-impact.pick)/.245)
        mesh.scale.setScalar((style.size*(1-shrink)+1.12*shrink)*(1-drop)+item.size*drop)
        alpha = 1
      } else mesh.position.z -= .011 * (1-alpha)
      mesh.material.opacity = alpha
      const fading = alpha < 1
      if (mesh.material.transparent !== fading) {
        mesh.material.transparent = fading
        mesh.material.depthWrite = !fading
        mesh.material.needsUpdate = true
      }
    }
  }

  function update(effect: Effect | undefined, now: number, gesture?: Effect, fruit?: Vector3) {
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
        queue.push({ mesh, base: mesh.position.clone(), size: mesh.scale.x, from: 0, fadeAt: 0, pick: effect, first: !i })
        cursor = (cursor + 1) % limit
      }
      interval = Math.max(0, fadeSeconds) / queue.length
      queue.forEach((item, i) => {
        item.from = item.mesh.material.opacity
        item.fadeAt = last + idleSeconds + i * interval
      })
    }
    seen = effect
    if (queue.length) animate(now, gesture, fruit)
  }

  // Lower the grip as committed produce settles, then release its weight
  // with the same active-time fade. No impulse in Reduced Motion.
  function load(now: number, steady: boolean) {
    if (!queue.length || queue[queue.length - 1]!.pick.intent?.state !== 'saved') return 0
    const age = now - last
    const dip = steady || age < .72 || age >= .96 ? 0 : .009 * Math.sin(Math.PI * (age - .72) / .24) ** 2
    let weight = 0
    for (const item of queue) {
      if (item.pick.intent?.state !== 'saved') continue
      const settled = smooth((now - item.pick.start - .69) / .18)
      weight += settled * item.mesh.material.opacity
    }
    return .002 * weight + dip
  }

  return { group, update, load }
}
