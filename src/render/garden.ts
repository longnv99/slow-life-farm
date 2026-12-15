import {
  BoxGeometry,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  TorusGeometry,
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

function implementTool() {
  const tool = new Group()
  const timber = new MeshStandardMaterial({ color: '#b37a48' })
  const steel = new MeshStandardMaterial({ color: '#566766', metalness: 0.2 })
  const grip = new Mesh(new CylinderGeometry(0.023, 0.029, 1.1, 12), timber)
  grip.position.set(0, 0.39, 0.39)
  grip.rotation.x = Math.PI / 4
  const blade = new Mesh(new BoxGeometry(0.19, 0.018, 0.2), steel)
  blade.rotation.x = -0.65
  blade.position.z = -0.056
  tool.add(grip, blade)
  return tool
}

function wateringCan() {
  const group = new Group()
  const enamel = new MeshStandardMaterial({ color: '#4a8882', roughness: 0.38 })
  const rim = new MeshStandardMaterial({ color: '#d7bf88', metalness: 0.28 })
  const body = new Mesh(new CylinderGeometry(0.14, 0.15, 0.24, 24), enamel)
  body.position.z = 0.44
  for (const side of [-1, 1]) {
    const band = new Mesh(new TorusGeometry(side > 0 ? 0.14 : 0.15, 0.007, 6, 32), rim)
    band.rotation.x = Math.PI / 2
    band.position.set(0, side * 0.113, 0.44)
    group.add(band)
  }
  const opening = new Mesh(
    new CylinderGeometry(0.091, 0.091, 0.008, 24),
    new MeshStandardMaterial({ color: '#233e38' }),
  )
  opening.position.set(0, 0.12, 0.44)
  group.add(opening)
  const spout = new Mesh(new CylinderGeometry(0.028, 0.052, 0.39, 12), enamel)
  spout.position.z = 0.18
  spout.rotation.x = -1.38
  const rose = new Mesh(new CylinderGeometry(0.047, 0.083, 0.075, 16), rim)
  rose.rotation.x = 0.92
  const loop = new Mesh(new TorusGeometry(0.14, 0.018, 8, 24, Math.PI), rim)
  loop.position.set(0, 0.11, 0.44)
  loop.rotation.y = Math.PI / 2
  group.add(body, spout, rose, loop)
  return group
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

  const hoe = implementTool()
  const can = wateringCan()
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
    72,
  )
  particles.frustumCulled = false
  const tomato = new Mesh(
    new IcosahedronGeometry(0.092, 2),
    new MeshStandardMaterial({ color: crops.tomato.color }),
  )
  tomato.visible = false
  group.add(hoe, can, particles, tomato)
  let effect: Effect | undefined
  let pickup: Mesh | undefined

  function animate(session: FarmSession, yaw: number) {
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
      hoe.rotation.y = can.rotation.y = yaw + 0.45
    }
    const target = e && t < 1 && beds.find((b) => b.id === e.id)
    const water = e?.action === 'water'
    const till = e?.action === 'till'
    hoe.visible = !!target && till
    can.visible = !!target && water
    if (pickup) pickup.visible = !!target
    particles.visible = !!target
    if (!target || !e) return
    const { x, z } = target
    const swing = Math.sin(Math.PI * t)
    hoe.position.set(x, 0.2 + Math.min(0.8, Math.abs(t - 0.25) * 2), z + 0.25 * t)
    hoe.rotation.x = 0.36 - swing * 0.59
    can.position.set(x, 0.76 + 0.25 * (1 - swing), z)
    can.rotation.x = 0.3 - swing * 0.9
    if (pickup) {
      pickup.position.set(x, (pickup.geometry === tomato.geometry ? 0.57 : 0.15) + t * 0.85, z)
      pickup.scale.setScalar(1 - t * t)
      pickup.rotation.y = 1.8 * t
    }
    particles.material.color.set(
      water ? '#9cdcf6' : e.action === 'sow' ? '#f8cf73' : e.action === 'feed' ? '#c39864' : '#77502e',
    )
    particles.count = 0
    const rand = generator(266)
    for (let i = 0; i < (water ? 72 : 28); i++) {
      const u = water ? (t - rand() * 0.65) / 0.35 : (t - 0.18 - rand() * 0.22) / 0.58
      const dx = rand() - 0.5,
        dz = rand() - 0.5
      if (u < 0 || u > 1) continue
      const scatter = till || !!pickup
      const height = scatter ? 1.25 * u * (1 - u) : 0.62 * (1 - u * u)
      transform.position.set(x + dx * 1.18 * u, 0.16 + height, z + dz * 1.18 * u)
      transform.scale.setScalar(water ? 0.012 : 0.019)
      if (water) transform.scale.y = 0.036
      transform.rotation.set(-dz, 0, dx)
      transform.updateMatrix()
      particles.setMatrixAt(particles.count++, transform.matrix)
    }
    particles.instanceMatrix.needsUpdate = true
  }
  return { group, sync, animate }
}
