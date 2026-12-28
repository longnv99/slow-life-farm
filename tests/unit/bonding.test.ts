import { feedPile, floor, surface } from '../../src/render/feed'
import { legs } from '../../src/render/animalMotion'
import { Coat } from '../../src/render/animalCoat'
import { batchAnimal, animalMaterial } from '../../src/render/animalBatch'
import { chicken, chickens } from '../../src/render/chickens'
import { duck, livestock } from '../../src/render/livestock'
import type { FarmAudio } from '../../src/audio/farm'
import { worldVersion } from '../../src/persistence/world'
import { expect, it, vi } from 'vitest'
import { CanvasTexture, Mesh, ShaderMaterial, Color, Group, InstancedMesh, Matrix4, PerspectiveCamera, Vector3 } from 'three'
import { Batch, BatchJoint } from '../../src/render/batch'
import { kinds, regions, species, type Species } from '../../src/animals/config'
import { consume, supplies } from '../../src/animals/herd'
import { stations, touchAt } from '../../src/animals/gesture'
import { homePose } from '../../src/core/preview'
import { FarmSession } from '../../src/farm/session'
import { validFarm } from '../../src/farm/farm'
import { careRhythm, presentContacts } from '../../src/render/contact'
import { hands } from '../../src/render/hands'
import { Response } from '../../src/render/response'
import { Interaction } from '../../src/world/interaction'
import { land, player } from '../../src/world/layout'
import { expanded } from '../fullFarm'

const dt = 1/60
it('moves just the brush instances with the grip and returns to rest without drift', () => {
  const brush = new BatchJoint()
  brush.position.set(25,0,14)
  brush.rotation.z = .14
  const mesh = new InstancedMesh(undefined, undefined, 3)
  const item: Parameters<BatchJoint['include']>[0] = {
    matrix: new Matrix4().makeTranslation(0,1.11,0), color: new Color(),
  }
  brush.include(item)
  item.bind!(mesh,1)
  for (const x of [24.9,25.4,25]) {
    brush.position.x = x
    brush.sync()
    const matrix = new Matrix4()
    mesh.getMatrixAt(1,matrix)
    const grip = brush.localToWorld(new Vector3(0,1.11,0))
    expect(new Vector3().setFromMatrixPosition(matrix).distanceTo(grip)).toBeLessThan(.00001)
    if (x === 25) expect(grip.distanceTo(new Vector3().setFromMatrixPosition(item.matrix))).toBeLessThan(.00001)
  }
  expect(mesh.instanceMatrix.updateRanges.every(r => r.start === 16 && r.count === 16)).toBe(true)
})

async function scene(k: Species, fail = false) {
  const data = expanded()
  const index = data.herd.animals.findIndex(a => a.species === k)
  const a = data.herd.animals[index]!
  a.produced = 1
  expect(validFarm(data)).toBe(true)
  const session = new FarmSession(() => {})
  let saved = { data, schemaVersion: worldVersion, savedAt: 1, revision: 1 }
  await session.load(async () => ({
    load: async () => saved,
    backup: async () => null,
    commit: async data => {
      if (fail) throw Error('quota')
      saved = { ...saved, data, revision: saved.revision+1 }
      return saved
    },
  }))
  const eye = { ...homePose(), x:a.x, z:a.z+1.49, pitch:Math.atan2(species[k].height*.54-player.eye,1.49) }
  return { session, agent:session.agents[index]!, index, eye, a, input:new Interaction(session), disk:()=>saved }
}

it.each(kinds)('PB-05A %s stops a moving animal and follows the head through a stroke', async k => {
  const {session, agent, eye, input, a, disk, index} = await scene(k)
  agent.mode = 'wander'
  agent.speed = .65
  input.update(eye,'act',dt,false,false,false,false,a.id,1)
  expect(agent.mode).toBe('pet')
  expect(agent.speed).toBe(0)
  const camera = new PerspectiveCamera(70,16/9,.04,120)
  camera.position.set(eye.x,land.level+player.eye,eye.z)
  camera.rotation.set(eye.pitch,0,0,'YXZ')
  const rig = hands(), head = new Group()
  head.position.set(a.x,land.level+species[k].height-.15,a.z+.25)
  const audio = {play:vi.fn(),care:vi.fn()}
  for (let frame=0; frame<60; frame++) {
    session.step(dt,false,'normal',eye)
    head.position.x += .003
    rig.update(camera,eye,session,0,dt,0,frame>32,0,false,undefined,undefined,head)
    presentContacts(session.contacts,session.time,audio)
    expect(audio.care).toHaveBeenCalledTimes(session.time < touchAt.pet ? 0 : 1)
    if (frame > 22) {
      const at = rig.right.socket.getWorldPosition(new Vector3())
      expect(Math.abs(at.x-head.position.x)).toBeLessThan(.05)
      expect(at.y-head.position.y).toBeGreaterThan(.09)
      expect(at.y-head.position.y).toBeLessThan(.21)
    }
  }
  expect(session.care(a.id,eye)).toContain('lại sau')
  await session.flush()
  expect(disk().data.herd.animals[index]!.bond).toBe(5)
  expect(agent.x).toBe(a.x)
  expect(agent.z).toBe(a.z)
})

it.each(kinds)('PB-05A %s distinguishes an attentive animal from a sleeper and preserves interrupted meals', async k => {
  const {session, agent, eye, a, index} = await scene(k)
  const look = new Response()
  Object.assign(agent, regions[k].food[0])
  const id = k === 'chicken' ? 'grain' : k+'-food'
  session.care(id,eye)
  session.time = .28
  look.update(agent, session, eye, new Vector3(a.x+1,1,a.z+1), .24)
  expect(look.lift).toBeGreaterThan(0)
  const bin = supplies(session.farm.herd,k)
  expect(bin.food).toBe(species[k].capacity)
  expect(session.care(id,eye)).toContain('đầy')
  agent.mode = 'eat'
  session.care(a.id,eye)
  session.step(dt,false,'normal',eye)
  expect(session.farm.herd.animals[index]!.hunger).toBe(a.hunger)
  expect(supplies(session.farm.herd,k)).toMatchObject({food:bin.food,water:bin.water})
  agent.mode = 'sleep'
  expect(session.care(a.id,eye)).toContain('ngủ')
  const sleep = new Response()
  session.care(k === 'chicken' ? 'pond' : k+'-water',eye)
  sleep.update(agent,session,eye,undefined,.25)
  expect(sleep.lift).toBe(0)
  expect(agent.mode).toBe('sleep')
  expect(session.gather(a.id,1,3)).toContain('ngủ')
})

it.each(['goat','cow'] as const)('PB-05A %s pail clears the hooves on either side and catches the stream', async k => {
  const {session, eye, input, a} = await scene(k)
  input.update(eye,4,dt)
  input.update(eye,'act',dt,true)
  const rig = hands()
  rig.motion.reset(4)
  const camera = new PerspectiveCamera(70,16/9,.04,120)
  camera.position.set(eye.x,land.level+player.eye,eye.z)
  const torso = new Group()
  const scale = k === 'cow' ? 1.49 : 1
  torso.scale.setScalar(scale)
  torso.position.set(a.x,land.level+.583*scale,a.z)
  session.time = .63
  for (const side of [-1,1]) {
    torso.rotation.y = side*Math.PI/2
    rig.update(camera,eye,session,4,dt,0,false,0,true,undefined,undefined,torso)
    const {pail,stream,milk} = rig.care.kit
    expect(stream.visible && pail.visible).toBe(true)
    const local = torso.worldToLocal(pail.position.clone())
    expect(Math.sign(local.x)).toBe(-side)
    const gap = Math.hypot(Math.abs(local.x)-.139,local.z+.291)
    expect(gap*scale).toBeGreaterThan(.143*pail.scale.x+.055*scale)
    // Local +Y follows the falling stream from the fingers into the pail.
    const end = stream.localToWorld(new Vector3(0,.5,0))
    expect(end.distanceTo(milk.getWorldPosition(new Vector3()))).toBeLessThan(.00001)
  }
})

for (const k of ['goat','cow','sheep'] as const) {
  it.each(['release','produced','slot','away','complete','quota'])('PB-05A '+k+' final step %s', async end => {
    const {session, agent, eye, input, a, disk, index} = await scene(k,end === 'quota')
    const spec = species[k], rhythm = careRhythm(), sound = {play:vi.fn(), care:vi.fn()}
    input.update(eye,4,dt)
    input.update(eye,'act',dt,true)
    const intent = session.contacts.last!
    expect(intent.state).toBe('started')
    const active = () => {
      session.step(dt,false,'normal',eye)
      input.update(eye,undefined,dt,true)
      for (let i=0;i<2;i++) rhythm(session.caring,session.time,sound)
    }
    for (let i=1; i<spec.hold*60; i++) active()
    expect(agent.mode).toBe('collect')
    expect(sound.play).toHaveBeenCalledTimes(k === 'sheep' ? 5 : 3)
    expect(session.farm.inventory[spec.product]).toBe(0)
    if (end === 'produced') a.produced++
    if (end === 'away') agent.x += 3
    if (end === 'slot' || end === 'release') input.update(eye,end === 'slot' ? 0 : undefined,dt,false)
    else active()
    await session.flush()
    expect(input.collecting).toBe(false)
    expect(intent.state).toBe(end === 'complete' ? 'saved' : end === 'quota' ? 'failed' : 'cancelled')
    session.gather(a.id,1,spec.hold,intent)
    expect(disk().data.inventory[spec.product]).toBe(end === 'complete' ? spec.yield : 0)
    expect(session.inspection.herd.animals[index]!.collected).toBe(end === 'complete' ? 1 : 0)
    if (end === 'complete') console.log(k,intent,sound.play.mock.calls)
  })
}

it.each(['nest-1','nest1','nest-duck','broom','pond','cow-food','duck-water'])(
  'PB-05A %s times one contact even across a five-tick frame',async id => {
    const {session,eye} = await scene(id === 'nest-duck' ? 'duck' : 'chicken')
    if (id === 'nest1') session.farm.herd.animals[1]!.produced = 1
    session.care(id,eye)
    const g = session.caring!, audio = {play:vi.fn(),care:vi.fn()}
    expect(g.intent.id).toBe(id)
    for (let frame=0;frame<15;frame++) {
      const time = frame*dt*5
      presentContacts(session.contacts,time,audio)
      expect(audio.care).toHaveBeenCalledTimes(time < touchAt[g.kind] ? 0 : 1)
    }
    await session.flush()
    expect(g.intent).toMatchObject({state:'saved',revision:2})
  })

it('VA-03A • the rendered petting palm meets a near head, with bounded reach at a distant head', async () => {
  const {session,eye,input,a} = await scene('goat')
  input.update(eye,'act',dt,false,false,false,false,a.id,1)
  const rig = hands(), head = new Group(), hand = rig.right
  const camera = new PerspectiveCamera(70,16/9,.04,120)
  camera.position.set(eye.x,land.level+player.eye,eye.z)
  session.time = .5
  const palm = new Vector3(), goal = new Vector3()
  for (const distance of [.43,1.52,.45]) {
    head.position.copy(camera.position)
    head.position.z -= distance
    head.position.y -= .48
    rig.update(camera,eye,session,0,dt,0,true,0,false,undefined,undefined,head)
    hand.hand.getWorldPosition(palm)
    hand.socket.getWorldPosition(goal)
    expect(palm.distanceTo(rig.care.palm)).toBeLessThan(.00001)
    if (distance < .5) expect(palm.distanceTo(goal)).toBeLessThan(.00001)
    else expect(palm.distanceTo(goal)).toBeGreaterThan(.5)
    expect(hand.root.worldToLocal(palm).distanceTo(hand.shoulder)).toBeLessThan(.7)
    expect(hand.sleeve.scale.z).toBe(1)
    expect(hand.arm.position.distanceTo(hand.elbow)).toBeCloseTo(.27,5)
  }
})

it.each(kinds)('VA-03A • the visible pads track the moving %s crown during contact', async k => {
  const { session, eye, input, a } = await scene(k)
  input.update(eye,'act',dt,false,false,false,false,a.id,1)
  const camera = new PerspectiveCamera(70,16/9,.04,120)
  camera.position.set(eye.x,land.level+player.eye,eye.z)
  camera.rotation.set(eye.pitch,eye.yaw,0,'YXZ')
  const rig = hands(), head = new Group(), {hand} = rig.right
  head.scale.setScalar(k === 'cow' ? 1.49 : k === 'sheep' ? .95 : 1)
  const bird = k === 'duck' || k === 'chicken'
  const radius = k === 'chicken' ? .095 : k === 'duck' ? .102 : k === 'sheep' ? .2 : .159
  const center = new Vector3(), p = new Vector3()
  for (const t of [.32,.5,.69,.86,1.12]) {
    session.time = t
    head.rotation.set(.16*Math.cos(3*t),.56*t,.28*Math.sin(4*t))
    head.position.set(a.x+.11*t,land.level+species[k].height-.15,a.z+.25)
    rig.update(camera,eye,session,0,dt,0,t>.6,0,false,undefined,undefined,head)
    head.localToWorld(center.set(0,0,bird ? 0 : k === 'sheep' ? .068 : .022))
    // Map the real moving vertices back along their rays to the animal's
    // depth. This catches a correctly placed socket with a displaced mesh.
    const vertices = hand.geometry.attributes.position!
    let nearest = Infinity
    hand.updateWorldMatrix(true,false)
    for (let i=0;i<vertices.count;i++) {
      p.fromBufferAttribute(vertices,i).applyMatrix4(hand.matrixWorld)
      p.sub(camera.position).divideScalar(hand.scale.x).add(camera.position)
      nearest = Math.min(nearest, p.distanceTo(center) / head.scale.y)
    }
    expect(nearest-radius).toBeGreaterThanOrEqual(-.0001)
    expect(nearest-radius).toBeLessThan(.005)
    expect(rig.right.arm.position.distanceTo(rig.right.elbow)).toBeCloseTo(.27,5)
  }
})

it.each(kinds)('VA-06 %s plants the stance foot in world space through straight steps and turns', async (k) => {
  const { agent } = await scene(k)
  const root = new Group()
  root.scale.setScalar(k === 'cow' ? 1.49 : k === 'sheep' ? 0.95 : 1)
  const gait = legs(new Coat(), root, k, '#cc9988', '#663322')
  const p = new Vector3(),
    toe = new Vector3(),
    toes = gait.feet.map(() => new Vector3()),
    previous = gait.feet.map(() => new Vector3())
  let locked = 0,
    turning = 0
  for (let frame = 0; frame < 240; frame++) {
    if (frame < 150) {
      agent.z += species[k].speed * dt
      agent.walked += species[k].speed * dt
      agent.yaw = 0
    } else agent.yaw += dt * 2.3
    gait.step(agent, dt, 0, gait.feet.length === 2 ? 0.215 : 0.542)
    for (const [i, f] of gait.feet.entries()) {
      const last = previous[i]!
      f.foot.getWorldPosition(p)
      f.foot.localToWorld(toe.set(0, 0, 0.06))
      if (frame && f.last > 0.1 && f.last < 0.49) {
        expect(p.distanceTo(last)).toBeLessThan(1e-6)
        expect(toe.distanceTo(toes[i]!)).toBeLessThan(1e-6)
        if (frame < 150) locked++
        else turning++
      }
      expect(p.y).toBeGreaterThanOrEqual(0)
      last.copy(p)
      toes[i]!.copy(toe)
    }
  }
  expect(locked).toBeGreaterThan(60)
  expect(turning).toBeGreaterThan(30)
})

it.each(kinds)('VA-06 %s keeps one skin, reaches the feed and wakes without mutating simulation', async (k) => {
  const { agent, session } = await scene(k)
  const root = new Group(),
    shadow = new Group(),
    response = new Response()
  const animate =
    k === 'chicken'
      ? chicken(root, 0, shadow, response)
      : (k === 'duck' ? duck : livestock)(root, agent.home, shadow, response)
  const skin = batchAnimal(shadow.parent!, animalMaterial())
  const [far, mid, near] = skin.userData.ranges
  expect(far).toBeLessThan(mid)
  expect(mid).toBeLessThanOrEqual(near)
  expect(skin.geometry.index!.count).toBe(far + near)
  expect(skin.skeleton.bones.length).toBeLessThan(32)
  const state = structuredClone(session.farm)
  const tip =
    k === 'chicken'
      ? new Vector3(0, -0.032, 0.158)
      : k === 'duck'
        ? new Vector3(0, -0.05, 0.225)
        : new Vector3(0, -0.171, 0.269)
  const level = k === 'chicken' ? 0.202 : k === 'duck' ? 0.214 : k === 'cow' ? 0.538 : 0.368
  const scale = shadow.parent!.scale.x
  const point = new Vector3(),
    last = new Vector3()
  response.surface = level / scale
  Object.assign(agent, { x: 0, z: 0, yaw: 0, facing: 0 })
  const graze = k === 'goat' ? 'browse' : k === 'duck' || k === 'chicken' ? 'forage' : 'graze'
  for (const mode of ['idle', 'eat', 'drink', 'sleep', 'idle', graze] as const) {
    agent.mode = mode
    let min = Infinity
    const surface = mode === 'drink' ? level - 0.045 : level
    response.surface = surface / scale
    for (let frame = 0; frame < 180; frame++) {
      session.time += dt
      agent.elapsed = frame * dt
      animate(agent, session.time, dt, {} as FarmAudio, 0, 0)
      if (frame % 15 === 0 && (mode === 'sleep' || mode === 'idle' || mode === graze)) {
        // Joint centres can clear the floor while the mesh cuts through it.
        root.updateMatrixWorld()
        const position = skin.geometry.getAttribute('position')
        let floor = Infinity
        for (let i = 0; i < position.count; i++) {
          skin.getVertexPosition(i, point).applyMatrix4(skin.matrixWorld)
          floor = Math.min(floor, point.y)
        }
        expect(floor).toBeGreaterThanOrEqual(0)
      }
      response.head.localToWorld(point.copy(tip))
      if (session.time > dt) expect(point.distanceTo(last)).toBeLessThan(0.14)
      last.copy(point)
      if ((mode === 'eat' || mode === 'drink') && frame > 60) {
        min = Math.min(min, point.y)
        if (point.y < surface + 0.01) expect(point.z).toBeGreaterThan(species[k].radius + 0.08)
      }
    }
    if (mode === 'eat' || mode === 'drink') expect(Math.abs(min - surface)).toBeLessThan(0.012)
  }
  expect(session.farm).toEqual(state)
})

it.each(kinds)('VA-06 %s clears the near board with a full and almost empty trough', async (k) => {
  const { agent } = await scene(k)
  const root = new Group(), shadow = new Group(), response = new Response()
  const hen = k === 'chicken', duckling = k === 'duck', cow = k === 'cow'
  const animate = hen ? chicken(root, 0, shadow, response)
    : (duckling ? duck : livestock)(root, agent.home, shadow, response)
  const skin = batchAnimal(shadow.parent!, animalMaterial())
  const g = skin.geometry, position = g.getAttribute('position'), joint = g.getAttribute('skinIndex')
  const headIndex = skin.skeleton.bones.findIndex(b => b.parent === response.head)
  const rim = hen ? 6.54 : duckling ? 8.6 : 24.6
  const top = (hen ? 0.24 : duckling ? 0.22 : cow ? 0.56 : 0.38) + 0.026
  const point = new Vector3()
  for (const kind of ['food', 'water'] as const) {
    const station = agent.zone[kind][agent.home.slot]!
    const food = kind === 'food'
    for (const count of [1, species[k].capacity]) {
      // Opposite limits of the arrival window, including residual yaw.
      const short = count === 1
      const level = hen ? 0.096 + count * 0.021 + (food ? 0.043 : 0.02)
        : (duckling ? 0.156 : cow ? 0.48 : 0.31)
          + (duckling ? 0.09 : 0.19) * (count / species[k].capacity - 1) + (food ? 0.058 : 0.033)
      expect(surface(k,count,food)).toBeCloseTo(level,6)
      response.surface = level / shadow.parent!.scale.x
      Object.assign(agent, {
        x: station.x, z: station.z + (short ? -0.068 : 0.035),
        yaw: short ? -0.19 : 0.19, facing: 0, mode: food ? 'eat' : 'drink',
      })
      let clearance = Infinity, mouth = Infinity
      for (let frame = 0; frame <= 180; frame++) {
        agent.elapsed = frame * dt
        animate(agent, 7 + agent.elapsed, frame ? dt : 1, {} as FarmAudio, 0, 0)
        if (frame < 40 || frame % 6) continue
        root.updateMatrixWorld()
        for (let i = 0; i < position.count; i++) {
          // The production batch binds each vertex rigidly to one bone.
          const index = joint.getX(i)
          point.fromBufferAttribute(position, i).applyMatrix4(skin.skeleton.bones[index]!.matrixWorld)
          if (Math.abs(point.z - rim) < 0.0485) clearance = Math.min(clearance, point.y - top)
          if (index === headIndex && point.z > rim + 0.05) mouth = Math.min(mouth, point.y)
        }
      }
      expect(clearance).toBeGreaterThanOrEqual(0)
      expect(Math.abs(mouth - level)).toBeLessThan(0.012)
    }
  }
})

it('VA-06 fleece follows committed collection and the existing growth clock', async () => {
  const { agent, eye, session, index } = await scene('sheep')
  const response = new Response(),
    a = session.farm.herd.animals[index]!
  response.update(agent, session, eye, undefined, 1)
  expect(response.fleece).toBe(1)
  a.collected = a.produced
  response.update(agent, session, eye, undefined, 1)
  expect(response.fleece).toBeCloseTo(0.78, 2)
  a.progress = species.sheep.minutes * 30
  response.update(agent, session, eye, undefined, 1)
  expect(response.fleece).toBeCloseTo(0.89, 2)
})

it.each(kinds)(
  'VA-06 %s advances the last step clear of the feeder and restores the pose after culling',
  async (k) => {
    const { agent } = await scene(k)
    const root = new Group()
    const scale = k === 'cow' ? 1.49 : k === 'sheep' ? 0.95 : 1
    root.scale.setScalar(scale)
    const gait = legs(new Coat(), root, k, '#eeddbb', '#664422')
    const station = agent.zone.food[0]!
    const step = species[k].speed * dt
    Object.assign(agent, { mode: 'food', x: station.x, z: station.z - 90 * step, yaw: 0 })
    for (let frame = 0; frame < 135; frame++) {
      if (frame < 90) {
        agent.walked += step
        agent.z += step
      } else agent.mode = 'eat'
      gait.step(agent, dt, 0, gait.feet.length === 2 ? 0.215 : 0.542)
      for (const f of gait.feet) {
        const foot = f.foot.getWorldPosition(new Vector3())
        expect(foot.z + 0.117 * scale).toBeLessThan(station.z + species[k].radius)
      }
    }
    agent.z -= 2
    agent.walked += 2
    agent.yaw = Math.PI
    agent.speed = species[k].speed
    gait.step(agent, 2, 0, gait.feet.length === 2 ? 0.215 : 0.542)
    expect(root.position.z).toBe(agent.z)
    expect(gait.phase).toBeCloseTo(agent.walked / species[k].stride)
  },
)

it('VA-06 can draw a sheep before purchase commits and after rollback', async () => {
  const { agent, session, eye } = await scene('sheep')
  const response = new Response()
  const saved = session.inspection
  const previous = structuredClone(saved)
  previous.herd.animals.length = agent.index
  const inspection = vi.spyOn(session, 'inspection', 'get').mockReturnValue(previous)
  response.update(agent, session, eye, undefined, dt)
  expect(response.fleece).toBe(1)
  inspection.mockRestore()
  response.update(agent, session, eye, undefined, dt)
  expect(response.fleece).toBe(1)
})

it('11.6B pours, consumes and isolates bill and duck ripples from dry ground and reduced motion', async () => {
  const { session, agent, eye, index } = await scene('duck')
  const ctx = {createRadialGradient: () => ({addColorStop:vi.fn()}),fillRect:vi.fn()}
  const texture = new CanvasTexture()
  vi.stubGlobal('document',{createElement:() => ({getContext:() => ctx})})
  const build = () => chickens(new Batch({pine:texture,wood:texture,soil:texture}),'low',new Color())
  let flock: ReturnType<typeof build>
  try {
    flock = build()
  } finally {
    vi.unstubAllGlobals()
  }
  const sound = {voice:vi.fn(),hen:vi.fn()} as unknown as FarmAudio
  const draw = (time:number, steady=false) => {
    session.time=time
    flock.update(session,eye,sound,undefined,steady)
  }
  const at = (x:number,z:number) => flock.group.children.find(o => o instanceof Mesh &&
    o.position.x === x && o.position.z === z) as Mesh
  const water = at(38.17,9), pond = at(36,5.25), grain = at(33.83,9)
  const ring = (mesh:Mesh) => (mesh.material as ShaderMaterial).uniforms.ring!.value
  draw(0)
  expect(water.visible || grain.visible).toBe(false)
  session.care('duck-water',eye)
  draw(.42)
  expect(water.visible).toBe(false)
  draw(.76)
  expect(water.position.y).toBeGreaterThan(floor)
  expect(water.position.y).toBeLessThan(surface('duck',3,false))
  expect(ring(water).w).toBe(1)
  draw(1.5)
  expect(water.position.y).toBeCloseTo(surface('duck',3,false))
  session.care('duck-food',eye)
  draw(2.6)
  expect(grain.visible).toBe(true)
  expect(grain.scale.y).toBeCloseTo(1)
  const b = stations.get('duck-food')!
  grain.geometry.computeBoundingBox()
  const box = grain.geometry.boundingBox!
  expect(box.min.y).toBe(0)
  expect(Math.max(-box.min.x,box.max.x)).toBeLessThan(b.w/2-.035)
  expect(Math.max(-box.min.z,box.max.z)).toBeLessThan(b.d/2-.035)
  Object.assign(agent,agent.zone.water[0],{mode:'drink',yaw:0,facing:0})
  for(let i=0;i<90;i++) draw(3+i*dt)
  expect(ring(water).z).toBeGreaterThan(3)
  Object.assign(agent,{mode:'wander',speed:1,x:36,z:7})
  draw(5,true)
  draw(5.1)
  expect(ring(pond).w).toBe(0)
  agent.z=5.25
  draw(5.2)
  expect(ring(pond).w).toBe(1)
  draw(5.3,true)
  expect(ring(pond).w).toBe(0)
  for(let n=2;n>=0;n--) {
    for(const key of ['food','water'] as const) session.farm.herd=consume(session.farm.herd,index,key)
    draw(6-n*.1)
    expect(water.position.y).toBeCloseTo(surface('duck',n,false))
    expect(grain.scale.y).toBeCloseTo((surface('duck',n,true)-floor)/(surface('duck',3,true)-floor))
    expect(grain.visible).toBe(n>0)
    expect(water.visible).toBe(n>0)
  }
})

it.each(['chicken','duck'] as const)('11.6B Low %s fills the mound within the original triangle budget', k => {
  const root = new Group()
  const fill = feedPile(root,k,true)
  expect(root.children).toHaveLength(1)
  const mesh = root.children[0] as Mesh
  const station = stations.get(k === 'duck' ? 'duck-food' : 'grain')!
  const g = mesh.geometry
  // The previous 22 × 9 box and 1,090 four-sided kernels.
  expect(g.index!.count/3).toBeLessThanOrEqual(4*(22*9+22+9)+1090*4)
  expect(g.groups).toHaveLength(0)
  const p = g.getAttribute('position')
  const cells = new Uint16Array(24*6)
  const width = station.w-.07, depth = station.d-.07
  for (let i=0;i<p.count;i++) {
    const x = p.getX(i)/width+.5, z = p.getZ(i)/depth+.5
    if (x<0 || x>=1 || z<0 || z>=1) throw Error('Feed crosses the inner board')
    if (p.getY(i)>0) cells[Math.floor(z*6)*24+Math.floor(x*24)]!++
  }
  // Require coverage even in the least populated patch, including the ends.
  expect(Math.min(...cells)).toBeGreaterThan(10)
  fill(surface(k,1,true))
  expect(mesh.scale.y).toBeGreaterThan(0)
  expect(mesh.scale.y).toBeLessThan(1)
  fill(floor)
  expect(mesh.visible).toBe(false)
})
