import { closeFlowers, flowerMaterial, hydrangeaGeometry } from './flowers'
import { InstancedBufferAttribute, InstancedMesh, Vector3, type Group } from 'three'
import { PineForest } from './pine'
import { grassMaterial } from './grass'
import type { Pose } from '../world/navigation'
import type { Surroundings } from '../world/surroundings'

// Bend existing instances after applying their scale, in metres. Keep the root pinned.
// Two damped positions let leaves part around a moving body and ease back behind it.
export function breeze(world: Group, low = false) {
  const wind = new Vector3(), brush = new Vector3(), tail = new Vector3()
  const occupied = new Set<number>()
  const cell = (x: number, z: number) => Math.floor(x*3)*1000 + Math.floor(z*3)
  const tiles: InstancedMesh[] = []
  const damp = { value: 0 }, range = low ? 8 : 10.5
  const grass = grassMaterial(wind, brush, tail, damp, range)
  const pines = world.children.find(child => child instanceof PineForest)
  const updateFlowers: Array<(x:number,z:number)=>void> = []
  for (const mesh of world.children) {
    if (!(mesh instanceof InstancedMesh) || !['bush','blade','bloom'].includes(mesh.name)) continue
    // Frustum tests run before vertex displacement. Include gusts (1.4 max),
    // brush and trail deflection, and the vertical squash near the player.
    mesh.computeBoundingSphere()
    mesh.boundingSphere!.radius += 1
    const data = mesh.instanceMatrix.array
    for (let i = 0; i < data.length; i += 16) {
      // Upright tuft Y scale distinguishes ground litter from living leaves.
      if (mesh.name === 'blade' && data[i+5]! < .03) continue
      if (data[i+13]! < 1) occupied.add(cell(data[i+12]!, data[i+14]!))
    }
    if (mesh.name === 'blade') {
      mesh.material = grass
      mesh.computeBoundingBox()
      tiles.push(mesh)
      continue
    }
    if (mesh.name === 'bloom') {
      const reach = low ? 11 : 16
      mesh.material = flowerMaterial(wind,brush,tail,damp,reach,'daisy')
      updateFlowers.push(closeFlowers(mesh,reach))
      continue
    }
    mesh.material = flowerMaterial(wind,brush,tail,damp,0,'bush')
    if (!mesh.instanceColor) continue
    const limit = low ? 3.8 : 4.6
    const petals = new InstancedMesh(hydrangeaGeometry(true),flowerMaterial(wind,brush,tail,damp,limit,'petals'),mesh.count)
    petals.name = 'petals'
    petals.instanceMatrix.copy(mesh.instanceMatrix)
    petals.instanceColor = new InstancedBufferAttribute(mesh.instanceColor.array.slice(),3)
    petals.receiveShadow = true
    petals.computeBoundingSphere()
    petals.boundingSphere!.radius += 1
    updateFlowers.push(closeFlowers(petals,limit))
    world.add(petals)
  }

  let lastRustle = -Infinity, tileX = Infinity, tileZ = Infinity
  function cull(x: number, z: number) {
    if (Math.abs(tileX-x) + Math.abs(tileZ-z) < .5) return
    for (const update of updateFlowers) update(x,z)
    tileX = x
    tileZ = z
    for (const mesh of tiles) {
      const { min, max } = mesh.boundingBox!
      const dx = Math.max(min.x-x, x-max.x, 0), dz = Math.max(min.z-z, z-max.z, 0)
      mesh.visible = dx*dx + dz*dz <= (range+.5)**2
    }
  }
  cull(0, 0)
  function reset() {
    cull(0, 0)
    brush.set(0,0,0)
    tail.copy(brush)
    lastRustle = -Infinity
  }
  function tick(p: Pose, dt: number, air: Surroundings, steady: boolean) {
    cull(p.x, p.z)
    damp.value = air.wetness
    const gain = air.wind ? (steady ? .28 : 1) : 0
    wind.set(air.time, air.sky.value.windX*gain, air.sky.value.windZ*gain)
    if (pines) {
      pines.wind.copy(wind)
      pines.updateRange(p.x, p.z)
    }
    const amount = (steady ? .45 : 1) * Math.max(0, 1-p.lift*2.5)
    if (Math.abs(p.x-brush.x) + Math.abs(p.z-brush.z) > 2) {
      brush.set(p.x,0,p.z)
      tail.copy(brush)
    }
    brush.x = p.x
    brush.z = p.z
    brush.y += (amount-brush.y)*(1-Math.exp(-dt*15))
    tail.lerp(brush, 1-Math.exp(-dt*6))
    if (!p.grounded || air.time-lastRustle < .66 || p.vx*p.vx+p.vz*p.vz < .25) return false
    const key = cell(p.x,p.z)
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
      if (occupied.has(key + i*1000+j)) {
        lastRustle = air.time
        return true
      }
    }
    return false
  }
  return { tick, reset }
}
