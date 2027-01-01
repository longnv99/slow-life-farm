import {
  BufferAttribute, Group, MathUtils, Mesh, MeshBasicMaterial, PlaneGeometry, Quaternion, type Texture, Vector3,
} from 'three'
import { biteX, lastDrop } from './kibble'
import { RestMotion } from './habits'
import { PlayMotion } from './play'
import type { Habit } from '../../companion/habits'
import type { ButterflyPlay } from '../../companion/play'
import { biteInterval, bites, biteStart, breathPhase } from '../../companion/voice'
import { pulse, tau } from '../animalMotion'
import { body } from './body'
import { collar, face } from './face'
import { walkFront, runFront, walkHind, runHind, nest } from './motion.json'

export type CatPose = Habit | 'sniff' | 'listen' | 'idle' | 'walk' | 'run' | 'sit' | 'curl' | 'sleep' | 'jump' | 'rub' | 'eat' | 'snuggle'
const { lerp, damp } = MathUtils
const up = new Vector3(0, 1, 0)

// Blender keyframes sampled at 32 stations per stride. Each row gives
// reach, clearance, paw pitch and elbow/hock flex in mm and milliradians.
function sample(track: number[][], phase: number, channel: number) {
  const at = phase * 32, i = Math.floor(at)
  return .001 * lerp(track[i & 31]![channel]!, track[(i + 1) & 31]![channel]!, at - i)
}

function tuck(v: Vector3, target: number[], amount: number) {
  v.x = lerp(v.x, target[0]! * .001, amount)
  v.y = lerp(v.y, target[1]! * .001, amount)
  v.z = lerp(v.z, target[2]! * .001, amount)
}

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
  root.name = 'Ginger tabby'
  const features = face(root)
  const { skull, eyes, ears, head, mouth, tongue } = features
  const { band, bell, strap } = collar(root)
  const { skin, material, spine, tail, legs, ranges, brushes, jaw } = body(root, buffer, coat, band, features)
  const shadow = contact(root)
  const rest = new RestMotion()
  const play = new PlayMotion()
  const delta = new Vector3()
  const axis = new Vector3()
  const turn = new Quaternion()
  let sit = 0, curl = 0, sleep = 0, rub = 0, eat = 0, walk = 0, run = 0, phase = 0
  let lastPose: CatPose | undefined, lastLod = -1
  let resting = 0, previousYaw = 0, trail = 0
  function update(pose: CatPose, seconds: number, dt: number, lod: 0 | 1 | 2, jumpProgress = 0, speed = 0,
    travel = dt * speed, openness = 0, elapsed = 0, greetingTime = Infinity, butterfly?: ButterflyPlay) {
    const changingLod = lastLod !== lod
    if (changingLod) {
      const range = ranges[lod]!
      skin.geometry.setDrawRange(range[0]!, range[1]!)
      shadow.visible = lod !== 2
      lastLod = lod
    }
    rest.update(pose,elapsed,dt,lod === 2)
    play.update(butterfly, root, dt)
    const { bow, yawn, gape, lick, wash, wipe, press, rock } = rest
    const seated = pose === 'listen' || pose === 'sit' || pose === 'yawn' || pose === 'groom' || pose === 'knead'
    const first = !lastPose
    const lying = pose === 'curl' || pose === 'sleep' || pose === 'snuggle'
    const moving = pose === 'walk' || pose === 'run'
    const jumping = pose === 'jump'
    const fast = moving || jumping
    const blend = first ? 5 : dt
    if (pose === 'rub' && lastPose !== 'rub') resting = sit
    lastPose = pose
    sit = damp(sit, pose === 'rub' ? resting : +(seated || lying), fast ? 17 : 4.4, blend)
    curl = damp(curl, +lying, fast ? 18 : 3.35, blend)
    sleep = damp(sleep, +(pose === 'sleep' || pose === 'snuggle'), fast ? 13 : 2.3, blend)
    rub = damp(rub, +(pose === 'rub' || pose === 'snuggle'), 7, blend)
    // Follow the last pieces out of the hand, then lower the nose before the first bite.
    const feeding = pose === 'eat'
    eat = feeding ? MathUtils.smoothstep(elapsed,lastDrop+.05,biteStart-.025) * (1 - MathUtils.smoothstep(elapsed,2.4,2.6))
      : damp(eat, 0, 7, blend)
    const seek = feeding && eat ? eat * biteX(elapsed) : 0
    const chew = feeding && elapsed > biteStart-.13 && elapsed < biteStart+(bites-1)*biteInterval+.13
      ? Math.max(0, Math.cos(tau*(elapsed-biteStart)/biteInterval)) : 0
    walk = damp(walk, +moving, 16, blend)
    run = damp(run, +(pose === 'run'), 12, blend)

    const t = seconds
    const breath = Math.sin(breathPhase(t))
    const stroke = rub * Math.sin(6.2 * t)
    // Match the simulation in metres even when display updates are skipped.
    // A walk has four separate beats. Running pairs the diagonal limbs.
    const stride = lerp(.37, .70, run)
    if (moving) phase = (phase + travel / (root.scale.z * stride)) % 1
    const cycle = phase * tau
    const bounce = Math.cos((phase - .18) * tau * 2) * walk
    const sway = .007 * Math.sin(cycle) * walk
    const flight = jumping ? Math.max(0, Math.sin(Math.PI * (jumpProgress - .15) / .7)) : 0
    const crouch = jumping ? Math.max(0, Math.sin(Math.PI * (jumpProgress < .5 ? jumpProgress : 1 - jumpProgress) / .23)) : 0
    const leap = jumping ? Math.sin(tau * jumpProgress) : 0
    const lift = breath * .002 - .068 * crouch - (.0035 + run * .008) * bounce
    for (let i = 0; i < spine.length; i++) {
      const u = i / (spine.length - 1)
      const z = (u - .5) * .2752
      const { point, bone } = spine[i]!
      const wave = Math.sin(cycle + 2.4 * u)
      const arch = (1 - bounce) * .007 * run * Math.sin(u * Math.PI)
      const height = .213 - eat * .027 + lift - z * (.047 + eat * .26 - leap * .58) + arch
      point.set(
        sway * (1 - 2 * u),
        lerp(height + .003 * walk * wave, .071 + .181 * u + lift, sit),
        lerp(z * (1 + .062 * run * bounce), -.119 + .196 * u, sit),
      )
      point.x += u * (.011 * rock + .008 * wash)
      point.y += bow * (.035 - .143 * u*u) + u * (.012 * yawn - .028 * wash - .041 * press - .011 * Math.abs(rock))
      point.z += -.029 * bow + u * (.026 * press + .012 * wash)
      if (play.focus) {
        // Lower the shoulders first, then rock back onto the haunches.
        point.y += .065 * play.air + .031 * u * play.spring
          - (.012 + .023 * u) * play.stalk - (.047 - .013 * u) * play.load
        point.z += .014 * u * play.spring - .022 * play.load
      }
      tuck(point, nest.Spine[i]!, curl)
      point.y += .003 * breath * curl
      bone.scale.set(1 + .023 * breath - .032 * curl, 1 + .025 * breath - .242 * curl, 1)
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
    // Integrate the tangent along the tail instead of stretching its tip
    // towards a target. Each joint trails the hips a little more than the last.
    const flick = pulse(t + .71, 5.38, .7) - .4 * pulse(t, 4.07, .41)
    const reach = Math.max(run, flight, .64 * eat, .26 * bow, .68 * play.stalk, .8 * play.load, .9 * play.spring)
    const swing = 2.1 * t + .39 * Math.sin(t)
    const hello = pose === 'idle' && greetingTime < 2.2
      ? MathUtils.smoothstep(greetingTime,0,.42) * (1 - MathUtils.smoothstep(greetingTime,1.57,2.2)) : 0
    const base = delta.set(0, .039, -.045).applyQuaternion(rump.bone.quaternion).add(rump.point)
    const segment = .284 / (tail.length - 1)
    let x = base.x, y = base.y, z = base.z
    for (let i = 0; i < tail.length; i++) {
      const u = i / (tail.length - 1), tip = u ** 4
      const { point, bone } = tail[i]!
      const tailSway = Math.sin(swing - 2.7 * u)
      if (i) {
        const lag = cycle - 3.4 * u
        const hook = MathUtils.smoothstep(u, .68, 1)
        const raised = .14 + 1.43 * MathUtils.smoothstep(u, 0, .39) + (1.93 + .26 * tailSway) * hook
          + .35 * Math.sin(tau * u - .7 + .78 * tailSway) + .12 * walk * Math.cos(lag)
        const trailing = -.19 + .59 * Math.cos(tau * u + .28 * tailSway) + .5 * hook
          + .16 * run * Math.sin(lag) - .3 * leap
        let pitch = lerp(raised, trailing, reach) + .33 * tip * flick
        let side = .4 * tailSway + .22 * walk * Math.sin(lag) + .41 * tip * flick
        if (hello) {
          // Lift the base first, with the last few joints curling forward
          // and following the loose side-to-side wave a little later.
          const wave = 5.2*greetingTime - 1.43*u
          pitch = lerp(pitch, .69 + .91*MathUtils.smoothstep(u,0,.31)
            + (1.78+.31*Math.cos(wave))*hook + .14*Math.sin(tau*u), hello)
          side = lerp(side, (.23+.45*u)*Math.sin(wave), hello)
        }
        const span = segment * Math.cos(side)
        x += segment * Math.sin(side)
        y += span * Math.sin(pitch)
        z -= span * Math.cos(pitch)
      }
      point.set(
        lerp(x, cubic(u, base.x, .156, .173, .066) + .018 * tailSway * tip, sit),
        lerp(y, cubic(u, base.y, .046, .018, .035) + tip * (.011 * tailSway + .018 * flick), sit),
        lerp(z, cubic(u, base.z, -.186, .096, .117), sit),
      )
      tuck(point, nest.Tail[i]!, curl)
      point.x += tip * curl * (.006 * flick + .002 * tailSway)
      point.y = Math.max(.024, point.y + tip * curl * .004 * flick)
      bone.scale.set(1 + .32 * curl, 1 + .32 * curl, 1)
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
    const look = (1 - Math.max(wash, yawn, press, bow, play.focus)) * idle * Math.sin(t * 1.26) * Math.cos(t * .62)
    skull.position.set(
      sway * .6 + .013 * look + .79 * seek,
      .286 + .044 * sit + lift * .48 + .06 * leap - eat * (.186 + .008 * chew),
      .194 - .094 * sit + .017 * walk + .046 * eat,
    )
    tuck(skull.position, nest.head, curl)
    skull.position.y += (.056 * (1 - sleep) + .002 * breath) * curl + .01 * rub + .006 * stroke
    skull.position.x += .014 * stroke + .007 * rock - .018 * wash - .006 * wipe
    skull.position.y += .018 * yawn - .18 * bow - .077 * wash - .009 * lick - .066 * press - .009 * Math.abs(rock)
    skull.position.z += -.017 * yawn + .042 * wash + .056 * press - .023 * bow
    skull.rotation.set(
      lerp(-.06 - .164 * idle - .07 * look - .03 * bounce + 1.09 * eat - .08 * leap,
        -.37 + .27 * sleep, curl) - .13 * rub - .46 * yawn + .55 * bow
        + .56 * press + .66 * wash + .087 * lick - .19 * wipe,
      .44 * look + 1.97 * curl + .19 * stroke - .22 * wash + .18 * wipe + 2 * seek,
      .15 * look + .2 * stroke + .24 * curl + .16 * wipe - .09 * wash - .08 * rock,
      'YXZ',
    )
    if (pose==='sniff' || pose==='listen') {
      const scent=pose==='sniff'
      const attention=MathUtils.smoothstep(elapsed,0,.7)*(1-MathUtils.smoothstep(elapsed,scent ? 4 : 7,scent ? 5 : 8))
      // Lift the nose toward the counter in quick pairs of sniffs. At the
      // window, scan more slowly with an occasional cock of the head.
      const lift=scent ? .31+.07*Math.sin(elapsed*15)*pulse(elapsed,1.68,.98) : .18
      skull.rotation.x-=attention*lift
      skull.rotation.z+=attention*(scent ? .09 : .27)*Math.sin(elapsed*1.7)
      skull.position.y+=attention*.049*lift
    }
    if (play.focus) play.look(skull, dt, !!butterfly?.reduced)
    // Fold the mouth behind the closed smile. The mandible itself
    // rotates from the hinge and pulls the fur beneath the lower lip.
    const voice = lod === 2 ? 0 : Math.max(MathUtils.clamp(openness, 0, 1), 1.34 * gape, .78 * lick, .33 * chew)
    tongue.position.set(0, -.0062, .0515 + .002 * gape)
    tongue.rotation.x = -.81 * lick
    tongue.scale.y = 1 + 1.72 * lick
    jaw.bone.rotation.x = .33 * voice
    mouth.position.set(0, -.0187 + .00055 * voice, -.011 * Math.max(0, 1 - 8 * voice))
    mouth.scale.set(.9 + .1 * voice, Math.max(.001, voice), 1)
    // The free ends lag a turn and sweep forward to sniff. At lower
    // LODs none of these vertices are drawn, so skip the extra motion.
    if (lod === 0) {
      const yaw = root.rotation.y + skull.rotation.y
      const lag = changingLod ? 0 : Math.sin(previousYaw - yaw)
      previousYaw = yaw
      trail = changingLod ? 0 : MathUtils.clamp(trail * Math.exp(-10 * blend) + lag * .42, -.19, .19)
      const sniff = pulse(t + .19, 3.47, .67) * (1 - sleep)
      for (let i = 0; i < 2; i++) {
        const side = i ? 1 : -1
        const breeze = Math.sin(4.1 * t + side * .68 + .63 * Math.sin(1.7 * t))
        const wave = .038 * breeze + .022 * breath + .054 * stroke - .052 * bounce
        brushes[i]!.bone.rotation.set(0, trail - side * (.12 * sniff + .078 * rub + .034 * breeze),
          side * (wave + .059 * sniff - .078 * rub + .053 * voice))
      }
    }
    for (let i = 0; i < 2; i++) {
      const side = i ? 1 : -1
      const tick = pulse(t + i * 2.19, 5.31 + i * .5, .26)
      ears[i]!.rotation.set(-.16 - tick * .17 - .13 * run - .28 * rub + .25 * curl - .23 * yawn - (i ? 0 : .32 * wipe), side * (.31 + tick * .6),
        -side * (.104 + tick * .28 + .12 * rub))
      if (play.focus) {
        ears[i]!.rotation.x += .18 * play.focus - .14 * play.spring
        ears[i]!.rotation.y -= side * .22 * play.focus
      }
      const closed = Math.max(pulse(t, 4.21, .235), pulse(t + .33, 9.82, .31), sleep, rub * .94, yawn, .82 * wash + .18 * wipe, .48 * press, .83 * bow)
      const { blink, lid } = eyes[i]!
      lid.position.z = -.017 * (1 - closed)
      blink.scale.y = Math.max(.008, 1 - closed)
      blink.position.z = -.012 * Math.max(0, (closed - .7) / .3)
    }

    delta.subVectors(skull.position, chest).normalize()
    band.position.copy(chest).lerp(skull.position, .43)
    band.position.y -= .01 * (1 - curl) - .005 * curl
    band.scale.set(1.026 + .013 * curl, 1, 1.06)
    band.quaternion.setFromUnitVectors(up, delta)
    bell.position.set(0, 0, .063).applyQuaternion(band.quaternion).add(band.position)
    bell.position.lerp(delta.set(.119, .074, .007), curl)
    strap.position.set(0, 0, .059).applyQuaternion(band.quaternion).add(band.position)
    strap.position.lerp(delta.set(.074, .089, .016), curl)
    delta.subVectors(bell.position, strap.position)
    strap.scale.set(.61, delta.length(), .7)
    strap.quaternion.setFromUnitVectors(up, delta.normalize())
    bell.rotation.set(-.29 - .13 * bounce - .18 * leap, 1.71 * curl, .11 * look + .21 * walk * Math.sin(phase * tau) + .23 * curl)

    for (let i = 0; i < legs.length; i++) {
      const leg = legs[i]!
      const { front, side, hip, elbow, paw } = leg
      const step = phase + (side > 0 ? .5 : 0)
      const slow = front ? walkFront : walkHind, fast = front ? runFront : runHind
      const a = step + (front ? 0 : .25), b = step + (front ? 0 : .5)
      const reach = walk * lerp(sample(slow,a,0), sample(fast,b,0), run)
      const rise = walk * lerp(sample(slow,a,1), sample(fast,b,1), run)
      const pitch = walk * lerp(sample(slow,a,2), sample(fast,b,2), run)
      const flex = walk * lerp(sample(slow,a,3), sample(fast,b,3), run)
      const fold = nest.legs[i]!
      hip.copy(front ? chest : hind)
      hip.x += side * (front ? .04 : .05 + .008 * sit)
      hip.y -= .024 * (1 - sit)
      hip.y += .19 * rise
      hip.z += reach * (front ? .24 : .16)
      if (!front) {
        hip.z += .018 * sit
        hip.y += .019 * sit
      }
      tuck(hip, fold[0]!, curl)
      paw.position.set(
        side * ((front ? .042 : .056) + .08 * rise),
        .014 + rise + flight * (front ? .054 : .037),
        (front ? .119 : -.097 + .124 * sit) + reach + (front ? .087 : -.094) * flight,
      )
      paw.scale.setScalar(1.04 + .27 * curl)
      paw.rotation.set(pitch - .33 * flight, 1.64 * curl + side * .076, 0)
      elbow.copy(hip).lerp(paw.position, .54)
      elbow.z -= (front ? .021 : .038) + flex
      elbow.y = Math.max(.039, elbow.y + .19 * rise)
      if (!front) {
        elbow.z -= sit * .024
        elbow.y = lerp(elbow.y, .033, sit)
      }
      tuck(paw.position, fold[2]!, curl)
      tuck(elbow, fold[1]!, curl)
      if (front) rest.foreleg(side, hip, elbow, paw, skull)
      if (play.focus) play.leg(front, side, hip, elbow, paw)
      leg.bend(curl, sit)
    }
    shadow.material.opacity = .49 + .18 * sit - .45 * flight - .25 * play.air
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
