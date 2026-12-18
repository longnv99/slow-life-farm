import { InstancedMesh, MeshStandardMaterial, Vector3, type Group } from 'three'
import { PineForest } from './pine'
import { grassMaterial } from './grass'
import type { Pose } from '../world/navigation'
import type { Surroundings } from '../world/surroundings'

// Bend existing instances after applying their scale, in metres. Keep the root pinned.
// Two damped positions let leaves part around a moving body and ease back behind it.
const bend = `
  vec3 base = instanceMatrix[3].xyz;
  float anchor = smoothstep(0., .67, mvPosition.y);
  if (base.y > 1.) anchor = 0.;
  if (base.y < .28) anchor = smoothstep(0., .25, mvPosition.y);
  float phase = dot(base.xz, vec2(.58, .24));
  float wave = .54 + .31*sin(breeze.x*1.55 - phase) + .15*sin(breeze.x*3.11 - phase*1.7);
  vec2 drift = breeze.yz*wave;
  vec2 delta = mvPosition.xz - brush.xz;
  vec2 trail = mvPosition.xz - tail.xz;
  float a = (1. - smoothstep(.015, .72, dot(delta,delta)))*brush.y;
  float b = (1. - smoothstep(.015, .72, dot(trail,trail)))*tail.y;
  mvPosition.xz += (drift*.063 + .29*delta*a + .16*trail*b)*anchor;
  mvPosition.y *= 1. - min(.46, .23*a+.12*b)*anchor;
`

export function breeze(world: Group, low = false) {
  const wind = new Vector3(), brush = new Vector3(), tail = new Vector3()
  const uniforms = { breeze: { value: wind }, brush: { value: brush }, tail: { value: tail } }
  const occupied = new Set<number>()
  const cell = (x: number, z: number) => Math.floor(x*3)*1000 + Math.floor(z*3)
  let leaves: MeshStandardMaterial | undefined
  const tiles: InstancedMesh[] = []
  const damp = { value: 0 }, range = low ? 8 : 10.5
  const grass = grassMaterial(wind, brush, tail, damp, range)
  const pines = world.children.find(child => child instanceof PineForest)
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
    const material: MeshStandardMaterial = leaves ??= mesh.material.clone()
    mesh.material = material
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms)
      shader.vertexShader = 'uniform vec3 breeze, brush, tail;\n' + shader.vertexShader.replace(
        '#include <project_vertex>',
        `vec4 mvPosition = instanceMatrix * vec4(transformed, 1.);
         ${bend}
         mvPosition = modelViewMatrix * mvPosition;
         gl_Position = projectionMatrix * mvPosition;`,
      )
    }
  }

  let lastRustle = -Infinity, tileX = Infinity, tileZ = Infinity
  function cull(x: number, z: number) {
    if (Math.abs(tileX-x) + Math.abs(tileZ-z) < .5) return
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
