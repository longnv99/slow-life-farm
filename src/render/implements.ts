import { Mesh, MeshStandardMaterial } from 'three'
import { gripY, gripZ, handleAngle, roseY, roseZ } from './wateringRig'
import { hoeHead } from './hoeRig'
import { Loft } from './loft'

const brass = '#daaa60',
  wood = '#ae7146',
  cane = '#c99455',
  enamel = '#39817c'
type Profile = [height: number, radius: number, color: string][]

// +Y follows the shaft through the closed fist. Travel upwards, winding towards -Z.
function lathe(body: Loft, profile: Profile, z = 0, flutes = 0) {
  body.strip(profile.length, 64, (i, a) => {
    const [h, r, color] = profile[i]!
    const grain = Math.sin(19 * a + 0.01 * h) + Math.cos(27 * a - 0.004 * h)
    const radius = r * (1 + flutes * grain * 0.03)
    body.vertex(
      Math.cos(a) * radius,
      h,
      z - Math.sin(a) * radius,
      color,
      1 + grain * (color === wood ? 0.085 : flutes * 0.05),
    )
  })
}

function hoe(body: Loft) {
  const extension = hoeHead * 1000 - 445
  lathe(body, [
    [-159, 0, wood],
    [-158, 16, wood],
    [-153, 20, wood],
    [-135, 18, wood],
    [-133, 18, brass],
    [-128, 18, brass],
    [-127, 17, wood],
    [extension + 243, 17, wood],
    [extension + 260, 19, wood],
    [extension + 261, 20, brass],
    [extension + 270, 20, brass],
    [extension + 271, 20, wood],
    [extension + 423, 19, wood],
    [extension + 424, 22, '#485656'],
    [extension + 454, 22, '#485656'],
    [extension + 455, 20, brass],
    [extension + 458, 20, brass],
    [extension + 459, 19, wood],
    [extension + 465, 16, wood],
    [extension + 467, 0, wood],
  ])
  const blade = [
    [0, 14, 436, 12],
    [-42, 21, 434, 9],
    [-57, 33, 431, 6],
    [-74, 62, 429, 4],
    [-89, 83, 428, 3],
    [-138, 89, 439, 2.5],
    [-146, 89, 442, 2],
    [-152, 86, 445, 0.6],
    [-153, 83, 445, 0],
  ] as const
  body.strip(blade.length, 40, (i, a) => {
    const [x, w, h, r] = blade[i]!
    const s = Math.sin(a)
    body.vertex(
      w * s,
      extension + h + r * Math.cos(a) + 0.0015 * (w * s) ** 2,
      x + 7 * s * s,
      i >= 7 ? '#bdc7b9' : i === 6 ? '#7a8987' : '#4b6065',
    )
  })
}

function seedPouch(body: Loft) {
  const fabric = '#c99760'
  lathe(
    body,
    [
      [-178, 0, fabric],
      [-176, 48, fabric],
      [-165, 68, fabric],
      [-142, 70, fabric],
      [-92, 65, fabric],
      [-75, 53, fabric],
      [-60, 22, fabric],
      [-47, 16, fabric],
      [46, 16, fabric],
      [49, 21, wood],
      [56, 21, wood],
      [62, 19, fabric],
      [78, 40, fabric],
      [83, 39, '#efc585'],
      [82, 34, fabric],
      [61, 15, '#623b26'],
      [56, 0, wood],
    ],
    0,
    1,
  )
  for (let h = 49; h <= 56; h += 3) {
    lathe(body, [
      [h - 1.5, 19, cane],
      [h, 23, '#ebcd95'],
      [h + 1.5, 19, cane],
    ])
  }
  for (const s of [-1, 1]) {
    body.tube(
      [
        [0, -144, 71, 3],
        [0, -126, 71, 3],
        [s * 12, -115, 70, 10],
        [s * 22, -110, 68, 8],
        [s * 32, -104, 61, 0],
      ],
      s > 0 ? '#688849' : '#395e45',
    )
  }
}

function wateringCan(body: Loft) {
  const dark = '#233e38'
  lathe(
    body,
    [
      [-102, 0, enamel],
      [-101, 108, enamel],
      [-96, 112, brass],
      [-90, 112, brass],
      [-88, 109, enamel],
      [-66, 109, enamel],
      [-63, 111, enamel],
      [-58, 109, enamel],
      [36, 105, enamel],
      [39, 107, enamel],
      [43, 105, enamel],
      [65, 104, enamel],
      [67, 108, brass],
      [73, 108, brass],
      [75, 104, enamel],
      [75, 76, enamel],
      [74, 74, brass],
      [70, 72, dark],
      [54, 72, dark],
      [54, 0, dark],
    ],
    -192,
  )
  // The can hangs below a dorsal handle. Rotate the vessel, leaving
  // the shaft in the same +Y socket space as the other implements.
  body.tube(
    [
      [0, -42, -267, 39],
      [0, -24, -322, 34],
      [0, 55, -441, 20],
      [0, 113, -506, 18],
    ],
    enamel,
    24,
  )
  body.tube(
    [
      [0, 109, -500, 19],
      [0, 119, -514, 23],
      [0, 134, -530, 46],
      [0, 141, -538, 47],
      [0, roseY, roseZ, 0],
    ],
    brass,
    32,
  )
  body.tube(
    [
      [0, 65, -287, 10],
      [0, 177, -282, 10],
      [0, 205, -272, 11],
      [0, 220, -252, 11],
      [0, 220, -236, 11],
      [0, 145, -148, 11],
      [0, 126, -113, 10],
      [0, 65, -97, 10],
    ],
    brass,
  )
  body.tube(
    [
      [0, 225, -243, 11],
      [0, 221, -239, 17],
      [0, 147, -145, 17],
      [0, 143, -141, 11],
    ],
    wood,
    32,
  )
}

export const basketAngle = 1.28 - Math.PI / 2

function basket(body: Loft) {
  // Carried with the grip horizontal. Interlace canes around the uprights.
  body.tube(
    [
      [0, -157, -127, 9],
      [0, -143, -86, 9],
      [0, -122, -51, 9],
      [0, -97, -33, 9],
      [0, -61, -18.25, 10],
      [0, 61, 18.25, 10],
      [0, 97, 16, 9],
      [0, 122, -12, 9],
      [0, 143, -74, 9],
      [0, 157, -127, 9],
    ],
    wood,
  )
  body.tube(
    [
      [0, -63, -18.86, 10],
      [0, -58, -17.36, 17],
      [0, 58, 17.36, 17],
      [0, 63, 18.86, 10],
    ],
    cane,
    32,
  )
  // A shallow woven lining. Keep the inside and outside windings
  // separate so the base does not read as a fan of radial creases.
  body.strip(26, 80, (i, a) => {
    const r = i === 0 ? 0 : ((25 - i) * 94) / 24
    const weave = ((i % 2 ? 1 : -1) * Math.cos(a * 20) * r) / 94
    const z = i < 2 ? -220 : -215 + 6 * (r / 94) ** 2 + weave
    body.vertex(r * Math.cos(a), r * 1.29 * Math.sin(a), z, i % 3 ? cane : wood, 0.68 + 0.18 * weave)
  })
  for (let j = 0; j < 11; j++) {
    body.strip(7, 80, (i, a) => {
      const b = (i * Math.PI) / 3
      const r = 92 + j * 3.2 + 3 * Math.cos(b) + (j % 2 ? 2 : -2) * Math.cos(20 * a)
      body.vertex(
        Math.cos(a) * r,
        Math.sin(a) * r * 1.29,
        -216 + j * 10 + 6 * Math.sin(b),
        j === 10 || j === 1 ? wood : cane,
        0.86 + 0.13 * Math.sin(20 * a),
      )
    })
  }
  for (let i = 0; i < 40; i++) {
    const a = (i * Math.PI) / 20
    body.tube(
      [
        [0, 0, -215, 6],
        [93 * Math.cos(a), 119 * Math.sin(a), -216, 6],
        [125 * Math.cos(a), 161 * Math.sin(a), -116, 5],
      ],
      '#e0ad6f',
      8,
    )
  }
}

export function implementsForHands() {
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.59 })
  return [hoe, seedPouch, wateringCan, basket].map((build) => {
    const body = new Loft()
    build(body)
    const geometry = body.finish()
    if (build === wateringCan) geometry.translate(0, -gripY, -gripZ).rotateX(handleAngle)
    if (build === basket) geometry.rotateX(basketAngle)
    return new Mesh(geometry, material)
  })
}
