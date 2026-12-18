import { Millwork } from './timber'
import {
  BoxGeometry,
  CylinderGeometry,
  Group,
  MathUtils,
  DynamicDrawUsage,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  CanvasTexture,
  type Vector3,
} from 'three'
import { batchAnimal } from './animalBatch'
import { Parts, joint } from './parts'
import { BatchJoint, type Batch } from './batch'
import { duck, livestock } from './livestock'
import { Response } from './response'
import { progress, stations, touchAt } from '../animals/gesture'
import { paddocks, generator } from '../world/layout'
import { pens, resident, residents, species } from '../animals/config'
import { inNest } from '../animals/actions'
import type { Agent } from '../animals/ai'
import type { FarmSession } from '../farm/session'
import type { FarmAudio } from '../audio/farm'

const plumage = [
  ['#fff1ce', '#f1d5a1', '#ce945d', '#875037'],
  ['#d77c36', '#ab4f23', '#f2b458', '#372c30'],
  ['#49434a', '#252833', '#c28a5d', '#16252a'],
] as const

function chicken(group: Group, i: number, shadow: Group, response: Response) {
  const [base, shade, collar, tip] = plumage[i % plumage.length]!
  const red = '#c82a26',
    gold = '#e5942c'
  const p = new Parts()
  const root = joint(group)
  root.add(shadow)
  const body = joint(root)
  p.oval(base, 0, 0, -0.016, 0.174, 0.187, 0.259, 0.16, 0, 0, 26)
  p.oval(base, 0, 0.009, 0.12, 0.146, 0.162, 0.143, -0.35, 0, 0, 20)
  for (const side of [-1, 1]) {
    p.oval(shade, side * 0.071, -0.1, -0.012, 0.075, 0.115, 0.104)
    for (let j = 0; j < 7; j++) {
      p.feather(
        j % 2 ? shade : base,
        side * (0.112 - j * 0.009),
        0.035 - j * 0.012,
        -0.16 - j * 0.009,
        0.049,
        0.098,
        -1.9,
        0.25 * -side,
      )
    }
  }
  p.finish(body)
  const tail = joint(body, 0, 0.044, -0.163)
  for (let j = -4; j <= 4; j++) {
    const r = Math.abs(j)
    p.feather(
      r % 2 ? shade : tip,
      j * 0.017,
      0.077 - r * 0.01,
      -0.08,
      0.038,
      0.14 - r * 0.008,
      -0.79 - r * 0.1,
      -j * 0.084,
    )
    p.feather(r % 2 ? base : shade, j * 0.022, 0.071 - r * 0.013, -0.033, 0.036, 0.092, -0.93, -j * 0.09)
  }
  p.finish(tail)
  const wings = [-1, 1].map((s) => {
    const wing = joint(body, s * 0.13, 0.064, 0.064)
    p.oval(shade, s * 0.02, -0.049, -0.099, 0.048, 0.108, 0.177, -0.28, 0, 0, 16)
    for (let j = 0; j < 8; j++) {
      p.oval(
        j % 2 ? tip : shade,
        s * (0.039 + j * 0.001),
        -0.118 + j * 0.018,
        -0.143 - j * 0.009,
        0.013,
        0.024,
        0.098,
        -0.5 + j * 0.067,
        s * 0.28,
      )
    }
    for (let row = 0; row < 3; row++)
      for (let j = 0; j < 5; j++) {
        p.oval(
          (j + row) % 3 ? base : shade,
          s * (0.055 + row * 0.004),
          -0.09 + row * 0.039 + j * 0.006,
          -0.033 - j * 0.037,
          0.014,
          0.033,
          0.05,
          -0.64 - j * 0.04,
          0,
          s * 0.15,
        )
      }
    p.finish(wing)
    return wing
  })

  const neck = joint(body, 0, 0.044, 0.115)
  p.oval(base, 0, 0.078, 0.028, 0.112, 0.159, 0.113, 0.32, 0, 0, 20)
  for (let j = 0; j < 19; j++) {
    const a = (j * Math.PI * 2) / 19
    p.feather(
      j % 3 ? collar : base,
      Math.sin(a) * 0.105,
      0.068,
      0.029 + Math.cos(a) * 0.108,
      0.023,
      0.085,
      Math.PI - 0.29,
      a,
    )
  }
  p.finish(neck)
  const head = joint(neck, 0, 0.202, 0.076)
  response.head = head
  response.torso = body
  p.oval(base, 0, 0, 0, 0.089, 0.095, 0.099, 0, 0, 0, 24)
  p.oval(red, 0, 0.084, 0.007, 0.02, 0.034, 0.09)
  for (let j = 0; j < 5; j++)
    p.oval(
      j % 2 ? red : '#dd3828',
      0,
      0.103,
      0.075 - j * 0.032,
      0.016,
      0.03 + 0.019 * Math.sin(j * 0.88),
      0.024,
      -0.35,
    )
  p.add(new CylinderGeometry(0.003, 0.041, 1, 12), '#ffb239', 0, -0.012, 0.116, 0.91, 0.086, 0.64, 1.73)
  p.oval('#bc6320', 0, -0.032, 0.113, 0.03, 0.012, 0.038, 0.06)
  for (const s of [-1, 1]) {
    p.oval(red, s * 0.02, -0.068, 0.072, 0.019, 0.048, 0.029, 0.13, 0, s * 0.22)
    p.oval('#e45137', s * 0.069, -0.007, 0.04, 0.017, 0.042, 0.041)
    p.oval('#f2c499', s * 0.081, -0.039, 0.008, 0.009, 0.02, 0.015)
    p.oval('#763912', s * 0.022, 0, 0.117, 0.004, 0.004, 0.008)
  }
  p.finish(head)
  const eyes = joint(head, 0, 0.008, 0.049)
  for (const s of [-1, 1]) {
    p.oval('#642612', s * 0.081, 0, 0, 0.012, 0.023, 0.023)
    p.oval('#f6ab40', s * 0.084, 0, 0, 0.012, 0.019, 0.019)
    p.oval('#20151a', s * 0.09, 0.001, 0.003, 0.009, 0.015, 0.015)
    p.oval('#fffbee', s * 0.098, 0.007, 0.009, 0.0035, 0.004, 0.004)
  }
  p.finish(eyes)
  const feet = [-1, 1].map((s) => {
    const foot = joint(root, s * 0.068, 0.03, 0)
    p.add(new CylinderGeometry(0.015, 0.01, 1, 8), gold, 0, 0.069, 0, 1, 0.143, 1, -0.12)
    for (const j of [-1, 0, 1])
      p.oval(gold, j * 0.019, -0.005, 0.031, 0.009, 0.009, 0.05 - Math.abs(j) * 0.01, 0, j * 0.61)
    p.oval('#c66a18', 0, 0, -0.017, 0.009, 0.008, 0.034, 0.15)
    p.finish(foot)
    return foot
  })
  let walk = 0,
    down = 0,
    tuck = 0,
    peck = 0,
    drink = 0,
    lastStep = 0,
    nextSound = 0
  return (a: Agent, time: number, dt: number, audio: FarmAudio, volume: number, pan: number) => {
    const { mode, elapsed } = a
    const blend = (v: number, target: boolean, k = 7) => MathUtils.damp(v, +target, k, dt)
    walk = blend(walk, a.speed > 0, 16)
    down = blend(down, mode === 'rest' || mode === 'sleep', 4)
    tuck = blend(tuck, mode === 'sleep', 3)
    const like = response.lean
    peck = blend(peck, mode === 'eat' || mode === 'forage')
    drink = blend(drink, mode === 'drink')
    const t = time + i * 4.3
    const stride = a.walked / species.chicken.stride
    const wave = Math.sin(stride * Math.PI * 2) * walk
    const beat = mode === 'forage' ? 9 : mode === 'drink' ? 4.6 : 7.4
    const dip = Math.max(0, Math.sin(beat * elapsed)) ** 2
    const bite = (peck + drink) * dip
    const breath = Math.sin(t * 3.25)
    root.position.set(a.x, a.z > 9.5 ? 0.015 : 0, a.z)
    root.rotation.y = a.yaw
    body.position.y =
      0.315 - down * 0.104 + 0.006 * breath + 0.018 * wave * wave - bite * 0.022 - like * 0.045
    body.rotation.z = wave * 0.048 + like * Math.sin(t * 9) * 0.07
    body.rotation.x = peck * 0.21 + drink * 0.1
    neck.rotation.x =
      peck * (0.52 + dip * (mode === 'forage' ? 1.48 : 0.42)) +
      drink * (0.14 + dip * 0.97) +
      tuck * 0.86 +
      like * 0.32 +
      0.12 * wave - response.lift
    neck.rotation.y = tuck * 2.18 + response.yaw
    head.rotation.x = 0.035 * breath - 0.09 * wave - 0.28 * like - 0.4 * drink * (1 - dip) - bite * 0.24
    head.rotation.z = like * 0.48 + response.look * .26
    head.rotation.y = 0.39 * Math.sin(t * 1.47) * Math.cos(t * 0.93) * (1 - peck - drink - walk * 0.7)
    eyes.scale.y = Math.max(0.055, 1 - Math.max(like, tuck, Math.sin(1.61 * t) ** 160))
    tail.rotation.x = 0.058 * breath - 0.15 * wave + 0.14 * like * Math.sin(t * 16)
    tail.rotation.y = 0.1 * Math.sin(t * 4)
    for (const [j, foot] of feet.entries()) {
      const phase = (stride + j * 0.5) % 1
      foot.position.z = (phase < 0.5 ? 0.25 - phase : phase - 0.75) * species.chicken.stride * walk
      foot.position.y = 0.021 + Math.max(0, -Math.sin(phase * Math.PI * 2)) * 0.059 * walk
      foot.rotation.x = -foot.position.z * 5.7
      wings[j]!.rotation.z = (j * 2 - 1) * (0.035 * breath + like * (0.24 + 0.19 * Math.sin(t * 17)))
    }
    if (!volume) return
    if (walk > 0.5 && Math.floor(stride * 2) !== lastStep) {
      lastStep = Math.floor(stride * 2)
      audio.hen('step', volume, pan, i)
    }
    if (time >= nextSound) {
      if (bite > 0.78) {
        audio.hen(drink > 0.4 ? 'sip' : 'peck', volume, pan, i)
        nextSound = time + 0.39
      } else if (mode === 'look' || mode === 'idle') {
        audio.hen('cluck', volume, pan, i)
        nextSound = time + 4.2 + i * 1.4
      }
    }
  }
}

export function chickens(batch: Batch) {
  const group = new Group()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, '#210e04ac')
  gradient.addColorStop(1, '#210e0400')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  // One translucent contact batch, using the original animated anchors.
  const shadows = new InstancedMesh(
    new PlaneGeometry(0.76, 0.93),
    new MeshBasicMaterial({ map: new CanvasTexture(canvas), transparent: true, depthWrite: false }),
    residents.length,
  )
  shadows.instanceMatrix.setUsage(DynamicDrawUsage)
  group.add(shadows)
  const local = new Matrix4()
  const actors = new Map<string, { root: Group; shadow: Group; animate: ReturnType<typeof chicken>; response: Response }>()
  const p = new Parts()
  const brooms = new Map<string, BatchJoint>()
  let moving: string | undefined
  for (const b of stations.values()) if (b.kind === 'broom') {
    const brush = new BatchJoint()
    brush.position.set(b.x+.098, 0, b.z)
    brush.rotation.z = .14
    batch.group.add(brush)
    brush.include(batch.put('log', '#c69259', 0,.91,0,.055,1.36,.055))
    for (let i = -14; i <= 14; i++)
      brush.include(batch.put('log', i%2 ? '#d6a752' : '#f3cf80', i*.012,.245,0,.035,.48,.08,0,0,i*.028))
    brush.include(batch.put('box', '#88412d',0,.37,0,.32,.065,.11))
    for (const y of [.316,.43]) brush.include(batch.put('box','#b99055',0,y,0,.308,.021,.094))
    brush.include(batch.put('log','#895933',0,1.45,0,.062,.24,.062))
    brooms.set(b.id, brush)
  }
  const gate = joint(group, 23, 0, 4.5)
  const timber = new Millwork()
  for (const s of [-1,1]) {
    timber.board('#925632',s*.87,.56,0,.124,1.1,.177)
    for (const y of [.34,.86]) {
      timber.board('#c98648',0,y,s*.12,1.96,.15,.08)
      for (const x of [-.87,.87]) {
        p.add(new BoxGeometry(), '#424441',x,y,s*.16,.061,.127,.016)
        p.oval('#d69b5f',x,y,s*.17,.017,.017,.01,0,0,0,6)
      }
    }
    p.add(new BoxGeometry(), '#986343', .7,.84,s*.164,.261,.08,.027)
    p.oval('#efb765',.7,.84,s*.189,.109,.026,.026,0,0,0,10)
  }
  const diagonal = new BoxGeometry()
  p.add(diagonal,'#ba7841',0,.6,0,1.69,.096,.159,0,0,.31)
  timber.build(gate,batch.maps.wood)
  p.finish(gate)
  const rand = generator(345)
  p.add(new BoxGeometry(), '#c88734', 0, 0, 0, 2.24, 0.04, 0.85)
  for (let n = 0; n < 360; n++)
    p.oval(
      n % 2 ? '#ffda72' : '#e9a936',
      rand() * 2.14 - 1.07,
      rand() * 0.018 + 0.02,
      rand() * 0.74 - 0.37,
      0.027,
      0.016,
      0.036,
      0,
      rand() * 6,
      0,
      6,
    )
  const grain = p.finish(group)
  p.add(new BoxGeometry(), '#519799', 0, 0, 0, 2.24, 0.04, 0.85)
  for (let j = 0; j < 16; j++)
    p.oval('#a0dcdc', rand() * 2 - 1, 0.021, rand() * 0.74 - 0.37, 0.04 + rand() * 0.06, 0.003, 0.009)
  const water = p.finish(group)
  const nests = [-1, 1, 0].map((s) =>
    Array.from({ length: 6 }, (_, j) => {
      p.oval(
        !s ? '#cce7da' : j % 2 ? '#ffebbc' : '#fff4da',
        (s ? 25 + 1.9 * s : 33.4) + ((j % 2) - 0.5) * 0.18,
        s ? 1.2 : 0.85,
        (s ? 12.83 : 13.23) + Math.floor(j / 2) * 0.18,
        0.076,
        0.109,
        0.076,
        0.35,
        0,
        0.21 - j * 0.12,
        16,
      )
      return p.finish(group)
    }),
  )
  const bins = pens.map((k) => {
    const x = paddocks[k],
      z = k === 'duck' ? 9 : 25
    const h = k === 'duck' ? 0.156 : k === 'cow' ? 0.48 : 0.31
    p.add(new BoxGeometry(), '#468d92', x + 2.17, h, z, 2.69, 0.065, 0.77)
    for (let i = 0; i < 28; i++)
      p.oval('#a2dad2', x + 0.92 + rand() * 2.45, h + 0.035, z + rand() * 0.6 - 0.3, 0.075, 0.004, 0.009)
    const drink = p.finish(group)
    p.add(new BoxGeometry(), '#c99b42', x - 2.17, h, z, 2.69, 0.065, 0.77)
    for (let i = 0; i < 280; i++)
      p.add(
        new BoxGeometry(),
        i % 3 ? '#e3b74f' : '#8a963d',
        x - 3.36 + rand() * 2.38,
        h + 0.07 * rand(),
        z + rand() * 0.54 - 0.27,
        0.03,
        0.027,
        k === 'duck' ? 0.031 : 0.264,
        0,
        rand() * 6,
      )
    return { k, drink, food: p.finish(group) }
  })
  let last = 0
  let called = 0
  function update(session: FarmSession, eye: { x: number; z: number; yaw: number }, sound: FarmAudio, hand?: Vector3) {
    const { herd } = session.status === 'error' ? session.inspection : session.farm
    const dt = Math.max(0, session.time - last)
    last = session.time
    const g = session.caring
    const age = g ? session.time - g.intent.start : Infinity
    const sweeping = g?.kind === 'clean' && age < g.duration &&
      g.intent.state !== 'failed' && g.intent.state !== 'cancelled' && g.intent.state !== 'denied'
      ? g.intent.id : undefined
    for (const [id, mesh] of brooms) {
      if (id !== sweeping && id !== moving) continue
      const b = stations.get(id)!
      const clean = sweeping === id ? progress(age/touchAt.clean)*(1-progress((age-.91)/.31)) : 0
      const sweep = clean ? clean * Math.sin((age-touchAt.clean)*9) : 0
      mesh.position.set(b.x+.098+sweep*.48, .018*clean, b.z-.48*clean)
      mesh.rotation.set(-.19*clean,0,.14*(1-clean)+.23*sweep)
      mesh.sync()
    }
    moving = sweeping
    function level(value: number, id: string) {
      if (g?.intent.id !== id || age > .91) return value
      return g.before + (value-g.before)*progress((age-touchAt.food-.1)/.44)
    }
    for (const { k, drink, food } of bins) {
      const water = level(herd.pens[k].water, k+'-water')
      const feed = level(herd.pens[k].food, k+'-food')
      drink.visible = water > 0
      food.visible = feed > 0
      const depth = k === 'duck' ? .09 : .19
      drink.position.y = depth * (water / species[k].capacity - 1)
      food.position.y = depth * (feed / species[k].capacity - 1)
    }
    gate.position.x = session.gate.x
    const seeds = level(herd.food, 'grain'), pond = level(herd.water, 'pond')
    grain.visible = seeds > 0
    water.visible = pond > 0
    grain.position.set(22, .096 + seeds*.021, 7)
    water.position.set(28, .096 + pond*.021, 7)
    for (const [i, nest] of nests.entries()) {
      const id = i === 2 ? 'nest-duck' : i ? 'nest1' : 'nest-1'
      const count = g?.intent.id === id && age < touchAt.egg ? g.before : inNest(herd,id)
      nest.forEach((egg, j) => (egg.visible = j < count))
    }
    // A failed purchase can revert the just-added animal before the next update.
    for (const [id, actor] of actors) if (!herd.animals.some((a) => a.id === id)) actor.root.visible = false
    shadows.count = 0
    for (const [i, a] of session.agents.entries()) {
      const x = a.x - eye.x,
        z = a.z - eye.z,
        d = Math.hypot(x, z)
      const volume = dt ? Math.max(0, 1 - d / 10) ** 2 : 0
      const r = resident(herd.animals[i]!.id)
      let actor = actors.get(r.id)
      if (!actor) {
        const root = joint(group)
        const shadow = new Group()
        shadow.rotation.x = -Math.PI / 2
        shadow.position.y = .016
        const response = new Response()
        const animate =
          r.species === 'chicken'
            ? chicken(root, r.slot, shadow, response)
            : r.species === 'duck'
              ? duck(root, r, shadow, response)
              : livestock(root, r, shadow, response)
        batchAnimal(shadow.parent!)
        actor = { root, shadow, animate, response }
        actors.set(r.id, actor)
      }
      actor.root.visible = d < 39
      if (!actor.root.visible) continue
      actor.response.update(a, session, eye, hand, dt)
      const pan = (x * Math.cos(eye.yaw) - z * Math.sin(eye.yaw)) / Math.max(1, d)
      if (volume && g?.kind === 'food' && g.species === r.species && g.intent.serial !== called &&
        age >= touchAt.food && age < .8 && a.mode !== 'sleep' && a.mode !== 'rest' && a.mode !== 'home') {
        called = g.intent.serial
        if (r.species === 'chicken') sound.hen('cluck',volume*.38,pan,r.slot)
        else sound.voice(r.species,volume*.34,pan)
      }
      actor.animate(
        a,
        session.time,
        dt,
        sound,
        volume,
        pan,
      )
      const anchor = actor.shadow
      anchor.parent!.updateMatrix()
      anchor.updateMatrix()
      shadows.setMatrixAt(shadows.count++, local.multiplyMatrices(anchor.parent!.matrix, anchor.matrix))
    }
    shadows.visible = shadows.count > 0
    if (shadows.visible) {
      shadows.instanceMatrix.needsUpdate = true
      shadows.computeBoundingSphere()
    }
  }
  function anchor(id: string, head: boolean) {
    const actor = actors.get(id)
    return actor ? head ? actor.response.head : actor.response.torso : brooms.get(id)
  }
  return { group, update, anchor }
}
