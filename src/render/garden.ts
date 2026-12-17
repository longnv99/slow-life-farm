import { impact } from '../world/contact'
import {
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PlaneGeometry,
  Vector3,
} from 'three'
import { balance, sheltered, crops, type CropId } from '../farm/config'
import { stage, type Farm } from '../farm/farm'
import type { FarmSession, Effect } from '../farm/session'
import { bodies, generator, land, type Point } from '../world/layout'
import type { hands } from './hands'
import { valveTurn } from './gardenRig'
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

// A one-metre band on each side prevents rapid toggling on a cell boundary.
export function distantCrop(distance: number, range: number, wasFar?: boolean) {
  return distance > range + (wasFar === undefined ? 0 : wasFar ? -1 : 1)
}

export function garden(maps: Maps, range: number) {
  const group = new Group()
  const { parts, entry, barns, valve } = extensions(maps)
  group.add(entry, ...barns, ...parts, valve)
  const earth = maps.soil
  const bed = new InstancedMesh(
    ridges(),
    new MeshStandardMaterial({ map: earth, bumpMap: earth, bumpScale: 0.02 }),
    beds.length,
  )
  bed.receiveShadow = true
  bed.instanceMatrix.setUsage(DynamicDrawUsage)
  bed.setColorAt(0, seedling)
  bed.instanceColor!.setUsage(DynamicDrawUsage)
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
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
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
  const distant = new Map<string, boolean>()
  const stems = new Map<string, { mesh: InstancedMesh; first: number; rest: Matrix4[] }>()
  const selected = new Object3D()
  function nearest(e: Effect | undefined, eye: Point) {
    if (!e || e === effect || (e.action !== 'pick' && e.action !== 'remove')) return
    const row = stems.get(e.id)
    if (!row) return
    let distance = Infinity
    for (const matrix of row.rest) {
      const d = (matrix.elements[12]-eye.x)**2 + (matrix.elements[14]-eye.z)**2
      if (d >= distance) continue
      selected.matrix.copy(matrix)
      distance = d
    }
    return selected
  }
  let waiting: Effect | undefined
  function sync(farm: Farm, eye: Point, session?: FarmSession) {
    const e = session?.effect
    const delay = e?.action === 'till' ? impact.till : e?.action === 'water' ? .66 :
      e?.action === 'pick' || e?.action === 'remove' ? impact.pick : .48
    const pending = session && e?.before && session.time-e.start < delay ? e : undefined
    const cx = Math.round(eye.x), cz = Math.round(eye.z)
    const key = cx + ',' + cz
    if (farm === current && key === cell && pending === waiting) return false
    const soilChanged = current?.plots !== farm.plots || pending !== waiting
    waiting = pending
    const moved = cell !== key
    cell = key
    current = farm
    // Preserve the old surface until contact, without changing the live
    // plot, save snapshot, cooldown or targeting.
    const plots = pending?.before ? { ...farm.plots, [pending.id]: pending.before } : farm.plots
    entry.visible = !farm.unlocks.greenhouse
    parts.forEach((p, i) => (p.visible = farm.unlocks.outside >= balance.plots + balance.extension * (i + 1)))
    barns.forEach((p, i) => (p.visible = housed(farm, pens[i]!)))
    // A moisture tick changes soil color only. It must not redraw shadows and lake reflections.
    // Herd consumption can follow the farm pulse by a single tick. Avoid
    // submitting an unchanged colour buffer a second time (also on movement).
    if (soilChanged) {
      let tilled = 0
      for (const b of beds) {
        const plot = plots[b.id]
        if (!plot?.tilled) continue
        bed.setColorAt(tilled++, seedling.setScalar(1.05 - 0.087 * Math.sqrt(plot.moisture)))
      }
      if (bed.instanceColor) bed.instanceColor.needsUpdate = true
    }
    const signature =
      JSON.stringify(farm.unlocks) +
      Object.values(plots)
        .map((p) => [p.cropId, stage(p), p.fertilized].join('/'))
        .join(',')
    const changed = signature !== last
    let switched = false
    if (moved || changed) for (const { id, x, z } of beds) {
      if (!plots[id]?.cropId) {
        distant.delete(id)
        continue
      }
      const prior = distant.get(id)
      const far = distantCrop(Math.hypot(x - cx, z - cz), range, prior)
      if (prior !== far) switched = true
      distant.set(id, far)
    }
    if (!changed && !switched) return false
    last = signature
    bed.count = pellets.count = 0
    stems.clear()
    plants.forEach((m) => (m.count = 0))
    for (const [index, body] of beds.entries()) {
      const p = plots[body.id]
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
        const mesh = batch(p.cropId, phase, distant.get(body.id))
        const { rows, assets } = crops[p.cropId]
        const rest: Matrix4[] = []
        stems.set(body.id, { mesh, first: mesh.count, rest })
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
            rest.push(transform.matrix.clone())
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
        if (m !== bed && m !== pellets) m.boundingSphere!.radius += .2 // watering bend
      }
    }
    return changed || switched
  }

  const drops = new InstancedMesh(
    new IcosahedronGeometry(1, 0),
    new MeshStandardMaterial({ color: '#abdeed' }),
    288,
  )
  drops.instanceMatrix.setUsage(DynamicDrawUsage)
  group.add(drops)
  drops.frustumCulled = false
  const particles = new InstancedMesh(
    new IcosahedronGeometry(1, 1),
    new MeshStandardMaterial({ roughness: 0.38 }),
    28,
  )
  particles.instanceMatrix.setUsage(DynamicDrawUsage)
  particles.frustumCulled = false
  group.add(particles)
  let effect: Effect | undefined
  const pulled: Mesh = new Mesh(bed.geometry, leaves)
  pulled.visible = false
  group.add(pulled)
  const scatter = Array.from({length: 28}, () => new Vector3())
  const contact = new Vector3()
  const wet = new Map<string,number>()
  const bend = new Matrix4(), matrix = new Matrix4()
  function respond(now: number, id: string, start: number) {
    const row = stems.get(id)
    if (!row) return
    const age = now-start
    const amount = age >= .55 ? 0 : .068*Math.sin(age*21)*Math.exp(-age*6)
    for (let i=0;i<row.rest.length;i++) {
      bend.makeRotationZ(amount * (i%2 ? -1 : 1))
      matrix.multiplyMatrices(row.rest[i]!,bend)
      row.mesh.setMatrixAt(row.first+i,matrix)
    }
    row.mesh.instanceMatrix.needsUpdate = true
  }

  function animate(session: FarmSession, rig: ReturnType<typeof hands>) {
    const now = session.time
    const spray = now-session.irrigatedAt
    valve.rotation.y = valveTurn(spray)
    drops.visible = spray >= impact.irrigate && spray < 1.68
    if (drops.visible) {
      drops.count = 0
      const random = generator(325)
      for (const b of beds) {
        if (!sheltered(b.id) || session.farm.plots[b.id]?.wateredAt !== session.irrigatedAt) continue
        if (spray >= .87 && spray < 1.14 && !wet.has(b.id)) wet.set(b.id,now)
        for (let i = 0; i < 24; i++) {
          const t = (spray-impact.irrigate-random()*.8)/.66
          const dx = random()-.5, dz = random()-.5
          if (t < 0 || t > 1) continue
          transform.position.set(b.x + dx*1.3*t, 2.32-2.16*t*t, b.z + dz*1.3*t)
          transform.scale.set(.009,.016+.031*t,.009)
          transform.rotation.set(-dz*.38,0,dx*.38)
          transform.updateMatrix()
          drops.setMatrixAt(drops.count++, transform.matrix)
        }
      }
      drops.instanceMatrix.needsUpdate = true
    }
    const hit = rig.water.hit
    if (hit && !wet.has(hit)) wet.set(hit,now)
    for (const [id,start] of wet) {
      respond(now,id,start)
      if (now-start >= .55) wet.delete(id)
    }

    const e = session.effect
    const age = e ? now-e.start : Infinity
    const target = e && age < .94 && beds.find(b => b.id === e.id)
    pulled.visible = particles.visible = false
    if (effect !== e) {
      effect = e
      if (target && e) {
        contact.set(target.x,.15,target.z)
        for (const point of scatter) point.set(0,0,0)
        if (e.action === 'remove' && e.phase !== 'empty' && e.phase !== 'tilled') {
          pulled.geometry = batch(e.crop, e.phase).geometry
          pulled.position.setFromMatrixPosition(selected.matrix)
        }
      }
    }
    if (!target || !e) return
    const action = e.action
    const water = action === 'water', till = action === 'till'
    const scatterSeeds = action === 'sow' || action === 'feed'
    const root = e.crop === 'carrot' || e.crop === 'potato'
    if (action === 'remove' && e.phase !== 'empty' && e.phase !== 'tilled' && age >= impact.remove) {
      const t = Math.min(1,(age-impact.remove)/.55)
      pulled.visible = t < 1
      pulled.position.y = .15+.63*t
      pulled.rotation.z = -.34*t
      pulled.scale.setScalar(crops[e.crop].assets[e.phase]*(1-t*t))
    }
    if (water && !wet.has(e.id)) return
    if (till && age >= impact.till && age < .53 && rig.motion.slot === 1) {
      rig.edge.getWorldPosition(contact)
      contact.y -= land.level
    }
    if (action === 'pick' || action === 'remove') {
      contact.copy(rig.gardening.source)
      contact.y = root || action === 'remove' ? .15 : contact.y-land.level
    }
    particles.material.color.set(water ? '#b8edf8' : action === 'sow' ? '#f8cf73' :
      action === 'feed' ? '#cb9052' : action === 'pick' && !root ? '#8fa950' : '#77502e')
    particles.count = 0
    const rand = generator(266)
    const elapsed = water ? now-wet.get(e.id)! : age-impact[action]
    for (let i = 0; i < scatter.length; i++) {
      const dx = rand()-.5, dz = rand()-.5
      const delay = (i ? rand() : 0) * (scatterSeeds ? .23 : water ? .34 : .066)
      const since = elapsed - delay
      if (since < 0) continue
      const start = scatter[i]!
      if (scatterSeeds && !start.y) {
        start.copy(rig.gardening.release)
        start.y -= land.level
        if (rig.motion.slot !== 2 || start.y < .19) start.set(target.x,1,target.z)
      }
      const flight = scatterSeeds ? Math.sqrt(2*(start.y-.15)/9.81) : water ? .17 : till ? .32 : .26
      const u = since/flight
      if (u > 1) continue
      const radius = water ? .009 : action === 'feed' ? .014 : till ? .023 : .011
      if (scatterSeeds) {
        transform.position.set(target.x+dx*1.16,.15,target.z+dz*1.16).lerp(start,1-u)
        transform.position.y = start.y-4.905*since*since
      } else {
        const spread = water ? .21+.5*u : .84*u
        transform.position.set(contact.x+dx*spread,contact.y+4.905*since*(flight-since),contact.z+dz*spread)
      }
      transform.scale.set(radius,radius*(water ? 1.7 : .76),radius)
      transform.rotation.set(-dz+since*4,0,dx)
      transform.updateMatrix()
      particles.setMatrixAt(particles.count++, transform.matrix)
    }
    particles.visible = particles.count > 0
    if (particles.visible) particles.instanceMatrix.needsUpdate = true
  }
  // The first seed batch shares a material with every crop. sync() keeps
  // empty batches hidden, including on saves with no plants at all.
  return { group, sync, animate, nearest, get seed() { return batch('lettuce', 'seeded') }, particles }
}
