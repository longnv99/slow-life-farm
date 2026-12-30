import {
  Color, DynamicDrawUsage, IcosahedronGeometry, InstancedMesh, MathUtils, MeshStandardMaterial, Object3D,
  type Group,
} from 'three'
import { groundAt } from '../../world/ground'
import { entry } from '../../world/cabin'

const { lerp, smoothstep } = MathUtils

// Five small mouthfuls, from the cat's right to its left and back to centre.
// One clock drives the jaw, the head's lateral reach and each disappearing pair.
export const biteStart = 1.1, biteInterval = .31
export const biteX = (t: number) => -.046 * Math.cos(Math.PI * (t-biteStart) / (2*biteInterval))
const scatter = [
  [-.063,.252], [-.048,.282], [-.018,.243], [-.009,.276], [.051,.251],
  [.071,.283], [.025,.266], [.034,.299], [-.031,.267], [-.054,.306],
] as const
const palette = ['#c57432','#fac063','#984520','#d99749','#b25b28'].map(hex => new Color(hex))

// Ground supports are measured at the actor's feet. Chips are small enough
// that the decorative plank tops above that datum also matter.
function surface(x: number, z: number) {
  const ground = groundAt(x,z)
  if (ground.support === 'dock') return .019
  if (Math.abs(x-entry.x) < .795 && Math.abs(z-1.314) < .39) return .018
  if (ground.support === 'porch' && !ground.height) return .004
  if (ground.support === 'cabin') return z >= 2 ? .015 : .004
  return ground.height
}

export function createKibble(root: Group) {
  const geometry = new IcosahedronGeometry(1,0)
  const mesh = new InstancedMesh(geometry,new MeshStandardMaterial({roughness:.92}),scatter.length)
  mesh.name = 'Kibble'
  mesh.visible = mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(DynamicDrawUsage)
  const chip = new Object3D()
  const floor = new Float32Array(scatter.length)
  let last = Infinity, lastYaw = NaN, lastX = NaN, lastZ = NaN
  root.add(mesh)

  function update(elapsed: number, feedYaw: number) {
    // The root can still be turning toward the hand. The landing points
    // stay fixed in world space for the whole meal, including skipped ticks.
    mesh.rotation.y = feedYaw - root.rotation.y
    if (elapsed < last || lastYaw !== feedYaw || lastX !== root.position.x || lastZ !== root.position.z) {
      lastYaw = feedYaw
      lastX = root.position.x
      lastZ = root.position.z
      const sin = Math.sin(feedYaw), cos = Math.cos(feedYaw)
      for (let i = 0; i < scatter.length; i++) {
        const x = scatter[i]![0], z = scatter[i]![1]
        const wx = root.position.x + root.scale.x * (x*cos + z*sin)
        const wz = root.position.z + root.scale.z * (z*cos - x*sin)
        floor[i] = (surface(wx,wz) - root.position.y) / root.scale.y
      }
    }
    last = elapsed
    let count = 0
    for (let i = 0; i < scatter.length; i++) {
      const t = elapsed - .025 * ((i*7)%10)
      const bite = biteStart + biteInterval * Math.floor(i/2)
      const eaten = smoothstep(elapsed, bite-.09, bite+.04)
      if (t < 0 || eaten >= 1) continue
      const x = scatter[i]![0], z = scatter[i]![1]
      const duration = .55 + .016*(i%4)
      const flight = Math.min(1,t/duration)
      const land = t - duration
      const hop = Math.max(0,4.2 * land * (.14-land))
      const skip = Math.max(0,4.2 * (land-.14) * (.215-land))
      const roll = smoothstep(land,0,.215)
      const radius = (.011 + .0015*(i%3)) * (1-eaten)
      // Ballistic arc from the hand, two damped bounces and a short roll.
      const height = (1-flight) * (.86 + 4.2*duration*duration*flight)
      const across = lerp(.135,x*(.81+.19*roll),flight)
      chip.position.set(
        eaten ? lerp(across,biteX(bite),eaten) : across,
        floor[i]! + .61*radius + height + hop + skip,
        lerp(lerp(.79,z+.029*(1-roll),flight),.249,eaten),
      )
      chip.rotation.set((1-flight)*7+i%2*hop*45,i*2.4+roll,0)
      chip.scale.set(radius,.72*radius,1.14*radius)
      chip.updateMatrix()
      mesh.setMatrixAt(count,chip.matrix)
      mesh.setColorAt(count,palette[i%palette.length]!)
      count++
    }
    mesh.count = count
    mesh.visible = count > 0
    if (count) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor!.needsUpdate = true
    }
  }

  function dispose() {
    root.remove(mesh)
    mesh.dispose()
    geometry.dispose()
    mesh.material.dispose()
  }
  return {mesh,update,dispose}
}
