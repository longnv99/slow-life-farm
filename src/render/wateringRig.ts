import { DynamicDrawUsage, IcosahedronGeometry, InstancedMesh, MeshStandardMaterial, Object3D, Vector3 } from 'three'
import type { FarmSession } from '../farm/session'
import { bodies, land, type Body } from '../world/layout'

// The centre of the wooden grip and the last ring of the brass rose in
// the modelling frame. Both the mesh and outlet use this same change of basis.
export const handleAngle = Math.atan2(94, 74)
export const gripY = 0.184,
  gripZ = -0.192
export const roseY = 142,
  roseZ = -539
const pitchAxis = new Vector3(1, 0, 0)
const smooth = (x: number) => {
  const t = Math.min(1, Math.max(0, x))
  return t * t * (3 - 2 * t)
}

export class Pour {
  target: Body | undefined
  tilt = 0
  lift = 0
  private seen: FarmSession['effect']
  private elapsed = 1
  private resume = 0
  frame(effect: FarmSession['effect'], age: number, equipped: boolean, lower: number, dt: number) {
    if (effect !== this.seen && effect?.action === 'water' && age < 0.55 && equipped && lower < 0.15) {
      this.seen = effect
      this.resume = this.tilt
      this.target = bodies.find((b) => b.kind === 'plot' && b.id === effect.id)
      this.elapsed = age
    }
    if (!effect && equipped) {
      this.target = undefined
      const easeOut = Math.max(0, 1 - dt * 16)
      this.lift *= easeOut
      this.tilt *= easeOut
      return
    }
    this.elapsed = effect && effect === this.seen && equipped ? age :
      lower > 0 && lower < 1 ? this.elapsed + dt : 1
    const t = this.elapsed
    this.lift = Math.max(this.resume,smooth(t / 0.205)) * (1 - smooth((t - 0.715) / 0.235)) * (1 - smooth(lower))
    this.tilt = Math.max(this.resume,smooth((t - 0.085) / 0.225)) * (1 - smooth((t - 0.615) / 0.2)) * (1 - smooth(lower))
    if (t >= 0.95) this.target = undefined
  }
}

// A small pool of ballistic samples. New water uses the live world-space
// outlet. Once emitted, each sample keeps its own velocity and target.
const g = 9.81
const surface = land.level + 0.15
const strands = 7
const samples = 100
const up = new Vector3(0, 1, 0)
function parcel() {
  return { start: new Vector3(), velocity: new Vector3(), age: 0, duration: 0, width: 0, id: '' }
}
export function wateringRig(can: Object3D) {
  const outlet = new Object3D()
  outlet.position.set(0, roseY / 1000 - gripY, roseZ / 1000 - gripZ).applyAxisAngle(pitchAxis, handleAngle)
  outlet.rotation.x = handleAngle + Math.PI / 4
  can.add(outlet)
  const stream = new InstancedMesh(
    new IcosahedronGeometry(1, 1),
    new MeshStandardMaterial({
      color: '#99daef',
      emissive: '#294351',
      transparent: true,
      opacity: 0.79,
      roughness: 0.16,
      depthWrite: false,
    }),
    strands * samples,
  )
  stream.instanceMatrix.setUsage(DynamicDrawUsage)
  stream.frustumCulled = false
  stream.visible = false
  stream.count = 0
  const rows = Array.from({ length: strands }, () => Array.from({ length: samples }, parcel))
  const segment = new Object3D(),
    direction = new Vector3(),
    previous = new Vector3(),
    point = new Vector3()
  const start = new Vector3(),
    end = new Vector3(),
    normal = new Vector3()
  let index = 0,
    flow = 0,
    elapsed = 0
  function reset() {
    for (const row of rows) for (const p of row) p.duration = 0
    stream.count = index = flow = elapsed = 0
    stream.visible = false
  }
  let hit = ''
  function update(target: Body | undefined, dt: number) {
    hit = ''
    if (dt <= 0) return
    if (!target && !stream.visible) {
      flow = 0
      return
    }
    dt = Math.min(dt, 1 / 12)
    elapsed += dt
    stream.count = 0
    outlet.updateWorldMatrix(true, false)
    start.setFromMatrixPosition(outlet.matrixWorld)
    normal.set(0, 0, -1).transformDirection(outlet.matrixWorld)
    // Let the level rose drain progressively as the can tips forward.
    flow = target ? smooth(-normal.y / 0.123) : 0
    if (target) end.set(target.x, surface, target.z)
    index = (index + 1) % samples
    for (let i = 0; i < strands; i++) {
      const row = rows[i]!
      const head = row[index]!
      head.duration = 0
      const angle = ((i - 1) * Math.PI) / 3
      const x = i ? Math.cos(angle) : 0,
        y = i ? Math.sin(angle) : 0
      if (target && flow > 0 && start.y > surface + 0.03) {
        head.id = target.id
        head.start.set(0.022 * x, 0.022 * y, 0).applyMatrix4(outlet.matrixWorld)
        head.width = (i ? 0.0055 : 0.007) * Math.sqrt(flow)
        head.age = 0
        const vy = Math.min(0, normal.y) * 2.4
        head.duration = (vy + Math.sqrt(vy * vy + 2 * g * (head.start.y - surface))) / g
        const spread = 0.1 + 0.008 * Math.sin(16 * elapsed + i)
        head.velocity.set(
          (end.x + spread * x - head.start.x) / head.duration,
          vy,
          (end.z + spread * y - head.start.z) / head.duration,
        )
      }
      let connected = false
      for (let k = 0; k < samples; k++) {
        const p = row[(index - k + samples) % samples]!
        if (!p.duration) {
          connected = false
          continue
        }
        if (k) p.age += dt
        const t = Math.min(p.age, p.duration)
        point.copy(p.start).addScaledVector(p.velocity, t)
        point.y -= 0.5 * g * t * t
        const radius = p.width * (1 - (0.18 * t) / p.duration)
        if (!connected) previous.copy(point)
        direction.subVectors(point, previous)
        const length = direction.length()
        segment.position.lerpVectors(previous, point, 0.5)
        if (length > 1e-6) segment.quaternion.setFromUnitVectors(up, direction.divideScalar(length))
        // Break up into short drops near the soil, and avoid drawing
        // stretched bridges if the spout moves quickly between frames.
        const halfLength = Math.min(0.045, 0.6 * length) * (1 - 0.82 * smooth((t / p.duration - 0.44) / 0.48))
        segment.scale.set(radius, halfLength + radius, radius)
        segment.updateMatrix()
        stream.setMatrixAt(stream.count++, segment.matrix)
        previous.copy(point)
        connected = true
        if (p.age >= p.duration) {
          if (!i) hit = p.id
          p.duration = 0
        }
      }
    }
    stream.visible = stream.count > 0
    if (stream.visible) stream.instanceMatrix.needsUpdate = true
  }
  return {
    outlet,
    stream,
    start,
    end,
    normal,
    update,
    reset,
    get hit() { return hit },
    get flow() {
      return flow
    },
  }
}
