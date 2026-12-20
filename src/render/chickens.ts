import { Millwork } from './timber'
import {
  BoxGeometry,
  Color,
  Group,
  MathUtils,
  DynamicDrawUsage,
  InstancedMesh,
  Matrix4,
  MeshBasicMaterial,
  PlaneGeometry,
  CanvasTexture,
  Vector3,
} from 'three'
import { Coat } from './animalCoat'
import { feedingReach, legs, lowerHead, pulse } from './animalMotion'
import { animalMaterial, batchAnimal } from './animalBatch'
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
  ['#b28466', '#854937', '#dea85a', '#353339'],
  ['#eee0bf', '#bcb4a6', '#846b59', '#272832'],
] as const

export function chicken(group: Group, i: number, shadow: Group, response: Response) {
  const [base, shade, collar, tip] = plumage[i % plumage.length]!
  const p = new Coat(),
    root = joint(group),
    body = joint(root)
  const red = '#be3427',
    honey = new Color(collar),
    dark = new Color(tip)
  root.add(shadow)
  const mottling = (c: Color, x: number, y: number, z: number) => {
    const stripe = Math.sin(78 * z + 21 * y + i) * Math.cos(47 * x + 92 * y)
    c.lerp(honey, Math.max(0, z + 0.09) * 0.7).multiplyScalar(0.96 + 0.055 * stripe)
    return 1 + 0.008 * stripe
  }
  p.sweep(
    base,
    [
      [-0.307, 0.069, 0, 0],
      [-0.25, 0.032, 0.094, 0.083],
      [-0.164, 0, 0.144, 0.142],
      [-0.04, -0.01, 0.169, 0.173],
      [0.076, -0.006, 0.164, 0.181],
      [0.17, 0.017, 0.129, 0.152],
      [0.239, 0.034, 0.084, 0.094],
      [0.269, 0.043, 0, 0],
    ],
    false,
    32,
    4,
    mottling,
  )
  p.finish(body)
  const tail = joint(body, 0, 0.052, -0.169)
  for (let j = -4; j <= 4; j++) {
    const r = Math.abs(j)
    p.detail = r % 2
    p.feather(
      r % 2 ? shade : tip,
      j * 0.017,
      0.065 - r * 0.01,
      -0.088,
      0.036,
      0.154 - r * 0.011 + i * 0.002,
      -0.83 - r * 0.117,
      -j * 0.09,
    )
    p.detail = 2
    p.feather(base, j * 0.019, 0.037 - r * 0.008, -0.065, 0.036, 0.108, -1.16, -j * 0.1)
  }
  p.finish(tail)
  const wings = [-1, 1].map((s) => {
    const wing = joint(body, s * 0.126, 0.062, 0.058)
    p.detail = 0
    p.sweep(
      shade,
      [
        [-0.345, -0.032, 0, 0],
        [-0.265, -0.054, 0.027, 0.055],
        [-0.16, -0.063, 0.055, 0.1],
        [-0.065, -0.043, 0.056, 0.106],
        [0.007, -0.029, 0.038, 0.072],
        [0.039, -0.03, 0, 0],
      ],
      false,
      24,
      5,
      (c, _x, y, z, t) => {
        c.lerp(dark, 0.79 * (1 - t) ** 2)
        const vane = Math.sin((y - z * 0.22) * 164)
        c.multiplyScalar(0.94 + vane * 0.084)
        return 1 + 0.024 * vane
      },
    )
    for (let row = 0; row < 3; row++)
      for (let j = 0; j < 7; j++) {
        const t = j / 6
        p.detail = row ? 2 : 1
        p.oval(
          row ? (j % 3 ? base : shade) : j % 3 ? shade : collar,
          s * (0.043 - 0.026 * t * t + row * 0.002),
          -0.121 + row * 0.043 + t * 0.029 + 0.017 * Math.cos(t * 5),
          -0.092 - t * 0.18,
          0.008,
          0.022,
          0.075 - row * 0.01,
          -0.41 + 0.36 * t,
          s * (0.03 + 0.19 * t),
          0,
          8,
        )
      }
    p.finish(wing)
    return wing
  })
  const neck = joint(body, 0, 0.045, 0.148)
  p.detail = 0
  p.sweep(
    base,
    [
      [-0.062, -0.012, 0, 0],
      [-0.024, -0.008, 0.098, 0.088],
      [0.025, -0.013, 0.12, 0.113],
      [0.101, -0.009, 0.091, 0.079],
      [0.16, 0.031, 0.079, 0.076],
      [0.198, 0.061, 0.059, 0.06],
      [0.229, 0.085, 0, 0],
    ],
    true,
    28,
    4,
    (c, x, y, z, t) => {
      const streak = Math.pow(0.5 + 0.5 * Math.sin(Math.atan2(x, z - y * 0.46 + 0.03) * 19), 3)
      c.lerp(honey, (0.41 + 0.52 * streak) * Math.sin(Math.PI * t) ** 2)
      return 1 + 0.012 * streak
    },
  )
  const profile = joint(neck)
  p.finish(profile)
  const head = joint(neck, 0, 0.213, 0.084)
  const reach = feedingReach(neck, head, profile)
  response.head = head
  response.torso = body
  const comb = joint(head, 0, 0.077, 0)
  p.roughness = 0.72
  p.oval(red, 0, 0.008, 0.002, 0.014, 0.028, 0.084)
  for (let j = 0; j < 6; j++)
    p.oval(
      j % 2 ? red : '#cc3a2a',
      0,
      0.021,
      0.069 - j * 0.028,
      0.011,
      0.021 + 0.02 * Math.sin(j * 0.65),
      0.019,
      -0.51,
    )
  p.finish(comb)
  p.roughness = 0.91
  p.oval(base, 0, 0, 0, 0.087, 0.094, 0.1, 0, 0, 0, 22)
  p.roughness = 0.48
  p.sweep(
    '#efaa43',
    [
      [0.07, -0.009, 0, 0],
      [0.089, -0.008, 0.036, 0.023],
      [0.124, -0.013, 0.022, 0.016],
      [0.151, -0.024, 0.009, 0.008],
      [0.158, -0.032, 0, 0],
    ],
    false,
    12,
    2,
  )
  p.oval('#b66122', 0, -0.031, 0.109, 0.028, 0.01, 0.037, 0.04)
  for (const s of [-1, 1]) {
    p.oval(red, s * 0.017, -0.063, 0.073, 0.014, 0.041, 0.023, 0.19, 0, s * 0.2)
    p.detail = 1
    p.oval('#ca5037', s * 0.067, -0.006, 0.04, 0.017, 0.036, 0.041)
    p.oval('#ebbe94', s * 0.079, -0.036, 0.009, 0.009, 0.018, 0.015)
    p.oval('#763912', s * 0.022, 0.001, 0.111, 0.004, 0.004, 0.008)
    p.detail = 0
  }
  p.finish(head)
  const eyes = joint(head, 0, 0.011, 0.049)
  p.roughness = 0.29
  for (const s of [-1, 1]) {
    p.oval('#76321a', s * 0.08, 0, 0, 0.01, 0.018, 0.018)
    p.oval('#d67d29', s * 0.083, 0, 0, 0.01, 0.015, 0.015)
    p.oval('#211817', s * 0.088, 0, 0.003, 0.008, 0.012, 0.012)
    p.detail = 1
    p.oval('#fffbee', s * 0.095, 0.005, 0.007, 0.0025, 0.003, 0.003)
    p.detail = 0
  }
  p.finish(eyes)
  const gait = legs(p, root, 'chicken', base, shade)
  response.feet = gait.feet.map((f) => f.foot)
  let down = 0,
    tuck = 0,
    feeding = 0,
    forage = 0,
    dip = 0,
    lastStep = 0,
    nextSound = 0
  return (a: Agent, time: number, dt: number, audio: FarmAudio, volume: number, pan: number) => {
    const { mode, elapsed } = a
    const t = time + i * 4.31,
      extra = response.extra
    down = MathUtils.damp(down, +(mode === 'rest' || mode === 'sleep'), 4, dt)
    tuck = MathUtils.damp(tuck, +(mode === 'sleep'), 3, dt)
    const drink = mode === 'drink'
    feeding = MathUtils.damp(feeding, +((mode === 'eat' || drink) && Math.cos(a.yaw - a.facing) > 0.96), 8, dt)
    forage = MathUtils.damp(forage, +(mode === 'forage'), 7, dt)
    const beat = mode === 'forage' ? 9 : drink ? 4.6 : 7.4
    dip = MathUtils.damp(dip, progress((Math.sin(beat * elapsed + i * 0.43) + 0.32) / 1.2), 26, dt)
    const like = response.lean,
      breath = Math.sin(t * 3.25) * extra
    root.position.y = 0.015 * MathUtils.smoothstep(a.z, 9.39, 9.61)
    gait.step(a, dt, down, 0.235 - 0.12 * down)
    const wave = gait.beat
    const preen =
      pulse(t + 3, 12 + i * 0.36, 1.68) * (1 - down) * (1 - gait.walk) * (1 - response.look) * (1 - like) * extra
    body.position.z = 0.01 * feeding
    neck.position.z = 0.148 + 0.026 * feeding
    body.position.y = 0.314 - down * 0.119 + 0.003 * breath + 0.012 * wave * wave - like * 0.031
    body.scale.x = 1 + 0.012 * breath
    body.rotation.z = wave * 0.041 + like * 0.044 * extra
    // The head holds while the breast travels, then catches up quickly.
    const step = (gait.phase * 2) % 1
    neck.rotation.order = 'YXZ'
    neck.rotation.x =
      tuck * 0.96 + like * 0.27 - response.lift + (progress((step - 0.61) / 0.39) - step + 0.27) * 0.55 * gait.walk
    neck.rotation.y = tuck * 2.34 + response.yaw + preen * 2.1
    head.rotation.x = -0.31 * tuck + 0.035 * breath - 0.09 * wave - 0.28 * like + preen * 0.68
    head.rotation.z = like * 0.4 + response.look * 0.21
    head.rotation.y = 0.34 * Math.sin(t * 1.47) * Math.cos(t * 0.93) * (1 - gait.walk) * extra
    // The soft comb yields away from the stroking hand.
    comb.rotation.z = -1.16 * response.press
    const align = reach(a, feeding, dt, 0.104, 0.044)
    lowerHead(neck, head, 0.012 + 0.21 * (1 - dip), 1.02, -0.032, 0.158, forage)
    lowerHead(neck, head, response.surface + (drink ? 0.19 : 0.107) * (1 - dip), 0.73, -0.032, 0.158, feeding, align)
    eyes.scale.y = Math.max(0.04, 1 - Math.max(response.closed, tuck, pulse(t, 4.3 + i * 0.29, 0.16)))
    tail.rotation.x = 0.046 * breath - 0.103 * wave + 0.084 * like * Math.sin(t * 12) * extra
    tail.rotation.y = 0.052 * Math.sin(t * 4) * extra
    for (let j = 0; j < 2; j++) wings[j]!.rotation.z = (j * 2 - 1) * (0.027 * breath + like * 0.22 + preen * 0.26)
    if (!volume) return
    const stride = a.walked / species.chicken.stride
    if (a.speed && Math.floor(stride * 2) !== lastStep) {
      lastStep = Math.floor(stride * 2)
      audio.hen('step', volume, pan, i)
    }
    if (time >= nextSound) {
      if ((feeding + forage) * dip > 0.78) {
        audio.hen(drink ? 'sip' : 'peck', volume, pan, i)
        nextSound = time + 0.39
      } else if (mode === 'look' || mode === 'idle') {
        audio.hen('cluck', volume, pan, i)
        nextSound = time + 4.2 + i * 1.4
      }
    }
  }
}

export function chickens(batch: Batch, quality: string) {
  const near = quality === 'low' ? 4 : quality === 'high' ? 8 : 6
  const far = near * 2.5
  const group = new Group()
  const material = animalMaterial()
  const references = new Map<string, ReturnType<typeof batchAnimal>['geometry']>()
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
    residents.length * 5,
  )
  shadows.instanceMatrix.setUsage(DynamicDrawUsage)
  group.add(shadows)
  const local = new Matrix4(),
    footprint = new Matrix4(),
    footprintScale = new Vector3()
  const actors = new Map<
    string,
    {
      root: Group
      shadow: Group
      animate: ReturnType<typeof chicken>
      response: Response
      skin: ReturnType<typeof batchAnimal>
      lod: number
      sampled: number
      behind: boolean
    }
  >()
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
  const bySpecies=new Map(bins.map(b=>[b.k,b]))
  let last = 0
  let called = 0
  function update(session: FarmSession, eye: { x: number; z: number; yaw: number }, sound: FarmAudio, hand?: Vector3, steady = false) {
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
    const sin = Math.sin(eye.yaw), cos = Math.cos(eye.yaw)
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
        shadow.position.y = 0.016
        const response = new Response()
        const animate =
          r.species === 'chicken'
            ? chicken(root, r.slot, shadow, response)
            : r.species === 'duck'
              ? duck(root, r, shadow, response)
              : livestock(root, r, shadow, response)
        const skin = batchAnimal(shadow.parent!, material, references.get(r.species))
        if (!references.has(r.species)) references.set(r.species, skin.geometry)
        actor = { root, shadow, animate, response, skin, lod: -1, behind: false, sampled: session.time - dt }
        actors.set(r.id, actor)
      }
      actor.root.visible = d < 39
      if (!actor.root.visible) continue
      const agePose = session.time - actor.sampled
      const lod = d < near + (actor.lod === 2 ? 0.65 : -0.65) ? 2 : d < far + (actor.lod === 0 ? -1 : 1) ? 1 : 0
      const changed = actor.lod !== lod
      if (changed) {
        actor.lod = lod
        const ranges = actor.skin.userData.ranges
        actor.skin.geometry.setDrawRange(lod === 0 ? ranges[2] : 0, ranges[lod])
      }
      // Keep nearby sound and hand anchors at full rate. Outside the
      // audio radius, a rear actor still needs a pose for reflections.
      const behind = d >= 10 && x * sin + z * cos > 3
      const visibleAgain = actor.behind && !behind
      actor.behind = behind
      const interval = behind ? 1 / 8 : lod === 0 ? 1 / 15 : 1 / 30
      if (changed || visibleAgain || d < 10 || agePose < 0 || agePose >= interval) {
        const delta = agePose < 0 ? 1 : agePose
        actor.sampled = session.time
        actor.response.extra = steady ? 0 : 1
        actor.response.surface = a.mode === 'drink' ? water.position.y + 0.02 : grain.position.y + 0.043
        if (r.species !== 'chicken') {
          const bin = bySpecies.get(r.species)!
          const height = r.species === 'cow' ? 0.48 : r.species === 'duck' ? 0.156 : 0.31
          actor.response.surface =
            (height + (a.mode === 'drink' ? bin.drink.position.y + 0.033 : bin.food.position.y + 0.058)) /
            actor.shadow.parent!.scale.x
        }
        actor.response.update(a, session, eye, hand, delta)
        const pan = (x * cos - z * sin) / Math.max(1, d)
        if (
          volume &&
          g?.kind === 'food' &&
          g.species === r.species &&
          g.intent.serial !== called &&
          age >= touchAt.food &&
          age < 0.8 &&
          a.mode !== 'sleep' &&
          a.mode !== 'rest' &&
          a.mode !== 'home'
        ) {
          called = g.intent.serial
          if (r.species === 'chicken') sound.hen('cluck', volume * 0.38, pan, r.slot)
          else sound.voice(r.species, volume * 0.34, pan)
        }
        actor.animate(a, session.time, delta, sound, volume, pan)
      }
      const anchor = actor.shadow
      anchor.parent!.updateMatrix()
      anchor.updateMatrix()
      shadows.setMatrixAt(shadows.count++, local.multiplyMatrices(anchor.parent!.matrix, anchor.matrix))
      if (lod > 0)
        for (const foot of actor.response.feet) {
          const bird = actor.response.feet.length === 2
          const size = (bird ? 0.18 : 0.28) * Math.max(0.4, 1 - foot.position.y * 5)
          footprint
            .makeRotationX(-Math.PI / 2)
            .scale(footprintScale.set(size, size * 1.26, 1))
            .setPosition(foot.position.x, 0.012, foot.position.z + 0.021)
          shadows.setMatrixAt(shadows.count++, local.multiplyMatrices(anchor.parent!.matrix, footprint))
        }
    }
    shadows.visible = shadows.count > 0
    if (shadows.visible) {
      shadows.instanceMatrix.needsUpdate = true
      shadows.computeBoundingSphere()
    }
  }
  function anchor(id: string, head: boolean) {
    const actor = actors.get(id)
    return actor ? (head ? actor.response.head : actor.response.torso) : brooms.get(id)
  }
  return { group, update, anchor }
}
