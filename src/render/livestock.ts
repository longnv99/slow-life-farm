import { Color, CylinderGeometry, Group, MathUtils, MeshBasicMaterial, RingGeometry, Mesh } from 'three'
import { Coat } from './animalCoat'
import { feedingReach, legs, lowerHead, pulse } from './animalMotion'
import { progress } from '../animals/gesture'
import { joint } from './parts'
import { type Resident } from '../animals/config'
import type { Agent } from '../animals/ai'
import type { FarmAudio } from '../audio/farm'
import type { Response } from './response'

type Animate = (a: Agent, time: number, dt: number, sound: FarmAudio, volume: number, pan: number) => void
const tau = 2 * Math.PI
const sides = [-1, 1]
const dark = '#30221e'

function eyes(p: Coat, head: Group, width: number, y: number, z: number, r: number, goat = false) {
  const g = joint(head, 0, y, z)
  for (const s of sides) {
    p.oval('#4b2b1b', s * width, 0, 0, r * 0.63, r, r)
    p.oval('#150e0c', s * (width + 0.005), 0, r * 0.22, r * 0.6, r * (goat ? 0.42 : 0.76), r * 0.84)
    p.oval('#fffae3', s * (width + r * 0.71), r * 0.34, r * 0.34, r * 0.19, r * 0.22, r * 0.22)
  }
  p.finish(g)
  return g
}

export function duck(group: Group, r: Resident, shadow: Group, response: Response): Animate {
  const root = joint(group),
    torso = joint(root),
    neck = joint(torso, 0, 0.038, 0.146),
    head = joint(neck, 0, 0.211, 0.074)
  response.head = head
  response.torso = torso
  root.add(shadow)
  const p = new Coat(),
    cap = ['#21594b', '#f6f0da', '#674335'][r.slot]!
  const cream = r.slot === 1 ? '#fff4dd' : '#c7bba4'
  const chest = new Color(r.slot === 1 ? '#ead2a4' : '#814730')
  p.sweep(
    cream,
    [
      [-0.392, 0.097, 0, 0],
      [-0.319, 0.059, 0.093, 0.047],
      [-0.219, 0.019, 0.135, 0.096],
      [-0.063, 0, 0.17, 0.143],
      [0.097, 0.006, 0.166, 0.159],
      [0.221, 0.026, 0.143, 0.14],
      [0.306, 0.046, 0.081, 0.08],
      [0.333, 0.046, 0, 0],
    ],
    false,
    28,
    4,
    (c, x, y, z) => {
      c.lerp(chest, progress((z + 0.54 * y + 0.045 + 0.009 * Math.sin(91 * y)) * 4.4)).multiplyScalar(
        0.965 + 0.066 * Math.sin(y * 87 + 33 * x),
      )
      return 1
    },
  )
  p.finish(torso)
  const wings = sides.map((s) => {
    const wing = joint(torso, s * 0.131, 0.018, 0.01)
    const blue = new Color(r.slot === 1 ? '#decaa9' : '#3a5771')
    const border = new Color('#fff4df'),
      mantle = new Color(r.slot === 1 ? '#ffebce' : '#958470')
    p.sweep(
      cream,
      [
        [-0.349, 0.055, 0, 0],
        [-0.234, 0.017, 0.021, 0.054],
        [-0.127, 0.006, 0.047, 0.093],
        [0.014, 0, 0.057, 0.11],
        [0.123, 0.01, 0.033, 0.074],
        [0.141, 0.012, 0, 0],
      ],
      false,
      32,
      6,
      (c, x, y, z) => {
        const scallop = Math.cos(108 * z + 65 * y)
        const seam = y + z * 0.24 + 0.045 + 0.006 * scallop
        const band = progress((-z - 0.037) * 13)
        c.lerp(mantle, 0.61 + 0.22 * progress((-z + 0.05) * 6))
          .lerp(blue, band * progress(-seam * 70))
          .lerp(border, band * progress(1 - Math.abs(seam) * 100))
        const vane = Math.sin((y + 0.18 * z + 0.06 * x) * 175)
        c.multiplyScalar(0.93 + 0.091 * vane + 0.072 * scallop)
        return 1 + 0.025 * vane
      },
    )
    p.finish(wing)
    return wing
  })
  const ivory = new Color('#fff5db')
  p.sweep(
    cap,
    [
      [-0.094, 0.015, 0, 0],
      [-0.024, 0.016, 0.115, 0.127],
      [0.043, 0.029, 0.089, 0.105],
      [0.102, 0.023, 0.068, 0.071],
      [0.171, 0.034, 0.067, 0.074],
      [0.218, 0.062, 0.072, 0.074],
      [0.262, 0.079, 0, 0],
    ],
    true,
    24,
    4,
    (c, _x, y) => {
      c.lerp(chest, progress((0.142 - y) * 21)).lerp(ivory, progress(2 - Math.abs(y - 0.116) * 86))
      return 1
    },
  )
  const profile = joint(neck)
  p.finish(profile)
  const reach = feedingReach(neck, head, profile)
  p.oval(cap, 0, 0, 0, 0.094, 0.101, 0.111, 0, 0, 0, 20)
  p.roughness = 0.47
  p.sweep(
    '#e79c31',
    [
      [0.058, -0.023, 0, 0],
      [0.09, -0.022, 0.052, 0.027],
      [0.146, -0.034, 0.052, 0.014],
      [0.203, -0.039, 0.061, 0.014],
      [0.233, -0.043, 0, 0],
    ],
    false,
    16,
  )
  p.oval('#b96220', 0, -0.05, 0.15, 0.055, 0.012, 0.078, 0.051)
  for (const s of sides) p.oval(dark, s * 0.021, -0.011, 0.119, 0.006, 0.004, 0.011)
  p.finish(head)
  p.roughness = 0.29
  const gaze = eyes(p, head, 0.087, 0.014, 0.036, 0.016)
  const gait = legs(p, root, 'duck', cream, cream)
  response.feet = gait.feet.map((f) => f.foot)
  const ripple = new Mesh(
    new RingGeometry(0.29, 0.305, 48),
    new MeshBasicMaterial({ color: '#ddfff5', transparent: true, depthWrite: false }),
  )
  ripple.rotation.x = -Math.PI / 2
  ripple.position.y = 0.056
  root.add(ripple)
  let down = 0,
    dip = 0,
    forage = 0,
    tuck = 0,
    lastBite = -1,
    next = r.slot * 1.6
  return (a, time, dt, sound, volume, pan) => {
    const t = time + r.slot * 1.7 + 2.18,
      extra = response.extra
    const puddle = ((a.x - 36) / 2.2) ** 2 + ((a.z - 5.25) / 1.41) ** 2 < 1
    const wave = (t % 1.3) / 1.3
    ripple.visible = puddle && Math.hypot((a.x - 36) / 2.2, (a.z - 5.25) / 1.41) < 0.67
    ripple.material.opacity = (1 - wave) * 0.58
    ripple.scale.setScalar(1 + 0.7 * wave)
    down = MathUtils.damp(down, +(puddle || a.mode === 'sleep' || a.mode === 'rest'), 5, dt)
    dip = MathUtils.damp(
      dip,
      +((a.mode === 'eat' || a.mode === 'drink') && Math.cos(a.yaw - a.facing) > 0.96),
      7,
      dt,
    )
    forage = MathUtils.damp(forage, +(a.mode === 'dabble' || a.mode === 'forage'), 6, dt)
    tuck = MathUtils.damp(tuck, +(a.mode === 'sleep'), 4, dt)
    gait.step(a, dt, down, 0.207 - 0.096 * down)
    const beat = gait.beat,
      pet = response.lean,
      nibble = t * 6
    const preen =
      pulse(t, 10 + r.slot, 0.99) *
      (1 - tuck) *
      (1 - gait.walk) *
      (1 - dip) *
      (1 - forage) *
      (1 - response.look) *
      extra
    torso.position.set(
      0.016 * beat,
      0.275 - 0.106 * down + 0.009 * beat * beat + 0.004 * Math.sin(t * 4) * extra,
      -0.02 * dip,
    )
    torso.rotation.z = beat * 0.099 + pet * 0.062 * Math.sin(t * 7) * extra
    torso.scale.x = 1 + 0.011 * Math.sin(t * 3.7) * extra
    neck.rotation.set(
      0.085 * beat + pet * 0.23 - response.lift + 0.78 * tuck + preen * 0.8,
      tuck * 2.48 + (1 - tuck) * (0.118 * Math.sin(t * 1.7) * extra + response.yaw) + preen * 2.21,
      0,
      'YXZ',
    )
    head.rotation.x = -beat * 0.097 + preen * 0.56
    head.rotation.z = pet * 0.34 + response.look * 0.15
    const align = reach(a, dip, dt, 0.186, 0.034)
    lowerHead(neck, head, 0.047 + 0.055 * (1 - Math.sin(nibble)), 0.73, -0.05, 0.225, forage)
    lowerHead(neck, head, response.surface + 0.051 * (1 - Math.sin(nibble)), 0.9, -0.05, 0.225, dip, align)
    gaze.scale.y = Math.max(0.04, 1 - Math.max(response.closed, pulse(t, 4.7 + r.slot * 0.3, 0.2)))
    for (let j = 0; j < 2; j++) wings[j]!.rotation.z = (j * 2 - 1) * (0.18 * preen + pet * 0.07)
    const cycle = Math.floor(nibble / tau)
    if (
      volume &&
      (a.mode === 'drink' || a.mode === 'eat') &&
      dip > 0.65 &&
      Math.sin(nibble) > 0.85 &&
      lastBite !== cycle
    ) {
      sound.hen(a.mode === 'drink' ? 'sip' : 'peck', volume * 0.7, pan, r.slot)
      lastBite = cycle
    }
    if (volume && time >= next && down < 0.1 && dip < 0.1 && a.mode !== 'pet') {
      sound.voice('duck', volume, pan)
      next = time + 5 + r.slot * 2.13
    }
  }
}

export function livestock(group: Group, r: Resident, shadow: Group, response: Response): Animate {
  const p = new Coat(),
    root = joint(group),
    torso = joint(root)
  const wool = r.species === 'sheep',
    cow = r.species === 'cow',
    goat = r.species === 'goat'
  const coat = cow
    ? '#f6e7cd'
    : wool
      ? r.slot
        ? '#e6d3b3'
        : '#f4e6d0'
      : ['#c6864a', '#ecdebf', '#905e40'][r.slot]!
  const shade = cow
    ? ['#40302b', '#934728', '#5b4033'][r.slot]!
    : wool
      ? r.slot
        ? '#936f54'
        : '#503c33'
      : '#533527'
  const patch = new Color(shade)
  const flank = new Color(goat ? '#f5d8ad' : '#dcb894')
  root.add(shadow)
  root.scale.setScalar(cow ? 1.49 : wool ? 0.95 : 1)
  shadow.scale.set(1.64, 1.82, 1)
  shadow.position.y = 0.028
  const hide = joint(torso)
  if (cow)
    p.sweep(
      coat,
      [
        [-0.547, 0.062, 0, 0],
        [-0.511, 0.036, 0.153, 0.165],
        [-0.404, 0.014, 0.228, 0.24],
        [-0.287, 0.008, 0.247, 0.257],
        [-0.115, -0.027, 0.266, 0.282],
        [0.06, -0.023, 0.263, 0.266],
        [0.214, 0.012, 0.235, 0.254],
        [0.341, 0.029, 0.211, 0.245],
        [0.437, 0.046, 0.136, 0.158],
        [0.468, 0.066, 0, 0],
      ],
      false,
      44,
      5,
      (c, x, y, z) => {
        // Broad asymmetric islands with softer, irregular edges on the flank.
        const spot =
          Math.sin(11 * z + 2 * y + 3 * x + r.slot * 2.4) +
          0.73 * Math.sin(12 * y - 6 * x + 4 * z) +
          0.25 * Math.cos(25 * z - 17 * y + 13 * x) +
          0.14 * Math.cos(46 * y + 32 * z)
        c.lerp(
          patch,
          MathUtils.smoothstep(spot + 0.076 * Math.sin(82 * z - 49 * y), -0.32, 0.22),
        ).multiplyScalar(0.96 + 0.062 * Math.cos(61 * z + 23 * y) - 0.13 * progress((-y - 0.08) * 6))
        return 1
      },
    )
  else if (goat) {
    p.sweep(
      coat,
      [
        [-0.502, 0.037, 0, 0],
        [-0.426, 0.029, 0.147, 0.146],
        [-0.315, 0.027, 0.185, 0.199],
        [-0.17, -0.002, 0.193, 0.215],
        [0.047, 0, 0.201, 0.208],
        [0.25, 0.027, 0.175, 0.216],
        [0.381, 0.044, 0.143, 0.184],
        [0.433, 0.057, 0, 0],
      ],
      false,
      30,
      4,
      (c, x, y, z) => {
        const edge = y - 0.22 * Math.abs(x) + 0.024 * Math.sin(z * 12) + 0.008 * Math.sin(z * 83 + 36 * x)
        c.lerp(flank, 0.53 * progress((-edge - 0.106) * 8))
          .lerp(patch, 0.8 * MathUtils.smoothstep(edge, 0.075, 0.215))
          .multiplyScalar(0.953 + 0.059 * Math.cos(58 * z + 37 * y))
        return 1
      },
    )
  } else {
    // A single fleece envelope with rounded ridges and shadowed valleys.
    p.sweep(
      coat,
      [
        [-0.551, 0.032, 0, 0],
        [-0.491, 0.018, 0.204, 0.19],
        [-0.34, 0.02, 0.297, 0.27],
        [-0.108, 0.009, 0.323, 0.307],
        [0.121, 0.006, 0.323, 0.302],
        [0.316, 0.028, 0.288, 0.285],
        [0.443, 0.043, 0.211, 0.216],
        [0.503, 0.064, 0, 0],
      ],
      false,
      56,
      7,
      (c, x, y, z) => {
        const curl =
          Math.sin(54 * z + Math.cos(29 * y + 6 * x)) * Math.sin(49 * y + Math.sin(21 * x - 17 * z)) +
          Math.cos(58 * x + Math.cos(15 * z)) * Math.sin(54 * z + 22 * y)
        const pile = Math.sqrt(0.5 + 0.25 * curl)
        c.multiplyScalar(0.61 + 0.56 * pile)
        return 0.917 + 0.141 * pile
      },
    )
  }
  p.finish(hide)
  const udder = wool ? null : joint(torso)
  if (udder) {
    p.roughness = 0.61
    p.oval(
      '#daa389',
      0,
      cow ? -0.222 : -0.201,
      -0.214,
      cow ? 0.151 : 0.113,
      cow ? 0.101 : 0.092,
      cow ? 0.153 : 0.115,
      0.14,
      0,
      0,
      16,
    )
    for (const side of sides)
      for (const z of [-0.265, -0.171])
        p.oval(
          '#bf826e',
          side * (cow ? 0.087 : 0.063),
          cow ? -0.308 : -0.281,
          z,
          0.019,
          0.054,
          0.019,
          0.14,
          0,
          side * 0.13,
        )
    p.finish(udder)
  }
  const tail = joint(torso, 0, 0.169, goat ? -0.397 : -0.463)
  p.roughness = 0.87
  if (cow) {
    p.sweep(
      coat,
      [
        [-0.48, -0.138, 0, 0],
        [-0.418, -0.128, 0.018, 0.016],
        [-0.135, -0.098, 0.021, 0.024],
        [-0.012, -0.042, 0.032, 0.046],
        [0.043, 0, 0, 0],
      ],
      true,
      12,
    )
    p.oval(shade, 0, -0.466, -0.145, 0.039, 0.102, 0.036, 0.19)
  } else p.oval(wool ? coat : shade, 0, wool ? -0.083 : 0.037, -0.058, 0.043, 0.114, 0.045, wool ? 0.48 : -0.83)
  p.finish(tail)
  const neck = joint(torso, 0, 0.037, 0.282)
  p.sweep(
    coat,
    [
      [-0.164, -0.033, 0, 0],
      [-0.06, 0.026, 0.185, 0.194],
      [0.038, 0.066, 0.192, 0.189],
      [0.139, 0.128, 0.152, 0.172],
      [0.226, 0.207, 0.121, 0.135],
      [0.309, 0.241, 0.083, 0.092],
      [0.337, 0.252, 0, 0],
    ],
    true,
    24,
    3,
    (c, _x, _y, _z, t) => {
      c.lerp(patch, progress((t - 0.26) * 1.85)).multiplyScalar(0.94 + 0.06 * Math.cos(t * 25))
      return 1
    },
  )
  p.oval('#905332', 0, 0.157, 0.141, 0.16, 0.028, 0.169, 0.63, 0, 0, 20)
  const profile = joint(neck)
  const ruff = p.finish(profile)
  if (goat) ruff.geometry.scale(0.79, 1, 0.93)
  const head = joint(neck, 0, 0.242, 0.247)
  const reach = feedingReach(neck, head, profile)

  response.head = head
  response.torso = torso
  const forelock = wool ? joint(head) : null
  if (forelock) {
    p.sweep(
      coat,
      [
        [-0.133, 0.084, 0, 0],
        [-0.066, 0.108, 0.132, 0.066],
        [0.041, 0.127, 0.162, 0.079],
        [0.134, 0.119, 0.122, 0.06],
        [0.181, 0.083, 0, 0],
      ],
      false,
      28,
      4,
      (c, x, _y, z) => {
        const curl = Math.sin(75 * x) * Math.cos(67 * z)
        c.multiplyScalar(0.93 + 0.13 * curl)
        return 1 + 0.09 * curl
      },
    )
    p.finish(forelock)
  }
  const cream = new Color(coat)
  p.sweep(
    shade,
    [
      [-0.146, 0.019, 0, 0],
      [-0.081, 0.005, 0.126, 0.123],
      [0.009, 0, 0.146, 0.158],
      [0.092, -0.011, 0.135, 0.154],
      [0.151, -0.044, 0.114, 0.127],
      [0.22, -0.087, 0.094, 0.089],
      [0.262, -0.1, 0, 0],
    ],
    false,
    28,
    4,
    (c, x, y, z) => {
      c.lerp(cream, progress((0.057 + 0.015 * Math.sin(25 * z + r.slot) - Math.abs(x) + y * 0.17) * 22))
      c.multiplyScalar(1 - 0.21 * Math.exp(-((z - 0.08) ** 2 + (y - 0.024) ** 2) * 166))
      return 1
    },
  )
  p.roughness = 0.44
  p.oval(
    cow ? '#cc8d7a' : '#49352e',
    0,
    -0.114,
    0.234,
    cow ? 0.121 : 0.084,
    cow ? 0.069 : 0.055,
    0.069,
    0.17,
    0,
    0,
    20,
  )
  for (const s of sides) {
    p.oval(
      cow ? '#562f29' : '#241917',
      s * (cow ? 0.062 : 0.044),
      -0.101,
      0.289,
      cow ? 0.023 : 0.014,
      0.011,
      0.009,
      -0.15,
      s * 0.32,
      s * 0.31,
    )
    p.roughness = 0.62
    if (goat) {
      const horn = new CylinderGeometry(0.005, 0.039, 0.25, 12, 9)
      const pos = horn.getAttribute('position')
      for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) - 2.21 * (pos.getY(i) + 0.125) ** 2)
      horn.computeVertexNormals()
      p.add(horn, '#ba9971', s * 0.096, 0.217, -0.046, 1, 1, 1, -0.16, 0, -s * 0.146)
    } else if (cow)
      p.add(
        new CylinderGeometry(0.009, 0.036, 1, 10),
        '#d7bc92',
        s * 0.112,
        0.143,
        -0.04,
        1,
        0.129,
        1,
        -0.18,
        0,
        -s * 0.8,
      )
  }
  p.finish(head)
  const beard = goat ? joint(head, 0, -0.169, 0.156) : null
  if (beard) {
    p.roughness = 0.94
    p.oval(shade, 0, -0.014, 0, 0.046, 0.06, 0.043)
    for (let i = -2; i <= 2; i++) {
      p.feather(
        i % 2 ? coat : shade,
        i * 0.011,
        -0.044,
        -0.001,
        0.022,
        0.106 - 0.012 * Math.abs(i),
        Math.PI + 0.18,
        0,
        i * 0.053,
      )
    }
    p.finish(beard)
  }
  const ears = sides.map((s) => {
    const ear = joint(head, s * 0.106, 0.075, -0.039)
    ear.rotation.y = -s * 0.32
    p.roughness = 0.86
    p.oval(shade, s * 0.091, 0, 0, 0.119, 0.052, 0.036)
    p.detail = 1
    p.oval('#bd806f', s * 0.099, 0, 0.019, 0.086, 0.033, 0.02)
    p.detail = 0
    p.finish(ear)
    return ear
  })
  p.roughness = 0.25
  const gaze = eyes(p, head, 0.13, 0.026, 0.082, 0.025, goat)
  const jaw = joint(head, 0, -0.149, 0.129)
  p.roughness = 0.79
  p.oval('#d4bc9e', 0, -0.016, 0.035, 0.092, 0.036, 0.113, 0.046)
  p.finish(jaw)
  if (!cow) jaw.scale.x = 0.83
  const gait = legs(p, root, r.species, coat, shade)
  response.feet = gait.feet.map((f) => f.foot)
  let down = 0,
    feed = 0,
    graze = 0,
    chew = 0,
    next = r.slot * 2,
    lastBite = -1
  return (a, time, dt, sound, volume, pan) => {
    const k = a.mode,
      t = time + 2.157 * r.slot + (cow ? 1.51 : wool ? 3.72 : 5.11)
    const eating = k === 'eat' || k === 'drink'
    const pet = response.lean,
      extra = response.extra
    down = MathUtils.damp(down, +(k === 'sleep' || k === 'rest'), 3, dt)
    feed = MathUtils.damp(feed, +(eating && Math.cos(a.yaw - a.facing) > 0.97), 5, dt)
    graze = MathUtils.damp(graze, +(k === 'graze' || k === 'browse'), 4, dt)
    chew = MathUtils.damp(chew, +(k === 'chew' || eating || k === 'graze' || k === 'browse'), 5, dt)
    gait.step(a, dt, down, 0.542 - 0.343 * down)
    const beat = wool ? Math.sin(gait.phase * tau - 0.3) * gait.walk : gait.beat,
      breath = Math.sin(t * 2.43) * extra
    torso.position.y = 0.585 - (goat ? 0.361 : 0.26) * down + 0.013 * beat * beat + 0.003 * breath
    torso.rotation.z = 0.026 * beat + pet * 0.029 + 0.014 * Math.sin(t * 0.77) * extra
    torso.rotation.x = 0.021 * Math.cos(gait.phase * tau) * gait.walk
    const fleece = wool ? response.fleece : 1
    hide.scale.set(fleece + breath * 0.014, fleece + breath * 0.009, 0.6 + 0.4 * fleece)
    if (wool) torso.position.y -= (1 - fleece) * down * 0.24
    // Tuck soft tissue as the belly approaches the ground. Keep the
    // standing milking position and the torso anchor unchanged.
    if (udder) udder.position.y = (cow ? 0.052 : 0.127) * down
    tail.rotation.z =
      (0.11 * Math.sin(t * 1.62) + (cow ? 0.78 : 0.36) * pulse(t, 5.8 + r.slot, 1.21) * Math.sin(t * 9)) *
      (1 - down) *
      extra
    tail.rotation.x = 0.77 * down
    neck.rotation.set(
      0.08 +
        down * (goat ? 0.34 : 0.74) +
        pet * (goat ? -0.21 : wool ? 0.12 : 0.23) -
        response.lift +
        0.041 * beat,
      down * 1.78 + 0.082 * Math.sin(t * 1.32) * extra + response.yaw,
      0,
      'YXZ',
    )
    head.rotation.x = 0.09 - 0.074 * beat + 0.025 * breath - pet * 0.06
    head.rotation.z = pet * (cow ? 0.16 : 0.31) + 0.041 * Math.sin(t * 1.6) * extra
    const align = reach(a, feed, dt, cow ? 0 : goat ? 0.15 : 0.122, cow ? 0.014 : 0.054)
    const bite = t * (cow ? 5 : wool ? 7 : 9),
      pause = pulse(t, 3.52, 0.93)
    lowerHead(
      neck,
      head,
      0.026 + 0.023 * (1 - Math.sin(bite)),
      0.88,
      -0.154,
      0.269,
      graze * (goat ? 0.14 + 0.86 * pulse(t, 3, 2.5) : 1),
    )
    lowerHead(
      neck,
      head,
      response.surface + 0.013 * (1 - Math.sin(bite)) + 0.094 * pause,
      cow ? 0.76 : 0.53,
      -0.171,
      0.269,
      feed,
      align,
    )
    if (forelock) forelock.scale.y = 1 - 0.1 * response.press
    if (beard) beard.rotation.x = feed * 1.14 + graze * 0.68
    jaw.rotation.x = chew * 0.117 * (1 - Math.sin(bite)) * (1 - pause)
    jaw.position.x = chew * 0.014 * Math.cos(bite)
    gaze.scale.y = Math.max(0.035, 1 - Math.max(response.closed, pulse(t, 4.25 + r.slot * 0.35, 0.22)))
    for (let i = 0; i < 2; i++)
      ears[i]!.rotation.z =
        (2 * i - 1) *
        ((wool ? -0.34 : goat ? 0.29 : 0.09) -
          down * 0.23 +
          response.look * 0.26 +
          extra * (0.29 * pulse(t + i * 2.4, 5.2 + r.slot, goat ? 0.22 : 0.37) + 0.05 * Math.sin(t * 2.43 + i)))
    const cycle = Math.floor(bite / tau)
    if (volume && eating && feed > 0.8 && Math.sin(bite) > 0.85 && cycle !== lastBite) {
      sound.hen(k === 'drink' ? 'sip' : 'peck', volume * 0.45, pan, r.slot)
      lastBite = cycle
    }
    if (volume && time >= next && k !== 'sleep' && feed < 0.1 && k !== 'pet' && k !== 'collect') {
      sound.voice(r.species, volume, pan)
      next = time + (cow ? 13 : 8) + 3.24 * r.slot
    }
  }
}
