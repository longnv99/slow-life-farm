import {
  Color, DynamicDrawUsage, IcosahedronGeometry, InstancedMesh, MathUtils, Matrix4, MeshStandardMaterial, Object3D, Vector3,
  type Group,
} from 'three'
import { groundAt } from '../../world/ground'
import { entry } from '../../world/cabin'
import { biteStart, biteInterval } from '../../companion/voice'

const { lerp, smoothstep } = MathUtils

// Five small mouthfuls, from the cat's right to its left and back to centre.
// One clock drives the jaw, the head's lateral reach and each disappearing pair.
export const biteX = (t: number) => -.046 * Math.cos(Math.PI * (t-biteStart) / (2*biteInterval))
// Landing x/z (cat frame), then across and along the cupped palm (hand frame).
// The front row rolls out first. The thumb occupies the upper inside corner.
const scatter = [
  [-.063,.252,-.026,-.019], [-.048,.282,-.007,-.022], [-.018,.243,.012,-.019],
  [-.009,.276,-.032,-.003], [.051,.251,-.015,-.004], [.071,.283,.003,-.002],
  [.025,.266,.021,-.003], [.034,.299,-.025,.014], [-.031,.267,-.007,.015],
  [-.054,.306,.011,.013],
] as const
const spacing = .022
const flightTime = (i: number) => .425+.012*(i%3)
export const firstDrop = .48, lastDrop = firstDrop + spacing*(scatter.length-1)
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
  const inPalm = new Matrix4()
  const origins = scatter.map(() => new Vector3())
  let spillAt = Infinity
  let last = -1, lastYaw = NaN, lastX = NaN, lastZ = NaN
  root.add(mesh)

  function update(elapsed: number, feedYaw: number, palm?: Object3D) {
    // The root can still be turning toward the hand. The landing points
    // stay fixed in world space for the whole meal, including skipped ticks.
    mesh.rotation.y = feedYaw - root.rotation.y
    if (elapsed < last || lastYaw !== feedYaw || lastX !== root.position.x || lastZ !== root.position.z) {
      last = -1
      spillAt = Infinity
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
    // Wait for the empty hand to finish switching in. Never spawn food on the floor.
    if (last < 0 && (!palm || elapsed > firstDrop)) {
      mesh.visible = false
      return
    }
    if (!palm && last < lastDrop) spillAt = Math.min(elapsed,spillAt)
    // Convert the final wrist pose once. Keep each release point in the
    // fixed feeding frame so free look cannot drag pieces already in flight.
    if (palm && last < lastDrop && last < spillAt) {
      mesh.updateWorldMatrix(true,false)
      palm.updateWorldMatrix(true,false)
      inPalm.copy(mesh.matrixWorld).invert().multiply(palm.matrixWorld)
    }
    let count = 0
    for (let i = 0; i < scatter.length; i++) {
      const bite = biteStart + biteInterval * Math.floor(i/2)
      const eaten = smoothstep(elapsed, bite-.09, bite+.04)
      if (eaten >= 1) continue
      const row = scatter[i]!
      const x = row[0], z = row[1]
      const origin = origins[i]!
      // Losing the hand releases the remaining pieces from their last held positions.
      const release = Math.min(firstDrop+i*spacing, spillAt)
      if (palm && last < release && elapsed-release < .1) {
        const slide = smoothstep(elapsed,release-.14,release)
        origin.set(.009-.025*slide,row[2]*(1-.25*slide),lerp(row[3],-.09,slide)).applyMatrix4(inPalm)
      }
      const t = elapsed-release
      const duration = flightTime(i)
      const radius = (.0075+.0007*(i%3)) * (1-eaten)
      const ground = floor[i]!+.61*radius
      const land = t-duration
      if (land < 0) {
        const flight = Math.max(0,t/duration)
        chip.position.set(lerp(origin.x,x*.81,flight),
          lerp(origin.y,ground,flight)+4.2*duration*duration*flight*(1-flight),
          lerp(origin.z,z+.029,flight))
        chip.rotation.set(flight*7,i*2.4,0)
      } else {
        const hop = Math.max(0,4.2 * land * (.14-land))
        const skip = Math.max(0,4.2 * (land-.14) * (.215-land))
        const roll = smoothstep(land,0,.215)
        chip.position.set(lerp(x*(.81+.19*roll),biteX(bite),eaten),
          ground+hop+skip,lerp(z+.029*(1-roll),.249,eaten))
        chip.rotation.set(7+i%2*hop*45,i*2.4+roll,0)
      }
      chip.scale.set(radius,.72*radius,1.14*radius)
      chip.updateMatrix()
      mesh.setMatrixAt(count,chip.matrix)
      mesh.setColorAt(count,palette[i%palette.length]!)
      count++
    }
    last = elapsed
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
  return {
    mesh,update,dispose,
    // One short scatter covers the whole handful. A tool swap can release it early.
    get landing() { return last < 0 ? undefined : Math.min(firstDrop,spillAt) + flightTime(0) },
  }
}
