import { describe, expect, it } from 'vitest'
import { Group, Matrix4, Mesh, type MeshStandardMaterial, PerspectiveCamera, Vector3 } from 'three'
import { homePose } from '../../src/core/preview'
import { crops, varieties } from '../../src/farm/config'
import { harvestBasket } from '../../src/render/harvestBasket'
import { FarmSession } from '../../src/farm/session'
import { arc, flightTime } from '../../src/fishing/cast'
import { teaSet } from '../../src/render/tea'
import { hearth, teaTables, serving } from '../../src/world/fixtures'
import { hands } from '../../src/render/hands'
import { disposeScene } from '../../src/render/graphics'
import { land, player } from '../../src/world/layout'

function scene(slot: number, fov = 70) {
  const rig = hands(),
    pose = homePose(),
    session = new FarmSession(
      () => {},
      () => {},
    )
  const camera = new PerspectiveCamera(fov, 1366 / 768, 0.04, 420)
  rig.motion.reset(slot)
  function frame(dt = 1 / 60, steady = false, next = slot, breath = 0) {
    camera.position.set(pose.x, land.level + player.eye + pose.lift, pose.z)
    camera.rotation.set(pose.pitch, pose.yaw, 0, 'YXZ')
    camera.updateMatrixWorld()
    rig.update(camera, pose, session, next, dt, breath, steady, pose.landing)
    rig.group.updateMatrixWorld(true)
  }
  frame()
  return { rig, session, pose, camera, frame }
}

function closestToSight(mesh: Mesh, camera: PerspectiveCamera) {
  const point = new Vector3()
  const pos = mesh.geometry.attributes.position!
  let min = Infinity
  for (let i = 0; i < pos.count; i++) {
    point.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld).project(camera)
    if (point.z < -1 || point.z > 1) continue
    min = Math.min(min, Math.hypot(point.x * camera.aspect, point.y))
  }
  return min
}

// Test the pads and the midpoints of their indexed edges in grip space.
function clearance(hand: Mesh) {
  const pos = hand.geometry.attributes.position!,
    index = hand.geometry.index!
  let min = Infinity
  for (let i = 0; i < index.count; i += 3) {
    for (let j = 0; j < 3; j++) {
      const a = index.getX(i + j),
        b = index.getX(i + ((j + 1) % 3))
      const x = pos.getX(a),
        z = pos.getZ(a)
      min = Math.min(min, x * x + z * z, ((x + pos.getX(b)) ** 2 + (z + pos.getZ(b)) ** 2) / 4)
    }
  }
  return Math.sqrt(min)
}

describe('temporary produce in the harvest basket', () => {
  it('fits every variety inside all eight pockets, including the lower end of a fade', () => {
    const point = new Vector3()
    for (const crop of varieties) {
      const basket = harvestBasket()
      for (let i = 0; i < 4; i++)
        basket.update({ action: 'pick', crop, id: 'plot-1', phase: 'mature', start: i }, i + 1)
      expect(basket.group.children).toHaveLength(8)
      let clearance = Infinity
      for (const mesh of basket.group.children as Mesh[]) {
        mesh.updateMatrix()
        const pos = mesh.geometry.attributes.position!
        for (let i = 0; i < pos.count; i++) {
          point.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrix)
          const r = Math.hypot(point.x, point.y / 1.29)
          const floor = -0.214 + 0.006 * (r / 0.094) ** 2
          const bottom = point.z - 0.011
          const wall = 0.086 + (0.216 + bottom) * 0.32
          clearance = Math.min(clearance, bottom - floor, wall - r, -0.06 - point.z)
        }
      }
      expect(clearance, crop).toBeGreaterThan(0)
    }
  })

  it('takes only successful yields and observes active time across pause, swap and failed pick', () => {
    const { session, frame, rig } = scene(4)
    session.status = 'ready'
    Object.assign(session.farm.plots['plot-2']!, { tilled: true, cropId: 'lettuce', growthMinutes: 8 })
    session.perform('plot-2', 'pick', 'carrot')
    expect(session.farm.inventory.lettuce).toBe(2)
    const farm = JSON.stringify(session.farm)
    frame()
    const children = rig.basket.group.children as Mesh[]
    const visible = () => children.filter((m) => m.visible)
    expect(visible().map((m) => m.name)).toEqual(['lettuce', 'lettuce'])
    expect(children[0]!.geometry).toBe(children[1]!.geometry)
    const first = children[0]!
    const alpha = () => (first.material as MeshStandardMaterial).opacity
    session.time = 59
    session.perform('plot-2', 'pick', 'lettuce')
    for (let i = 0; i < 40; i++) frame(1 / 60, false, 2)
    expect(rig.tools[3]!.visible).toBe(false)
    expect(visible()).toHaveLength(2)
    session.time = 60
    frame(1 / 60, false, 2)
    const z = first.position.z
    expect(alpha()).toBe(1)
    session.time = 65
    for (let i = 0; i < 35; i++) frame()
    expect(rig.tools[3]!.visible).toBe(true)
    expect(first.position.z).toBeLessThan(z)
    expect(alpha()).toBeCloseTo(0.5)
    for (let i = 0; i < 120; i++) frame(0)
    expect(alpha()).toBeCloseTo(0.5)
    session.time = 70
    frame()
    expect(visible()).toEqual([children[1]])
    session.time = 79.99
    frame()
    expect(visible()).toHaveLength(1)
    session.time = 80
    frame()
    expect(visible()).toHaveLength(0)
    expect(JSON.stringify(session.farm)).toBe(farm)
    expect(harvestBasket().group.children).toHaveLength(0)
  })

  it('restarts the idle window at the next pick without reviving a vanished item', () => {
    const basket = harvestBasket()
    const effect = { action: 'pick', id: 'plot-2', crop: 'tomato', phase: 'mature', start: 0 } as const
    basket.update(effect, 70)
    const visible = () => (basket.group.children as Mesh[]).filter((m) => m.visible)
    expect(visible()).toHaveLength(2)
    const opacity = () => (visible()[0]!.material as MeshStandardMaterial).opacity
    expect(opacity()).toBeCloseTo(0.5)
    const next = { ...effect, start: 70, crop: 'lettuce' as const }
    basket.update(next, 70)
    expect(opacity()).toBeCloseTo(0.5)
    basket.update(next, 130)
    expect(visible()).toHaveLength(4)
    expect(opacity()).toBe(1)
    basket.update(next, 135)
    expect(visible()).toHaveLength(3)
    basket.update(next, 150)
    expect(visible()).toHaveLength(0)
  })

  it('bounds the pool, reuses all varieties, honors custom timing and never changes held slots on other actions', () => {
    const basket = harvestBasket({ idleSeconds: 2, fadeSeconds: 3, maxItems: 3 })
    const visible = () => basket.group.children.filter((m) => m.visible)
    let start = 0
    for (let repeat = 0; repeat < 3; repeat++) {
      for (const crop of varieties) {
        basket.update({ action: 'pick', id: 'plot-2', crop, phase: 'mature', start }, start + 1)
        expect(visible().length).toBeLessThanOrEqual(3)
        expect(visible().filter((m) => m.name === crop)).toHaveLength(Math.min(3, crops[crop].yield))
        start += 1
      }
    }
    expect(basket.group.children).toHaveLength(
      varieties.reduce((n, id) => n + Math.min(3, crops[id].yield), 0),
    )
    basket.update({ action: 'remove', id: 'plot-2', crop: 'lettuce', phase: 'mature', start }, start + 2)
    expect(visible()).toHaveLength(2)
    basket.update(undefined, start + 4)
    expect(visible()).toHaveLength(0)
  })
})

describe('PB-05B fishing rig', () => {
  it('keeps the cast on the live arc without drawing line from a hidden grip during a quick swap', () => {
    const { rig, session, frame, pose } = scene(1)
    pose.z = -18.5
    const f = session.fishing
    const dt = 1 / 60
    f.step(pose, dt, true, true, 1)
    f.step(pose, dt, false, false, 1)
    expect(f.phase).toBe('Casting')
    const thread = rig.fishing.effects.getObjectByProperty('isLine', true)!
    for (let i = 0; i < 20; i++) {
      f.step(pose, dt, false, false, 1)
      frame(dt, false, 5)
      expect(thread.visible).toBe(rig.fishing.grip.visible)
      const point = arc(f.origin, f.cast, f.elapsed / flightTime(f.cast))
      expect(rig.fishing.bob.position).toMatchObject(point)
    }
    expect(thread.visible).toBe(true)
  })

  it.each([30, 60, 90, 144])('C05–08 constrains the full turn, pause and release at %i Hz', (hz) => {
    const { rig, session, frame, pose, camera } = scene(5)
    pose.z = -18.5
    pose.pitch = -.43
    const f = session.fishing
    const { left, right, fishing, motion } = rig
    f.origin = { ...pose }
    f.phase = 'Bite'
    f.cast = 10
    f.distance = 1.8
    f.force = 42
    for (let i = 0; i < hz / 2; i++) frame(1 / hz)
    f.phase = 'Reeling'
    f.tension = 55
    f.winding = true
    f.elapsed = 1
    const state = JSON.stringify(f)
    const pt = new Vector3(), knob = new Vector3(), bob = new Vector3()
    let closest = Infinity, maxGap = 0, reach = 0
    for (let i = 0; i < hz; i++) {
      frame(1 / hz, hz === 90)
      fishing.knob.getWorldPosition(knob)
      fishing.bail.worldToLocal(pt.fromBufferAttribute(fishing.points, 0))
      expect(pt.length()).toBeCloseTo(.041, 4)
      expect(pt.z).toBeCloseTo(0, 4)
      maxGap = Math.max(maxGap, knob.distanceTo(left.socket.getWorldPosition(pt)))
      reach = Math.max(reach, left.elbow.distanceTo(left.arm.position))
      expect(right.arm.position.y).toBeLessThan(right.socket.position.y)
      fishing.bob.getWorldPosition(bob).project(camera)
      const vertices = left.hand.geometry.attributes.position!
      for (let j = 0; j < vertices.count; j += 4) {
        pt.fromBufferAttribute(vertices, j).applyMatrix4(left.hand.matrixWorld).project(camera)
        closest = Math.min(closest, Math.hypot((pt.x - bob.x) * camera.aspect, pt.y - bob.y))
      }
    }
    expect(closest).toBeGreaterThan(.06)
    expect(reach).toBeCloseTo(.27, 4)
    expect(maxGap).toBeLessThan(.00001)
    expect(JSON.stringify(f)).toEqual(state)
    const turn = motion.rod.turn
    expect(turn).toBeGreaterThan(2 * Math.PI)
    const bend = motion.rod.bend
    frame(0)
    expect(motion.rod.turn).toBe(turn)
    f.interrupt()
    f.tension = 9
    for (let i = 0; i < hz / 2; i++) frame(1 / hz)
    expect(motion.rod.turn).toBe(turn)
    expect(motion.rod.bend).toBeLessThan(bend)
    expect(motion.rod.contact).toBe(1)
  })

  it.each([3, 25])('C02–08 aligns arc, guides and float at %i m', (metres) => {
    const { rig, session, frame, pose } = scene(5)
    pose.z = -18.5
    const f = session.fishing
    f.origin = { ...pose }
    f.cast = f.distance = metres
    f.phase = 'Charging'
    for (let i = 0; i < 40; i++) frame()
    const raised = rig.right.socket.rotation.x
    f.phase = 'Casting'
    const { bob, eyes, points } = rig.fishing
    const pt = new Vector3(), eye = new Vector3()
    for (let i = 0; i <= 60; i++) {
      f.elapsed = flightTime(metres) * i / 60
      frame(flightTime(metres) / 60)
      const at = arc(f.origin, metres, i / 60)
      expect(bob.position.distanceTo(pt.set(at.x, at.y, at.z))).toBeLessThan(.00001)
      for (const [j, guide] of eyes.entries())
        expect(pt.fromBufferAttribute(points, j + 1).distanceTo(guide.getWorldPosition(eye))).toBeLessThan(.00001)
      expect(pt.fromBufferAttribute(points, 36).distanceTo(bob.localToWorld(eye.set(0, .073, 0)))).toBeLessThan(.00001)
    }
    expect(rig.right.socket.rotation.x).toBeLessThan(raised)
    f.phase = 'Waiting'
    f.elapsed = 0
    f.wait = 8
    frame()
    expect(rig.ripple.x).toBeCloseTo(bob.position.x)
    expect(rig.ripple.y).toBeCloseTo(bob.position.z)
    const sag = () => (points.getY(4) + points.getY(36)) / 2 - points.getY(20)
    const slack = sag()
    f.phase = 'Reeling'
    f.elapsed = 1
    f.surge = .65
    f.side = .4
    f.tension = 88
    for (let i = 0; i < 24; i++) frame()
    expect(sag()).toBeLessThan(slack * .1)
    expect(rig.wake.z).toBe(f.side)
    expect(rig.catchRig.fish?.visible).toBe(true)
    f.cancel()
    frame()
    expect(rig.catchRig.fish?.visible).toBe(false)
  })
})

describe('PA-04 P01–08', () => {
  it.each([65, 70, 90])('six sockets clear the reticle and keep a single implement at %i°', (fov) => {
    const { rig, camera, frame, pose, session } = scene(0, fov)
    const save = JSON.stringify(session.farm)
    for (let slot = 0; slot < 6; slot++) {
      rig.motion.reset(slot)
      for (const pitch of [-player.pitchLimit, -0.68, player.initialPitch, player.pitchLimit]) {
        pose.pitch = pitch
        frame(1 / 60, false, slot)
        const equipped = rig.tools.filter((t) => t.visible)
        expect(equipped).toHaveLength(slot ? 1 : 0)
        if (slot) {
          const limb = slot === 4 ? rig.left : rig.right
          expect(equipped[0]!.parent).toBe(limb.socket)
          expect(clearance(limb.hand)).toBeGreaterThanOrEqual(0.017)
          expect(clearance(limb.hand)).toBeLessThan(0.02)
        }
        rig.group.traverseVisible((obj) => {
          if (obj instanceof Mesh)
            expect(closestToSight(obj, camera), 'slot ' + slot + ' at ' + pitch).toBeGreaterThan(0.08)
        })
      }
    }
    expect(JSON.stringify(session.farm)).toBe(save)
  })

  it('low idle, carry by the side, then a single action and recovery', () => {
    for (let slot = 0; slot <= 5; slot++) {
      const { rig, session, frame, pose } = scene(slot)
      const active = slot === 4 ? rig.left : rig.right
      const rest = slot === 4 ? rig.right : rig.left
      const y = active.socket.position.y
      expect(y).toBeLessThan(-0.4)
      expect(rest.socket.position.y).toBeLessThan(-0.58)
      expect(active.elbow.distanceTo(active.arm.position)).toBeCloseTo(0.27)
      expect(active.elbow.distanceTo(active.shoulder)).toBeCloseTo(0.305)
      if (slot === 5) {
        session.fishing.phase = 'Charging'
        session.fishing.origin = pose
      } else if (!slot) session.careSound = 'pond'
      else
        session.effect = {
          action: (['till', 'sow', 'water', 'pick'] as const)[slot - 1]!,
          start: 0,
          id: 'plot-1',
          crop: 'lettuce',
          phase: 'tilled',
        }
      for (let i = 0; i < 16; i++) {
        session.time += 1 / 60
        frame()
        session.careSound = undefined
      }
      expect(active.socket.position.y).toBeGreaterThan(y + 0.09)
      session.fishing.cancel()
      session.time = 1
      for (let i = 0; i < 60; i++) frame()
      expect(active.socket.position.y).toBeCloseTo(y, 4)
    }
  })

  it('keeps a hanging basket vertical through pitch, with restrained pendulum and steady mode', () => {
    const { rig, pose, frame } = scene(4)
    const down = new Vector3(0, 0, -1).applyAxisAngle(new Vector3(1, 0, 0), 1.28 - Math.PI / 2)
    const vertical = () => down.clone().transformDirection(rig.left.socket.matrixWorld).y
    for (const pitch of [0.8, -1.42, -0.45]) {
      pose.pitch = pitch
      frame(1 / 60, true)
      expect(vertical()).toBeCloseTo(-1, 5)
    }
    pose.vz = -player.speed
    for (let i = 0; i < 12; i++) frame()
    expect(Math.abs(rig.motion.pendulum)).toBeGreaterThan(0.01)
    expect(vertical()).toBeLessThan(-0.97)
    frame(1 / 60, true)
    expect(vertical()).toBeCloseTo(-1, 5)
    expect(rig.motion.swing).toBe(0)
  })

  it('switches at the bottom, reverses from the current pose and cancels on reset', () => {
    const { rig, frame } = scene(1)
    const step = (slot: number) => frame(1 / 120, false, slot)
    for (let i = 0; i < 13; i++) step(4)
    expect(rig.motion.slot).toBe(1)
    expect(rig.motion.closing).toBeLessThan(0.5)
    const lower = rig.motion.lower
    step(1)
    expect(rig.motion.lower).toBeLessThan(lower)
    expect(rig.motion.lower).toBeGreaterThan(lower - 0.08)
    for (let i = 0; i < 22; i++) {
      const before = rig.motion.slot
      step(i < 3 ? 2 : 5)
      if (before !== rig.motion.slot) expect(rig.motion.lower).toBe(1)
      expect(rig.tools.filter((t) => t.visible)).toHaveLength(1)
    }
    expect(rig.motion.slot).toBe(5)
    frame(0, false, 5)
    const paused = rig.motion.lower
    frame(0, false, 0)
    expect(rig.motion.lower).toBe(paused)
    rig.motion.reset(0)
    frame(1 / 60, false, 0)
    expect(rig.tools.some((t) => t.visible)).toBe(false)
  })

  it.each([3, 5])(
    'keeps a diagonal grip clear during release and close to slot index %i at 120 Hz',
    (next) => {
      const { rig, frame } = scene(4)
      let gap = Infinity
      for (let i = 0; i < 62; i++) {
        frame(1 / 120, false, next)
        const limb = rig.motion.slot === 4 ? rig.left : rig.right
        gap = Math.min(gap, clearance(limb.hand))
      }
      expect(gap).toBeGreaterThanOrEqual(0.017)
      expect(rig.motion.slot).toBe(next)
    },
  )

  it('tracks step phase, jump, landing, sway and breath without changing aim', () => {
    const { rig, pose, frame } = scene(3)
    pose.vz = -player.speed
    for (let i = 0; i < 30; i++) frame()
    expect(rig.motion.swing).toBeGreaterThan(0.95)
    pose.nextFoot = 'right'
    pose.vz = -player.run
    for (let i = 0; i < 30; i++) frame()
    expect(rig.motion.run).toBeGreaterThan(0.95)
    expect(rig.motion.swing).toBeLessThan(-0.95)
    pose.grounded = false
    pose.velocity = player.jump
    pose.yaw = 0.3
    frame()
    expect(rig.motion.lift).toBeLessThan(0)
    expect(rig.motion.sway).toBeGreaterThan(0)
    pose.velocity = -player.jump
    for (let i = 0; i < 12; i++) frame()
    expect(rig.motion.lift).toBeGreaterThan(0.03)
    pose.grounded = true
    pose.velocity = pose.vz = 0
    pose.landing = player.jump
    frame()
    pose.landing = 0
    for (let i = 0; i < 5; i++) frame()
    expect(rig.motion.lift).toBeLessThan(-0.02)
    for (let i = 0; i < 50; i++) frame(1 / 60, false, 3, 0.002)
    expect(rig.motion.idle).toBeGreaterThan(0.001)
    frame(1 / 60, true)
    expect([rig.motion.lift, rig.motion.idle, rig.motion.sway, rig.motion.run]).toEqual([0, 0, 0, 0])
    expect(pose.yaw).toBe(0.3)
  })

  it.each([30, 60, 120, 144])('plants the hoe edge first with both grips locked at %i Hz', (hz) => {
    const { rig, session, pose, frame } = scene(1)
    pose.x = 11
    pose.z = -3.49
    pose.yaw = -Math.PI
    pose.pitch = -0.834
    session.effect = { action: 'till', id: 'plot-2', crop: 'lettuce', phase: 'empty', start: 0 }
    const save = JSON.stringify(session.farm)
    const edge = new Vector3(),
      guide = new Vector3(),
      palm = new Vector3()
    const blade = new Vector3(),
      width = new Vector3()
    let lowest = Infinity,
      previous = Infinity,
      contacts = 0
    for (let step = 1; step <= hz; step++) {
      const t = step / hz
      session.time = t
      if (t >= 0.27) pose.pitch = hz === 30 ? -1.3 : -0.72
      frame(1 / hz, hz === 120)
      rig.edge.getWorldPosition(edge)
      lowest = Math.min(lowest, edge.y)
      if (t >= 0.24 && t <= 0.52) {
        expect(edge.y).toBeLessThanOrEqual(previous + 0.0001)
        previous = edge.y
        rig.guide.getWorldPosition(guide)
        expect(rig.left.socket.getWorldPosition(palm).distanceTo(guide)).toBeLessThan(0.0001)
        expect(rig.right.socket.getWorldPosition(palm).distanceTo(guide)).toBeCloseTo(0.285, 4)
        width.set(1, 0, 0).transformDirection(rig.edge.matrixWorld)
        expect(width.y).toBeCloseTo(0, 5)
      }
      if (t >= 0.48 && t <= 0.52) {
        contacts++
        blade.set(0, 0, -1).transformDirection(rig.edge.matrixWorld)
        expect(blade.y).toBeLessThan(-0.7)
        expect(edge.y).toBeCloseTo(land.level + 0.15, 4)
        expect(Math.abs(edge.z + 2)).toBeLessThan(0.73)
        expect(Math.abs(edge.x - 11.09)).toBeLessThan(0.69)
        for (const limb of [rig.left, rig.right]) {
          expect(clearance(limb.hand)).toBeGreaterThanOrEqual(0.017)
          expect(limb.elbow.distanceTo(limb.arm.position)).toBeCloseTo(0.27, 4)
        }
      }
    }
    expect(contacts).toBeGreaterThan(0)
    expect(lowest).toBeCloseTo(land.level + 0.15, 4)
    expect(rig.motion.hoe.guide).toBe(0)
    expect(rig.motion.action).toBe(0)
    expect(JSON.stringify(session.farm)).toBe(save)
  })

  it.each([30, 60, 144])('anchors a gravity-fed stream to the rose through a camera turn at %i Hz', (hz) => {
    const { rig, session, pose, frame } = scene(3)
    const { water } = rig
    pose.x = 11.05
    pose.z = -3.49
    pose.yaw = -Math.PI
    pose.pitch = -0.834
    const save = JSON.stringify(session.farm)
    const point = new Vector3(),
      origin = new Vector3(),
      matrix = new Matrix4()
    const can = rig.tools[2] as Mesh
    expect(water.outlet.parent).toBe(can)
    expect(water.stream.visible).toBe(false)
    const vertices = can.geometry.attributes.position!
    let gap = Infinity
    for (let i = 0; i < vertices.count; i++)
      gap = Math.min(gap, point.fromBufferAttribute(vertices, i).distanceTo(water.outlet.position))
    expect(gap).toBeLessThan(1e-6)
    session.effect = { action: 'water', id: 'plot-2', crop: 'lettuce', phase: 'tilled', start: 0 }
    let emitted = 0,
      landed = 0,
      tail = 0
    for (let i = 0; i < hz * 1.4; i++) {
      session.time = i / hz
      pose.yaw = -Math.PI + 0.43 * Math.sin(10 * session.time)
      pose.pitch = -0.8 + 0.26 * Math.cos(10 * session.time)
      frame(1 / hz, hz === 144)
      if (session.time < 0.16) expect(water.stream.visible).toBe(false)
      if (water.flow > 0) {
        emitted++
        expect(water.normal.y).toBeLessThan(0)
        water.outlet.getWorldPosition(origin)
        water.stream.getMatrixAt(0, matrix)
        expect(point.setFromMatrixPosition(matrix).distanceTo(origin)).toBeLessThan(0.00001)
        expect(water.end.x).toBeCloseTo(11.09, 4)
        expect(water.end.z).toBe(-2)
      } else if (water.stream.visible) tail++
      for (let k = 0; k < water.stream.count; k++) {
        water.stream.getMatrixAt(k, matrix)
        point.setFromMatrixPosition(matrix)
        if (point.y > land.level + 0.24) continue
        if (Math.abs(point.x - 11.09) > 0.69 || Math.abs(point.z + 2) > 0.73)
          throw Error('water outside plot 02')
        landed++
      }
    }
    expect(emitted).toBeGreaterThan(hz * 0.25)
    expect(landed).toBeGreaterThan(0)
    expect(tail).toBeGreaterThan(0)
    expect(water.stream.visible).toBe(false)
    expect(water.flow).toBe(0)
    expect(JSON.stringify(session.farm)).toBe(save)
  })

  it.each([65, 70, 90])('shares one rod and follows the reel from below at %i°', (fov) => {
    const { rig, frame, session, pose } = scene(5, fov)
    const { right, left, fishing } = rig
    const line = session.fishing
    line.origin = pose
    line.distance = line.cast = 15
    line.wait = 20
    expect(fishing.grip).toBe(rig.tools[4])
    expect(fishing.reelSeat.parent).toBe(fishing.grip)
    expect(fishing.crank.parent).toBe(fishing.reelSeat)
    expect(fishing.knob.parent).toBe(fishing.crank)
    // The whole view model may be uniformly compressed near obstacles.
    const separation = () =>
      left.socket.position.distanceTo(left.root.worldToLocal(fishing.knob.getWorldPosition(new Vector3())))
    line.phase = 'Charging'
    for (let i = 0; i < 60; i++) frame()
    expect(separation()).toBeGreaterThan(0.2)
    line.phase = 'Waiting'
    const initial = fishing.crank.rotation.x
    for (let i = 0; i < 120; i++) frame()
    expect(left.socket.position.y).toBeLessThan(-0.58)
    expect(separation()).toBeGreaterThan(0.2)
    expect(fishing.crank.rotation.x).toBe(initial)
    line.phase = 'Bite'
    for (let i = 0; i < 10; i++) frame()
    expect(separation()).toBeGreaterThan(0.02)
    for (const phase of ['Bite', 'Reeling'] as const) {
      line.phase = phase
      line.winding = phase === 'Reeling'
      const before = JSON.stringify(line)
      for (let i = 0; i < 60; i++) {
        frame(1 / 60, fov === 90)
        if (i < 20) continue
        expect(separation()).toBeLessThan(0.0001)
        expect(right.arm.position.y).toBeLessThan(right.socket.position.y)
        for (const limb of [left, right]) {
          expect(limb.elbow.distanceTo(limb.arm.position)).toBeCloseTo(0.27, 4)
          expect(limb.elbow.distanceTo(limb.shoulder)).toBeCloseTo(0.305, 4)
        }
      }
      expect(JSON.stringify(line)).toBe(before)
      if (phase === 'Bite') expect(fishing.crank.rotation.x).toBe(initial)
      expect(clearance(left.hand)).toBeGreaterThanOrEqual(0.017)
      expect(clearance(right.hand)).toBeGreaterThanOrEqual(0.017)
    }
    const wound = fishing.crank.rotation.x
    expect(wound).toBeGreaterThan(initial)
    line.winding = false
    for (let i = 0; i < 30; i++) frame()
    expect(fishing.crank.rotation.x).toBe(wound)
    expect(separation()).toBeLessThan(0.0001)
    line.cancel()
    for (let i = 0; i < 60; i++) frame()
    expect(left.socket.position.y).toBeLessThan(-0.58)
    expect(right.socket.position.y).toBeLessThan(-0.4)
  })

  it('retracts at the cabin wall, including the tip of the pole', () => {
    const { rig, pose, frame } = scene(5)
    const z = rig.right.socket.position.z
    pose.x = .28
    pose.z = 1.57
    pose.yaw = Math.PI
    for (let i = 0; i < 15; i++) frame()
    expect(rig.right.socket.position.z).toBeGreaterThan(z + 0.07)
    let far = -Infinity
    const point = new Vector3()
    rig.group.traverseVisible((obj) => {
      if (!(obj instanceof Mesh)) return
      const pos = obj.geometry.attributes.position!
      for (let i = 0; i < pos.count; i++)
        far = Math.max(far, point.fromBufferAttribute(pos, i).applyMatrix4(obj.matrixWorld).z)
    })
    expect(far).toBeLessThan(1.9)
  })
})

describe('VA-03A • contact and continuity', () => {
  it.each(['door', 'store-door1', 'store-door-1', 'window'])(
    'tracks %s on its moving 3D frame before releasing', id => {
      const { rig, frame, session, pose } = scene(0)
      const fixtures = session.fixtures
      const panel = fixtures.panels.find(p => p.body.id === id)!
      const b = panel.body
      const x = id === 'door' ? -.68 : id === 'window' ? -.67 : id.endsWith('-1') ? .79 : -.79
      const z = id === 'door' ? -.104 : -.099
      const y = id === 'window' ? 1.65 : 1.17
      Object.assign(pose, { x: b.x + x + .17, z: b.z - .422, yaw: Math.PI, pitch: -.76 })
      for (let i = 0; i < 20; i++) frame()
      expect(fixtures.use(b, pose, [], 1)).toBe('')
      const point = new Vector3(), target = new Vector3()
      const pad = new Vector3()
      const radius = id === 'door' ? .044 : id === 'window' ? .017 : .013
      const previous = rig.right.socket.getWorldPosition(new Vector3())
      let jump = 0
      for (let i = 1; i <= 90; i++) {
        session.time = i / 90
        fixtures.step(1 / 90, session.time, pose, [], false)
        frame(1 / 90)
        const a = b.yaw ?? 0
        target.set(b.x + x*Math.cos(a) + z*Math.sin(a), land.level + y, b.z - x*Math.sin(a) + z*Math.cos(a))
        rig.right.socket.getWorldPosition(point)
        jump = Math.max(jump, previous.distanceTo(point))
        previous.copy(point)
        if (i === 9 || i === 10) {
          expect(point.distanceTo(target)).toBeLessThan(.001)
          expect(rig.right.curls[1]).toBeGreaterThan(.74)
        }
        if (point.distanceTo(target) < .14) {
          // Test the actual moving pads, not just the socket centre.
          const hand = rig.right.hand
          const p = hand.geometry.attributes.position!
          let nearest = Infinity
          for (let k = 0; k < p.count; k++) {
            pad.fromBufferAttribute(p, k).applyMatrix4(hand.matrixWorld).sub(target)
            const localZ = pad.x * Math.sin(a) + pad.z * Math.cos(a)
            const localX = pad.x * Math.cos(a) - pad.z * Math.sin(a)
            const d = id === 'door' ? Math.hypot(localX, pad.y, localZ * .044 / .032) :
              Math.hypot(localX, localZ)
            nearest = Math.min(nearest, d)
          }
          expect(nearest).toBeGreaterThanOrEqual(radius)
          if (i === 9 || i === 10) expect(nearest - radius).toBeLessThan(.002)
        }
        expect(rig.right.elbow.distanceTo(rig.right.arm.position)).toBeCloseTo(.27, 5)
        expect(rig.right.elbow.distanceTo(rig.right.shoulder)).toBeCloseTo(.305, 5)
      }
      expect(jump).toBeLessThan(.14)
      expect(point.distanceTo(target)).toBeGreaterThan(.25)
      expect(rig.right.curls[1]).toBeLessThan(.2)
    },
  )

  it('does not grab air beyond reach or resume a cancelled gesture', () => {
    const { rig, frame, session, pose } = scene(0)
    pose.x = session.fixtures.door.body.x
    pose.yaw = Math.PI
    const { fixtures } = session
    fixtures.use(fixtures.door.body, pose, [], 1)
    session.time = .18
    for (let i = 0; i < 12; i++) frame()
    const { right } = rig
    expect(right.socket.position.distanceTo(right.shoulder)).toBeLessThan(.58)
    expect(Math.max(...right.curls)).toBeLessThan(.25)
    const held = right.socket.position.clone()
    for (let i = 0; i < 20; i++) frame(0)
    expect(right.socket.position.distanceTo(held)).toBeLessThan(.00001)
    delete fixtures.gesture
    frame()
    expect(right.socket.position.distanceTo(held)).toBeLessThan(.035)
    for (let i = 0; i < 40; i++) frame()
    expect(right.socket.position.y).toBeLessThan(-.58)
  })

  it('bounds shoulder and forearm lengths through rapid swaps at the pitch limits', () => {
    const { rig, pose, frame } = scene(0, 90)
    for (let i = 0; i < 200; i++) {
      pose.pitch = Math.sin(i / 21) * player.pitchLimit
      pose.yaw += .043
      frame(1/60, false, Math.floor(i/17) % 6)
      expect(rig.tools.filter(t => t.visible).length).toBeLessThanOrEqual(1)
      for (const limb of [rig.left, rig.right]) {
        expect(limb.elbow.distanceTo(limb.arm.position)).toBeCloseTo(.27, 5)
        expect(limb.elbow.distanceTo(limb.shoulder)).toBeCloseTo(.305, 5)
        expect(limb.curls.every(c => c >= 0 && c <= 1)).toBe(true)
      }
    }
  })
})

it('VA-03A • an out-of-reach serving stays open, then cups both palms at the sip', () => {
  const { rig, camera, pose, session } = scene(0)
  const cup = new Group(), anchor = new Group()
  cup.add(anchor)
  anchor.position.set(.112,.071,0)
  function serve(distance: number) {
    cup.position.copy(camera.position)
    cup.position.y -= .22
    cup.position.z -= distance
    rig.update(camera,pose,session,0,1/60,0,false,0,false,undefined,undefined,undefined,
      { anchor, weight: 1, radius: .008, cup })
  }
  serve(1.7)
  expect(Math.max(...rig.right.curls)).toBeLessThan(.32)
  serve(.35)
  const p = new Vector3(), q = new Vector3()
  expect(rig.right.socket.getWorldPosition(p).distanceTo(anchor.getWorldPosition(q))).toBeLessThan(.00001)
  expect(rig.left.socket.getWorldPosition(p).distanceTo(cup.position)).toBeLessThan(.05)
  expect(rig.right.curls[0]).toBeGreaterThan(.86)
})

it('VA-03A • same farm snapshot and contact ticks with hands enabled or omitted', () => {
  function replay(render: boolean) {
    const { session, frame, pose } = scene(0)
    session.status = 'ready'
    Object.assign(pose, { x: 11.09, z: -3.49, pitch: -.83, yaw: -Math.PI })
    for (const [i, action] of (['till','sow','water','pick'] as const).entries()) {
      if (action === 'pick') session.farm.plots['plot-2']!.growthMinutes = 20
      session.perform('plot-2', action, 'lettuce')
      expect(session.effect?.action).toBe(action)
      for (let j = 0; j < 70; j++) {
        session.step(1/60, false, 'normal', pose)
        if (render) frame(1/60, i === 2, i + 1)
      }
    }
    return { farm: session.farm, events: session.contacts.snapshot(), time: session.time }
  }
  expect(replay(true)).toEqual(replay(false))
})

it('VA-03A • fingers open from the pouch and the support palm follows the tilted base', () => {
  const { session, frame, rig, pose } = scene(2)
  Object.assign(pose, { x: 11.09, z: -3.49, pitch: -.83, yaw: -Math.PI })
  session.effect = { id:'plot-2', crop:'lettuce', phase:'tilled', action:'sow', start:0 }
  const point = new Vector3()
  session.time = .15
  frame()
  const curls = rig.left.curls.slice()
  expect(curls[0]).toBeGreaterThan(curls[3]!)
  expect(rig.gardening.release.distanceTo(rig.left.socket.localToWorld(point.set(.01,0,-.046)))).toBeLessThan(.00001)
  session.time = .42
  frame()
  expect(rig.left.curls[0]).toBeLessThan(curls[0]! / 2)
  rig.motion.reset(3)
  session.effect = { ...session.effect, start: .5, action: 'water' }
  for(let i=0;i<35;i++) {
    session.time = .5 + i / 60
    frame(1/60, false, 3)
    if (i > 15) {
      rig.gardening.support.getWorldPosition(point)
      expect(rig.left.socket.getWorldPosition(new Vector3()).distanceTo(point)).toBeLessThan(.001)
    }
  }
})

it('VA-03A • no free crank rotation during a fast hook, hold, pause or release', () => {
  const { session, pose, frame, rig } = scene(5)
  pose.z = -18.5
  const line = session.fishing
  line.origin = { ...pose }
  line.phase = 'Reeling'
  line.winding = true
  line.distance = line.cast = 12
  line.tension = 51
  const knob = new Vector3(), palm = new Vector3()
  for (let i = 1; i <= 70; i++) {
    line.elapsed = i / 60
    frame(1/60, true)
    if (rig.motion.rod.contact < 1) expect(rig.fishing.crank.rotation.x).toBe(0)
    if (rig.fishing.crank.rotation.x > 0) {
      expect(rig.left.hand.getWorldPosition(palm).distanceTo(rig.fishing.knob.getWorldPosition(knob))).toBeLessThan(.00001)
      expect(Math.min(...rig.left.curls)).toBeGreaterThan(.94)
    }
  }
  const angle = rig.motion.rod.turn
  expect(angle).toBeGreaterThan(1)
  for (let i = 0; i < 6; i++) frame(0, true)
  expect(rig.motion.rod.turn).toBe(angle)
  line.interrupt()
  frame()
  expect(rig.motion.rod.turn).toBe(angle)
  line.cancel()
  for (let i = 0; i < 35; i++) frame()
  expect(rig.motion.rod.contact).toBe(0)
})

it.each([3,25])('VA-03A • the second palm takes the butt, then releases before waiting at %i m', distance => {
  const {session,pose,rig,frame} = scene(5)
  const line = session.fishing
  pose.z = -18.5
  line.origin = {...pose}
  line.cast = line.distance = distance
  line.phase = 'Charging'
  const contact = new Vector3(), palm = new Vector3()
  const separation = () => rig.left.hand.getWorldPosition(palm).distanceTo(rig.butt.getWorldPosition(contact))
  for (let i=0; i<30; i++) frame()
  expect(separation()).toBeLessThan(.00001)
  expect(clearance(rig.left.hand)).toBeGreaterThanOrEqual(.017)
  line.phase = 'Casting'
  for (let i=0; i<30; i++) {
    line.elapsed = i / 60
    frame()
    if (i < 5) expect(separation()).toBeLessThan(.00001)
  }
  expect(separation()).toBeGreaterThan(.2)
  expect(rig.fishing.crank.rotation.x).toBe(0)
})

it.each([65,70,90])('VA-03A • pot, spoon and cup wait for the fingers at %i°', fov => {
  const {rig,session,pose,camera} = scene(0,fov)
  const table = teaTables[1]!, parent = new Group()
  parent.position.y = land.level
  const tray = teaSet(parent,table)
  Object.assign(pose,{ x:table.x+1.84, z:table.z+.79, yaw:1.15, pitch:-.5 })
  camera.position.set(pose.x,land.level+player.eye,pose.z)
  camera.rotation.set(pose.pitch,pose.yaw,0,'YXZ')
  camera.updateMatrixWorld()
  session.fixtures.drink = { table, kind:fov === 65 ? 'coffee' : 'tea', elapsed:0 }
  const grip = new Vector3(), p = new Vector3()
  const check = (limb: typeof rig.right, anchor: Group) => {
    anchor.getWorldPosition(grip).project(camera)
    limb.hand.getWorldPosition(p).project(camera)
    expect(Math.hypot(p.x-grip.x,p.y-grip.y)).toBeLessThan(.00001)
    expect(limb.curls[0]).toBeGreaterThan(.9)
    expect(limb.curls[4]).toBeGreaterThan(.9)
    expect(limb.arm.position.distanceTo(limb.elbow)).toBeCloseTo(.27,5)
  }
  for (let frame=0;frame<150;frame++) {
    const t = frame/30
    session.fixtures.drink.elapsed = t
    const gripPose = tray.update(session.fixtures,camera,fov === 90)!
    rig.update(camera,pose,session,0,1/30,0,fov === 90,0,false,undefined,undefined,undefined,gripPose)
    if (t <= .285 || t >= 1.99) expect(tray.pot.position.y).toBeCloseTo(.026,6)
    if (tray.pot.position.y > .026 || tray.cup.position.y > .046) check(rig.right,gripPose.anchor)
    if (t > 1.83 && t < 2.68) check(rig.left,gripPose.spoonGrip!.anchor)
    if (t > serving.pour && t < serving.filled) {
      expect(tray.stream.visible).toBe(true)
      const outlet = tray.spout.getWorldPosition(grip)
      expect(tray.stream.localToWorld(p.set(0,.5,0)).distanceTo(outlet)).toBeLessThan(.00001)
      expect(tray.stream.localToWorld(p.set(0,-.5,0)).distanceTo(tray.liquid.getWorldPosition(grip))).toBeLessThan(.00001)
    }
    if (t > serving.down+.18) expect(rig.right.curls[0]).toBeLessThan(.2)
  }
})

it.each(['window','drawer','gate'] as const)('VA-03A • follow the sliding %s at an angle and release on cancel', id => {
  const {session,pose,camera,frame,rig} = scene(0)
  const f = session.fixtures, panel = f[id], b = panel.body
  panel.reset(false)
  Object.assign(pose,{ x:b.x+.29,z:b.z-1.42,yaw:Math.PI-.14,pitch:-.39 })
  for (let i=0;i<15;i++) frame()
  expect(f.use(b,pose,[],1)).toBe('')
  const palm = new Vector3(), goal = new Vector3()
  for(let i=1;i<=12;i++) {
    session.time = i/60
    f.step(1/60,session.time,pose,[],true)
    frame()
    if (i<7) continue
    if (id==='gate') goal.set(.7,.84,-.189)
    else if (id==='window') goal.set(-.67,.65,-.099)
    else goal.set(0,.16,-.103-(b.d/2-.06))
    goal.x += b.x
    goal.y += land.level+(b.base??0)
    goal.z += b.z
    goal.project(camera)
    rig.right.hand.getWorldPosition(palm).project(camera)
    expect(Math.hypot(goal.x-palm.x,goal.y-palm.y)).toBeLessThan(.00001)
  }
  delete f.gesture
  rig.right.hand.getWorldPosition(palm)
  frame()
  expect(rig.right.hand.getWorldPosition(goal).distanceTo(palm)).toBeLessThan(.04)
  for (let i=0;i<30;i++) frame()
  expect(rig.right.hand.scale.x).toBe(1)
  expect(rig.right.socket.position.y).toBeLessThan(-.58)
})

describe('VA-04 · water and tackle', () => {
  it('C02–08 follows the wave under the marker, float, thread and entry spray', () => {
    const { rig, pose, session, frame } = scene(5)
    const f = session.fishing, tackle = rig.fishing
    const { bob, points, drops } = tackle
    pose.z = -18
    f.origin = { ...pose }
    f.cast = f.distance = 25
    f.phase = 'Charging'
    tackle.waterHeight = (x,z) => .14*Math.cos(2*(z+43)+.5*x)
    frame(0,true)
    const marker = tackle.effects.children.find((m): m is Mesh =>
      m instanceof Mesh && m.geometry.type === 'RingGeometry')!
    const rim = marker.geometry.getAttribute('position')
    const point = new Vector3()
    for (let i=0;i<rim.count;i++) {
      marker.localToWorld(point.fromBufferAttribute(rim,i))
      expect(point.y).toBeCloseTo(tackle.waterHeight(point.x,point.z)+.034,5)
    }
    f.phase = 'Casting'
    f.elapsed = flightTime(f.cast)
    frame(0,true)
    expect(bob.position.y).toBeCloseTo(.14)
    f.phase = 'Waiting'
    f.elapsed = .1
    frame(0,true)
    expect(bob.position.y).toBeCloseTo(.14)
    const splash = new Matrix4()
    drops.getMatrixAt(0,splash)
    expect(splash.elements[13]).toBeCloseTo(.14+.1*(1.34-.4905))
    tackle.waterHeight = () => -.14
    f.phase = 'Bite'
    f.elapsed = .16
    frame(0,true)
    expect(bob.position.y).toBeCloseTo(-.14-.146*bob.scale.y)
    expect(points.getY(36)).toBeCloseTo(bob.localToWorld(point.set(0,.073,0)).y)
    expect(f.distance).toBe(25)
  })

  it.each([false,true])('does not signal the wait deadline, steady=%s', steady => {
    const { rig, pose, session, frame } = scene(5)
    const f = session.fishing
    pose.z = -18
    f.origin = { ...pose }
    f.phase = 'Waiting'
    f.cast = f.distance = 25
    f.elapsed = 4
    session.time = 7
    const { bob, points, wake, trail, drops } = rig.fishing
    function sample(wait: number) {
      f.wait = wait
      frame(0,steady)
      return [bob.position.toArray(),bob.rotation.toArray(),wake.toArray(),points.array.slice()]
    }
    expect(sample(4.001)).toEqual(sample(8))
    expect(drops.visible).toBe(false)
    f.phase = 'Bite'
    f.elapsed = .16
    frame(1/60,steady)
    expect(bob.position.y).toBeLessThan(-.25)
    expect(bob.localToWorld(new Vector3(0,.26,0)).y).toBeGreaterThan(.1)
    expect(drops.visible).toBe(true)
    expect(drops.count).toBeLessThanOrEqual(steady ? 8 : 24)
    f.phase = 'Reeling'
    f.winding = true
    frame()
    expect(trail.w).toBeGreaterThan(0)
    expect(trail.y).toBeCloseTo(1)
    f.phase = 'Failed'
    frame()
    expect([rig.ripple.w,wake.w,trail.w]).toEqual([0,0,0])
    expect(drops.visible || bob.visible).toBe(false)
  })

  it('C04 C10 C13 reuses a single spray pool and clears it on cancel or swap', () => {
    const { rig, pose, session, frame } = scene(5)
    const f = session.fishing
    pose.z = -18
    f.origin = { ...pose }
    const { drops, bob, ripple, wake, effects } = rig.fishing
    const pool = drops.instanceMatrix
    for (const m of [3,25,3,25]) {
      f.phase = 'Waiting'
      f.elapsed = .1
      f.cast = f.distance = m
      frame()
      expect(ripple.toArray().slice(0,2)).toEqual([0,-18-m])
      expect(ripple.z).toBeCloseTo(.1)
      expect(drops.instanceMatrix).toBe(pool)
      expect(drops.visible).toBe(true)
      f.cancel()
      frame()
      expect([ripple.w,wake.w]).toEqual([0,0])
      expect(drops.visible || bob.visible || effects.getObjectByProperty('isLine',true)!.visible).toBe(false)
    }
    rig.fishing.landing(new Vector3(0,0,-21),.15,false,true)
    expect(drops.visible).toBe(true)
    expect(ripple.y).toBe(-21)
    frame(1/60,false,1)
    expect(drops.visible || effects.visible).toBe(false)
    expect(ripple.w).toBe(0)
  })
})

it.each([[1366,768],[844,390]])('VA-05 basket clears aim at %i × %i with a full load and Reduced Motion', (w,h) => {
  const { rig, camera, pose, frame, session } = scene(4)
  camera.aspect = w / h
  camera.updateProjectionMatrix()
  const basket = rig.basket
  expect(basket.load(0,false)).toBe(0)
  for (let i = 0; i < 3; i++)
    basket.update({
      action:'pick', crop:'tomato', id:'plot-5', phase:'mature', start:i,
      intent:{ action:'pick', id:'plot-5', slot:4, serial:i, press:i, start:i, state:'saved', revision:i+1 },
    }, i + .84)
  expect(basket.load(3,true)).toBeCloseTo(.016)
  expect(basket.load(2.84,false)).toBeGreaterThan(basket.load(2.84,true))
  expect(basket.group.children.filter(m => m.visible)).toHaveLength(8)
  session.time = 4
  pose.vz = -player.speed
  for (const pitch of [-.76,-1.17,-player.pitchLimit]) {
    pose.pitch = pitch
    for (const steady of [false,true]) {
      for (let i = 0; i < 20; i++) frame(1/60,steady)
      expect(closestToSight(rig.tools[3] as Mesh,camera)).toBeGreaterThan(.12)
      for (const fruit of basket.group.children) {
        const point = fruit.getWorldPosition(new Vector3()).project(camera)
        expect(point.x).toBeLessThan(-.08)
        expect(point.x).toBeGreaterThan(-1)
        expect(Math.abs(point.y)).toBeLessThan(1)
      }
    }
  }
  for (let i = 0; i < 40; i++) frame(1/60,true,2)
  expect(rig.tools[3]!.visible).toBe(false)
  expect(basket.group.children.filter(m => m.visible)).toHaveLength(8)
})

it.each([65,90])('VA-08A H08 tracks the moving brass knob at %i° in both directions',fov=>{
  const {rig,session,frame,pose,camera}=scene(0,fov)
  const f=session.fixtures, palm=new Vector3(), knob=new Vector3()
  Object.assign(pose,{x:2.18,z:4.12,yaw:-1.91,pitch:-.31})
  for(let n=0;n<16;n++)frame()
  for(const lit of [true,false]){
    expect(f.use(hearth,pose,[],1)).toBe('')
    expect(f.fire).toBe(lit)
    for(let i=0;i<60;i++){
      session.time+=1/60
      f.step(1/60,session.time,pose,[],false)
      frame()
      if(i<6 || i>12)continue
      const angle=f.warmth*1.48-.74
      knob.set(hearth.x-.503,land.level+.99+.129*Math.cos(angle),hearth.z+.72-.129*Math.sin(angle)).project(camera)
      rig.right.hand.getWorldPosition(palm).project(camera)
      expect(Math.hypot(knob.x-palm.x,knob.y-palm.y)).toBeLessThan(.00001)
    }
  }
})

it('VA-09 C08 emits one spatial cue per visible struggle at the retracted float', () => {
  const {rig, pose, session, frame} = scene(5)
  const f = session.fishing, tackle = rig.fishing
  pose.z = -18
  f.origin = {...pose}
  f.phase = 'Bite'
  f.cast = f.distance = 20
  f.elapsed = .1
  frame()
  f.phase = 'Reeling'
  f.distance = .4
  f.side = .06
  f.surge = .7
  session.time = .2
  frame()
  expect(tackle.struggle).toBeUndefined() // Bite spray is still active.
  session.time = .6
  frame()
  expect(tackle.struggle).toBe(tackle.bob.position)
  expect(tackle.struggle!.x).toBe(tackle.ripple.x)
  expect(tackle.struggle!.z).toBe(tackle.ripple.y)
  expect(tackle.struggle!.z).toBeLessThan(-19)
  frame(0)
  expect(tackle.struggle).toBeUndefined()
  session.time = 1.3
  frame()
  expect(tackle.struggle).toBeDefined()
  f.cancel()
  frame()
  expect(tackle.struggle).toBeUndefined()
})

it.each(['flowers','ornament'])('PF-04 keeps the %s grip without retaining retired room geometry', kind => {
  const { rig, session, camera, pose } = scene(0)
  if (kind === 'flowers') session.fixtures.preview = { ...session.fixtures.flowers }
  else expect(session.decor.lift('vase', [])).toBe(true)
  const placement = session.fixtures.preview ?? session.decor.held
  for (const name of ['before', 'after']) {
    const mesh = new Mesh()
    mesh.name = name
    let disposals = 0
    mesh.geometry.addEventListener('dispose', () => disposals++)
    rig.update(camera, pose, session, 0, 1/60, 0, true, 0, false,
      kind === 'flowers' ? mesh : undefined, undefined, undefined, undefined,
      kind === 'ornament' ? mesh : undefined)
    const held = rig.group.getObjectByName(name) as Mesh
    expect(held.visible).toBe(true)
    expect(held).not.toBe(mesh)
    expect(held.geometry).toBe(mesh.geometry)
    expect(held.material).toBe(mesh.material)
    rig.detachRoomProps()
    expect(held.parent).toBeNull()
    expect(disposals).toBe(0)
    expect(session.fixtures.preview ?? session.decor.held).toBe(placement)
    disposeScene(new Group().add(mesh))
    expect(disposals).toBe(1)
  }
})

describe('13.5 fishing water', () => {
  it('keeps three Low impacts at independent origins and recycles only an expired slot', () => {
    const { rig, session, frame, pose } = scene(5)
    const tackle = rig.fishing, f = session.fishing
    pose.z = -18
    f.origin = {...pose}
    f.cast = 8
    f.phase = 'Reeling'
    f.surge = .7
    tackle.low = true
    const slots = [...tackle.ripples]
    expect(slots).toHaveLength(3)
    const centers = []
    for (let i=0; i<3; i++) {
      session.time = i*.65
      f.distance = 4-i
      f.side = .2*i
      frame()
      centers.push([tackle.bob.position.x,tackle.bob.position.z])
      expect(tackle.ripple).toBe(slots[i])
    }
    frame(0)
    expect(slots.map(v=>[v.x,v.y])).toEqual(centers)
    expect(slots.map(v=>v.z)).toEqual([1.3,.65,0])
    expect(slots.every(v=>v.w>0)).toBe(true)
    session.time = 1.9
    frame()
    expect(slots.map(v=>v.w>0)).toEqual([false,true,true])
    session.time = 1.96
    f.distance = 1
    frame()
    expect(tackle.ripple).toBe(slots[0])
    expect(tackle.ripple.y).toBeCloseTo(tackle.bob.position.z)
    expect(slots.slice(1).map(v=>[v.x,v.y])).toEqual(centers.slice(1))
    expect(tackle.drops.count).toBeLessThanOrEqual(12)
    f.cancel()
    frame()
    expect(slots.every((ring,i)=>ring === tackle.ripples[i] && ring.w === 0)).toBe(true)
  })

  it.each([1/60, 1/12])('limits a near-bank reversal and holds one heading at low speed, dt=%f', dt => {
    const { rig, session, frame, pose } = scene(5)
    const { bob, trail, wake } = rig.fishing
    const f = session.fishing
    pose.z = -18
    f.origin = {...pose}
    f.cast = 8
    f.distance = 1.5
    f.phase = 'Reeling'
    f.surge = .7
    frame()
    // A run back out is almost a full 180-degree change in velocity.
    f.distance += 2*dt
    f.side = dt*.05
    session.time += dt
    frame(dt)
    const turn = Math.atan2(trail.x,trail.y)
    expect(turn).toBeGreaterThan(0)
    expect(turn).toBeLessThanOrEqual(2.4*dt+1e-6)
    expect(bob.rotation.y).toBeCloseTo(turn,6)
    expect([wake.x,wake.y]).toEqual([bob.position.x,bob.position.z])
    const nose = new Vector3(-1,0,0).transformDirection(rig.catchRig.fish!.matrixWorld)
    expect(Math.atan2(nose.x,nose.z)).toBeCloseTo(turn,5)
    for (const lateral of [-.1,.1,-.1,.1]) {
      f.side += lateral*dt
      session.time += dt
      frame(dt)
      expect(Math.atan2(trail.x,trail.y)).toBeCloseTo(turn,6)
    }
  })

  it('keeps bubbles in the Low pool and clears the near fish on cancel', () => {
    const { rig, session, frame, pose } = scene(5)
    const { fishing } = rig, { drops, hooked, trail } = fishing
    const pool = drops.instanceMatrix
    fishing.low = true
    pose.z = -18
    const f = session.fishing
    f.origin = {...pose}
    f.cast = f.distance = 8
    f.phase = 'Bite'
    for (const t of [.12, 1.5]) {
      session.time = f.elapsed = t
      frame()
      expect(drops.count).toBeGreaterThan(0)
      expect(drops.count).toBeLessThanOrEqual(12)
      expect(drops.instanceMatrix).toBe(pool)
    }
    f.phase = 'Reeling'
    frame()
    expect(hooked.y).toBe(0)
    f.distance = 2
    f.side = .4
    session.time += .1
    frame()
    expect(hooked.y).toBe(1)
    expect(trail.x).toBeGreaterThan(0)
    expect(trail.y).toBeGreaterThan(0)
    const paused = trail.clone()
    frame(0)
    expect(trail).toEqual(paused)
    f.cancel()
    frame()
    expect([hooked.y,trail.w]).toEqual([0,0])
  })

  it.each([-1,1])('throws a directional spray for a lateral run with sign %i', sign => {
    const { rig, session, frame, pose } = scene(5)
    pose.z = -18
    const f = session.fishing
    f.origin = {...pose}
    f.cast = f.distance = 8
    f.phase = 'Reeling'
    f.side = sign*.48
    f.surge = .75
    frame()
    const { ripple, drops } = rig.fishing
    const impact = ripple.x
    session.time += .16
    f.side *= .5
    frame()
    expect(ripple.x).toBe(impact)
    const m = new Matrix4()
    let shift = 0
    for (let i=0; i<drops.count; i++) {
      drops.getMatrixAt(i,m)
      shift += m.elements[12]-impact
    }
    expect(sign*shift/drops.count).toBeLessThan(-.08)
  })
})
