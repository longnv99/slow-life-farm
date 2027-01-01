import { CylinderGeometry, Euler, Group, Matrix4, Object3D, Quaternion, Vector3, type PerspectiveCamera } from 'three'
import type { FarmSession } from '../farm/session'
import { bedside } from '../world/cabin'
import { ease as smooth, push, fold, pressure, settle, release as withdraw } from '../world/wake'
import { land, type Body } from '../world/layout'
import { gap, nearby, type Pose } from '../world/navigation'
import { Parts } from './parts'
import { HandMotion } from './handMotion'
import { harvestBasket } from './harvestBasket'
import { handModels, type Grasp } from './handModel'
import { landingRig } from './landingRig'
import { implementsForHands } from './implements'
import { guideGrip, hoeEdge, hoeHead, impactPitch } from './hoeRig'
import { handleAngle, wateringRig } from './wateringRig'
import { tackle } from './tackle'
import { gardenRig } from './gardenRig'
import { careRig } from './careRig'
import { fixtureReach } from './handContact'
import { ease } from './fishingRig'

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
const idle: Hold = [0.252, -0.615, -0.147, -1.19, 0.11, 0.12, 0.02, 0.135]
const stowed: Hold = [0.315, -0.627, 0.082, -1.44, 0, 0, 0, 0.08]
const reach: Hold = [0.242, -0.285, -0.408, -0.34, 0.35, 0.73, 0, 0.095]
export type ServingGrip = {
  anchor: Object3D
  weight: number
  support?: Object3D
  shaft?: boolean
  close?: number
  spoonGrip?: { anchor: Object3D; weight: number; close: number } | undefined
  cradle?: number
  radius?: number
  cup?: Object3D
}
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
    action: [0.285, -0.316, -0.397, -handleAngle, 0.29, 0, 0.46, 1],
    swing: 0.24,
    hanging: true,
  },
  {
    left: true,
    // Turn the handle along the sightline and lift from the elbow.
    // Keep the hanging axis vertical, including through camera pitch.
    carry: [0.345, -0.472, -0.39, -1.28, -0.34, 0, 0.19, 1],
    action: [0.344, -0.366, -0.416, -1.28, -0.31, 0, 0.23, 1],
    swing: 0.31,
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
  const palmAxis = new Vector3(), pole = new Vector3()
  // Only resolve the winning pose. A garden, care or interior gesture can
  // override either carry pose without skinning that limb twice per frame.
  let grasp = .15, hold = 0, slant = 0, style: Grasp = 'wrap', size = .017
  let grip = 0, support = 0, guided = false, recovering = 0, reset = -1
  const offset = new Vector3(), from = new Vector3(), rotation = new Quaternion(), twist = new Quaternion()
  let fromGrip = 0, fromScale = 1
  const unturn = new Quaternion()

  // The limb frame is centred on the eye. Lean into nearby contacts in
  // world space. Beyond that, bring the whole grip towards the eye along
  // its ray. Scaling the fingers by the same factor preserves the projected
  // size, orientation and path of every pad, including on a moving target.
  function contact(point: Vector3, weight: number) {
    const distance = point.length()
    // Settle the elbow below the target as the player leans forward.
    // Keep the shoulder behind the view instead of exposing a sleeve cap.
    const depth = (.78 - .28 * ease((distance - .78) / .62)) / Math.max(.78, distance)
    const scale = mix(1, depth / root.parent!.scale.x, weight)
    socket.position.lerp(point, weight)
    hand.position.copy(point).multiplyScalar((depth - 1) * weight)
      .applyQuaternion(unturn.copy(socket.quaternion).invert())
    hand.scale.setScalar(scale)
  }
  function curl(amount: number, holding: number, oblique = 0, kind: Grasp = 'wrap', radius = .017) {
    grasp = amount
    hold = holding
    slant = oblique
    style = kind
    size = radius
  }
  function solve(power: number, assist: number) {
    grip = power
    support = assist
    guided = true
  }
  function finish(dt: number) {
    if (guided) {
      offset.copy(hand.position).applyQuaternion(socket.quaternion)
      from.copy(socket.position)
      rotation.copy(socket.quaternion)
      twist.copy(hand.quaternion)
      fromGrip = grasp
      fromScale = hand.scale.x
      recovering = 1
    } else if (recovering) {
      recovering = Math.max(0, recovering - dt / .19)
      const t = ease(recovering)
      hand.scale.setScalar(mix(1, fromScale, t))
      socket.position.lerp(from, t)
      socket.quaternion.slerp(rotation, t)
      hand.position.copy(offset).multiplyScalar(t).applyQuaternion(unturn.copy(socket.quaternion).invert())
      hand.quaternion.slerp(twist, t)
      grasp = mix(grasp, fromGrip, t)
    }
    model.curl(grasp, hold, slant, style, size)
    local.multiplyQuaternions(socket.quaternion, hand.quaternion)
    const width = hand.scale.x
    const lean = ease((1 - width) / .65)
    const cuff = Math.min(1, width + .39 * lean)
    arm.scale.set(cuff, cuff, 1)
    sleeve.scale.set(cuff + .065*lean, cuff + .065*lean, 1)
    shoulder.y -= .153 * lean
    arm.position.copy(model.wrist).multiplyScalar(width).applyQuaternion(hand.quaternion).add(hand.position)
      .applyQuaternion(socket.quaternion).add(socket.position)
    // Two-link triangle, 305 + 270 mm. Move the shoulder girdle at the
    // reach limit instead of solving with a clipped distance and a stretched ulna.
    line.subVectors(arm.position, shoulder)
    const actual = line.length()
    const d = Math.min(.571 - .061 * lean, Math.max(.095, actual))
    if (actual < 1e-6) line.set(0, 0, -1)
    else line.multiplyScalar(1 / actual)
    shoulder.addScaledVector(line, actual - d)
    const along = (d*d + .305**2 - .27**2) / (2*d)
    // Bias the elbow toward the metacarpal axis without bringing it up
    // across the eye. The chosen pole stays on the outside during a twist.
    palmAxis.copy(model.wrist).sub(pole.set(.032,0,-.01)).normalize().applyQuaternion(local)
    pole.set(.88 - support * .29, -.97 + grip * .31 - support * .31 - lean*.55, .62)
    pole.addScaledVector(palmAxis, .62)
    pole.addScaledVector(line, -pole.dot(line))
    if (pole.lengthSq() < .0001) pole.crossVectors(line, axis)
    elbow.copy(pole).setLength(Math.sqrt(Math.max(0, .305**2 - along**2)))
      .addScaledVector(line, along).add(shoulder)
    arm.quaternion.setFromUnitVectors(axis, line.subVectors(elbow, arm.position).normalize())
    sleeve.position.copy(elbow)
    sleeve.quaternion.setFromUnitVectors(axis, line.subVectors(shoulder, elbow).normalize())
    line.subVectors(elbow, arm.position).normalize().applyQuaternion(local.invert())
    model.flex(local.setFromUnitVectors(axis, line))
  }
  function place(
    stance: Stance,
    motion: HandMotion,
    camera: PerspectiveCamera,
    level: Quaternion,
    assist = 0,
    anchor?: Object3D,
    load = 0,
  ) {
    if (reset !== motion.generation) {
      recovering = 0
      reset = motion.generation
    }
    hand.position.set(0, 0, 0)
    hand.scale.setScalar(1)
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
        tuck * 0.04 - load * (1 - lower),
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
      // Bring the rear grip into view during the two-handed backswing.
      // Release it before following through, leaving the float lane clear.
      socket.position.y += (rod.lift - .025 + .089 * rod.brace) * action
      socket.position.z += (rod.extension - .115 * rod.brace) * action
    }
    if (!main && motion.slot === 5) {
      // The supporting arm sweeps out and down as the rod clears the cast.
      socket.position.x += .104 * rod.release * (1 - lower)
      socket.rotation.z += .24 * rod.release * (1 - lower)
    }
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
      const load = motion.hoe.load * action
      socket.position.z += .051 * load
      socket.position.y += .042 * load
      socket.rotation.x += .135 * load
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
    const brace = !main && motion.slot === 5 && rod.brace > 0
    // The crank carries the wrist around its axle. Flex about the free
    // spinning knob, keeping the centre of the grip stationary in its frame.
    const wrist = motion.slot === 5 ? .125 * Math.sin(rod.turn) - .057 * rod.load : 0
    const twist = main && motion.slot === 5 ? action * (.045 * rod.load - .08 * rod.pitch) : 0
    hand.rotation.y = mix(blend(6) + twist, hoe ? 1.12 : brace ? .91 : -1.92 + wrist, assist)
    const lean = hoe && !main ? assist * motion.hoe.strike : 0
    shoulder.set(0.175, -0.215 - lean * 0.215, 0.05 - lean * 0.079)
    if (!main && motion.slot === 5) {
      shoulder.z -= rod.offset * assist * .32
      shoulder.y += .017 * Math.cos(rod.turn) * rod.contact
    }
    if (!main && motion.slot === 3) {
      shoulder.x -= .084 * motion.action
      shoulder.z -= .075 * motion.action
    }
    curl(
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
    guided = false
  }
  return { ...model, root, socket, place, contact, curl, solve, finish, elbow, shoulder }
}

function distance(camera: PerspectiveCamera, b: Body) {
  const p = camera.position
  const d = gap(p.x, p.z, b)
  if (d > 9) return Infinity
  return Math.sqrt(d + Math.max(0, p.y - land.level - (b.base ?? 0) - b.h)**2)
}

export function hands(skin: import('three').Texture | null = null, sculpts?: ArrayBuffer) {
  const motion = new HandMotion(),
    models = handModels()
  const line = tackle()
  const butt = new Object3D()
  butt.position.y = -.193
  line.grip.add(butt)
  const left = limb(models.left, -1),
    right = limb(models.right, 1)
  const blade = new Vector3(), handle = new Vector3()
  const interact = fixtureReach(right)
  const orient = new Quaternion(), inverse = new Quaternion(), angles = new Euler()
  let offering: Object3D | undefined
  let source: Object3D | undefined
  let release = 0
  let carried: Object3D | undefined
  const level = new Quaternion(),
    pitchAxis = new Vector3(1, 0, 0)
  const group = new Group(),
    body = new Group()
  group.add(body, line.effects, line.drops)
  body.add(left.root, right.root)
  const board = new Parts()
  board.add(new CylinderGeometry(.132,.121,.016,24),'#ba7948',0,-.008,0,1,1,1)
  board.add(new CylinderGeometry(.133,.133,.004,24),'#f4cc86',0,-.004,0,1,1,1)
  const platter = board.finish(body)
  platter.visible = false
  const implementsList = implementsForHands()
  const catchRig = landingRig(body, left, line, implementsList[3]!, skin, sculpts)
  const tools: Object3D[] = [...implementsList, line.grip]
  const water = wateringRig(tools[2]!)
  group.add(water.stream)
  const basket = harvestBasket()
  tools[3]!.add(basket.group)
  const gardening = gardenRig(left, right, tools[1]!, tools[2]!, basket.group)
  const care = careRig(group, right, left)
  let pour: 'ready' | 'active' | 'interrupted' = 'ready'
  const guide = new Object3D(),
    edge = new Object3D()
  guide.position.y = guideGrip
  edge.position.set(0, hoeHead, -hoeEdge)
  tools[0]!.add(guide, edge)
  tools.forEach((tool, i) => (poses[i + 1]!.left ? left : right).socket.add(tool))

  // World-space palms, mirrored about the pillow. The wrist and elbow
  // use the same two-link solve and skin as the empty gameplay grip.
  function uncover(t: number) {
    body.visible = t > 1.62 && t < 3.5
    if (!body.visible) return
    for (const tool of tools) tool.visible = false
    const slide = push(t)
    const cuff = fold(slide)+settle(t)-pressure(t)
    const lie = bedside.lying, hem = bedside.hem
    body.position.set(lie.x,land.level+lie.y,lie.z)
    body.rotation.set(0,0,0)
    body.scale.setScalar(1)
    placePalm(left)
    placePalm(right)

    function placePalm(arm: typeof left) {
      const rightHand = arm === right
      const contact = smooth((t-(rightHand ? 1.74 : 1.70))/(rightHand ? .57 : .61))-withdraw(t)
      const lag = rightHand ? .023*(1-contact) : 0
      // The curled fingertip reaches slightly below the flat hand.
      const knuckle = (rightHand ? .0011 : .0019)*Math.sin(slide*Math.PI)
      arm.shoulder.set(.204,-.146,.186)
      arm.hand.position.set(0,0,0)
      arm.hand.rotation.set(0,0,0)
      arm.hand.scale.setScalar(1)
      arm.socket.position.set(lie.x-hem.x+.108*(1-contact),
        hem.y-lie.y+(rightHand ? .017 : .003)+cuff+knuckle+.093*(1-contact)+.057*Math.sin(contact*Math.PI),
        hem.z-lie.z+.054-.18*slide+.36*(1-contact)+lag)
      arm.socket.rotation.set(-.13*(1-contact),.13*(1-contact),Math.PI/2-.23*(1-contact),'YXZ')
      arm.curl(.12*(1-contact)+.024*Math.sin(slide*Math.PI),0)
      arm.finish(0)
    }
  }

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
    serving?: ServingGrip,
    ornament?: Object3D,
    catHead?: Object3D,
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
    const stroking = catHead && shown === 0 && slot === 0 && !serving && !session.decor.held &&
      session.cat.petTime < 2 && (session.fixtures.rest
        ? session.fixtures.relaxing && session.cat.onSeat && !session.fixtures.rest.leaving
        : !session.cat.onSeat && session.cat.mode === 'rub' &&
          (session.cat.x-camera.position.x)**2 + (session.cat.z-camera.position.z)**2 < 2.5**2)
    body.visible = (!session.fixtures.rest || !!serving || !!stroking) && (session.fishing.phase !== 'Caught' || shown === 5)
    body.position.copy(camera.position)
    // Observe the load from above when looking down. Only aim a raised
    // implement with the eyes. Hanging loads remain vertical in world space.
    const pitch = camera.rotation.x
    const grounded = shown === 1 || shown === 3
    // Lift the pouch clear of the seed palette when looking down at a bed.
    const presenting = catchRig.active && shown === 5 && slot === 5 && session.fishing.phase === 'Idle'
    const follow = presenting ? catchRig.follow : poses[shown]!.left || grounded ? 0 :
      motion.action * (shown === 2 ? .63 : 1) * (1 - ease(motion.reaching))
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
    const bare = shown === 0 && !session.decor.held && !session.fixtures.preview
    const nearScale = bare ? 1 : Math.max(.085, Math.min(1, clearance / extent[shown]!))
    body.scale.setScalar(mix(nearScale, 1, motion.reaching))
    for (let i = 0; i < tools.length; i++) {
      const tool = tools[i]!
      tool.visible = shown === i + 1
    }
    water.update(shown === 3 && slot === 3 && motion.pour.tilt > 0 ? motion.pour.target : undefined, dt)
    line.update(pose, session.fishing, slot, session.time, motion.rod, steady)
    const bracing = motion.rod.brace
    const assist = (bracing || motion.rod.contact) * (1 - motion.lower)
    left.place(
      poses[shown]!,
      motion,
      camera,
      level,
      shown === 1 ? motion.hoe.guide : assist,
      shown === 1 ? guide : bracing ? butt : line.knob,
      shown === 4 ? basket.load(session.time, steady) : 0,
    )
    catchRig.update(session, camera, shown === 5 && slot === 5, dt, steady)
    if (catchRig.active) line.effects.visible = false
    gardening.update(session, shown, motion.pour.lift, motion.lower, plant)
    care.update(session, shown, motion.lower, animal)
    // A frame can cover multiple harvests. Only committed snapshots feed the basket.
    let pick
    while ((pick = session.contacts.takeHarvest())) basket.update(pick, session.time)
    basket.update(session.previewEffect, session.time, shown === 4 ? session.effect : undefined, gardening.fruit)
    if (shown === 0) interior(session, dt, steady, pitch, flowers, serving, ornament)
    else hideCarried()
    if (stroking) care.strokeCat(catHead,session.cat.petTime,steady)
    // Allow the previous tool to finish stowing. Once a pour is interrupted,
    // don't restart it with an empty hand.
    let palm
    if (session.cat.mode !== 'eat') pour = 'ready'
    else if (pour !== 'interrupted') {
      if (slot !== 0 || (pour === 'ready' && session.cat.elapsed > .25)) pour = 'interrupted'
      else if (bare && !serving && !session.caring && !session.fixtures.rest && !session.fixtures.gesture) {
        pour = 'active'
        palm = care.feedCat(session.cat.elapsed,pitch,steady)
      } else if (pour === 'active') pour = 'interrupted'
    }
    left.finish(dt)
    right.finish(dt)
    return palm
  }
  // These clones borrow geometry and materials from the current room. The
  // room disposes them. Keep grip, motion and gameplay state in the rig.
  function detachRoomProps() {
    carried?.removeFromParent()
    offering?.removeFromParent()
    carried = offering = source = undefined
  }
  function hideCarried() {
    if (carried) carried.visible = false
    platter.visible = false
    if (offering) offering.visible = false
  }
  function interior(session: FarmSession, dt: number, steady: boolean, pitch: number,
    flowers?: Object3D, serving?: ServingGrip,
    ornament?: Object3D) {
    hideCarried()
    const { gesture, preview } = session.fixtures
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
        const swivel = Math.sin(turn * Math.PI) * (hand === right ? 1 : -1)
        hand.socket.position.set(.135, y - .008, -.503 + swivel * .033)
        hand.socket.rotation.set(-.28, .43 + .22 * swivel, -1.22, 'YXZ')
        hand.hand.rotation.set(0,0,0)
        hand.curl(.32,0,0,'cradle')
        hand.solve(.25,.25)
      }
      return
    }
    if (release && !preview && !serving && !gesture) {
      release = steady ? 0 : Math.max(0,release-dt/.22)
      body.rotation.x = pitch
      for (const hand of [left,right]) {
        hand.socket.position.set(.135 + .1*(1-release), -.278 - .24*(1-release), -.503)
        hand.socket.rotation.set(-.28,.43,-1.22,'YXZ')
        hand.curl(.14+.18*release,0,0,'cradle')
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
        hand.socket.rotation.set(-.32, .31, -.28)
        hand.curl(.24 + .31 * lift, 0, 0, 'cradle')
        hand.solve(0, 0)
      }
    } else if (gesture || serving) {
      if (!serving) {
        interact(session, motion.lower)
        return
      }
      const live = 1 - motion.lower
      const weight = serving.weight * live
      if (serving.support) {
        // The two rim sockets share one orientation in mirrored limb space.
        // Follow the tilt of the actual dish. Moving a distant hand towards
        // the eye here would project the fingertips through the ceramic.
        serving.anchor.getWorldQuaternion(orient)
        orient.premultiply(inverse.copy(body.quaternion).invert())
        for (const hand of [left,right]) {
          const rim = hand === left ? serving.support : serving.anchor
          hand.root.worldToLocal(rim.getWorldPosition(handle))
          hand.socket.position.lerp(handle,weight)
          hand.socket.quaternion.slerp(orient,weight)
          hand.hand.rotation.y *= 1-weight
          hand.curl(.11 + .22*weight,0,0,'cradle')
          hand.solve(.31*weight,.46*weight)
        }
        return
      }
      const stir = serving.spoonGrip
      if (stir) {
        left.root.worldToLocal(stir.anchor.getWorldPosition(blade))
        const lift = stir.weight * live
        stir.anchor.getWorldQuaternion(orient)
        orient.premultiply(inverse.copy(body.quaternion).invert())
        // Reflection of the spoon frame in the left limb's sagittal plane.
        orient.set(orient.x,-orient.y,-orient.z,orient.w)
        left.socket.quaternion.slerp(orient,lift)
        left.hand.rotation.y = .42*lift
        left.contact(blade, lift)
        left.curl(.1 + .9*stir.close*lift, lift, 0, 'pinch', .006)
        left.solve(.21*lift,.45*lift)
      } else if (serving.cup) {
        serving.cup.localToWorld(blade.set(-.036,.013,0))
        left.root.worldToLocal(blade)
        const lift = weight * (serving.cradle ?? 1)
        left.socket.quaternion.slerp(orient.setFromEuler(angles.set(-.11,.32,-1.43,'YXZ')),lift)
        left.contact(blade,lift)
        left.curl(.12 + lift*.19, 0, 0, 'cradle')
        left.solve(.26 * lift, .49 * lift)
      }
      right.root.worldToLocal(serving.anchor.getWorldPosition(handle))
      if (handle.z > 0) return
      const close = serving.close ?? (serving.shaft ? weight : ease((.84 - handle.distanceTo(right.shoulder)) / .18))
      serving.anchor.getWorldQuaternion(orient)
      orient.premultiply(inverse.copy(body.quaternion).invert())
      // Approach from the outside with the thumb open. Seat before
      // lift and hold the local frame through the entire return arc.
      if (serving.close !== undefined) {
        handle.addScaledVector(blade.set(1,0,0).applyQuaternion(orient), .038*(1-close))
        handle.y += .115*Math.sin(Math.PI*weight)
      }
      right.socket.quaternion.slerp(orient, weight)
      right.hand.rotation.y = weight * (serving.shaft ? .52 : .32)
      right.contact(handle,weight)
      const radius = serving.radius ?? .015
      right.curl(.11 + weight * .89*close, weight, 0, radius < .011 ? 'pinch' : 'wrap', radius)
      right.solve(.36 * weight, .43 * weight)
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
    butt,
    edge,
    left,
    right,
    tools,
    uncover,
    detachRoomProps,
    update,
    get ripple() { return line.ripple },
    wake: line.wake,
  }
}
