import { CylinderGeometry, Group, Matrix4, Object3D, Quaternion, Vector3, type PerspectiveCamera } from 'three'
import type { FarmSession } from '../farm/session'
import { land, type Body } from '../world/layout'
import { gap, nearby, type Pose } from '../world/navigation'
import { Parts } from './parts'
import { HandMotion } from './handMotion'
import { harvestBasket } from './harvestBasket'
import { handModels } from './handModel'
import { landingRig } from './landingRig'
import { implementsForHands } from './implements'
import { guideGrip, hoeEdge, hoeHead, impactPitch } from './hoeRig'
import { handleAngle, wateringRig } from './wateringRig'
import { tackle } from './tackle'
import { gardenRig } from './gardenRig'
import { careRig } from './careRig'

// Right-handed half-space, mirrored for the left limb. +Y is the shaft,
// +Z points from knuckles to wrist. Carry coordinates use body yaw only.
type Hold = readonly [
  x: number,
  y: number,
  z: number,
  pitch: number,
  yaw: number,
  roll: number,
  twist: number,
  curl: number,
]
const idle: Hold = [0.27, -0.607, -0.176, -1.09, 0.16, 0.18, 0.04, 0.18]
const stowed: Hold = [0.315, -0.627, 0.082, -1.44, 0, 0, 0, 0.08]
const reach: Hold = [0.23, -0.215, -0.51, -0.06, 0.51, 1.16, 0, 0.08]
type Stance = { left?: boolean; carry: Hold; action: Hold; swing: number; hanging?: boolean }
const poses: readonly Stance[] = [
  { carry: idle, action: reach, swing: 1 },
  {
    carry: [0.295, -0.489, -0.315, -1.73, -0.16, 0, 0.29, 1],
    action: [0.184, -0.295, -0.241, -1.61, 0.48, 0, 0.64, 1],
    swing: 0.38,
  },
  {
    carry: [0.299, -0.407, -0.379, -0.39, 0.06, -0.36, 0.42, 1],
    action: [0.281, -0.199, -0.441, -0.13, 0.06, 0.13, 0.42, 1],
    swing: 0.56,
  },
  {
    carry: [0.306, -0.47, -0.357, -handleAngle, 0.18, 0, 0.19, 1],
    action: [0.335, -0.34, -0.397, -handleAngle, 0.29, 0, 0.46, 1],
    swing: 0.24,
    hanging: true,
  },
  {
    left: true,
    carry: [0.29, -0.506, -0.295, -1.28, 0.03, 0, 0.13, 1],
    action: [0.26, -0.393, -0.375, -1.28, 0.22, 0, 0.27, 1],
    swing: 0.47,
    hanging: true,
  },
  {
    carry: [0.285, -0.481, -0.353, -1.58, -0.28, 0, 0.22, 1],
    action: [0.166, -0.091, -0.361, -0.945, -0.063, 0, 1.055, 1],
    swing: 0.33,
  },
]
const extent = [0.87, 1.99, 0.96, 1.19, 1.02, 3.12]
const mix = (x: number, y: number, t: number) => x + (y - x) * t

const axis = new Vector3(0, 0, 1)

// Both the hoe and the reel guide the same free hand. Convert from world
// space, then remove the reflection before extracting a rotation.
function gripConstraint() {
  const inverse = new Matrix4(),
    mirror = new Matrix4().makeScale(-1, 1, 1)
  const target = new Vector3(),
    orientation = new Quaternion()
  return (anchor: Object3D, socket: Object3D, root: Object3D, weight: number) => {
    anchor.updateWorldMatrix(true, false)
    root.updateWorldMatrix(true, false)
    inverse.copy(root.matrixWorld).invert().multiply(anchor.matrixWorld).multiply(mirror)
    target.setFromMatrixPosition(inverse)
    orientation.setFromRotationMatrix(inverse).normalize()
    socket.position.lerp(target, weight)
    socket.quaternion.slerp(orientation, weight)
  }
}
function limb(model: ReturnType<typeof handModels>['right'], sign: number) {
  const constrain = gripConstraint()
  const root = new Group(),
    socket = new Group()
  const { arm, hand, sleeve } = model
  root.scale.x = sign
  root.add(arm, sleeve, socket)
  socket.add(hand)
  const shoulder = new Vector3(0.175, -0.215, 0.05)
  const line = new Vector3(),
    elbow = new Vector3()
  const local = new Quaternion()
  // Two-link IK with an outward elbow pole. The wrist is the forearm origin.
  function solve(grip: number, support: number) {
    arm.position
      .copy(model.wrist)
      .applyQuaternion(hand.quaternion)
      .applyQuaternion(socket.quaternion)
      .add(socket.position)
    line.subVectors(arm.position, shoulder)
    const d = Math.min(0.575, Math.max(0.04, line.length()))
    line.normalize()
    const along = (d * d + 0.305 ** 2 - 0.27 ** 2) / (2 * d)
    elbow.set(1 - support * 0.43, -0.68 + grip * 0.91 - support * 0.87, 0.86)
    elbow
      .addScaledVector(line, -elbow.dot(line))
      .setLength(Math.sqrt(Math.max(0, 0.305 ** 2 - along ** 2)))
      .addScaledVector(line, along)
      .add(shoulder)
    arm.quaternion.setFromUnitVectors(axis, line.subVectors(elbow, arm.position).normalize())
    sleeve.position.copy(elbow)
    sleeve.quaternion.setFromUnitVectors(axis, line.subVectors(shoulder, elbow).normalize())
    line.subVectors(elbow, arm.position).normalize()
    local.multiplyQuaternions(socket.quaternion, hand.quaternion).invert()
    line.applyQuaternion(local)
    model.flex(local.setFromUnitVectors(axis, line))
  }
  function place(
    stance: Stance,
    motion: HandMotion,
    camera: PerspectiveCamera,
    level: Quaternion,
    assist = 0,
    anchor?: Object3D,
  ) {
    const main = stance.left ? sign === -1 : sign === 1
    const rest = main ? stance.carry : idle
    const use = main ? stance.action : reach
    const holding = rest[7] === 1
    // Harvest uses a free reach. Fishing uses the moving knob constraint below.
    const action = main || stance.left ? motion.action : 0
    const lower = motion.lower
    const blend = (i: number) => mix(mix(rest[i]!, use[i]!, action), stowed[i]!, lower)
    const weight = (main ? stance.swing : 1) * (1 - action * 0.85) * (1 - lower)
    const swing = sign * motion.swing * weight
    const dy = motion.idle + motion.nod + motion.lift
    const tuck = motion.tuck * (1 - lower)
    const hanging = holding && stance.hanging
    const shaft = holding && (motion.slot === 1 || motion.slot === 5)
    const tilt = hanging ? motion.pendulum * (1 - action) * (1 - lower) : swing * 0.13
    const narrow = Math.max(0.77, Math.min(1, camera.aspect / 1.15))
    const fov = Math.tan((camera.fov * Math.PI) / 360) / 0.7
    const run = motion.run * weight
    socket.position.set(
      blend(0) * narrow + sign * motion.sway + swing * 0.016,
      blend(1) * (1 + (fov - 1) * (holding ? 0.38 * (1 - lower) : 0)) +
        dy +
        Math.abs(swing) * 0.025 +
        run * 0.06 -
        tuck * 0.04,
      blend(2) + tuck * 0.105 + swing * (0.112 + 0.045 * run) - run * 0.065,
    )
    socket.rotation.set(
      blend(3) +
        tilt -
        (shaft ? lower * 1.84 : 0) -
        (hanging ? 0 : tuck * 0.34) +
        (holding ? 0 : run * 0.57),
      blend(4) - sign * motion.sway * 1.8,
      blend(5) + swing * 0.045,
      'YXZ',
    )
    const rod = motion.rod
    if (main && motion.slot === 5) {
      socket.rotation.x += rod.pitch * action
      socket.rotation.y += rod.yaw * action
      socket.rotation.z += rod.roll * action
      socket.position.x += (rod.offset * narrow + (1 - narrow) * .17) * action
      socket.position.y += (rod.lift - .025) * action
      socket.position.z += rod.extension * action
    }
    if (!main && motion.slot === 3) socket.position.z += 0.26 * motion.action
    const target = motion.pour.target
    if (main && motion.slot === 3 && target) {
      // Turn the top handle toward the committed bed. Account for the
      // hand offset and player yaw without inheriting the camera pitch.
      const dx = target.x - camera.position.x,
        dz = target.z - camera.position.z
      const yaw = root.parent!.rotation.y
      const c = Math.cos(yaw),
        s = Math.sin(yaw)
      const aim = Math.atan2(socket.position.x - (c * dx - s * dz), socket.position.z - (s * dx + c * dz))
      socket.rotation.y = mix(socket.rotation.y, Math.min(1.1, Math.max(-1.1, aim)), action)
      socket.rotation.x -= motion.pour.tilt * 0.91
    }
    const hoe = motion.slot === 1
    const strike = hoe ? motion.hoe.strike * action : 0
    if (hoe && main && action > 0) {
      // Pivot from the rear hand. The blade travels in one vertical plane.
      const y = -0.506
      const pitch = impactPitch(camera.position.y - land.level - 0.15 + y)
      socket.position.x = mix(socket.position.x, 0.19, strike)
      socket.position.y = mix(socket.position.y, y, strike)
      socket.position.z = mix(socket.position.z, -0.311, strike)
      socket.rotation.x = mix(socket.rotation.x, pitch, strike)
      const bed = motion.hoe.target
      if (bed) {
        const dx = bed.x-camera.position.x, dz = bed.z-camera.position.z
        const yaw = root.parent!.rotation.y
        const aim = Math.atan2(socket.position.x - (Math.cos(yaw)*dx-Math.sin(yaw)*dz),
          socket.position.z - (Math.sin(yaw)*dx+Math.cos(yaw)*dz))
        socket.rotation.y = mix(socket.rotation.y, Math.max(-1.2, Math.min(1.2, aim)), strike)
      }
      socket.rotation.z *= 1 - action
    }
    socket.quaternion.premultiply(level)
    if (assist && anchor) {
      const reach = Math.min(1, assist / 0.85)
      constrain(anchor, socket, root, reach * reach * (3 - 2 * reach))
    }
    const wrist = motion.slot === 5 ? .065 * Math.sin(rod.turn) - .04 * rod.load : 0
    const twist = main && motion.slot === 5 ? action * (.07 * rod.load - .045 * rod.pitch) : 0
    hand.rotation.y = mix(blend(6) + twist, hoe ? 1.12 : -1.92 + wrist, assist)
    const lean = hoe && !main ? assist * motion.hoe.strike : 0
    shoulder.set(0.175, -0.215 - lean * 0.215, 0.05 - lean * 0.079)
    if (!main && motion.slot === 5) shoulder.z -= rod.offset * assist * .32
    if (!main && motion.slot === 3) shoulder.z += 0.15 * motion.action
    model.curl(
      assist
        ? mix(0.18, 1, Math.max(0, (assist - 0.81) / 0.19))
        : holding
          ? 0.08 + 0.92 * motion.closing
          : Math.min(0.82, blend(7) + motion.walk * 0.095 + run * 0.37 + 0.04 * swing + motion.idle * 4),
      holding ? 1 : Math.min(1, assist / 0.64),
      holding && motion.slot === 5 ? 1 : hoe && main ? action : 0,
    )
    solve(
      holding ? 1 - lower : assist,
      main && motion.slot === 3
        ? -action * 0.16
        : main && motion.slot === 5
          ? action
          : hoe
            ? (main ? -0.17 : 0.46) * action
            : assist,
    )
  }
  return { ...model, root, socket, place, solve, elbow, shoulder }
}

function distance(camera: PerspectiveCamera, b: Body) {
  const p = camera.position
  const d = gap(p.x, p.z, b)
  if (d > 9) return Infinity
  return Math.sqrt(d + Math.max(0, p.y - land.level - (b.base ?? 0) - b.h)**2)
}

export function hands() {
  const motion = new HandMotion(),
    models = handModels()
  const line = tackle()
  const left = limb(models.left, -1),
    right = limb(models.right, 1)
  const blade = new Vector3(), handle = new Vector3()
  let offering: Object3D | undefined
  let source: Object3D | undefined
  let release = 0
  let carried: Object3D | undefined
  const level = new Quaternion(),
    pitchAxis = new Vector3(1, 0, 0)
  const group = new Group(),
    body = new Group()
  group.add(body, line.effects)
  body.add(left.root, right.root)
  const board = new Parts()
  board.add(new CylinderGeometry(.132,.121,.016,24),'#ba7948',0,-.008,0,1,1,1)
  board.add(new CylinderGeometry(.133,.133,.004,24),'#f4cc86',0,-.004,0,1,1,1)
  const platter = board.finish(body)
  platter.visible = false
  const implementsList = implementsForHands()
  const catchRig = landingRig(body, left, line, implementsList[3]!)
  const tools: Object3D[] = [...implementsList, line.grip]
  const water = wateringRig(tools[2]!)
  group.add(water.stream)
  const basket = harvestBasket()
  tools[3]!.add(basket.group)
  const gardening = gardenRig(left, right, tools[1]!, tools[2]!, basket.group)
  const care = careRig(group, right, left)
  const guide = new Object3D(),
    edge = new Object3D()
  guide.position.y = guideGrip
  edge.position.set(0, hoeHead, -hoeEdge)
  tools[0]!.add(guide, edge)
  tools.forEach((tool, i) => (poses[i + 1]!.left ? left : right).socket.add(tool))

  function update(
    camera: PerspectiveCamera,
    pose: Pose,
    session: FarmSession,
    slot: number,
    dt: number,
    breath: number,
    steady: boolean,
    landing: number,
    collecting = false,
    flowers?: Object3D,
    plant?: Object3D,
    animal?: Object3D,
    serving?: { anchor: Object3D; weight: number; support?: Object3D; shaft?: boolean },
    ornament?: Object3D,
  ) {
    let free = Infinity
    for (const b of session.obstacles) free = Math.min(free, distance(camera, b))
    for (const b of nearby(camera.position.x, camera.position.z)) {
      if (b.kind !== 'plot') free = Math.min(free, distance(camera, b))
    }
    const ceiling = land.level + pose.surface.ceiling - camera.position.y
    if (camera.rotation.x > 0.25) free = Math.min(free, ceiling)
    const proximity = Math.min(1, Math.max(0, (0.9 - free) / 0.54))
    motion.frame(
      pose,
      camera.rotation.y,
      camera.rotation.x,
      slot,
      dt,
      landing,
      proximity,
      steady,
      session,
      breath,
      collecting,
    )
    const shown = motion.slot
    body.visible = !session.fixtures.rest && (session.fishing.phase !== 'Caught' || shown === 5)
    body.position.copy(camera.position)
    // Observe the load from above when looking down. Only aim a raised
    // implement with the eyes. Hanging loads remain vertical in world space.
    const pitch = camera.rotation.x
    const grounded = shown === 1 || shown === 3
    // Lift the pouch clear of the seed palette when looking down at a bed.
    const presenting = catchRig.active && shown === 5 && slot === 5 && session.fishing.phase === 'Idle'
    const follow = presenting ? catchRig.follow : poses[shown]!.left || grounded ? 0 : motion.action * (shown === 2 ? .63 : 1)
    const lean = Math.min(0, pitch + 0.73) * (1 - (grounded ? motion.action : follow))
    // Let the player look around a pouring arm. Counter only the yaw
    // necessary to keep the spout aimed at the accepted plot.
    let yaw = camera.rotation.y
    const bed = shown === 1 ? motion.hoe.target : motion.pour.target
    if (grounded && bed) {
      const bearing = Math.atan2(camera.position.x - bed.x, camera.position.z - bed.z)
      yaw += Math.sin(bearing - yaw) * motion.action * 0.94
    }
    body.rotation.set(lean + pitch * follow, yaw, 0, 'YXZ')
    level.setFromAxisAngle(pitchAxis, -lean)
    // Fold before contact. Compress render depth about the eye inside the
    // remaining clearance. Perspective keeps the silhouette and aim fixed.
    let clearance = Math.min(free, camera.position.y - land.level - pose.lift, ceiling) - 0.025
    right.place(poses[shown]!, motion, camera, level)
    if (shown === 1) {
      // Keep a long handle clear of the ground while lowering to swap.
      blade
        .copy(edge.position)
        .applyQuaternion(right.socket.quaternion)
        .add(right.socket.position)
        .applyQuaternion(body.quaternion)
      const drop = -blade.y
      // A sign to the side of a plot shouldn't shorten an unobstructed
      // stroke. Limit only obstacles within the swept handle and arm bounds.
      clearance = extent[1]!
      const p = camera.position
      for (const b of nearby(p.x, p.z)) {
        if (b.kind === 'plot') continue
        if (
          Math.abs(b.x - p.x - blade.x / 2) > b.w / 2 + Math.abs(blade.x) / 2 + 0.6 ||
          Math.abs(b.z - p.z - blade.z / 2) > b.d / 2 + Math.abs(blade.z) / 2 + 0.6
        )
          continue
        clearance = Math.min(clearance, distance(camera, b) - 0.025)
      }
      for (const b of session.obstacles) clearance = Math.min(clearance, distance(camera, b) - .025)
      const floorLimit = drop > 0 ? (p.y - land.level - 0.13) / drop : 1
      clearance = Math.min(clearance, extent[1]! * floorLimit)
    }
    body.scale.setScalar(Math.max(0.085, Math.min(1, clearance / extent[shown]!)))
    for (let i = 0; i < tools.length; i++) {
      const tool = tools[i]!
      tool.visible = shown === i + 1
    }
    water.update(shown === 3 && slot === 3 && motion.pour.tilt > 0 ? motion.pour.target : undefined, dt)
    line.update(pose, session.fishing, slot, session.time, motion.rod, steady)
    const assist = motion.rod.contact * Math.min(1, motion.action * 1.01)
    left.place(
      poses[shown]!,
      motion,
      camera,
      level,
      shown === 1 ? motion.hoe.guide : assist,
      shown === 1 ? guide : line.knob,
    )
    catchRig.update(session, camera, shown === 5 && slot === 5, dt, steady)
    if (catchRig.active) line.effects.visible = false
    gardening.update(session, shown, motion.pour.lift, motion.lower, plant)
    care.update(session, shown, motion.lower, animal)
    // A frame can cover multiple harvests. Only committed snapshots feed the basket.
    let pick
    while ((pick = session.contacts.takeHarvest())) basket.update(pick, session.time)
    basket.update(session.previewEffect, session.time, shown === 4 ? session.effect : undefined, gardening.fruit)
    const { gesture, preview } = session.fixtures
    if (carried) carried.visible = false
    platter.visible = false
    if (offering) offering.visible = false
    if (shown !== 0) return
    if (ornament && session.decor.held) {
      if (source !== ornament) {
        if (offering) body.remove(offering)
        source = ornament
        offering = ornament.clone()
        body.add(offering)
      }
      release = 1
      const lift = steady ? 1 : Math.min(1,session.decor.elapsed/.25)
      const turn = steady ? 0 : session.decor.turn/.2
      const yaw = (session.decor.held.rotation - 90*turn*turn*(3-2*turn))*Math.PI/180
      const y = -.46 + .19*lift*lift*(3-2*lift)
      // Keep the palms and ornament in one camera-relative frame, including near walls.
      body.rotation.x = pitch
      platter.visible = true
      platter.position.set(0,y,-.535)
      offering!.visible = true
      offering!.scale.setScalar(.48)
      offering!.position.set(0,y,-.535)
      offering!.rotation.set(0,yaw,0)
      for (const hand of [left,right]) {
        hand.socket.position.set(.14,y-.027,-.506)
        hand.socket.rotation.set(-.42,.26,1.44-.22*Math.sin(turn*Math.PI))
        hand.hand.rotation.set(0,0,0)
        hand.curl(.26,1,0)
        hand.solve(.25,.25)
      }
      return
    }
    if (release && !preview && !serving && !gesture) {
      release = steady ? 0 : Math.max(0,release-dt/.22)
      body.rotation.x = pitch
      for (const hand of [left,right]) {
        hand.socket.position.set(.14+.1*(1-release),-.297-.24*(1-release),-.506)
        hand.socket.rotation.set(-.42,.26,1.44)
        hand.hand.rotation.set(0,0,0)
        hand.solve(.25,.25)
      }
      return
    }
    release = 0
    if (preview && flowers) {
      if (!carried) {
        carried = flowers.clone()
        body.add(carried)
      }
      carried.visible = true
      const lift = Math.min(1, (session.time - (gesture?.start ?? 0)) / .22)
      const y = -.5 + .11*lift
      carried.position.set(0, y, -.47)
      carried.rotation.set(0, 0, 0)
      carried.scale.setScalar(.55)
      for (const hand of [left, right]) {
        hand.socket.position.set(.22, y + .06, -.45)
        hand.socket.rotation.set(-.45, .25, 1.25)
        hand.solve(0, 0)
      }
    } else if (gesture || serving) {
      let weight
      if (serving) {
        serving.anchor.getWorldPosition(handle)
        weight = serving.weight
      } else if (gesture) {
        const b = gesture.body, yaw = b.yaw ?? 0
        const store = b.id.startsWith('store-door')
        const x = store ? (b.id.endsWith('-1') ? .79 : -.79) : b.id === 'hearth' ? .72-(session.fixtures.warmth-.5)*.17
          : b.id === 'door' ? .68 : b.id === 'window' ? -.67 : b.id === 'gate' ? .7 : 0
        const side = Math.sign((pose.x-b.x)*Math.sin(yaw) + (pose.z-b.z)*Math.cos(yaw))
        const z = side*(b.d/2 + (b.id === 'drawer' ? .043 : .029))
        const height = store || b.id === 'door' ? 1.17 : b.id === 'hearth' ? 1.095
          : b.kind === 'lamp' ? b.h-.34 : b.id === 'gate' ? .84 : b.h/2
        handle.set(b.x + x*Math.cos(yaw) + z*Math.sin(yaw),
          land.level + (b.base ?? 0) + height,
          b.z - x*Math.sin(yaw) + z*Math.cos(yaw))
        const age = session.time - gesture.start
        const panel = session.fixtures.panels.find(p => p.body === b)
        const release = panel ? (panel.open ? 1-panel.progress : panel.progress)*5 : (.48-age)/.19
        weight = Math.min(1,age/.12,Math.max(0,release))
        weight = weight*weight*(3-2*weight)
      } else return
      if (serving?.support) {
        serving.support.getWorldPosition(blade)
        left.root.worldToLocal(blade)
        left.socket.position.lerp(blade.clampLength(0,.55), weight)
        left.socket.rotation.set(mix(left.socket.rotation.x,.42,weight),.42,.32,'YXZ')
        left.curl(.12+weight*.72,weight,0)
        left.solve(weight*.36, weight*.36)
      }
      right.root.worldToLocal(handle)
      if (handle.z > 0) return
      // Preserve screen-space contact for distant handles without stretching the arm.
      handle.clampLength(0,.55)
      right.socket.position.lerp(handle, weight)
      if (serving?.shaft) {
        const shaft = serving.anchor.parent!
        right.socket.rotation.set(mix(right.socket.rotation.x,shaft.rotation.x,weight),0,shaft.rotation.z,'YXZ')
        right.hand.rotation.y = weight*.66
      } else if (serving?.support) {
        right.socket.rotation.set(mix(right.socket.rotation.x,.42,weight),.42,.32,'YXZ')
      } else right.socket.rotation.z -= weight*.68
      right.curl(.12+weight*(serving?.shaft ? .88 : .72),weight,0)
      right.solve(weight*.36, weight*.36)
    }
  }

  // Read after update via getWorldPosition / matrixWorld. Visual sockets
  // only. Nothing here selects a target or changes the simulation.
  return {
    group,
    motion,
    fishing: line,
    catchRig,
    water,
    basket,
    gardening,
    care,
    guide,
    edge,
    left,
    right,
    tools,
    update,
    ripple: line.ripple,
    wake: line.wake,
  }
}
