import { entry, lampPull } from '../world/cabin'
import { Euler, Quaternion, Vector3, type Group } from 'three'
import type { FarmSession } from '../farm/session'
import { land, type Body } from '../world/layout'
import { ease } from './fishingRig'
import type { Grasp, handModels } from './handModel'

type Arm = ReturnType<typeof handModels>['right'] & {
  root: Group
  socket: Group
  shoulder: Vector3
  contact: (point: Vector3, weight: number) => void
  solve: (power: number, assist: number) => void
}

// Hardware in metres in the moving frame of the panel. Outside and inside
// have separate handles. Lock the chosen face until release even if the
// hinge carries it past the player's eye.
export function fixtureReach(hand: Arm) {
  const goal = new Vector3(), normal = new Vector3(), start = new Vector3()
  const grip = new Vector3(), gripTurn = new Quaternion(), lastReach = new Vector3()
  const turn = new Quaternion(), angles = new Euler(), startTurn = new Quaternion()
  const inverse = new Quaternion(), axis = new Vector3(0, 1, 0)
  const { socket, root, shoulder } = hand
  let last: FarmSession['fixtures']['gesture']
  let face = 1, near = false, released = Infinity
  function hardware(b: Body, session: FarmSession) {
    const id = b.id
    const store = id.startsWith('store-door')
    const yaw = id === 'hearth' ? -Math.PI/2 : b.yaw ?? 0
    const rotation = session.fixtures.warmth * 1.48 - .74
    if (store) goal.set(id.endsWith('-1') ? .79 : -.79, 1.17, face * .099)
    else if (id === 'door') goal.set(entry.grip, 1.17, face * .104)
    else if (id === 'window') goal.set(-.67, .65, face * .099)
    else if (id === 'picture-latch') goal.set(-.531, .59, -.08)
    else if (id === 'nightstand') goal.set(lampPull.x, lampPull.y - (b.base ?? 0), lampPull.z)
    else if (id === 'drawer') goal.set(0, .16, -.103 - (b.d / 2 - .06))
    else if (id === 'gate') goal.set(.7, .84, face * .189)
    else if (id === 'hearth') goal.set(.72 - .129 * Math.sin(rotation), .99 + .129 * Math.cos(rotation), .503)
    else if (id === 'switch' || id === 'room-light') {
      const tilt = session.fixtures.rockerAngle(b)
      goal.set(0, b.h/2 + .065*Math.cos(tilt) - .04*Math.sin(tilt),
        .064 + .065*Math.sin(tilt) + .04*Math.cos(tilt))
    }
    else goal.set(0, b.h - .34, face * b.d / 2)
    goal.applyAxisAngle(axis, yaw)
    goal.x += b.x
    goal.y += land.level + (b.base ?? 0)
    goal.z += b.z
    root.worldToLocal(goal)
    inverse.copy(root.parent!.quaternion).invert()
    normal.set(Math.sin(yaw) * face, 0, Math.cos(yaw) * face).applyQuaternion(inverse)
  }

  return (session: FarmSession, lower: number) => {
    const g = session.fixtures.gesture!
    const b = g.body, id = b.id, yaw = id === 'hearth' ? -Math.PI/2 : b.yaw ?? 0
    const age = session.time - g.start
    const first = last !== g
    const panel = session.fixtures.panels.find(p => p.body === b)
    if (first) {
      const eye = root.parent!.position
      face = (eye.x-b.x)*Math.sin(yaw) + (eye.z-b.z)*Math.cos(yaw) < 0 ? -1 : 1
      if (id === 'switch' || id === 'room-light') face = 1
      start.copy(socket.position)
      startTurn.copy(socket.quaternion)
      released = Infinity
      last = g
    }
    hardware(b, session)
    const distance = goal.distanceTo(shoulder) * root.parent!.scale.x
    if (first) near = distance <= .68
    // Let a swinging leaf go as it leaves reach. A slide, lever or
    // drawer stays in the moving grip frame through the push or pull.
    const swing = id === 'door' || id.startsWith('store-door')
    if (goal.z > 0 || (near && distance > .69) || panel?.blocked) released = Math.min(released, age)
    const far = !near && swing
    const approach = ease(age / (far ? .183 : .091))
    const progress = panel ? (panel.open ? panel.progress : 1 - panel.progress) : 0
    const end = far ? .21 : panel ? .39 : .26
    const retreat = Math.max(ease((age - end) / .207), ease((age - released) / .204),
      ease((progress - .58) / .42))
    const weight = (1 - lower) * (1 - retreat)
    if (!weight) return
    const round = id === 'door' || id === 'hearth'
    const flat = id === 'drawer' || id === 'gate'
    const tap = id === 'switch' || id === 'room-light' || id === 'nightstand' || b.kind === 'lamp'
    const style: Grasp = far ? 'stroke' : tap ? 'point' : round ? 'round' : 'wrap'
    const close = ease((age - .027) / .06) * (1 - ease((age - Math.min(end, released)) / .107))
    const power = far ? .17 : round ? .88 : tap ? .7 : 1
    const radius = id === 'door' ? .044 : id === 'hearth' ? .056 :
      id === 'gate' ? .026 : id === 'drawer' ? .019 : id === 'window' ? .017 : .013
    if (far) {
      // Give the moving leaf a short open push along the sightline.
      goal.clampLength(0,.52)
      turn.setFromEuler(angles.set(-.19,.32,.64,'YXZ'))
      goal.sub(grip.set(.01,.01,-.065).applyQuaternion(turn))
    } else {
      grip.copy(goal)
      goal.addScaledVector(normal, .058 * (1 - close))
      if (swing || near) goal.sub(shoulder).clampLength(0,.69).add(shoulder)
      const roll = flat ? -Math.PI / 2 : tap ? .92 : round ? .74 + .21 * close : 0
      turn.setFromEuler(angles.set(0, yaw + (face < 0 ? Math.PI : 0), roll, 'YXZ')).premultiply(inverse)
      gripTurn.copy(turn)
      if (tap) goal.sub(grip.set(.011,.035,-.081).applyQuaternion(turn))
    }
    // Stop tracking the leaf once the palm has let go. Continuing along
    // its arc would swing the wrist sideways across the opposite handle.
    if (age <= released) lastReach.copy(goal)
    else goal.copy(lastReach)
    goal.lerpVectors(start, goal, approach)
    goal.y += .036 * Math.sin(approach * Math.PI)
    goal.z += .038 * Math.sin(retreat * Math.PI)
    turn.slerp(startTurn, 1 - approach)
    socket.quaternion.slerp(turn, weight)
    if (swing || near) socket.position.lerp(goal, weight)
    else hand.contact(goal, weight)
    hand.hand.rotation.y *= 1 - weight
    if (!far && !tap && socket.position.distanceToSquared(grip) < .15**2) {
      hand.guard(grip, gripTurn, radius, round, socket)
    }
    hand.curl(.105 + (power - .105) * close * weight, far || tap ? 0 : close * weight, 0, style, radius)
    hand.solve(.27 * close, .35 * weight)
  }
}
