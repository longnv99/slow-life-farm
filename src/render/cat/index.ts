import {
  BufferAttribute, Group, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3,
} from 'three'
import { animalMaterial, batchAnimal } from '../animalBatch'
import { pulse, tau } from '../animalMotion'
import { body, legs } from './body'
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

export function createCatModel() {
  const root = new Group()
  root.name = 'black cat'
  // The continuous strips must precede the rigid pieces in the shared skin.
  const { torso, tail, bind } = body(root)
  const { skull, eyes, ears, head } = face(root)
  const { neck, band, bell, strap } = collar(root)
  const feet = legs(root)
  const material = animalMaterial()
  const skin = batchAnimal(root, material)
  bind(skin)
  // batchAnimal packs full detail followed by collapsed rings. At medium
  // distance keep just the adjacent detail-2 strip (whiskers and bell)
  // with the collapsed body, without adding another index buffer.
  const [far, core, full] = skin.userData.ranges as [number, number, number]
  const shadow = contact(root)
  const delta = new Vector3()
  let sit = 0, curl = 0, sleep = 0, rub = 0, eat = 0, walk = 0, run = 0, phase = 0
  let lastPose: CatPose | undefined, lastLod = -1
  let resting = 0
  function update(pose: CatPose, seconds: number, dt: number, lod: 0 | 1 | 2, jumpProgress = 0, speed = 0) {
    if (lastLod !== lod) {
      skin.geometry.setDrawRange(lod === 2 ? full : lod === 1 ? core : 0,
        lod === 2 ? far : lod === 1 ? far + full - core : full)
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
    for (const { u, z, point, bone } of torso.rows) {
      const hump = Math.sin(u * Math.PI)
      const height = .194 - eat * .026 + lift - z * (.047 + eat * .26 - leap * .58) + .014 * run * hump
      point.set(
        lerp(sway * (1 - 2 * u), cubic(u, .126, -.061, -.157, .018), curl),
        lerp(lerp(height, .067 + .183 * u + lift, sit), .094 + .003 * breath + .011 * hump, curl),
        lerp(lerp(z, -.137 + .224 * u, sit), cubic(u, -.072, -.211, .145, .098), curl),
      )
      bone.scale.set(1 + .023 * breath + .5 * curl, 1 + .025 * breath + .21 * curl, 1)
    }
    torso.orient()
    const chest = torso.rows[19]!.point
    const hind = torso.rows[6]!.point
    // Counterbalance the hips during a stride. As the haunches settle,
    // the tail comes around the paws and the tip still flicks in dreams.
    const wag = Math.sin(2.39 * t + .4 * Math.sin(t)) * (.11 - .07 * sit)
    const flick = pulse(t + .71, 5.38, .7) - .4 * pulse(t, 4.07, .41)
    const reach = Math.max(run, flight)
    for (const { u, point, bone } of tail.rows) {
      const tip = u ** 4
      const base = torso.rows[2]!.point
      point.set(
        lerp(lerp(.015 + u * wag + .057 * tip * flick, cubic(u, 0, .17, .215, .069), sit),
          cubic(u, .069, .163, .184, .137), curl),
        lerp(lerp(cubic(u, base.y, base.y + .055, .51, .425), .22 - u * .073, reach),
          cubic(u, base.y, .035, .019, .032) + .012 * Math.sin(u * Math.PI) * curl, sit) + .017 * flick * tip,
        lerp(lerp(cubic(u, base.z, -.347, -.287, -.189), base.z - .336 * u, reach),
          lerp(cubic(u, -.098, -.247, .09, .119), cubic(u, -.081, -.176, -.015, .046), curl), sit),
      )
      point.y = Math.max(.028, point.y)
      bone.scale.set(1 + .31 * curl, 1 + .31 * curl, 1)
    }
    tail.orient()

    const idle = (1 - walk) * (1 - curl) * (1 - eat)
    const look = idle * Math.sin(t * 1.26) * Math.cos(t * .62)
    const nibble = Math.sin(12 * t)
    skull.position.set(
      lerp(sway + .013 * look + .017 * stroke, .076, curl),
      lerp(.265 + .049 * sit + lift * .66 + .06 * leap - eat * (.164 + .004 * nibble),
        .136 - .046 * sleep + .003 * breath, curl) + .01 * rub + .006 * stroke,
      lerp(.18 - .084 * sit + .017 * walk + .033 * eat, .084, curl),
    )
    skull.rotation.set(
      lerp(-.16 - .30 * idle - .07 * look - .03 * bounce + 1.09 * eat - .08 * leap,
        -.45 + .155 * sleep, curl) - .13 * rub,
      .44 * look + 1.71 * curl + .19 * stroke,
      .15 * look + .2 * stroke + .18 * curl,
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

    neck.position.copy(chest)
    delta.subVectors(skull.position, chest)
    const length = delta.length()
    neck.scale.y = length / .119
    neck.quaternion.setFromUnitVectors(up, delta.normalize())
    band.position.copy(chest).lerp(skull.position, .5)
    band.quaternion.copy(neck.quaternion)
    bell.position.set(0, 0, .063).applyQuaternion(band.quaternion).add(band.position)
    bell.position.lerp(delta.set(.125, .116, .001), curl)
    strap.position.set(0, 0, .058).applyQuaternion(band.quaternion).add(band.position)
    strap.position.lerp(delta.set(.029, .137, .043), curl)
    delta.subVectors(bell.position, strap.position)
    strap.scale.y = delta.length()
    strap.quaternion.setFromUnitVectors(up, delta.normalize())
    bell.rotation.set(-.29 - .13 * bounce - .18 * leap, 1.71 * curl, .11 * look + .21 * walk * Math.sin(phase * tau) + .23 * curl)

    for (const leg of feet) {
      const { front, side, hip, elbow, paw } = leg
      const contact = .62 - .26 * run
      const step = (phase + (side > 0 ? .5 : 0) + (front ? .3 + .2 * run : 0)) % 1
      const swing = Math.max(0, (step - contact) / (1 - contact))
      const rise = Math.sin(Math.PI * swing) ** 2 * walk
      const stepZ = (swing ? contact * (-.5 * Math.cos(Math.PI * swing)) : contact * .5 - step) * stride * walk
      hip.copy(front ? chest : hind)
      hip.x += side * (front ? .039 : .035) * (1 - curl)
      hip.z += side * .025 * curl
      if (!front) hip.lerp(delta.set(.048 - .025 * side, .094, -.091), curl)
      const z = (front ? .108 : -.133 + .119 * sit) + stepZ
      paw.position.set(
        lerp(side * (front ? .042 : .056), front ? .122 : .09, curl),
        .017 + (.042 + .028 * run) * rise + flight * (front ? .054 : .037) + .006 * curl,
        lerp(z + (front ? .087 : -.094) * flight, (front ? .084 : -.004) + .023 * side, curl),
      )
      paw.scale.setScalar(1 + .38 * curl)
      paw.rotation.set(.46 * rise - .33 * flight, 1.64 * curl + side * .076, 0)
      elbow.copy(hip).lerp(paw.position, .54)
      elbow.z += (front ? -.026 : -.038) * (1 - curl) * (1 + rise)
      elbow.x += (front ? -.018 : .033) * curl
      if (!front) elbow.lerp(delta.set(.072 - .024 * side, .084, -.018), curl)
      elbow.y = Math.max(.039, elbow.y + .016 * rise)
      leg.bend(curl)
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
