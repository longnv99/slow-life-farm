import { Euler, Object3D, Quaternion, Vector3 } from 'three'
import type { Effect, FarmSession } from '../farm/session'
import { crops } from '../farm/config'
import { impact } from '../world/contact'
import { bodies, land } from '../world/layout'
import type { Grasp } from './handModel'
import { gripY, handleAngle } from './wateringRig'

const valve = bodies.find(b => b.id === 'valve')!
const smooth = (v: number) => {
  const t = Math.max(0, Math.min(1, v))
  return t*t*(3-2*t)
}

// From the near side of the wheel, turn and spring back to the stop.
export function valveTurn(age: number) {
  return smooth((age-impact.irrigate)/.33) * (1-smooth((age-.82)/.48)) * 1.32
}

// Local points on the mature plant. Heights, grips and turn follow the
// edible part rather than the centre of the plant's bounding box.
export const harvest = {
  rosette: { point: [0,.107,0], size: 6, twist: .51, lift: .10, pinch: .40 },
  root: { point: [0,-.016,0], size: 2.7, twist: -.13, lift: .32, pinch: .84 },
  vine: { point: [.016+.25*Math.cos(9.6),.419,.25*Math.sin(9.6)], size: 1.94, twist: -.86, lift: .055, pinch: .58 },
  berry: { point: [.164*Math.cos(.86),.116,.164*Math.sin(.86)], size: 1.24, twist: .37, lift: .047, pinch: .8 },
  head: { point: [0,.18,0], size: 5.6, twist: -.66, lift: .13, pinch: .32 },
  sun: { point: [0,1.28,0], size: 5.1, twist: 1.04, lift: .02, pinch: .67 },
  tuber: { point: [.157,-.017,0], size: 2.42, twist: -.43, lift: .21, pinch: .63 },
  squash: { point: [.274,.192,.143], size: 6.9, twist: .81, lift: .155, pinch: .28 },
} as const
type Hand = {
  root: Object3D
  socket: Object3D
  shoulder: Vector3
  curl: (amount: number, holding: number, oblique: number, style: Grasp) => void
  solve: (grip: number, support: number) => void
  contact: (point: Vector3, weight: number) => void
}

export function gardenRig(left: Hand, right: Hand, pouch: Object3D, can: Object3D, basket: Object3D) {
  const support = new Object3D()
  // Seat the pad, 17 mm below the socket, against the 102 mm base.
  support.position.set(-.035, -.085-gripY, 0).applyAxisAngle(new Vector3(1,0,0), handleAngle)
  can.add(support)
  const mouth = new Object3D()
  mouth.position.y = .083
  pouch.add(mouth)
  const target = new Vector3(), release = new Vector3(), position = new Vector3()
  const turn = new Quaternion(), angles = new Euler()
  let seen: Effect | undefined
  const source = new Vector3(), fruit = new Vector3()
  function reach(hand: Hand, weight: number, pitch: number, yaw: number, roll: number, grip: number,
    style: Grasp = 'wrap', mode: 'free' | 'support' | 'pick' = 'free') {
    if (weight <= 0) return
    const { socket, shoulder } = hand
    if (mode === 'free') target.sub(shoulder).clampLength(0,.625).add(shoulder)
    turn.setFromEuler(angles.set(pitch,yaw,roll,'YXZ'))
    socket.quaternion.slerp(turn, weight)
    if (mode === 'pick') hand.contact(target,weight)
    else socket.position.lerp(target,weight)
    hand.curl(.18 + weight*(grip-.18),0,0,style)
    hand.solve(0, weight*.35)
  }

  function update(session: FarmSession, slot: number, lift: number, lower: number, plant?: Object3D) {
    const e = session.effect
    const age = e ? session.time-e.start : Infinity
    const valveAge = session.time-session.irrigatedAt
    const live = 1-lower
    if (valveAge < .84 && (!e || e.start < session.irrigatedAt)) {
      const a = valveTurn(valveAge)
      const free = slot === 0 || slot === 4 ? right : left
      target.set(valve.x-.22*Math.sin(a),land.level+1.19,valve.z-.22*Math.cos(a))
      free.root.worldToLocal(target)
      if (target.z > 0) return
      target.clampLength(0,.61)
      reach(free,live*smooth(valveAge/impact.irrigate)*(1-smooth((valveAge-.56)/.28)),
        -.35,.36-a,.95,.74)
    } else if (slot === 3 && lift > 0) {
      support.getWorldPosition(target)
      left.root.worldToLocal(target)
      // The can is modelled about the wooden handle. Counter-rotate the
      // mirrored palm under the base as the main wrist tips the vessel.
      reach(left,lift,can.parent!.rotation.x + handleAngle, -can.parent!.rotation.y,
        -1.56,.17,'cradle','support')
    } else if (slot === 2 && e && age < .8 && (e.action === 'sow' || e.action === 'feed')) {
      const sweep = smooth((age-impact.sow)/.29)
      mouth.getWorldPosition(target)
      left.root.worldToLocal(target)
      target.x += .015 + sweep * (e.action === 'feed' ? .38 : .29)
      target.y += .024 - .08*sweep + .071*Math.sin(sweep*Math.PI)
      target.z += .034 - .166*sweep
      reach(left, live*smooth(age/impact.sow)*(1-smooth((age-.425)/.32)),
        -.36-.44*sweep,-.86+.97*sweep,-.67+1.98*sweep,.84-.76*smooth((sweep-.05)/.67),'pinch')
      left.socket.localToWorld(release.set(.01,0,-.046))
    } else if (e && age < 1 && ((slot === 4 && e.action === 'pick') || (slot === 0 && e.action === 'remove'))) {
      const style = harvest[crops[e.crop].model]
      if (seen !== e) {
        seen = e
        if (plant) source.fromArray(style.point).applyMatrix4(plant.matrix)
        else {
          const b = bodies.find(b => b.id === e.id)!
          source.set(b.x,.15+style.point[1],b.z)
        }
        source.y += land.level
      }
      const pull = smooth((age-impact.pick)/.235)
      const pass = e.action === 'pick' ? smooth((age-.415)/.265) : 0
      const weight = live*smooth(age/impact.pick)*(1-smooth((age-.704)/.285))
      target.copy(source)
      right.root.worldToLocal(target)
      target.y += .024
      target.lerp(position.set(.104,-.31,-.466),pull)
      // Approach the near pocket from above, beside the handle.
      position.set(-.069,.018,-.036)
      basket.localToWorld(position)
      right.root.worldToLocal(position)
      target.lerp(position,pass)
      const arc = Math.sin(Math.PI * pass)
      target.y += style.lift * Math.sin(Math.PI*pull) + .067 * arc
      target.z += .046 * arc
      const twist = style.twist * smooth((age-.16)/.18)*(1-pass)
      reach(right,weight,-.73+.63*pull,.2+.88*pass,.7+twist,
        .12+(style.pinch-.12)*smooth((age-.135)/.11)*(1-smooth((age-.61)/.1)),
        style.pinch > .55 ? 'pinch' : 'cradle','pick')
      right.socket.getWorldPosition(fruit)
      fruit.y -= .018 * (1-pass)
      // Hand off above the weave. Do not drag the descending mesh
      // sideways when the wrist has already started retracting.
      if (age >= .68) basket.localToWorld(fruit.set(-.069,.018,-.036))
    }
  }
  return { update, support, mouth, release, fruit, source }
}
