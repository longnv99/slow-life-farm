import {
  BufferGeometry,
  CylinderGeometry,
  DynamicDrawUsage,
  Float32BufferAttribute,
  Group,
  InstancedMesh,
  Line,
  LineBasicMaterial,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  RingGeometry,
  SphereGeometry,
  TorusGeometry,
  Vector3,
  Vector4,
} from 'three'
import { along, arc, clearCast, fishingSpot, flightTime, openWater } from '../fishing/cast'
import type { Fishing } from '../fishing/fishing'
import { rod } from '../fishing/config'
import type { Pose } from '../world/navigation'
import type { RodMotion } from './fishingRig'

export function tackle() {
  const effects = new Group()
  const grip = new Group(),
    bob = new Group()
  effects.add(bob)
  const brass = '#e6b468',
    charcoal = '#263638',
    cork = '#c69157',
    jade = '#38615a'
  const up = new Vector3(0, 1, 0)
  function part(parent: Group, geometry: BufferGeometry, color: string, x = 0, y = 0, z = 0) {
    const mesh = new Mesh(
      geometry,
      new MeshStandardMaterial({
        color,
        roughness: color === brass ? 0.26 : 0.58,
        metalness: color === brass ? 0.45 : 0.04,
      }),
    )
    parent.add(mesh)
    mesh.position.set(x, y, z)
    return mesh
  }
  function gripPiece(y: number, radius: number, length: number, color: string, x = 0, z = 0) {
    return part(grip, new CylinderGeometry(radius, radius, length, 20), color, x, y, z)
  }
  gripPiece(0, 0.017, 0.48, cork)
  for (const y of [-0.16, 0.09, 0.22]) gripPiece(y, 0.019, 0.018, charcoal)
  for (const y of [-0.14, 0.075, 0.205, 0.237]) gripPiece(y, 0.019, 0.006, brass)
  // Single spinning reel below the blank. The crank rotates around its
  // axle. The knob is a free-spinning grip so its axis stays fixed.
  const reelSeat = new Group(),
    crank = new Group(),
    knob = new Group()
  grip.add(reelSeat)
  reelSeat.position.set(0, 0.102, 0)
  reelSeat.rotation.y = 0.15
  const stem = part(reelSeat, new CylinderGeometry(0.009, 0.01, 0.072, 12), charcoal, 0, 0, -0.038)
  stem.rotation.x = Math.PI / 2
  part(reelSeat, new CylinderGeometry(0.033, 0.029, 0.082, 20), jade, 0, 0.008, -0.089)
  for (const y of [-0.03, 0.045])
    part(reelSeat, new CylinderGeometry(0.035, 0.035, 0.01, 20), brass, 0, y, -0.089)
  const radius = .041
  const bail = part(reelSeat, new TorusGeometry(radius, .0023, 6, 24, Math.PI), brass, 0, .022, -.089)
  bail.scale.x = .78
  reelSeat.add(crank)
  crank.position.set(0, -0.022, -0.098)
  function axle(x: number, y: number, radius: number, length: number, color: string) {
    const mesh = part(crank, new CylinderGeometry(radius, radius, length, 14), color, x, y)
    mesh.rotation.z = Math.PI / 2
  }
  axle(-0.045, 0, 0.01, 0.102, charcoal)
  part(crank, new CylinderGeometry(0.006, 0.008, 0.06, 12), charcoal, -0.091, -0.027)
  axle(-0.107, -0.055, 0.007, 0.042, brass)
  crank.add(knob)
  knob.position.set(-0.169, -0.055, 0)
  knob.rotation.z = -Math.PI / 2
  part(knob, new CylinderGeometry(0.017, 0.017, 0.09, 20), cork)
  const sections = Array.from({ length: 18 }, (_, i) =>
    part(
      grip,
      new CylinderGeometry(0.015 - (i + 1) * 0.00059, 0.015 - i * 0.00059, 1, 9),
      i % 5 === 2 ? jade : charcoal,
    ),
  )
  const eyes = Array.from({ length: 4 }, () => part(grip, new TorusGeometry(0.021, 0.004, 6, 12), brass))
  const thread = new BufferGeometry()
  // Bail, four guides (the last is the tip) and 32 free spans.
  const points = new Float32BufferAttribute(new Float32Array(3 * 37), 3)
  thread.setAttribute('position', points.setUsage(DynamicDrawUsage))
  const line = new Line(thread, new LineBasicMaterial({ color: '#fff6c9', opacity: 0.78, transparent: true }))
  line.frustumCulled = false
  effects.add(line)
  part(bob, new SphereGeometry(0.069, 16, 12), '#fff6dc', 0, 0.022)
  part(bob, new SphereGeometry(0.071, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#ff4618', 0, 0.034)
  part(bob, new CylinderGeometry(0.014, 0.014, 0.14), charcoal, 0, 0.137)
  part(bob, new CylinderGeometry(0.021, 0.021, 0.081), '#ff7434', 0, 0.206)
  const marker = new Mesh(
    new RingGeometry(0.85, 1, 56),
    new MeshBasicMaterial({ transparent: true, opacity: 0.92 }),
  )
  marker.rotation.x = -Math.PI / 2
  effects.add(marker)
  const drops = new InstancedMesh(
    new SphereGeometry(1, 6, 5),
    new MeshBasicMaterial({ color: '#e6ffff' }),
    24,
  )
  const dots = new InstancedMesh(new SphereGeometry(1, 6, 5), marker.material, 22)
  dots.instanceMatrix.setUsage(DynamicDrawUsage)
  drops.instanceMatrix.setUsage(DynamicDrawUsage)
  drops.frustumCulled = dots.frustumCulled = false
  effects.add(drops, dots)
  const matrix = new Object3D()
  const ripple = new Vector4(),
    wake = new Vector4()
  const tip = new Vector3(),
    end = new Vector3(),
    dir = new Vector3()
  const start = new Vector3(),
    delta = new Vector3()
  let lastSplash = -Infinity
  let previous: Fishing['phase'] = 'Idle'

  function update(p: Pose, f: Fishing, slot: number, time: number, motion: RodMotion, steady: boolean) {
    const state = f.phase,
      charging = state === 'Charging',
      reeling = state === 'Reeling'
    const entered = previous !== state
    previous = state
    const waiting = state === 'Waiting',
      bite = state === 'Bite'
    const flying = state === 'Casting'
    ripple.w = wake.w = 0
    if (flying || state === 'Idle') lastSplash = -Infinity
    effects.visible = slot === 5 && state !== 'Caught'
    const cast = state === 'Idle' ? rod.max : f.cast
    const flight = Math.min(1, f.elapsed / flightTime(cast))
    const pull = Math.min(1, motion.load)
    if (!grip.visible && !effects.visible) return
    crank.rotation.x = motion.turn
    bail.rotation.y = motion.turn * 3.6
    knob.rotation.set(-motion.turn, 0, -Math.PI / 2, 'XYZ')
    tip.set(0, 0.23, 0)
    const bend = motion.bend
    for (let i = 0; i < sections.length; i++) {
      const t = (i + 1) / sections.length
      const angle = t * t * bend
      dir.set(reeling ? .17 * t * t * f.side * pull : 0, Math.cos(angle), -Math.sin(angle)).normalize()
      const section = sections[i]!
      section.position.copy(tip).addScaledVector(dir, 0.059)
      section.scale.y = 0.12
      section.quaternion.setFromUnitVectors(up, dir)
      tip.addScaledVector(dir, 0.118)
      if (i % 5 === 2) {
        const eye = eyes[(i - 2) / 5]!
        eye.position.copy(tip)
        eye.position.y += dir.z * .022
        eye.position.z -= dir.y * .022
        eye.quaternion.copy(section.quaternion)
        eye.rotateX(Math.PI / 2)
        eye.scale.setScalar(1 - t * .37)
      }
    }
    marker.visible = fishingSpot(p) && (charging || state === 'Idle')
    dots.visible = marker.visible
    if (marker.visible) {
      const target = along(p, cast)
      marker.position.set(target.x, 0.034, target.z)
      marker.scale.setScalar(0.19 + cast * 0.026)
      marker.material.color.set(clearCast(p, cast) ? '#ffedaa' : '#ff8359')
      for (let i = 0; i < dots.count; i++) {
        const q = arc(p, cast, (i + 1) / (dots.count + 1))
        matrix.position.set(q.x, q.y, q.z)
        matrix.scale.setScalar(0.016 + i * cast * 0.000125)
        matrix.updateMatrix()
        dots.setMatrixAt(i, matrix.matrix)
      }
      dots.instanceMatrix.needsUpdate = true
    }
    bob.visible = flying || waiting || bite || reeling
    // A short cast can start before the previous tool has finished lowering.
    line.visible = bob.visible && grip.visible
    drops.visible = false
    if (!bob.visible) return
    const nibble = waiting && f.wait - f.elapsed < 1.4
    const wave = steady ? 0 : Math.sin(time * 3.8) * 0.019 + Math.sin(time * 6.3) * 0.01
    const dip = bite ? Math.min(1, f.elapsed * 10) * (.188 + (steady ? 0 : .034 * Math.sin(time * 14)))
      : reeling ? .065 * pull + .06 * f.surge : nibble ? .05 * Math.sin(time * 21) : 0
    const reach = 1.75 + ((f.cast - 1.75) * f.distance) / f.cast
    const q = along(f.origin, reach, reeling ? f.side : 0)
    const point = openWater(q) ? q : along(f.origin, Math.max(rod.min, reach))
    const pos = flying ? arc(f.origin, cast, flight) : { ...point, y: wave - dip }
    bob.position.set(pos.x, pos.y, pos.z)
    const size = Math.max(1, reach * .105)
    bob.scale.setScalar(flying ? 1 + (size - 1) * flight : size)
    if (bite) bob.position.y -= dip * (size - 1)
    bob.rotation.z = (steady ? 0 : Math.sin(time * (nibble ? 24 : 4)) * (nibble ? .38 : .11))
      - (reeling ? f.side * .58 : 0)
    bob.rotation.x = reeling ? .16 + .43 * pull : 0
    grip.updateWorldMatrix(true, false)
    bail.localToWorld(start.set(-.8 * radius, .6 * radius, 0))
    points.setXYZ(0, start.x, start.y, start.z)
    for (let i = 0; i < eyes.length; i++) {
      start.copy(eyes[i]!.position).applyMatrix4(grip.matrixWorld)
      points.setXYZ(i + 1, start.x, start.y, start.z)
    }
    bob.localToWorld(end.set(0, .073, 0))
    delta.subVectors(end, start)
    // Near the eye the view model can be compressed for clearance. Limit
    // the slope at the float so the last span stays above the surface.
    const sag = (1 - pull) ** 2 * Math.min(.43, delta.length() * .024, Math.abs(delta.y) * .21)
    for (let i = 0; i <= 32; i++) {
      const t = i / 32
      points.setXYZ(
        i + 4,
        start.x + t * delta.x,
        start.y + t * delta.y - sag * 4 * t * (1 - t),
        start.z + t * delta.z,
      )
    }
    points.needsUpdate = true
    if (flying || !openWater(pos)) return
    const splash = reeling ? f.surge > 0.23 : bite || (waiting && entered)
    if (splash && (entered || time - lastSplash >= .64)) {
      lastSplash = time
      ripple.set(pos.x, pos.z, 0, 1)
    }
    const age = time - lastSplash
    ripple.z = Number.isFinite(age) ? age : 0
    ripple.w = age < 1.9 ? 1 : 0
    wake.set(pos.x, pos.z, reeling ? f.side : 0, reeling ? 2 + f.surge : bite ? 1.9 : nibble ? 1.4 : 1)
    drops.visible = age < 0.59
    if (drops.visible) {
      drops.count = 0
      for (let i = 0; i < (steady ? 8 : 24); i++) {
        const r = (0.65 + (i % 6) * 0.19) * age
        const h = age * (1.45 + (i % 5) * 0.36 - 4.905 * age)
        if (h < 0) continue
        matrix.position.set(ripple.x + r * Math.sin(i * 2.4), h, ripple.y + r * Math.cos(i * 2.4))
        matrix.scale.set(0.021, 0.038, 0.021)
        matrix.updateMatrix()
        drops.setMatrixAt(drops.count++, matrix.matrix)
      }
      drops.instanceMatrix.needsUpdate = true
    }
  }
  return { effects, grip, reelSeat, bail, crank, knob, update, ripple, wake, bob, eyes, points }
}
