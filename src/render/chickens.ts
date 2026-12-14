import {
  BoxGeometry,
  BufferGeometry,
  Color,
  CylinderGeometry,
  Euler,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  CanvasTexture,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { generator } from '../world/layout'
import { residents, species } from '../animals/config'
import { inNest } from '../animals/actions'
import type { Agent } from '../animals/ai'
import type { FarmSession } from '../farm/session'
import type { FarmAudio } from '../audio/farm'

const plumage = [
  ['#fff1ce', '#f1d5a1', '#ce945d', '#875037'],
  ['#d77c36', '#ab4f23', '#f2b458', '#372c30'],
  ['#49434a', '#252833', '#c28a5d', '#16252a'],
] as const

// Bake painted parts into a single mesh per joint. Local +Z points toward the beak.
class Parts {
  pieces: BufferGeometry[] = []
  add(
    g: BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const paint = new Color(color)
    const attr = g.getAttribute('position')
    const colors = []
    for (let i = 0; i < attr.count; i++) {
      const light = 0.9 + 0.16 * attr.getY(i)
      colors.push(paint.r * light, paint.g * light, paint.b * light)
    }
    g.setAttribute('color', new Float32BufferAttribute(colors, 3))
    g.scale(w, h, d)
      .applyQuaternion(new Group().quaternion.setFromEuler(new Euler(rx, ry, rz, 'YXZ')))
      .translate(x, y, z)
    this.pieces.push(g)
  }
  oval(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
    detail = 10,
  ) {
    this.add(new SphereGeometry(1, detail, Math.max(5, detail / 2)), color, x, y, z, w, h, d, rx, ry, rz)
  }
  feather(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    len: number,
    rx: number,
    ry: number,
    rz = 0,
  ) {
    const g = new SphereGeometry(1, 10, 8)
    const p = g.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const v = p.getY(i)
      p.setXYZ(i, p.getX(i) * (1 - 0.28 * v), v, p.getZ(i) - v * v * 0.96)
    }
    g.computeVertexNormals()
    this.add(g, color, x, y, z, w, len, 0.014, rx, ry, rz)
  }
  finish(parent: Group) {
    const mesh = new Mesh(
      mergeGeometries(this.pieces),
      new MeshStandardMaterial({ vertexColors: true, roughness: 0.79 }),
    )
    mesh.receiveShadow = true
    parent.add(mesh)
    this.pieces = []
    return mesh
  }
}

function joint(parent: Group, x = 0, y = 0, z = 0) {
  const g = new Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}

function chicken(group: Group, i: number, shadow: Mesh) {
  const [base, shade, collar, tip] = plumage[i]!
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
    like = 0,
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
    like = blend(like, mode === 'pet')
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
      0.12 * wave
    neck.rotation.y = tuck * 2.18
    head.rotation.x = 0.035 * breath - 0.09 * wave - 0.28 * like - 0.4 * drink * (1 - dip) - bite * 0.24
    head.rotation.z = like * 0.48 + (mode === 'look' ? 0.26 : 0)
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
      } else if (mode === 'look' || mode === 'idle' || mode === 'pet') {
        audio.hen(mode === 'pet' ? 'purr' : 'cluck', volume, pan, i)
        nextSound = time + 4.2 + i * 1.4
      }
    }
  }
}

export function chickens() {
  const group = new Group()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const ctx = canvas.getContext('2d')!
  const gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32)
  gradient.addColorStop(0, '#210e04ac')
  gradient.addColorStop(1, '#210e0400')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 64, 64)
  const shadow = new Mesh(
    new PlaneGeometry(0.76, 0.93),
    new MeshBasicMaterial({ map: new CanvasTexture(canvas), transparent: true, depthWrite: false }),
  )
  shadow.rotation.x = -Math.PI / 2
  shadow.position.y = 0.016
  const hens = residents.map((_, i) => chicken(group, i, shadow.clone()))
  const p = new Parts()
  const gate = joint(group, 23, 0, 4.5)
  for (const s of [-1, 1]) {
    for (const x of [-0.87, 0.87]) p.add(new BoxGeometry(), '#5f3524', x, 0.56, s * 0.116, 0.11, 1.1, 0.086)
    for (const y of [0.34, 0.86]) p.add(new BoxGeometry(), '#945533', 0, y, s * 0.12, 1.96, 0.15, 0.08)
    p.add(new BoxGeometry(), '#ba7841', 0, 0.6, s * 0.12, 1.8, 0.083, 0.054, 0, 0, 0.31)
    p.add(new BoxGeometry(), '#ebb85c', 0.7, 0.84, s * 0.17, 0.22, 0.07, 0.079)
  }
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
  const nests = [-1, 1].map((s) =>
    Array.from({ length: 4 }, (_, j) => {
      p.oval(
        j % 2 ? '#ffebbc' : '#fff4da',
        25 + 1.9 * s + ((j % 2) - 0.5) * 0.18,
        1.2,
        12.83 + Math.floor(j / 2) * 0.18,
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
  let last = 0
  function update(session: FarmSession, eye: { x: number; z: number; yaw: number }, sound: FarmAudio) {
    const { herd } = session.farm
    const dt = Math.max(0, session.time - last)
    last = session.time
    group.visible = Math.hypot(eye.x - 25, eye.z - 8) < 39
    if (!group.visible) return
    gate.position.x = MathUtils.damp(gate.position.x, herd.open ? 23 : 25, 10, dt)
    grain.visible = !!herd.food
    water.visible = !!herd.water
    grain.position.set(22, 0.11 + herd.food * 0.026, 7)
    water.position.set(28, 0.11 + herd.water * 0.026, 7)
    for (const [i, nest] of nests.entries()) {
      const count = inNest(herd, i ? 'nest1' : 'nest-1')
      nest.forEach((egg, j) => (egg.visible = j < count))
    }
    for (const [i, a] of session.agents.entries()) {
      const x = a.x - eye.x,
        z = a.z - eye.z,
        d = Math.hypot(x, z)
      const volume = dt ? Math.max(0, 1 - d / 10) ** 2 : 0
      hens[i]!(
        a,
        session.time,
        dt,
        sound,
        volume,
        (x * Math.cos(eye.yaw) - z * Math.sin(eye.yaw)) / Math.max(1, d),
      )
    }
  }
  return { group, update }
}
