import { impact } from '../world/contact'
import {
  Color,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
} from 'three'
import { balance, sheltered, crops, type CropId } from '../farm/config'
import { stage, type Farm } from '../farm/farm'
import type { FarmSession, Effect } from '../farm/session'
import { bodies, generator } from '../world/layout'
import { extensions } from './structures'
import { pens } from '../animals/config'
import { housed } from '../farm/expansion'
import type { Maps } from './batch'
import { plantGeometry } from './plants'

const beds = bodies.filter((b) => b.kind === 'plot')
const transform = new Object3D()
const seedling = new Color('#ffffff')

function ridges() {
  const geo = new PlaneGeometry(1.33, 1.405, 48, 40).rotateX(-Math.PI / 2)
  const position = geo.attributes.position!
  const rand = generator(869)
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i)
    position.setY(i, 0.13 + 0.027 * Math.cos(x * 28.35) + rand() * 0.014)
  }
  geo.computeVertexNormals()
  return geo
}

export function garden(maps: Maps) {
  const group = new Group()
  const { parts, entry, barns } = extensions(maps)
  group.add(entry, ...barns, ...parts)
  const earth = maps.soil
  const bed = new InstancedMesh(
    ridges(),
    new MeshStandardMaterial({ map: earth, bumpMap: earth, bumpScale: 0.02 }),
    beds.length,
  )
  bed.receiveShadow = true
  const plants = new Map<string, InstancedMesh>()
  const leaves = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: 0.77 })
  const pellets = new InstancedMesh(
    new IcosahedronGeometry(0.014, 0),
    new MeshStandardMaterial({ color: '#c39864' }),
    beds.length * 26,
  )
  group.add(bed, pellets)

  function batch(id: CropId, phase: Parameters<typeof plantGeometry>[1], low = false) {
    const key = id + phase + (low ? 'far' : '')
    let mesh = plants.get(key)
    if (!mesh) {
      mesh = new InstancedMesh(plantGeometry(id, phase, low), leaves, beds.length * crops[id].rows ** 2)
      mesh.count = 0
      mesh.castShadow = mesh.receiveShadow = true
      group.add(mesh)
      plants.set(key, mesh)
    }
    return mesh
  }

  let last = ''
  let current: Farm | undefined
  let cell = ''
  function sync(farm: Farm, eye: { x: number; z: number }) {
    const cx = Math.round(eye.x / 4) * 4,
      cz = Math.round(eye.z / 4) * 4
    const key = cx + ',' + cz
    if (farm === current && key === cell) return false
    const moved = cell !== key
    cell = key
    current = farm
    entry.visible = !farm.unlocks.greenhouse
    parts.forEach((p, i) => (p.visible = farm.unlocks.outside >= balance.plots + balance.extension * (i + 1)))
    barns.forEach((p, i) => (p.visible = housed(farm, pens[i]!)))
    // A moisture tick changes soil color only. It must not redraw shadows and lake reflections.
    let tilled = 0
    for (const b of beds) {
      const plot = farm.plots[b.id]
      if (!plot?.tilled) continue
      bed.setColorAt(tilled++, seedling.setScalar(1.05 - 0.087 * Math.sqrt(plot.moisture)))
    }
    if (bed.instanceColor) bed.instanceColor.needsUpdate = true
    const signature =
      JSON.stringify(farm.unlocks) +
      Object.values(farm.plots)
        .map((p) => [p.cropId, stage(p), p.fertilized].join('/'))
        .join(',')
    const changed = signature !== last
    if (!changed && (!moved || !plants.size)) return false
    last = signature
    bed.count = pellets.count = 0
    plants.forEach((m) => (m.count = 0))
    for (const [index, body] of beds.entries()) {
      const p = farm.plots[body.id]
      if (!p?.tilled) continue
      const rand = generator(322 + index)
      const { x, z } = body
      transform.position.set(x, 0, z)
      transform.rotation.set(0, 0, 0)
      transform.scale.setScalar(1)
      transform.updateMatrix()
      bed.setMatrixAt(bed.count++, transform.matrix)
      const phase = stage(p)
      if (p.cropId && phase !== 'empty' && phase !== 'tilled') {
        const mesh = batch(p.cropId, phase, Math.hypot(x - cx, z - cz) > 10)
        const { rows, assets } = crops[p.cropId]
        for (let i = 0; i < rows; i++)
          for (let j = 0; j < rows; j++) {
            const dx = ((i + 0.5) / rows - 0.5) * 1.28
            const dz = ((j + 0.5) / rows - 0.5) * 1.31
            transform.position.set(
              x + dx + rand() * 0.032 - 0.016,
              0.142 + 0.023 * Math.cos(dx * 28.35),
              z + dz + rand() * 0.027,
            )
            transform.rotation.y =
              crops[p.cropId].model === 'sun' ? Math.PI + (rand() - 0.5) * 1.7 : rand() * 6.28
            transform.scale.setScalar(assets[phase] * (0.92 + 0.14 * rand()))
            transform.updateMatrix()
            mesh.setMatrixAt(mesh.count++, transform.matrix)
          }
      }
      if (p.fertilized)
        for (let i = 0; i < 26; i++) {
          const dx = rand() * 1.25 - 0.625
          transform.position.set(x + dx, 0.142 + 0.027 * Math.cos(dx * 28.35), z + rand() * 1.28 - 0.64)
          transform.scale.setScalar(1)
          transform.updateMatrix()
          pellets.setMatrixAt(pellets.count++, transform.matrix)
        }
    }
    for (const m of [bed, pellets, ...plants.values()]) {
      m.visible = m.count > 0
      if (m.visible) {
        m.instanceMatrix.needsUpdate = true
        m.computeBoundingSphere()
      }
    }
    return changed
  }

  const drops = new InstancedMesh(
    new IcosahedronGeometry(1, 0),
    new MeshStandardMaterial({ color: '#abdeed' }),
    288,
  )
  group.add(drops)
  drops.frustumCulled = false
  const particles = new InstancedMesh(
    new IcosahedronGeometry(1, 1),
    new MeshStandardMaterial({ roughness: 0.38 }),
    28,
  )
  particles.frustumCulled = false
  const tomato = new Mesh(
    new IcosahedronGeometry(0.092, 2),
    new MeshStandardMaterial({ color: crops.tomato.color }),
  )
  tomato.visible = false
  group.add(particles, tomato)
  let effect: Effect | undefined
  let pickup: Mesh | undefined

  function animate(session: FarmSession) {
    drops.visible = session.time - session.irrigatedAt < 1.4
    if (drops.visible) {
      drops.count = 0
      const random = generator(325)
      for (const b of beds) {
        if (!sheltered(b.id) || session.farm.plots[b.id]?.wateredAt !== session.irrigatedAt) continue
        for (let i = 0; i < 24; i++) {
          const t = (random() + session.time * 1.5) % 1
          transform.position.set(
            b.x + (random() - 0.5) * 1.3 * t,
            2.32 - 2.14 * t * t,
            b.z + (random() - 0.5) * 1.3 * t,
          )
          transform.scale.set(0.012, 0.035, 0.012)
          transform.rotation.set(0, 0, 0)
          transform.updateMatrix()
          drops.setMatrixAt(drops.count++, transform.matrix)
        }
      }
      drops.instanceMatrix.needsUpdate = true
    }
    const e = session.effect
    const t = e ? (session.time - e.start) / 0.8 : 1
    if (effect !== e) {
      effect = e
      if (pickup) group.remove(pickup)
      pickup = undefined
      if ((e?.action === 'pick' || e?.action === 'remove') && e.phase !== 'empty' && e.phase !== 'tilled') {
        const fruit = e.action === 'pick' && crops[e.crop].model === 'vine'
        pickup = new Mesh(
          fruit ? tomato.geometry : batch(e.crop, e.phase).geometry,
          fruit ? tomato.material : leaves,
        )
        group.add(pickup)
      }
    }
    // Hand watering is emitted from the live spout, in world space.
    const target = e && e.action !== 'water' && t < 1 && beds.find((b) => b.id === e.id)
    if (pickup) pickup.visible = !!target
    particles.visible = !!target
    if (!target || !e) return
    const { x, z } = target
    if (pickup) {
      pickup.position.set(x, (pickup.geometry === tomato.geometry ? 0.57 : 0.15) + t * 0.85, z)
      pickup.scale.setScalar(1 - t * t)
      pickup.rotation.y = 1.8 * t
    }
    particles.material.color.set(e.action === 'sow' ? '#f8cf73' : e.action === 'feed' ? '#c39864' : '#77502e')
    particles.count = 0
    const rand = generator(266)
    for (let i = 0; i < 28; i++) {
      const u =
        e.action === 'till' ? (t * 0.8 - impact.till - (i ? rand() * 0.06 : 0)) / 0.26 :
          (t - impact.sow / 0.8 - (i ? rand() * 0.22 : 0)) / 0.58
      const dx = rand() - 0.5,
        dz = rand() - 0.5
      if (u < 0 || u > 1) continue
      const scatter = e.action === 'till' || !!pickup
      const height = scatter ? 1.25 * u * (1 - u) : 0.62 * (1 - u * u)
      transform.position.set(x + dx * 1.18 * u, 0.16 + height, z + dz * 1.18 * u)
      transform.scale.setScalar(0.019)
      transform.rotation.set(-dz, 0, dx)
      transform.updateMatrix()
      particles.setMatrixAt(particles.count++, transform.matrix)
    }
    particles.instanceMatrix.needsUpdate = true
  }
  return { group, sync, animate }
}
