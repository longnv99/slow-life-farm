import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three'
import { crops, type CropId } from '../farm/config'

type Phase = keyof typeof crops.lettuce.assets
const tau = Math.PI * 2
const radial = (a: number, length: number, y: number) =>
  new Vector3(Math.cos(a) * length, y, Math.sin(a) * length)

// A patch shares vertices along the blade or around a curved surface.
// Bake leaf ribs, tips and ambient shading into a single indexed plant.
class Plant {
  constructor(readonly low = false) {}
  positions: number[] = []
  colors: number[] = []
  indices: number[] = []

  patch(rows: number, cols: number, sample: (t: number, u: number) => [Vector3, Color]) {
    if (this.low) {
      rows = rows === 1 ? 1 : Math.max(2, Math.round(rows / 3))
      cols = rows === 1 ? 3 : Math.max(2, Math.round(cols / 3))
    }
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= cols; j++) {
        const [v, color] = sample(i / rows, j / cols)
        const n = this.positions.length / 3
        this.positions.push(v.x, v.y, v.z)
        this.colors.push(color.r, color.g, color.b)
        if (i && j) this.indices.push(n - cols - 2, n - cols - 1, n, n - cols - 2, n, n - 1)
      }
    }
  }

  stem(start: Vector3, end: Vector3, radius: number, color = '#749637') {
    const axis = end.clone().sub(start).normalize()
    const right = new Vector3(0, 0, 1).cross(axis).normalize()
    const up = axis.clone().cross(right)
    this.patch(1, 5, (t, u) => [
      start
        .clone()
        .lerp(end, t)
        .addScaledVector(right, Math.cos(tau * u) * radius)
        .addScaledVector(up, Math.sin(tau * u) * radius),
      new Color(color).multiplyScalar(0.68 + t * 0.32),
    ])
  }

  bulb(center: Vector3, radius: number, height: number, color: string, lobes = 0) {
    this.patch(lobes > 8 ? 16 : 8, lobes > 8 ? lobes * 5 : 14, (t, u) => {
      const a = u * tau
      const width = radius * Math.sin(Math.PI * t) * (1 + (lobes > 8 ? 0.086 : 0.055) * Math.cos(lobes * a))
      return [
        radial(a, width, -height * Math.cos(Math.PI * t)).add(center),
        new Color(color).lerp(new Color('#c3bc49'), lobes === 6 ? .32*t**5 : 0).multiplyScalar(
          (0.38 + 0.52 * t) * (lobes > 8 ? 0.9 + 0.19 * Math.cos(lobes * a) : 1),
        ),
      ]
    })
  }

  leaf(
    base: Vector3,
    a: number,
    length: number,
    height: number,
    width: number,
    color: string,
    curl = 0.02,
    frill: boolean | 'tomato' = false,
  ) {
    const compound = frill === 'tomato'
    const broad = frill && !compound
    const twist = Math.sin(a*13 + base.y*28)
    const fine = width < .015
    this.patch(broad ? 14 : compound ? 8 : fine ? 4 : 6, broad ? 8 : fine ? 2 : 4, (t, u) => {
      const side = u * 2 - 1
      const edge = Math.abs(side)
      const arch = Math.sin(t * Math.PI)
      const ripple = Math.sin(t*29 + side*4 + a)
      const scallop = compound ? .17*Math.cos(31*t+side*.9) : broad ? .185*ripple : 0
      // The blade widens beyond the petiole. Fold the halves along
      // the midrib and roll the margin independently of the tip.
      const w = width * arch ** (broad ? .53 : .84) * (broad ? .44 + 1.04*t : 1) * (1 + scallop)
      const fold = edge*(broad ? .22 : .17) + side*twist*(t-.25)*.48
      const y = height*t + curl*arch + w*(fold + scallop*edge*edge)
      const p = radial(a, length*t - (broad ? .026*t**4 : 0), y)
        .add(radial(a + Math.PI / 2, w*side + width*twist*.19*t*t, 0))
        .add(base)
      const tint = new Color(color).multiplyScalar((.36 + .74*t + .09*twist) * (1 + scallop*.62))
      const vein = Math.max(0, Math.cos((t-edge*.21)*32))**6
      tint.lerp(new Color('#d3e589'), (side === 0 ? .29 : .085*vein)*(1-.7*t))
      return [p, tint]
    })
  }

  finish() {
    const geo = new BufferGeometry()
    geo.setAttribute('position', new Float32BufferAttribute(this.positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(this.colors, 3))
    geo.setIndex(this.indices)
    geo.computeVertexNormals()
    return geo
  }
}

const trusses = [[1,4,7,10], [2,4,6,9], [3,4,8,11]]
const origin = new Vector3()
function rosette(p: Plant, mature: boolean) {
  const leaves = mature ? 18 : 8
  for (let i = 0; i < leaves; i++) {
    const inner = i / leaves
    const drift = Math.sin(i * 11.2 + .3)
    const a = i * 2.4 + .27 * drift
    const length = .196 - .132 * inner + .016 * drift
    const height = .042 + .119 * inner + .022 * Math.sin(i * 4)
    const blade = new Color('#387637').lerp(new Color('#94bf44'), inner ** .84)
      .lerp(new Color('#d4db68'), inner ** 3)
    // Spoon-shaped blades. The young heart stands upright, with softer
    // margins than the older, outward folding leaves.
    p.patch(14, 8, (t, u) => {
      const side = 2 * u - 1
      const edge = side * side
      const wave = Math.sin(16 * t + 4 * side + a)
      const along = t * (1 - .17 * edge * t ** 2 + .036 * Math.sin(10 * side + a) * t ** 4)
      const arch = Math.sin(Math.PI * along)
      const width = (.103 - .051 * inner) * Math.sin(2.44 * t) ** .79
      const roll = edge * (.31 + .18 * inner + .17 * wave)
      const y = .016 * inner + height * along + (.048 - .063 * inner) * arch
        + width * (roll + .34 * drift * side * t + .1 * t ** 3 * Math.sin(13 * side + a))
      const point = radial(a, .008 + length * along + .027 * arch - .012 * inner * t ** 3, y)
        .add(radial(a + Math.PI / 2, width * side * (1 + .068 * wave) + .032 * drift * t ** 2, 0))
      const tint = blade.clone().multiplyScalar((.34 + .78 * t + .11 * drift) * (1 + .1 * wave))
      const vein = Math.max(0, Math.cos(23 * (t - .25 * Math.abs(side)))) ** 5
      tint.lerp(new Color('#d1e28c'), (side === 0 ? .29 : .081 * vein) * (1 - .83 * t))
      return [point, tint]
    })
  }
}

function root(p: Plant, mature: boolean, color: string) {
  // Only the shoulder breaks the surface. A tapered taproot ends below it.
  p.patch(8,12,(t,u) => [
    radial(u*tau,(mature ? .046 : .026)*t**.72*Math.sin(Math.PI*t)**.21,.146*t-.101),
    new Color(color).multiplyScalar(.65+.4*t+.06*Math.sin(34*t)),
  ])
  for (let i = 0; i < (mature ? 9 : 5); i++) {
    const a = i * 2.4
    const end = radial(a, 0.112 - i * 0.011, 0.2 + i * 0.026)
    p.stem(origin, end, 0.004)
    for (let j = 2; j < 7; j++) {
      for (const side of [-1, 1]) {
        const base = end.clone().multiplyScalar(j / 7)
        p.leaf(base, a + side * 1.16, 0.072 - j * 0.006, 0.038, 0.011, i % 2 ? '#609739' : '#438039', 0.008)
      }
    }
  }
}

// The fruit hangs from a dimple just below the shoulders. Keep its
// centre independent of ribbing, tilt and the calyx (also used in hand).
function tomato(p: Plant, center: Vector3, r: number, color: string, phase: number) {
  const height = r * (.88 + .11 * Math.cos(phase))
  const lean = radial(phase, .19 * r, 0)
  const blush = new Color('#d5aa43')
  p.patch(8, 14, (t, u) => {
    const a = tau * u
    const y = -Math.cos(Math.PI * t)
    const rib = Math.sin(5 * a + phase)
    const width = r * Math.sin(Math.PI * t) ** .86 *
      (1 + .097 * y + .058 * Math.cos(2 * a + phase) + (.034 + .033 * t) * rib)
    const pt = radial(a, width, height * (y - .19 * t ** 10 + .056 * (1 - t) ** 8))
      .addScaledVector(lean, y).add(center)
    const tint = new Color(color).lerp(blush, (.22 + .09 * rib) * t ** 4)
      .multiplyScalar(.49 + .52 * t + .046 * rib + .066 * Math.sin(a + phase))
    return [pt, tint]
  })
  const calyx = center.clone().add(lean)
  calyx.y += height * .91
  for (let k = 0; k < 5; k++)
    p.leaf(calyx, phase + k * tau / 5, r * (.74 + .15 * Math.sin(phase + k)),
      -.13 * r, .148 * r, k % 2 ? '#477333' : '#689037', .17 * r)
  return calyx
}

function vine(p: Plant, mature: boolean, color: string, flush: number) {
  const top = new Vector3(0.03, 0.83, 0)
  p.stem(origin, top, 0.014, '#658630')
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4
    const base = top.clone().multiplyScalar(0.19 + i * 0.072)
    const branch = radial(a, 0.23 - i * 0.008, 0.095 + .03*Math.sin(i*3.3))
    p.stem(base, base.clone().add(branch), 0.006)
    for (const side of [-1, 1]) {
      for (let j = 1; j <= 3; j++) {
        const node = base.clone().addScaledVector(branch, j / 3)
        p.leaf(
          node,
          a + side * (1.73 - j * 0.26) + .2*Math.cos(a+j),
          0.14 - j * 0.013,
          -.055 + .031*Math.cos(a+j*side),
          .032 + .005*Math.sin(i+j),
          i % 2 ? '#4a853a' : '#38733a',
          0.033,
          'tomato',
        )
      }
    }
    p.leaf(base.clone().add(branch), a, .104, -.038, .036, '#579042', .031, 'tomato')
    // Keep the hand-facing truss at node 4, alternate the bearing nodes.
    if (!trusses[flush]!.includes(i)) continue
    for (let j = 0; j < (i >= 9 ? 2 : 3); j++) {
      const center = base
        .clone()
        .addScaledVector(branch, 0.9)
        .add(radial(a + j * 2.1, 0.071, -0.09 - j * 0.033))
      const angle = 1.74 * i + 2.37 * j
      const r = (mature ? .062 - .006 * j : .033) * (1 + .12 * Math.sin(angle))
      const skin = j === 2 ? (i % 2 ? '#ef9035' : '#e6662b') :
        j ? color : (i % 3 ? '#c83322' : '#ab3020')
      const calyx = tomato(p, center, r, mature ? skin : '#98b941', angle)
      p.stem(base.clone().addScaledVector(branch, .74), calyx, .004, '#648331')
    }
  }
}

function bloom(p: Plant, base: Vector3, tint: string, radius: number) {
  for (let i = 0; i < 5; i++) p.leaf(base, (i * tau) / 5, radius, 0.008, radius * 0.43, tint, 0.003)
  p.bulb(base, radius * 0.32, 0.013, '#ffb32f')
}

function berry(p: Plant, fruit: Vector3, color: string) {
  p.patch(12, 18, (t, u) => {
    const seed = Math.cos(u * tau * 6 + t * 10) * Math.cos(t * Math.PI * 6) > 0.8
    return [
      radial(u * tau, 0.052 * Math.sin(t * Math.PI) ** 0.66 * (1.28 - t * 0.6), 0.014 - t * 0.11).add(fruit),
      new Color(seed ? '#ffe078' : color).multiplyScalar(1 - t * 0.47),
    ]
  })
  for (let j = 0; j < 5; j++) p.leaf(fruit, (j * tau) / 5, 0.041, -0.016, 0.011, '#689031', 0.019)
}

function berries(p: Plant, mature: boolean, flush: number) {
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4
    const tip = radial(a, 0.083, 0.148 + 0.038 * Math.sin(a))
    p.stem(origin, tip, 0.004)
    for (const j of [-1, 0, 1])
      p.leaf(tip, a + j * 0.95, 0.114, 0.021, 0.05, i % 2 ? '#447e3a' : '#277344', 0.035, true)
    const fruit = radial(a + 0.86, 0.164, 0.116 + .012*Math.sin(a))
    p.stem(tip, fruit, 0.003)
    if (!mature && i % 3 === flush) p.bulb(fruit, .026, .034, '#b1c85c', 5)
    else if (!mature || i === 1+flush) bloom(p, fruit, '#fffceb', 0.041)
    else {
      berry(p, fruit, i === 3+flush ? '#ed7950' : '#d72038')
    }
  }
}

function cabbage(p: Plant, mature: boolean) {
  // Flat blue-green guard leaves surround the tighter overlapping cup.
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4
    const spread = .315 - .006 * i + .014 * Math.sin(i * 5)
    const tip = .066 + .017 * i + .026 * Math.cos(i * 2)
    p.patch(14, 8, (t, u) => {
      const side = 2 * u - 1
      const along = t * (1 - .22 * side ** 2 * t ** 2)
      const w = .129 * Math.sin(2.57 * t) ** .73
      const r = spread * along + .041 * Math.sin(Math.PI * along)
      const y = tip * along + w * (.42 * side ** 2 + .105 * Math.sin(12 * t + side * 5 + a))
      const pt = radial(a, r, y).add(radial(a + Math.PI / 2, w * side, 0))
      const tint = new Color(i % 2 ? '#407b59' : '#65926a').multiplyScalar(.34 + .71 * t)
      const vein = .13 * Math.max(0, Math.cos(22 * (t - .31 * Math.abs(side)))) ** 5
      return [pt, tint.lerp(new Color('#c1daa1'), (side === 0 ? .46 : vein) * (1 - .73 * t))]
    })
  }
  if (!mature) return
  p.bulb(new Vector3(0, 0.213, 0), 0.162, 0.17, '#b3d670', 5)
  for (let i = 0; i < 9; i++)
    p.patch(12, 12, (t, u) => {
      const side = u * 2 - 1
      const a = i * 2.4 + side * 1.29 * Math.sin(t * Math.PI) ** 0.54
      const angle = t * (1.81 + .115 * i + .067 * Math.sin(3 * i + side)) + .33
      const r = (.231 - i * .006 + .01 * Math.cos(3 * side)) * Math.sin(angle)
      const pt = radial(
        a,
        r,
        0.213 - 0.193 * Math.cos(angle) + .009 * Math.sin(a * 5) * t,
      )
      return [
        pt,
        new Color(side === 0 ? '#d3efa2' : i < 3 ? '#598e60' : i < 6 ? '#8db757' : '#b5d879').multiplyScalar(
          0.36 + t * 0.71 + 0.104 * Math.cos(11 * side + 4*t),
        ),
      ]
    })
}

function sunflowerHead(low = false) {
  const face = new Plant(low)
  for (let i = 0; i < 39; i++) {
    const a = i * 2.4
    face.leaf(
      radial(a, 0.074, 0),
      a,
      0.155 - 0.018 * (i % 3) + .014*Math.cos(i*11),
      Math.sin(a * 6) * 0.044,
      0.032,
      i % 2 ? '#ffcc21' : '#ff9d09',
      0.016,
    )
  }
  face.bulb(origin, 0.115, 0.044, '#64351c', 10)
  for (let i = 0; i < 40; i++) {
    const r = Math.sqrt(i / 40) * 0.107
    face.stem(
      radial(i * 2.4, r, 0),
      radial(i * 2.4, r, 0.052 - r * r * 2.3),
      0.009,
      i % 2 ? '#a85a15' : '#412417',
    )
  }
  return face
}

function sunflower(p: Plant, mature: boolean) {
  const crown = new Vector3(0, 1.28, 0)
  p.stem(origin, crown, 0.019)
  for (let i = 0; i < 11; i++) {
    const base = new Vector3(0, 0.19 + i * 0.09, 0)
    p.leaf(base, i * 2.4, 0.286 - 0.011 * i, -.091+.032*Math.sin(i), 0.112, i % 2 ? '#608535' : '#508340', 0.109)
  }
  if (!mature) {
    p.bulb(crown, 0.081, 0.106, '#809d29', 8)
    for (let i = 0; i < 9; i++) p.leaf(crown, (i * tau) / 9, 0.104, 0.089, 0.026, '#c4bc30')
    return
  }
  const mesh = sunflowerHead(p.low).finish().rotateX(1.04).translate(0, crown.y, 0)
  const offset = p.positions.length / 3
  for (const index of mesh.index!.array) p.indices.push(index + offset)
  p.positions.push(...mesh.attributes.position!.array)
  p.colors.push(...mesh.attributes.color!.array)
  mesh.dispose()
}

function potato(p: Plant, mature: boolean) {
  for (let i = 0; i < 6; i++) {
    const a = i * 2.4
    const tip = radial(a, 0.165, (mature ? .32 : .39) + Math.sin(a) * .069)
    p.stem(origin, tip, 0.009)
    for (let j = 2; j < 7; j++)
      for (const s of [-1, 1])
        p.leaf(
          tip.clone().multiplyScalar(j / 7),
          a + s * 1.17,
          .134-.004*j,
          -0.041,
          0.058,
          mature && j < 4 ? '#989043' : j % 2 ? '#538b31' : '#478134',
          0.038,
        )
    if (mature) {
      p.bulb(radial(a, 0.157, -.032-.009*Math.sin(i)), .071+.008*Math.cos(i), .061, '#d09d56', 3)
    } else bloom(p, tip, '#d1b9ff', 0.05)
    p.leaf(tip, a, 0.116, mature ? -0.09 : 0.04, 0.052, mature ? '#98a23c' : '#86b05e', 0.028)
  }
}

function pumpkin(p: Plant, mature: boolean) {
  for (let i = 0; i < 8; i++) {
    const a = i * 2.4,
      tip = radial(a, 0.335, 0.098+.02*Math.cos(i))
    p.stem(origin, tip, 0.015)
    for (let j = 1; j < 4; j++)
      p.leaf(
        tip.clone().multiplyScalar(j / 3),
        a + 1.23 * j,
        0.191,
        0.091,
        0.131,
        i % 2 ? '#407d39' : '#699834',
        0.05,
        true,
      )
    if (i % 4 === 0) {
      const flower = radial(a+.46, .42, .207)
      p.stem(tip,flower,.008)
      bloom(p,flower,'#ffb327',.081)
    }
  }
  for (const side of [-1, 1]) {
    const center = new Vector3(0.274 * side, mature ? 0.192 : 0.099, 0.143 * side)
    const r = mature ? 0.245 : 0.099
    p.bulb(center, r, r * 0.84, mature ? '#fa7910' : '#9da542', 12)
    const stalk = center.clone().add(new Vector3(.052, r+.057, .03))
    p.stem(center, stalk, .023, '#677123')
    p.stem(stalk, radial(side*1.57,.29,.13), .011, '#697d34')
  }
}

// Reuse the garden meshes without the vine, stalk or soil. One local
// model per variety, sized to fit the pockets of the woven basket.
export function harvestGeometry(id: CropId) {
  const { model, color } = crops[id]
  const p = new Plant(model === 'rosette' || model === 'head')
  if (model === 'rosette') rosette(p, true)
  if (model === 'head') cabbage(p, true)
  if (model === 'berry') berry(p, origin, color)
  if (model === 'vine' || model === 'squash') {
    if (model === 'vine') tomato(p, origin, .034, color, .68)
    else p.bulb(origin, .034, .029, color, 12)
    p.stem(new Vector3(0, 0.025, 0), new Vector3(0.005, 0.042, 0), 0.004, '#546e24')
  }
  if (model === 'tuber') p.bulb(origin, 0.032, 0.024, color, 3)
  if (model === 'root') {
    p.patch(10, 14, (t, u) => [
      radial(u * tau, 0.025 * t ** 0.65 * Math.sin(Math.PI * t) ** 0.2, 0.093 * t),
      new Color(color).multiplyScalar(0.65 + 0.42 * t),
    ])
    for (let i = 0; i < 7; i++)
      p.leaf(new Vector3(0, 0.089, 0), i * 2.4, 0.017, 0.023, 0.007, '#5b952e', 0.004)
  }
  const geometry = (model === 'sun' ? sunflowerHead(true) : p).finish().center()
  geometry.computeBoundingBox()
  const box = geometry.boundingBox!
  const diameter = model === 'berry' ? 0.048 : model === 'root' ? 0.044 : 0.07
  const scale = diameter / Math.max(box.max.x - box.min.x, box.max.z - box.min.z)
  return geometry.scale(scale, scale, scale).rotateX(Math.PI / 2)
}

const nursery = {
  rosette: [.046,.073,.011], root: [.015,.12,.008], vine: [.024,.113,.012],
  berry: [.037,.091,.007], head: [.051,.085,.01], sun: [.038,.119,.014],
  tuber: [.042,.102,.047], squash: [.058,.078,.019],
} as const

export function plantGeometry(id: CropId, phase: Phase, low = false, harvestCount = 0) {
  const { model, color } = crops[id]
  const p = new Plant(low)
  // Cotyledon width, stem height and seed radius in metres.
  const [width,height,radius] = nursery[model]
  if (phase === 'seeded') {
    p.bulb(origin, .077, .039, '#74482c', 4)
    if (model === 'tuber') p.bulb(origin, radius, .053, color, 3)
    else for (let i=0;i<3;i++)
      p.bulb(radial(i*2.1,.026,.036),radius,model === 'sun' ? .021 : .008,
        model === 'sun' ? '#443628' : model === 'head' ? '#a5825d' : '#edcb85')
  } else if (phase === 'sprout') {
    const tip = new Vector3(.009, height, 0)
    p.stem(origin, tip, width*.15)
    const count = model === 'tuber' || model === 'berry' ? 3 : 2
    for (let i=0;i<count;i++)
      p.leaf(tip, i*tau/count, .074+width*.63, .012+i*.009, width, '#73a63b', .027)
    p.leaf(tip, 1.2, .036, .055, width*.63, '#aace50', .011, model === 'rosette' || model === 'head')
  } else {
    const mature = phase === 'mature'
    if (model === 'rosette') rosette(p, mature)
    if (model === 'root') root(p, mature, color)
    if (model === 'berry') berries(p, mature, harvestCount)
    if (model === 'head') cabbage(p, mature)
    if (model === 'sun') sunflower(p, mature)
    if (model === 'tuber') potato(p, mature)
    if (model === 'squash') pumpkin(p, mature)
    if (model === 'vine') vine(p, mature, color, harvestCount)
  }
  return p.finish()
}
