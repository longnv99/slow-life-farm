import { BoxGeometry, CylinderGeometry, DoubleSide, Euler, Group, InstancedMesh, MeshStandardMaterial,
  Object3D, Quaternion, SphereGeometry, TorusGeometry, Vector3 } from 'three'
import { progress, stations, stroke, touchAt, type Gesture } from '../animals/gesture'
import type { FarmSession } from '../farm/session'
import { land } from '../world/layout'
import type { Grasp } from './handModel'
import { petTravel } from './response'
import { supplies } from '../animals/herd'
import { poured, surface } from './feed'
import { firstDrop, lastDrop } from './cat/kibble'
import { Parts } from './parts'

type Hand = {
  root: Group
  socket: Group
  shoulder: Vector3
  hand: Object3D
  curl: (amount: number, holding: number, oblique: number, style: Grasp, radius: number) => void
  solve: (grip: number, support: number) => void
  stroke: (center: Vector3, radius: number, socket: Object3D) => void
  contact: (point: Vector3, weight: number) => void
}

function props(group: Group) {
  const p = new Parts()
  const egg = (color: string) => {
    p.oval(color,0,0,0,.053,.072,.053,.19,0,.24,16)
    return p.finish(group)
  }
  const hen = egg('#fff2cc'), duck = egg('#cce7da')
  for (let i = 0; i < 13; i++) {
    const a = i*2.4
    p.oval(i%2 ? '#fff3df' : '#f4dfbf', .057*Math.cos(a), .02*Math.sin(a*3), .06*Math.sin(a),.055,.065,.058)
  }
  const wool = p.finish(group)
  const tin = '#9cbbbc'
  p.add(new CylinderGeometry(.134,.105,.21,20,1,true), tin,0,-.105,0,1,1,1)
  p.add(new CylinderGeometry(.104,.102,.01,20), '#647b80',0,-.21,0,1,1,1)
  for (const y of [0,-.16]) p.add(new TorusGeometry(y ? .113 : .134,.009,6,24),'#f1e4c1',0,y,0,1,1,1,Math.PI/2)
  const pail = p.finish(group)
  pail.material.side = DoubleSide
  p.add(new CylinderGeometry(.12,.12,.012,20),'#fff7df',0,0,0,1,1,1)
  const milk = p.finish(group)
  pail.add(milk)
  p.oval('#fff9e2',0,0,0,.007,.5,.007)
  const stream = p.finish(group)
  p.add(new CylinderGeometry(.09,.075,.168,18), '#70afaa',0,0,0,1,1,1)
  p.add(new TorusGeometry(.089,.007,6,18),'#ffedc1',0,.084,0,1,1,1,Math.PI/2)
  p.add(new TorusGeometry(.052,.01,6,16),'#659a93',0,0,.091,1,1,1,0,Math.PI/2)
  const cup = p.finish(group)
  for (let i=0; i<27; i++) {
    const a = i*2.4, r = Math.sqrt(i/27)
    p.add(new BoxGeometry(), i%2 ? '#edbb5a' : '#cb9138',r*.49*Math.cos(a),.01*Math.sin(a),r*.26*Math.sin(a),
      .19,.012,.025,0,a)
  }
  const straw = p.finish(group)
  for (let i=0; i<18; i++) {
    const a = i*2.4
    p.add(new BoxGeometry(),i%3 ? '#d9bf58' : '#97a642',.041*Math.sin(a),.024*Math.sin(a*3),.04*Math.cos(a),
      .017,.013,.16,.28*Math.cos(a),a*.32)
  }
  const hay = p.finish(group)
  for (let i=0; i<33; i++)
    p.oval(i%2 ? '#ffd066' : '#df8e33',.06*Math.cos(i*2.4),.025*Math.sin(i),.05*Math.sin(i*2.4),.014,.01,.02)
  const grain = p.finish(group)
  const flow = new InstancedMesh(new SphereGeometry(1,7,5), new MeshStandardMaterial(), 14)
  flow.frustumCulled = false
  group.add(flow)
  return { hen, duck, wool, pail, milk, stream, cup, straw, grain, hay, flow }
}

export function careRig(group: Group, right: Hand, left: Hand) {
  const objects = new Group()
  group.add(objects)
  const kit = props(objects)
  const target = new Vector3(), point = new Vector3(), palm = new Vector3(), shoulder = new Vector3()
  const rotation = new Quaternion(), angles = new Euler(), particle = new Object3D()
  const up = new Vector3(0,1,0)
  const size = new Vector3()
  const normal = new Vector3(), adjust = new Quaternion(), inverse = new Quaternion()
  const back = new Vector3(), vertical = new Vector3(1,0,0)
  const lastOffset = new Vector3(), lastPosition = new Vector3(), lastRotation = new Quaternion()
  let previous: Gesture | undefined
  let released = 0, lastScale = 1
  let hand = right
  function reach(weight: number, yaw: number, pitch: number, roll: number, grip: number,
    style: Grasp = 'wrap', radius = .017) {
    const { root, socket } = hand
    root.worldToLocal(target)
    rotation.setFromEuler(angles.set(pitch,yaw,roll,'YXZ'))
    if (style === 'stroke') {
      // Dorsum is +X. Follow the surface normal without inheriting the
      // animal's yaw as a twist about the player's wrist.
      back.copy(vertical).applyQuaternion(rotation)
      normal.applyQuaternion(inverse.copy(root.parent!.quaternion).invert())
      normal.x *= root.scale.x
      rotation.premultiply(adjust.setFromUnitVectors(back, normal))
    }
    socket.quaternion.slerp(rotation,weight)
    hand.contact(target, weight)
    lastScale = hand.hand.scale.x
    lastOffset.copy(hand.hand.position)
    hand.hand.rotation.y *= 1-weight
    hand.curl(.18 + (grip-.18)*weight, grip > .8 ? weight : 0,0,style,radius)
    hand.solve(0,weight*.28)
    lastPosition.copy(socket.position)
    lastRotation.copy(socket.quaternion)
    hand.hand.getWorldPosition(palm)
  }


  function update(session: FarmSession, slot: number, lower: number, anchor?: Object3D) {
    objects.visible = false
    const g = session.caring
    if (!g || g.intent.slot !== slot || g.intent.state === 'failed') {
      previous = undefined
      return
    }
    if (g.intent.state === 'cancelled' || g.intent.state === 'denied') {
      if (previous !== g) return
      const retract = 1-progress((session.time-released)/.23)
      if (retract) {
        hand.socket.position.lerp(lastPosition,retract)
        hand.socket.quaternion.slerp(lastRotation,retract)
        hand.hand.scale.setScalar(1 + (lastScale - 1) * retract)
        hand.hand.position.copy(lastOffset).multiplyScalar(retract)
          .applyQuaternion(lastRotation).applyQuaternion(inverse.copy(hand.socket.quaternion).invert())
        hand.solve(0,retract*.28)
      }
      return
    }
    const { kind, species: k, intent, duration } = g
    const age = session.time-intent.start
    const held = intent.action === 'gather'
    const hit = touchAt[kind]
    const weight = (1-lower)*progress(age/hit)*(1-progress((age-duration+(held ? 0 : .32))/(held ? .42 : .32)))
    if (!weight) return
    objects.visible = true
    for (const obj of objects.children) obj.visible = false
    hand = slot === 0 || slot === 4 ? right : left
    previous = g
    released = session.time
    const body = hand.root.parent!
    const yaw = body.rotation.y
    const side = hand === right ? 1 : -1
    const bird = k === 'chicken' || k === 'duck'
    const b = stations.get(intent.id)
    const focus = b ?? anchor?.getWorldPosition(point)
    if (!focus || Math.hypot(focus.x-body.position.x,focus.z-body.position.z) > 3.6) return
    if (kind === 'pet' && anchor) {
      // A longer pass towards the neck, a light return, then lift the
      // fingertips first. Sample the animated head after its lean/blink.
      const travel = progress((age-hit)/.53)
      const relax = progress((age-hit-.54)/.32)
      const rub = petTravel(age)
      const crest = k === 'chicken'
      const radius = crest ? .095 : k === 'duck' ? .102 : k === 'sheep' ? .2 : .159
      const x = crest ? -.035 : 0
      // Keep the heel of the palm in front of the horn roots.
      const z = bird ? .05*(1-rub) : k === 'sheep' ? .152-.111*rub : .082-.029*rub
      const along = z - (bird ? 0 : k === 'sheep' ? .068 : .022)
      const crown = Math.sqrt(Math.max(0,radius*radius - x*x - along*along))
      target.set(x, Math.max(.092, crown - .013) + .005*relax, z)
      normal.set(x,crown,along).normalize()
      anchor.getWorldQuaternion(rotation)
      normal.applyQuaternion(rotation).lerp(up,.42).normalize()
      anchor.localToWorld(target)
      target.y += .067*Math.sin(Math.PI*weight)
      reach(weight,.36+.16*rub,-.1,1.5,(crest ? .28 : .12)+.13*travel-.1*relax,'stroke')
      if (weight > .9) {
        anchor.localToWorld(point.set(0,0,bird ? 0 : k === 'sheep' ? .068 : .022))
        hand.root.worldToLocal(point)
        hand.stroke(point, radius * anchor.getWorldScale(size).y / body.scale.y, hand.socket)
      }
    } else if (held && anchor) {
      const wool = kind === 'wool', cow = k === 'cow'
      const cycle = Math.max(0, stroke(g, Math.min(duration,age)))
      const press = .5-.5*Math.cos(cycle*Math.PI*2)
      // Work in torso coordinates so the hand follows the same patch as
      // the animal settles. Negative Z runs back towards the hind legs.
      const flank = Math.sign(anchor.worldToLocal(point.copy(body.position)).x) || 1
      // Trace the curved fleece, then lift. On dairy animals keep the
      // selected flank and longitudinal station, closing on the front teat.
      if (wool) {
        const y=.185-.109*press
        target.set(flank*(.018+.324*Math.sqrt(1-(y/.315)**2)),y,.09-.29*press)
      }
      else target.set(flank*(cow ? .128 : .102),(cow ? -.295 : -.269)-.039*press,-.175)
      anchor.localToWorld(target)
      const lift = progress((age-duration)/.32)
      if (wool) target.y += lift*.32
      else {
        kit.pail.visible = true
        // Keep the rim clear of both hind hooves as the animal pivots.
        anchor.localToWorld(kit.pail.position.set(flank*.332,0,-.112))
        kit.pail.scale.setScalar((cow ? 1.55 : 1.07)*weight)
        kit.pail.position.y = land.level+.214*kit.pail.scale.y
        kit.milk.position.y = -.18+.12*progress((age-hit)/(duration-hit))
        if (press > .18 && age < duration) {
          point.copy(kit.pail.position)
          point.y += kit.milk.position.y*kit.pail.scale.y
          kit.stream.visible = true
          kit.stream.position.copy(target).lerp(point,.5)
          kit.stream.scale.set(press,target.distanceTo(point),press)
          kit.stream.quaternion.setFromUnitVectors(up,point.sub(target).normalize())
        }
      }
      reach(weight,.43 + (wool ? .21*press*flank : 0),wool ? -.31-.23*press : -.48+.15*press,
        wool ? .73 : .16,wool ? .33+.39*press : .46+.45*press, wool ? 'pinch' : 'wrap')
      if (wool && age >= duration && intent.state === 'saved') {
        kit.wool.visible = true
        hand.hand.localToWorld(kit.wool.position.set(-.022,0,-.025))
        kit.wool.scale.setScalar(.74*weight*hand.hand.scale.x*body.scale.x)
      }
    } else if (kind === 'clean' && anchor && b) {
      anchor.localToWorld(target.set(0,1.11,0))
      reach(weight,.24,-.19,.12,.97)
      const sweep = progress((age-hit)/.52)
      kit.straw.visible = sweep > 0
      kit.straw.position.set(b.x+.34-.54*sweep,land.level+.04+.033*Math.sin(sweep*Math.PI),b.z-.65)
      kit.straw.scale.setScalar(sweep*weight)
    } else if (b && kind === 'egg') {
      const lift = progress((age-hit)/.44)
      target.set(b.x-.09,land.level+(k === 'duck' ? .85 : 1.2),b.z-.17)
      target.lerp(point.set(.26,-.33,-.47).applyAxisAngle(up,yaw).add(body.position), lift)
      target.y += .051+.26*Math.sin(lift*Math.PI)
      reach(weight,.32,-.27,.98-2.17*lift,.15+.33*progress(age/hit),'cradle')
      if (age >= hit) {
        const egg = k === 'duck' ? kit.duck : kit.hen
        egg.visible = true
        hand.hand.localToWorld(egg.position.set(-.026,0,-.029))
        egg.scale.setScalar(weight*hand.hand.scale.x*body.scale.x)
      }
    } else if (b && (kind === 'water' || kind === 'food')) {
      const water = kind === 'water'
      const pour = progress((age-.15)/.3)*(1-progress((age-.72)/.25))
      const end = point.set(b.x, land.level+b.h, b.z)
      target.copy(end).sub(body.position).clampLength(0,.86).add(body.position)
      target.x += .18*side*Math.cos(yaw)
      target.z -= .18*side*Math.sin(yaw)
      target.y += .062
      reach(weight,water ? 0 : .28,water ? -1.58*pour : -.12-.52*pour,
        water ? 0 : -1.23+2.53*pour,water ? .96 : .48-.31*pour,
        water ? 'wrap' : bird ? 'cradle' : 'pinch',water ? .01 : .017)
      const held = water ? kit.cup : bird ? kit.grain : kit.hay
      held.visible = true
      held.rotation.set(-1.58*pour,yaw,0,'YXZ')
      const heldSize = weight*hand.hand.scale.x*body.scale.x
      held.scale.setScalar(heldSize*(water ? 1 : 1-progress((age-hit)/.32)))
      // Pivot the cup about the outer edge of the handle, pour at its rim.
      held.position.set(0,0,water ? -.143 : -.058).applyQuaternion(held.quaternion).multiplyScalar(heldSize).add(palm)
      if (age < hit || age > .98) return
      const herd = session.status === 'error' ? session.inspection.herd : session.farm.herd
      const amount = poured(supplies(herd,k)[kind],g,age)
      point.set(b.x,land.level+surface(k,amount,!water),b.z)
      if (water) held.localToWorld(target.set(0,.084,-.083))
      else target.copy(held.position)
      const flow = kit.flow
      flow.visible = true
      flow.count = 0
      flow.material.color.set(water ? '#88d9df' : bird ? '#ffd35e' : '#d4bd52')
      for (let i=0; i<14; i++) {
        const u = (age-hit-i*.023)/.28
        if (u < 0 || u > 1) continue
        particle.position.copy(target).lerp(point,u)
        particle.position.y += (water ? .42 : .85)*u*(1-u)
        particle.position.x += Math.sin(i*2.4)*u*(water ? .046 : .46)
        particle.position.z += Math.cos(i*2.4)*u*(water ? .042 : .18)
        if (water) {
          particle.quaternion.setFromUnitVectors(up,shoulder.subVectors(point,target).normalize())
          particle.scale.set(.017,.093,.017)
        } else {
          particle.rotation.set(i*u,i,u)
          particle.scale.set(.023,.016,bird ? .022 : .083)
        }
        particle.updateMatrix()
        flow.setMatrixAt(flow.count++,particle.matrix)
      }
      flow.instanceMatrix.needsUpdate = true
    }
  }
  function strokeCat(crown: Object3D, age: number, steady: boolean) {
    hand = right
    const weight = progress(age/.43) * progress((2-age)/.48)
    const stroke = steady ? .5 : .5 - .5*Math.cos(2*Math.PI*progress((age-.35)/1.27))
    crown.getWorldPosition(point)
    // Keep the palm above the ears on approach. Travel from brow to nape
    // in head space, even as the cat turns to nuzzle the fingers.
    normal.copy(up)
    crown.localToWorld(target.set(.012,.02,.034 - .069*stroke))
    target.y += .09*Math.sin(Math.PI*weight)
    reach(weight, .42 + .13*stroke, -.14, 1.5, .14 + .13*stroke, 'stroke')
    if (weight > .9) {
      point.y -= .07
      right.root.worldToLocal(point)
      right.stroke(point,.07,right.socket)
    }
  }
  // Bring a cupped palm up from below the frame, lead with the wrist,
  // then let the fingertips trail the pour before relaxing the elbow.
  function feedCat(age: number, pitch: number, steady: boolean) {
    const lift = progress((age-.065)/.31)
    const lower = progress((age-lastDrop-.075)/.4)
    if (lower >= 1) return
    const weight = lift*(1-lower)
    // Close the fingers before the palm enters the frame.
    const cup = progress(age/.19)*(1-lower)
    const tip = progress((age-firstDrop+.13)/(lastDrop-firstDrop+.16))
    const open = progress((age-firstDrop+.16)/.29)
    const lean = right.root.parent!.rotation.x
    const sweep = steady ? 0 : Math.sin(Math.PI*lift)*.035
    target.set(.18 + sweep - (steady ? .03 : .073)*tip, -.117+.048*tip, -.45-.095*tip)
      .applyAxisAngle(vertical,pitch-lean)
    right.socket.position.lerp(target,weight)
    rotation.setFromEuler(angles.set(.085-.94*tip,.55+.16*tip,-1.52+.32*tip,'YXZ'))
      .premultiply(adjust.setFromAxisAngle(vertical,-lean))
    const turn = progress((age-.04)/.24)*(1-lower)
    right.socket.quaternion.slerp(rotation,turn)
    right.hand.rotation.y *= 1-turn
    right.curl(.14+cup*(.29-.38*open),0,0,'cradle',.017)
    right.solve(.15*weight,.28*weight)
    return right.hand
  }
  return { update, palm, kit, strokeCat, feedCat }
}
