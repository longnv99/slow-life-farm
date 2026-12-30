import {
  BufferAttribute, Group, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, type Texture, Vector3,
} from 'three'
import { pulse, tau } from '../animalMotion'
import { body } from './body'
import { collar, face } from './face'

export type CatPose = 'idle' | 'walk' | 'run' | 'sit' | 'curl' | 'sleep' | 'jump' | 'rub' | 'eat' | 'snuggle'
const { lerp, damp } = MathUtils
const up = new Vector3(0, 1, 0)

function cubic(t: number, a: number, b: number, c: number, d: number) {
  const v = 1 - t
  return v * v * v * a + 3 * t * v * (v * b + t * c) + t * t * t * d
}

// Soft contact only. Use vertex alpha so even the closest view needs
// neither a shadow map nor a separate texture.
function contact(root: Group) {
  const plane = new PlaneGeometry(1, 1, 10, 10)
  const pos = plane.getAttribute('position')
  const color = new BufferAttribute(new Float32Array(pos.count * 4), 4)
  for (let i = 0; i < pos.count; i++) {
    const edge = Math.max(0, 1 - 4 * (pos.getX(i) ** 2 + pos.getY(i) ** 2))
    color.setXYZW(i, .019, .007, .006, edge * edge)
  }
  plane.setAttribute('color', color)
  const shadow = new Mesh(plane, new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = .006
  root.add(shadow)
  return shadow
}

export function createCatModel(buffer: ArrayBuffer, coat: Texture) {
  const root = new Group()
  root.name = 'Calico Cat'
  const features = face(root)
  const { skull, eyes, ears, head } = features
  const { band, bell, strap } = collar(root)
  const { skin, material, spine, tail, legs, ranges } = body(root, buffer, coat, features)
  const shadow = contact(root)
  const delta = new Vector3()
  const axis = new Vector3()
  const turn = new Quaternion()
  let sit = 0, curl = 0, sleep = 0, rub = 0, eat = 0, walk = 0, run = 0, phase = 0
  let lastPose: CatPose | undefined, lastLod = -1
  let resting = 0
  function update(pose: CatPose, seconds: number, dt: number, lod: 0 | 1 | 2, jumpProgress = 0, speed = 0) {
    if (lastLod !== lod) {
      const range = ranges[lod]!
      skin.geometry.setDrawRange(range[0]!, range[1]!)
      shadow.visible = lod !== 2
      lastLod = lod
    }
    const first = !lastPose
    const lying = pose === 'curl' || pose === 'sleep' || pose === 'snuggle'
    const moving = pose === 'walk' || pose === 'run'
    const jumping = pose === 'jump'
    const fast = moving || jumping
    const blend = first ? 5 : dt
    if (pose === 'rub' && lastPose !== 'rub') resting = sit
    lastPose = pose
    sit = damp(sit, pose === 'rub' ? resting : +(pose === 'sit' || lying), fast ? 17 : 4.4, blend)
    curl = damp(curl, +lying, fast ? 18 : 3.35, blend)
    sleep = damp(sleep, +(pose === 'sleep' || pose === 'snuggle'), fast ? 13 : 2.3, blend)
    rub = damp(rub, +(pose === 'rub' || pose === 'snuggle'), 7, blend)
    eat = damp(eat, +(pose === 'eat'), 6, blend)
    walk = damp(walk, +moving, 16, blend)
    run = damp(run, +(pose === 'run'), 8, blend)

    const t = seconds
    const breath = Math.sin(3.16 * t + .22 * Math.sin(.78 * t))
    const stroke = rub * Math.sin(6.2 * t)
    const stride = .365 + .405 * run
    phase = (phase + dt * (speed || .65 + 1.37 * run) / stride * walk) % 1
    const bounce = Math.cos(phase * tau * 2) * walk
    const sway = .011 * Math.sin(phase * tau) * walk
    const flight = jumping ? Math.max(0, Math.sin(Math.PI * (jumpProgress - .15) / .7)) : 0
    const crouch = jumping ? Math.max(0, Math.sin(Math.PI * (jumpProgress < .5 ? jumpProgress : 1 - jumpProgress) / .23)) : 0
    const leap = jumping ? Math.sin(tau * jumpProgress) : 0
    const lift = breath * .002 - .068 * crouch - (.008 + run * .009) * bounce
    for (let i = 0; i < spine.length; i++) {
      const u = i / (spine.length - 1)
      const z = (u - .5) * .2752
      const { point, bone } = spine[i]!
      const height = .213 - eat * .027 + lift - z * (.047 + eat * .26 - leap * .58) + .014 * run * Math.sin(u * Math.PI)
      point.set(
        lerp(sway * (1 - 2 * u), cubic(u, .046, -.119, -.115, .019), curl),
        lerp(lerp(height, .071 + .181 * u + lift, sit), .072 + .003 * breath + .011 * Math.sin(u * Math.PI), curl),
        lerp(lerp(z, -.119 + .196 * u, sit), cubic(u, -.095, -.15, .108, .083), curl),
      )
      bone.scale.set(1 + .023 * breath + .26 * curl, 1 + .025 * breath + .29 * curl, 1)
    }
    // A continuous bend from rump to shoulders. Yaw before pitch keeps
    // the top of the spine upright even through a half turn.
    for (let i = 0; i < spine.length; i++) {
      const prev = spine[Math.max(i-1, 0)]!.point
      const next = spine[Math.min(i+1, spine.length-1)]!.point
      delta.subVectors(next, prev).normalize()
      spine[i]!.bone.rotation.set(-Math.asin(MathUtils.clamp(delta.y, -1, 1)), Math.atan2(delta.x, delta.z), 0, 'YXZ')
    }
    const chest = spine[7]!.point
    const hind = spine[1]!.point
    const rump = spine[0]!
    const wag = Math.sin(2.39 * t + .4 * Math.sin(t)) * (.096 - .07 * sit)
    const flick = pulse(t + .71, 5.38, .7) - .4 * pulse(t, 4.07, .41)
    const reach = Math.max(run, flight)
    const base = delta.set(0, .039, -.045).applyQuaternion(rump.bone.quaternion).add(rump.point)
    for (let i = 0; i < tail.length; i++) {
      const u = i / (tail.length - 1), tip = u ** 4
      const { point, bone } = tail[i]!
      point.set(
        lerp(lerp(base.x + u * wag + .05 * tip * flick, cubic(u, base.x, .15, .167, .066), sit),
          cubic(u, base.x, .152, .149, .11), curl),
        lerp(lerp(cubic(u, base.y, base.y + .048, .467, .423), base.y - u * .08, reach),
          cubic(u, base.y, .046, .018, .031) + .032 * Math.sin(u * Math.PI) * curl, sit) + .017 * flick * tip,
        lerp(lerp(cubic(u, base.z, -.32, -.294, -.215), base.z - .28 * u, reach),
          lerp(cubic(u, base.z, -.186, .096, .117), cubic(u, base.z, -.106, -.013, .047), curl), sit),
      )
      point.y = Math.max(.024 + .005 * curl, point.y)
      bone.scale.set(1 + .36 * curl, 1 + .36 * curl, 1)
    }
    // Parallel transport the tail frame. Rotating directly from yaw
    // makes a sharp twist where the tip passes through vertical.
    axis.set(0,0,1)
    for (let i = 0; i < tail.length; i++) {
      const prev = tail[Math.max(i-1, 0)]!.point
      const next = tail[Math.min(i+1, tail.length-1)]!.point
      delta.subVectors(prev, next).normalize()
      const q = tail[i]!.bone.quaternion
      q.setFromUnitVectors(axis, delta)
      if (i) q.multiply(turn)
      turn.copy(q)
      axis.copy(delta)
    }

    const idle = (1 - walk) * (1 - curl) * (1 - eat)
    const look = idle * Math.sin(t * 1.26) * Math.cos(t * .62)
    const nibble = Math.sin(12 * t)
    skull.position.set(
      lerp(sway + .013 * look + .017 * stroke, .072 + .009 * stroke, curl),
      lerp(.286 + .044 * sit + lift * .66 + .06 * leap - eat * (.195 + .004 * nibble),
        .139 - .062 * sleep + .003 * breath, curl) + .01 * rub + .006 * stroke,
      lerp(.194 - .094 * sit + .017 * walk + .033 * eat, .084, curl),
    )
    skull.rotation.set(
      lerp(-.10 - .28 * idle - .07 * look - .03 * bounce + 1.09 * eat - .08 * leap,
        -.37 + .125 * sleep, curl) - .13 * rub,
      .44 * look + 1.87 * curl + .19 * stroke,
      .15 * look + .2 * stroke + .25 * curl,
      'YXZ',
    )
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1
      const tick = pulse(t + i * 2.19, 5.31 + i * .5, .26)
      ears[i]!.rotation.set(-.16 - tick * .17 - .13 * run - .28 * rub + .25 * curl, side * (.31 + tick * .6),
        -side * (.104 + tick * .28 + .12 * rub))
      const closed = Math.max(pulse(t, 4.21, .235), pulse(t + .33, 9.82, .31), sleep, rub * .94)
      const { blink, lid } = eyes[i]!
      lid.position.z = -.017 * (1 - closed)
      blink.scale.y = Math.max(.008, 1 - closed)
      blink.position.z = -.012 * Math.max(0, (closed - .7) / .3)
    }

    delta.subVectors(skull.position, chest).normalize()
    band.position.copy(chest).lerp(skull.position, .43)
    band.position.y -= .01 * (1 - curl) - .005 * curl
    band.scale.set(1.03 - .08 * curl, 1, 1.08 - .13 * curl)
    band.quaternion.setFromUnitVectors(up, delta)
    bell.position.set(0, 0, .063).applyQuaternion(band.quaternion).add(band.position)
    bell.position.lerp(delta.set(.073, .077, .015), curl)
    strap.position.set(0, 0, .058).applyQuaternion(band.quaternion).add(band.position)
    strap.position.lerp(delta.set(.024, .093, .028), curl)
    delta.subVectors(bell.position, strap.position)
    strap.scale.set(.61, delta.length(), .7)
    strap.quaternion.setFromUnitVectors(up, delta.normalize())
    bell.rotation.set(-.29 - .13 * bounce - .18 * leap, 1.71 * curl, .11 * look + .21 * walk * Math.sin(phase * tau) + .23 * curl)

    for (const leg of legs) {
      const { front, side, hip, elbow, paw } = leg
      const contact = .62 - .26 * run
      const step = (phase + (side > 0 ? .5 : 0) + (front ? .3 + .2 * run : 0)) % 1
      const swing = Math.max(0, (step - contact) / (1 - contact))
      const rise = Math.sin(Math.PI * swing) ** 2 * walk
      const stepZ = (swing ? contact * (-.5 * Math.cos(Math.PI * swing)) : contact * .5 - step) * stride * walk
      hip.copy(front ? chest : hind)
      hip.x += side * .044 * (1 - curl)
      hip.y -= .024 * (1 - sit)
      hip.z -= side * .033 * curl
      if (!front) {
        hip.x += .014 * side * sit
        hip.z += .018 * sit
        hip.lerp(delta.set(.015 + .015 * side, .082, -.065 + .047 * side), curl)
      }
      const z = (front ? .119 : -.097 + .124 * sit) + stepZ
      paw.position.set(
        lerp(side * (front ? .042 : .056), front ? .091 : .069, curl),
        .014 + (.042 + .028 * run) * rise + flight * (front ? .054 : .037) + .004 * curl,
        lerp(z + (front ? .087 : -.094) * flight, front ? .085 - .019 * side : -.02 + .022 * side, curl),
      )
      paw.scale.setScalar(1.04 + .33 * curl)
      paw.rotation.set(.46 * rise - .33 * flight, 1.64 * curl + side * .076, 0)
      elbow.copy(hip).lerp(paw.position, .54)
      elbow.z += (front ? -.026 : -.038) * (1 - curl) * (1 + rise)
      elbow.x += (front ? -.011 : .033) * curl
      if (!front) elbow.lerp(delta.set(.035, .048, -.051 + .03 * side), curl)
      elbow.y = Math.max(.039, elbow.y + .016 * rise)
      if (!front) {
        elbow.z -= sit * (1 - curl) * .024
        elbow.y = lerp(elbow.y, .033, sit * (1 - curl))
        hip.y += sit * (1 - curl) * .019
      }
      leg.bend(curl, sit)
    }
    shadow.material.opacity = .49 + .18 * sit - .45 * flight
    shadow.scale.set(.42 + .28 * curl, .73 - .08 * sit + .09 * curl, 1)
  }
  function dispose() {
    skin.geometry.dispose()
    skin.skeleton.dispose()
    material.map?.dispose()
    material.dispose()
    shadow.geometry.dispose()
    shadow.material.dispose()
  }
  return { root, head, update, dispose }
}
