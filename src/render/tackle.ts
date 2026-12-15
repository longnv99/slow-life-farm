import {
  BufferGeometry,
  CylinderGeometry,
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
  type Camera,
} from 'three'
import { along, arc, clearCast, fishingSpot, flightTime, openWater } from '../fishing/cast'
import type { Fishing } from '../fishing/fishing'
import { rod } from '../fishing/config'
import type { Pose } from '../world/navigation'

export function tackle() {
  const group = new Group()
  const grip = new Group(),
    bob = new Group()
  group.add(grip, bob)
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
  gripPiece(0, 0.027, 0.48, cork)
  for (const y of [-0.16, 0.09, 0.22]) gripPiece(y, 0.029, 0.018, charcoal)
  for (const y of [-0.14, 0.075, 0.205, 0.237]) gripPiece(y, 0.029, 0.006, brass)
  gripPiece(0.14, 0.038, 0.09, jade, -0.053, 0.026)
  for (const y of [0.095, 0.18]) gripPiece(y, 0.047, 0.011, brass, -0.053, 0.026)
  const crank = gripPiece(0.13, 0.008, 0.11, charcoal, -0.103, 0.026)
  crank.rotation.z = Math.PI / 2
  const knob = gripPiece(0.17, 0.013, 0.04, cork, -0.16, 0.026)
  const palm = part(grip, new SphereGeometry(1, 20, 16), '#c8865c', 0.048, -0.024, 0)
  palm.scale.set(0.062, 0.094, 0.059)
  for (let i = 0; i < 4; i++) {
    const finger = part(grip, new SphereGeometry(1, 16, 12), '#df996a', 0, 0.042 - i * 0.033, 0.024)
    finger.scale.set(0.054 - i * 0.003, 0.019, 0.025)
    finger.rotation.z = -0.19
  }
  const thumb = part(grip, new SphereGeometry(1, 16, 12), '#efaa75', 0.03, 0.015, 0.043)
  thumb.scale.set(0.026, 0.058, 0.023)
  thumb.rotation.z = 0.68
  const cuff = gripPiece(-0.16, 0.084, 0.15, jade, 0.097)
  cuff.rotation.z = 0.42
  const sections = Array.from({ length: 18 }, (_, i) =>
    part(
      group,
      new CylinderGeometry(0.015 - (i + 1) * 0.00059, 0.015 - i * 0.00059, 1, 9),
      i % 5 === 2 ? jade : charcoal,
    ),
  )
  const eyes = Array.from({ length: 4 }, () => part(group, new TorusGeometry(0.021, 0.004, 6, 12), brass))
  const thread = new BufferGeometry()
  const points = new Float32BufferAttribute(new Float32Array(3 * 33), 3)
  thread.setAttribute('position', points)
  const line = new Line(thread, new LineBasicMaterial({ color: '#fff6c9', opacity: 0.78, transparent: true }))
  line.frustumCulled = false
  group.add(line)
  part(bob, new SphereGeometry(0.069, 16, 12), '#fff6dc', 0, 0.022)
  part(bob, new SphereGeometry(0.071, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), '#ff4618', 0, 0.034)
  part(bob, new CylinderGeometry(0.014, 0.014, 0.14), charcoal, 0, 0.137)
  part(bob, new CylinderGeometry(0.021, 0.021, 0.081), '#ff7434', 0, 0.206)
  const marker = new Mesh(
    new RingGeometry(0.85, 1, 56),
    new MeshBasicMaterial({ transparent: true, opacity: 0.92 }),
  )
  marker.rotation.x = -Math.PI / 2
  group.add(marker)
  const drops = new InstancedMesh(
    new SphereGeometry(1, 6, 5),
    new MeshBasicMaterial({ color: '#e6ffff' }),
    24,
  )
  const dots = new InstancedMesh(new SphereGeometry(1, 6, 5), marker.material, 22)
  drops.frustumCulled = dots.frustumCulled = false
  group.add(drops, dots)
  const matrix = new Object3D()
  const ripple = new Vector4(),
    wake = new Vector4()
  const tip = new Vector3(),
    end = new Vector3(),
    dir = new Vector3()
  const start = new Vector3(),
    delta = new Vector3()
  let lastSplash = -1,
    spin = 0

  function update(camera: Camera, p: Pose, f: Fishing, equipped: boolean, time: number, dt: number, breath: number) {
    const state = f.phase,
      charging = state === 'Charging',
      reeling = state === 'Reeling'
    const waiting = state === 'Waiting',
      bite = state === 'Bite'
    const flying = state === 'Casting'
    ripple.w = wake.w = 0
    group.visible = equipped && state !== 'Caught'
    if (!group.visible) return
    const cast = state === 'Idle' ? rod.max : f.cast
    const flight = Math.min(1, f.elapsed / flightTime(cast))
    const pull = reeling ? f.tension / 100 : bite ? 0.4 : 0
    const flick = flying ? Math.exp(-flight * 7) : 0
    grip.position.set(0.39, -0.335 + breath, -0.65).applyQuaternion(camera.quaternion).add(camera.position)
    grip.quaternion.copy(camera.quaternion)
    grip.rotateY(-0.1 + (reeling ? f.side * 0.12 : 0))
    grip.rotateX(-1.35 + (charging ? cast * 0.014 : 0) + flick * 0.53 + pull * 0.32)
    if (reeling && f.winding) spin += dt * 14
    crank.position.z = 0.026 + Math.cos(spin) * 0.023
    knob.position.set(-0.157, 0.13 + Math.sin(spin) * 0.045, crank.position.z)
    tip.set(0, 0.23, 0).applyQuaternion(grip.quaternion).add(grip.position)
    const bend = 0.045 + pull * 0.86 + (reeling ? f.surge * 0.24 : 0) + flick * 0.54
    for (let i = 0; i < sections.length; i++) {
      const t = (i + 1) / sections.length
      dir.set(0, Math.cos(t * t * bend), -Math.sin(t * t * bend)).applyQuaternion(grip.quaternion)
      const section = sections[i]!
      section.position.copy(tip).addScaledVector(dir, 0.059)
      section.scale.y = 0.12
      section.quaternion.setFromUnitVectors(up, dir)
      tip.addScaledVector(dir, 0.118)
      if (i % 5 === 2) {
        const eye = eyes[(i - 2) / 5]!
        eye.position.copy(tip)
        eye.position.y -= 0.018
        eye.quaternion.copy(section.quaternion)
        eye.rotateX(Math.PI / 2)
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
    bob.visible = line.visible = flying || waiting || bite || reeling
    drops.visible = false
    if (!bob.visible) return
    const nibble = waiting && f.wait - f.elapsed < 1.4
    const wave = Math.sin(time * 3.8) * 0.019 + Math.sin(time * 6.3) * 0.01
    const dip = bite ? 0.228 + 0.048 * Math.sin(time * 14) : nibble ? 0.05 * Math.sin(time * 21) : 0
    const reach = 1.75 + ((f.cast - 1.75) * f.distance) / f.cast
    const q = along(f.origin, reach, reeling ? f.side : 0)
    const point = openWater(q) ? q : along(f.origin, Math.max(rod.min, reach))
    const pos = flying ? arc(f.origin, cast, flight) : { ...point, y: wave - dip }
    bob.position.set(pos.x, pos.y, pos.z)
    bob.scale.setScalar(flying || bite ? 1 : Math.max(1, reach * 0.105))
    bob.rotation.z = Math.sin(time * (nibble ? 24 : 4)) * (nibble ? 0.38 : 0.11) + (reeling ? 0.55 : 0)
    start.copy(tip)
    end.copy(bob.position)
    end.y += 0.07
    delta.subVectors(end, start)
    const sag = (reeling ? 1 - pull : 1) * Math.min(1.1, delta.length() * 0.052)
    for (let i = 0; i <= 32; i++) {
      const t = i / 32
      points.setXYZ(
        i,
        start.x + t * delta.x,
        start.y + t * delta.y - sag * 4 * t * (1 - t),
        start.z + t * delta.z,
      )
    }
    points.needsUpdate = true
    if (flying) return
    const splash = reeling ? f.surge > 0.23 : bite || f.elapsed < 0.1
    if (splash && (lastSplash < 0 || time - lastSplash > 0.64 || f.elapsed < dt * 1.1)) {
      lastSplash = time
      ripple.set(pos.x, pos.z, 0, 1)
    }
    const age = time - lastSplash
    ripple.z = age
    ripple.w = age < 1.9 ? 1 : 0
    wake.set(pos.x, pos.z, reeling ? f.side : 0, reeling ? 2 + f.surge : bite ? 1.9 : nibble ? 1.4 : 1)
    drops.visible = age < 0.59
    if (drops.visible) {
      for (let i = 0; i < drops.count; i++) {
        const r = (0.65 + (i % 6) * 0.19) * age
        const h = age * (1.45 + (i % 5) * 0.36 - 4.905 * age)
        matrix.position.set(ripple.x + r * Math.sin(i * 2.4), h, ripple.y + r * Math.cos(i * 2.4))
        matrix.scale.set(0.021, 0.038, 0.021)
        matrix.updateMatrix()
        drops.setMatrixAt(i, matrix.matrix)
      }
      drops.instanceMatrix.needsUpdate = true
    }
  }
  return { group, update, ripple, wake }
}
