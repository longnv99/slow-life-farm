import type { plantBeds } from './bloom/beds'
import { flowering } from './bloom/seasons'
import { closeFlowers, daisyReach, flowerMaterial, hydrangeaGeometry } from './flowers'
import { InstancedBufferAttribute, InstancedMesh, type Group } from 'three'
import { foliageUniforms } from './foliage'
import { PineForest } from './pine'
import { grassMaterial } from './grass'
import { player } from '../world/layout'
import type { Pose } from '../world/navigation'
import type { Surroundings } from '../world/surroundings'

// Bend existing instances after applying their scale, in metres. Keep the root pinned.
// Two damped positions let leaves part around a moving body and ease back behind it.
export function breeze(world: Group, low = false, plant?:typeof plantBeds, pending?:Array<()=>void>) {
  const pines = world.children.find(child => child instanceof PineForest)
  const uniforms = pines?.motion ?? foliageUniforms()
  const beds = plant?.(world,uniforms,low,pending)
  const { breeze: { value: wind }, brush: { value: brush }, tail: { value: tail },
    feet: { value: feet }, front: { value: front }, damp } = uniforms
  const occupied = new Set<number>()
  const cell = (x: number, z: number) => Math.floor(x*3)*1000 + Math.floor(z*3)
  const tiles: InstancedMesh[] = []
  const range = low ? 8 : 10.5
  const grass = grassMaterial(uniforms, range)
  const heads: Array<{base:InstancedMesh,petals:InstancedMesh}>=[]
  const updateFlowers: Array<(x:number,z:number)=>void> = []
  for (const mesh of world.children) {
    if (!(mesh instanceof InstancedMesh) || !['bush','blade','bloom'].includes(mesh.name)) continue
    // Frustum tests run before vertex displacement. Include gusts (1.4 max),
    // brush and trail deflection, and the vertical squash near the player.
    if (mesh.name !== 'bloom') {
      mesh.computeBoundingSphere()
      mesh.boundingSphere!.radius += 1
    }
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
      const reach = daisyReach(low)
      mesh.material = flowerMaterial(uniforms,reach,'daisy')
      updateFlowers.push(closeFlowers(mesh,reach))
      continue
    }
    mesh.material = flowerMaterial(uniforms,0,'bush')
    if (!mesh.instanceColor) continue
    const limit = low ? 3.8 : 4.6
    const petals = new InstancedMesh(hydrangeaGeometry(true),flowerMaterial(uniforms,limit,'petals'),mesh.count)
    petals.name = 'petals'
    petals.instanceMatrix.copy(mesh.instanceMatrix)
    petals.instanceColor = new InstancedBufferAttribute(mesh.instanceColor.array.slice(),3)
    petals.receiveShadow = true
    updateFlowers.push(closeFlowers(petals,limit))
    heads.push({base:mesh,petals})
    world.add(petals)
  }

  // Skip both the close pass and the coarse heads in the shadow pass.
  // Re-evaluate even when the observer stands still through a season change.
  function floweringRange() {
    const summer=uniforms.seasons.value.z>0
    for(const {base,petals} of heads) {
      petals.visible=summer && petals.count>0
      base.geometry.setDrawRange(0,summer ? Infinity : base.geometry.userData.leafIndices)
    }
  }
  let lastRustle = -Infinity, tileX = Infinity, tileZ = Infinity
  function cull(x: number, z: number) {
    if (Math.abs(tileX-x) + Math.abs(tileZ-z) < .5) return
    beds?.(x,z)
    for (const update of updateFlowers) update(x,z)
    floweringRange()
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
    pines?.updateRange(0,0)
    feet.set(0,0)
    damp.value = 0
    front.set(0,0)
    wind.set(0,0,0)
    brush.set(0,0,0)
    tail.copy(brush)
    lastRustle = -Infinity
  }
  function tick(p: Pose, dt: number, air: Surroundings, steady: boolean) {
    cull(p.x, p.z)
    uniforms.falling.value = steady ? -1 : air.time
    damp.value = air.wetness
    const gain = air.wind ? (steady ? .28 : 1) : 0
    wind.set(air.time, air.sky.value.windX*gain, air.sky.value.windZ*gain)
    // Keep the wavelength independent of the reduced motion setting.
    const frequency = .42 / Math.max(.12,air.wind)
    front.set(air.sky.value.windX*frequency,air.sky.value.windZ*frequency)
    pines?.updateRange(p.x, p.z)
    const speed = Math.min(1, Math.hypot(p.vx,p.vz) / player.run)
    const amount = (steady ? .45 : 1) * (.78 + .32*speed)
    if (Math.abs(p.x-brush.x) + Math.abs(p.z-brush.z) > 2) {
      feet.y = p.lift
      brush.set(p.x,0,p.z)
      tail.copy(brush)
    }
    brush.x = p.x
    brush.z = p.z
    brush.y += (amount-brush.y)*(1-Math.exp(-dt*15))
    const decay = 1-Math.exp(-dt*7)
    feet.x = p.lift
    feet.y += (p.lift-feet.y)*decay
    tail.lerp(brush, decay)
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
  let lastMinute = -1
  function calendar(ms:number) {
    const next=Math.floor(ms/60000)
    if (next===lastMinute) return
    lastMinute=next
    flowering(ms,uniforms.seasons.value)
    floweringRange()
  }
  return { tick, reset, uniforms, calendar }
}
