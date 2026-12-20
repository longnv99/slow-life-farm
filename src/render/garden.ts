import { foliageShader, foliageUniforms, type Foliage } from './foliage'
import { impact } from '../world/contact'
import {
  Color,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  InstancedBufferAttribute,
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
const flexibility: Record<CropId,number> = {
  lettuce: 1.14, carrot: 1.28, tomato: .79, strawberry: 1.06,
  cabbage: .56, sunflower: .68, potato: .92, pumpkin: .54,
}
const transform = new Object3D()
const seedling = new Color('#ffffff')

// The same furrow profile anchors stems, pellets and contact effects.
// Leave a small lip over the flat, unworked soil (top at 116 mm).
function soilHeight(x: number, z: number) {
  const lip = Math.min(1, Math.max(0, Math.min(.665-Math.abs(x), .7025-Math.abs(z))*14))
  const rake = Math.cos(28.35*x + .54*Math.sin(8*z+x) + .17*Math.sin(25*z-11*x))
  return .115 + lip*(.029 + .016*rake + .004*Math.sin(18*z+9*x))
}

function ridges() {
  const geo = new PlaneGeometry(1.33, 1.405, 42, 32).rotateX(-Math.PI / 2)
  const position = geo.attributes.position!
  const rand = generator(869)
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), z = position.getZ(i)
    position.setY(i, soilHeight(x,z) + (rand()-.5)*.012)
  }
  geo.computeVertexNormals()
  return geo
}

function soilMaterial(earth: Maps['soil'], damp: { value:number }) {
  const material = new MeshStandardMaterial({ map: earth, bumpMap: earth, bumpScale: .011 })
  material.onBeforeCompile = shader => {
    shader.uniforms.film = damp
    shader.vertexShader = 'attribute vec3 planting; varying vec3 earthTone;\n' +
      shader.vertexShader.replace('#include <uv_vertex>', `
        #include <uv_vertex>
        // Crop and mirror a different region per bed, including bump UVs.
        vec2 seed = fract(instanceMatrix[3].xz * vec2(.73,.49) + instanceMatrix[3].zx * .31);
        vec2 tile = mix(uv, 1.-uv, step(.5,seed));
        vMapUv = tile * .83 + .17 * fract(seed * 5.);
        vBumpMapUv = vMapUv;
      `).replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vec2 grid = (position.xz / vec2(1.28,1.31) + .5) * planting.x;
        float radius = length(fract(grid)-.5 + .05*(seed-.5));
        float shade = planting.y * (1.-smoothstep(.04,.51,radius));
        float rim = smoothstep(.11,.16,position.y);
        earthTone = vec3((.67+.38*rim)*(.93+.14*seed.x)*(1.-shade), instanceColor.r, planting.z);
      `)
    shader.fragmentShader = 'uniform float film; varying vec3 earthTone;\n' + shader.fragmentShader
      .replace('#include <color_fragment>', `
        #include <color_fragment>
        diffuseColor.rgb *= earthTone.x*(1.-.16*film*earthTone.z);
      `).replace('#include <roughnessmap_fragment>', `
        #include <roughnessmap_fragment>
        roughnessFactor = clamp(.44+.37*earthTone.y+.5*diffuseColor.r,.54,.98)-.12*film*earthTone.z;
      `)
  }
  return material
}

function cropMaterial(motion: Foliage) {
  const leaves = new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, roughness: .84 })
  leaves.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, motion)
    shader.fragmentShader = shader.fragmentShader.replace('#include <roughnessmap_fragment>', `
      #include <roughnessmap_fragment>
      roughnessFactor -= .15 * smoothstep(.1,.48,vColor.r-vColor.g);
    `)
    // Also used on the non-instanced plant lifted out of a bed.
    shader.vertexShader = foliageShader + 'attribute vec2 compliance;\n' + shader.vertexShader.replace('#include <project_vertex>', `
      #ifdef USE_INSTANCING
        // Open the cabbage wrapper leaves without distorting the core.
        transformed.xz *= 1. + compliance.y * smoothstep(.14,.27,length(position.xz));
        vec4 mvPosition = instanceMatrix * vec4(transformed,1.);
        vec3 base = instanceMatrix[3].xyz;
        float h = max(0.,mvPosition.y-base.y-.03);
        float flex = h * smoothstep(0.,.14,h);
        vec2 delta = base.xz-brush.xz, trail = base.xz-tail.xz;
        vec2 push = pressure(delta,trail,.51) * overlap(base.y,base.y+h);
        float wave = windWave(base.xz,instanceMatrix[0].x+h,position.x*9.+position.z*7.);
        mvPosition.xz += flex*(breeze.yz*wave*.022*compliance.x
          + delta*push.x*.39 + trail*push.y*.21);
        mvPosition = modelViewMatrix * mvPosition;
        gl_Position = projectionMatrix * mvPosition;
      #else
        #include <project_vertex>
      #endif
    `)
  }
  return leaves
}

// A one-metre band on each side prevents rapid toggling on a cell boundary.
export function distantCrop(distance: number, range: number, wasFar?: boolean) {
  return distance > range + (wasFar === undefined ? 0 : wasFar ? -1 : 1)
}

export function garden(maps: Maps, range: number, motion = foliageUniforms()) {
  const group = new Group()
  const { parts, entry, barns, valve } = extensions(maps,motion.damp)
  group.add(entry, ...barns, ...parts, valve)
  const earth = maps.soil
  const bed = new InstancedMesh(
    ridges(),
    soilMaterial(earth,motion.damp),
    beds.length,
  )
  const planting = new InstancedBufferAttribute(new Float32Array(beds.length*3), 3)
  bed.geometry.setAttribute('planting', planting)
  bed.receiveShadow = true
  bed.instanceMatrix.setUsage(DynamicDrawUsage)
  bed.setColorAt(0, seedling)
  bed.instanceColor!.setUsage(DynamicDrawUsage)
  const plants = new Map<string, InstancedMesh>()
  const leaves = cropMaterial(motion)
  const pellets = new InstancedMesh(
    new IcosahedronGeometry(0.014, 0),
    new MeshStandardMaterial({ color: '#c39864' }),
    beds.length * 26,
  )
  group.add(bed, pellets)

  function batch(id: CropId, phase: Parameters<typeof plantGeometry>[1], low = false, harvestCount = 0) {
    const key = id + phase + harvestCount + (low ? 'far' : '')
    let mesh = plants.get(key)
    if (!mesh) {
      mesh = new InstancedMesh(plantGeometry(id, phase, low, harvestCount), leaves, beds.length * crops[id].rows ** 2)
      mesh.geometry.setAttribute('compliance', new InstancedBufferAttribute(new Float32Array(mesh.count*2),2))
      mesh.instanceMatrix.setUsage(DynamicDrawUsage)
      mesh.setColorAt(0, seedling.setScalar(1))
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
        bed.setColorAt(tilled++, seedling.setScalar(1.31 - 1.02 * Math.sqrt(plot.moisture/100)))
      }
      if (bed.instanceColor) bed.instanceColor.needsUpdate = true
    }
    const signature =
      JSON.stringify(farm.unlocks) +
      Object.values(plots)
        .map((p) => [p.cropId, stage(p), p.harvestCount, p.fertilized].join('/'))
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
      const phase = stage(p)
      const shade = phase === 'mature' ? .58 : phase === 'growing' ? .44 : .21
      planting.setXYZ(bed.count, p.cropId ? crops[p.cropId].rows : 0, p.cropId ? shade : 0, sheltered(body.id) ? 0 : 1)
      bed.setMatrixAt(bed.count++, transform.matrix)
      if (p.cropId && phase !== 'empty' && phase !== 'tilled') {
        const mesh = batch(p.cropId, phase, distant.get(body.id), p.harvestCount)
        const { rows, assets } = crops[p.cropId]
        const scale = p.harvestCount ? assets.mature : assets[phase]
        const rest: Matrix4[] = []
        stems.set(body.id, { mesh, first: mesh.count, rest })
        for (let i = 0; i < rows; i++)
          for (let j = 0; j < rows; j++) {
            // Always consume the same sequence, across stages, LOD and flushes.
            const spread = rows === 2 ? .042 : .062
            const dx = ((i + 0.5) / rows - 0.5) * 1.28 + (rand()-.5)*spread
            const dz = ((j + 0.5) / rows - 0.5) * 1.31 + (rand()-.5)*spread
            transform.position.set(x+dx, soilHeight(dx,dz)-.007, z+dz)
            const tone = .82+.29*rand()
            const open = rand()-.5
            const head = p.cropId === 'cabbage'
            mesh.geometry.attributes.compliance!.setXY(mesh.count,
              flexibility[p.cropId]*tone*(sheltered(body.id) ? .12 : 1), head ? .13*open : 0)
            mesh.setColorAt(mesh.count, seedling.setRGB(tone*(1-.15*open), tone*(.95+.10*rand()), tone*(1+.24*open)))
            const lean = rows === 3 || head ? .12 : .046
            transform.rotation.x = (rand()-.5)*lean
            transform.rotation.z = (rand()-.5)*lean
            transform.rotation.y =
              crops[p.cropId].model === 'sun' ? Math.PI + (rand() - 0.5) * .83 : rand() * 6.28
            const size = scale * (.91 + .14 * rand())
            transform.scale.set(size, size * (.91 + .18 * rand()), size * (.96 + .07 * rand()))
            transform.updateMatrix()
            rest.push(transform.matrix.clone())
            mesh.setMatrixAt(mesh.count++, transform.matrix)
          }
      }
      if (p.fertilized)
        for (let i = 0; i < 26; i++) {
          const dx = rand() * 1.25 - 0.625
          const dz = rand()*1.28-.64
          transform.position.set(x+dx, soilHeight(dx,dz)+.008, z+dz)
          transform.scale.setScalar(1)
          transform.updateMatrix()
          pellets.setMatrixAt(pellets.count++, transform.matrix)
        }
    }
    planting.needsUpdate = true
    for (const m of [bed, pellets, ...plants.values()]) {
      m.visible = m.count > 0
      if (m.visible) {
        if (m.instanceColor && m !== bed) {
          m.instanceColor.needsUpdate = true
          m.geometry.attributes.compliance!.needsUpdate = true
        }
        m.instanceMatrix.needsUpdate = true
        m.computeBoundingSphere()
        if (m !== bed && m !== pellets) m.boundingSphere!.radius += .2 // watering bend
      }
    }
    return changed || switched
  }

  // One ballistic sample per nozzle hole. Continue past impact with a
  // short rebound in the same instance. Keep a different cadence per bed.
  const random = generator(325)
  const jets = beds.filter(b => sheltered(b.id)).map(b => ({
    b, holes: Array.from({length:24}, (_,i) => ({
      delay: i ? random()*.8 : 0, x: (random()-.5)*1.19, z: (random()-.5)*1.19,
    })),
  }))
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
  const scatter = Array.from({length: 28}, (_,i) => ({
    start: new Vector3(), dx: random()-.5, dz: random()-.5,
    lag: i ? random() : 0, size: .64 + .68*random(),
  }))
  const contact = new Vector3()
  const impulses = new Map<string,number>()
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
    drops.visible = spray >= impact.irrigate && spray < 1.82
    if (drops.visible) {
      drops.count = 0
      for (const { b, holes } of jets) {
        if (session.farm.plots[b.id]?.wateredAt !== session.irrigatedAt) continue
        for (const hole of holes) {
          const age = spray-impact.irrigate-hole.delay
          if (age < 0 || age > .8) continue
          const { x, z } = hole
          const ground = soilHeight(x,z)
          const duration = Math.sqrt(2*(2.29-ground)/9.81)
          const bounce = age-duration
          if (bounce >= .13) continue
          if (bounce >= 0 && !impulses.has(b.id)) impulses.set(b.id,now)
          const t = age/duration
          const y = bounce < 0 ? 2.29-4.905*age*age : ground+4.905*bounce*(.13-bounce)
          const distance = bounce < 0 ? t : 1+bounce*.58
          transform.position.set(b.x+x*distance,y,b.z+z*distance)
          transform.scale.set(.008,bounce < 0 ? .014+.027*t : .009,.008)
          transform.rotation.set(-z*.4,0,x*.4)
          transform.updateMatrix()
          drops.setMatrixAt(drops.count++, transform.matrix)
        }
      }
      drops.instanceMatrix.needsUpdate = true
    }
    const gesture = session.effect
    if (gesture?.action === 'pick' && now-gesture.start >= impact.pick && now-gesture.start < .36 &&
      !impulses.has(gesture.id)) impulses.set(gesture.id,now)
    const hit = rig.water.hit
    if (hit && !impulses.has(hit)) impulses.set(hit,now)
    for (const [id,start] of impulses) {
      respond(now,id,start)
      if (now-start >= .55) impulses.delete(id)
    }

    const e = session.effect
    const age = e ? now-e.start : Infinity
    const target = e && age < .94 && beds.find(b => b.id === e.id)
    pulled.visible = particles.visible = false
    if (effect !== e) {
      effect = e
      if (target && e) {
        contact.set(target.x,.15,target.z)
        for (const point of scatter) point.start.set(0,0,0)
        if (e.action === 'remove' && e.phase !== 'empty' && e.phase !== 'tilled') {
          pulled.geometry = batch(e.crop, e.phase, false, e.before?.harvestCount).geometry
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
    if (water && !impulses.has(e.id)) return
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
    const elapsed = water ? now-impulses.get(e.id)! : age-impact[action]
    const pluck = action === 'pick' && !root
    for (const { dx,dz,lag,size,start } of scatter) {
      if (pluck && lag > .34) continue
      const delay = lag * (scatterSeeds ? .23 : water ? .34 : .066)
      const since = elapsed - delay
      if (since < 0) continue
      if (scatterSeeds && !start.y) {
        start.copy(rig.gardening.release)
        start.y -= land.level
        if (rig.motion.slot !== 2 || start.y < .19) start.set(target.x,1,target.z)
      }
      const ground = soilHeight(dx*1.16,dz*1.16)+.008
      const flight = scatterSeeds ? Math.sqrt(2*(start.y-ground)/9.81)
        : (water ? .17 : till ? .32 : pluck ? .34 : .26)*size
      const u = since/flight
      if (since > flight + (scatterSeeds ? .12 : 0)) continue
      const radius = size*(water ? .009 : action === 'feed' ? .014 : till ? .021 : .011)
      if (scatterSeeds) {
        const rebound = since-flight
        transform.position.set(target.x+dx*1.16,ground,target.z+dz*1.16).lerp(start,Math.max(0,1-u))
        transform.position.y = rebound < 0 ? start.y-4.905*since*since : ground+4.905*rebound*(.12-rebound)
      } else {
        const spread = water ? .21+.5*u : (pluck ? .48 : .84)*u
        transform.position.set(contact.x+dx*spread,contact.y+4.905*since*(flight-since),contact.z+dz*spread)
      }
      transform.scale.set(radius,radius*(water ? 1.7 : pluck ? .24 : .76),radius*(pluck ? 1.85 : 1))
      transform.rotation.set(-dz+since*(pluck ? 13 : 4),u*dx*6,dx)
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
