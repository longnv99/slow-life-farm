import { BufferAttribute, DynamicDrawUsage, Mesh, MeshStandardMaterial, Quaternion, Sphere, Vector3, type BufferGeometry } from 'three'
import { Loft } from './loft'

const skin = '#d28e69',
  joint = '#cc8262',
  pad = '#e49878'
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Wrist to metacarpal heads. The dorsal ridges fan towards the knuckles.
// Each section is [depth, centre x/y, dorsal radius, half breadth].
const palm = [
  [139, 43, -8, 32, 35],
  [119, 43, -8, 30, 33],
  [104, 43, -8, 28, 32],
  [92, 43, -8, 26, 31],
  [83, 43, -8, 25, 30],
  [75, 43, -8, 24, 30],
  [69, 43, -8, 23, 30],
  [62, 42, -7, 22, 31],
  [57, 42, -6, 21, 32],
  [53, 41, -5, 22, 33],
  [46, 39, -4, 23, 36],
  [37, 37, -3, 23, 39],
  [27, 36, -2, 21, 41],
  [16, 36, -1, 18, 42],
  [7, 35, 0, 17, 43],
  [0, 34, 0, 16, 43],
  [-7, 33, 0, 16, 43],
  [-12, 32, 1, 15, 42],
  [-17, 31, 2, 12, 38],
  [-20, 30, 4, 7, 32],
  [-21, 30, 6, 0, 0],
] as const
const fingers = [
  // metacarpal head, half width, phalange lengths, splay and resting bend
  [31, -12, 10.1, 32, 21, 17, 0.105, 0.08],
  [10, -15, 10.3, 34, 22, 18, 0.022, 0.16],
  [-10, -12, 9.7, 32, 21, 17, -0.052, 0.24],
  [-29, -6, 8.6, 28, 17, 15, -0.18, 0.35],
] as const

// Slightly convex nail plate, cuticle and a narrow pale free edge.
function nail(body: Loft, center: Vector3, tangent: Vector3, dorsal: Vector3, radius: number) {
  const across = new Vector3().crossVectors(tangent, dorsal)
  const p = new Vector3()
  const shape = [
    [-0.78, 0.05],
    [-0.7, 0.45],
    [-0.47, 0.61],
    [0.3, 0.62],
    [0.51, 0.56],
    [0.63, 0.31],
    [0.65, 0],
  ] as const
  body.strip(shape.length, 16, (i, a) => {
    const [d, w] = shape[i]!
    const side = w * Math.sin(a)
    p.copy(center)
      .addScaledVector(tangent, d * radius)
      .addScaledVector(across, side * radius)
      .addScaledVector(dorsal, radius * (0.765 + 0.097 * Math.cos(a) - 0.46 * side * side - 0.1 * d * d))
    body.vertex(p.x, p.y, p.z, i >= 5 ? '#f7d4b7' : i === 0 ? joint : '#edb29b')
  })
}

function digit(body: Loft, index: number, grip: number) {
  const [y, z, r, proximal, middle, distal, splay, bend] = fingers[index]!
  // Stagger MCP, PIP and DIP. Closed angles circumscribe a 34 mm shaft.
  const t = grip + (index - 1.5) * 0.15 * grip * (1 - grip)
  const base = new Vector3(index === 3 ? 27 : 29, y, z)
  const angles = [
    mix(bend, index === 3 ? 0.81 : 1.01, t),
    mix(bend + 0.32, index === 3 ? 1.69 : 1.93, t),
    mix(bend + 0.53, index === 3 ? 2.34 : 2.77, t),
  ]
  const bones = angles.map((a) => new Vector3(-Math.sin(a), splay * (1 - t), -Math.cos(a)).normalize())
  const pip = base.clone().addScaledVector(bones[0]!, proximal)
  const dip = pip.clone().addScaledVector(bones[1]!, middle)
  const tip = dip.clone().addScaledVector(bones[2]!, distal)
  const up = new Vector3(0, 1, 0)
  const tangent = new Vector3(),
    u = new Vector3(),
    v = new Vector3(),
    p = new Vector3()
  // Soft tissue bulges across each hinge, with a compression fold below it.
  const sections = [
    [base, 0, -8, 0.92, 0],
    [base, 0, 0, 1.07, 0],
    [base, 0, 9, 0.98, 0],
    [pip, 0, -10, 0.91, 0],
    [pip, 0, -5, 0.95, 0.18],
    [pip, 0, 0, 0.99, 0.5],
    [pip, 1, 5, 0.93, 0.82],
    [pip, 1, 9, 0.855, 1],
    [dip, 1, -7, 0.83, 1],
    [dip, 1, -3.5, 0.86, 1.2],
    [dip, 1, 0, 0.9, 1.5],
    [dip, 2, 4, 0.83, 1.85],
    [tip, 2, -7, 0.83, 2],
    [tip, 2, -2, 0.81, 2],
    [tip, 2, 1.5, 0.74, 2],
    [tip, 2, 4.4, 0.54, 2],
    [tip, 2, 5.9, 0.29, 2],
    [tip, 2, 6.4, 0, 2],
  ] as const
  body.strip(sections.length, 16, (j, a) => {
    const [origin, bone, distance, width, h] = sections[j]!
    if (!a) {
      const k = Math.floor(h)
      tangent
        .copy(bones[k]!)
        .lerp(bones[k + 1] ?? bones[k]!, h - k)
        .normalize()
      u.crossVectors(tangent, up).normalize()
      v.crossVectors(tangent, u)
    }
    const c = Math.cos(a),
      crease = j === 5 || j === 10
    const scale = r * width
    p.copy(origin)
      .addScaledVector(bones[bone]!, distance)
      .addScaledVector(u, scale * c * (c < 0 && crease ? 0.8 : 1))
      .addScaledVector(v, scale * Math.sin(a))
    body.vertex(
      p.x,
      p.y,
      p.z,
      crease || j === 1 ? joint : j > 11 ? pad : skin,
      (crease ? 0.89 : 1) * (1 - 0.19 * Math.sin(a) ** 6),
    )
  })
  nail(body, tip.clone().addScaledVector(tangent, -3), tangent, u, r)
}

function thumb(body: Loft, grip: number, aroundHandle = false, rod = false) {
  // Opposition across the palm. Second radius forms the thenar pad.
  const path = [
    [38, 5, 48, 7, 10],
    [29, 9, 42, 16, 20],
    [21, 15, 37, 17, 20],
    [14, 23, 34, 14, 16],
    [8, 30, 29, 12, 13],
    [0, 35, 20, 11, 11],
    [-6, 39, 10, 11.5, 11.5],
    [-10, 42, 0, 10, 10],
    [-12, 44, -9, 10, 10],
    [-12, 45, -15, 9, 9],
    [-12, 45, -19, 7, 7],
    [-12, 45, -22, 4, 4],
    [-12, 45, -23, 0, 0],
  ] as const
  // The thumb rests along the blank above the index instead of locking
  // across the fingertips as on the basket and watering can.
  const closed = rod
    ? ([
        [61, -60, 29],
        [51, -43, 26],
        [42, -27, 25],
        [31, -12, 24],
        [19, 3, 25],
        [7, 14, 27],
        [-4, 22, 29],
        [-14, 27, 26],
        [-21, 32, 22],
        [-25, 36, 17],
        [-27, 39, 14],
        [-28, 41, 12],
        [-28, 42, 11],
      ] as const)
    : ([
        [40, -21, 48],
        [32, -10, 43],
        [25, 4, 37],
        [17, 17, 33],
        [7, 26, 30],
        [-5, 29, 28],
        [-14, 25, 26],
        [-20, 19, 23],
        [-23, 12, 20],
        [-24, 8, 16],
        [-25, 5, 13],
        [-25, 3, 11],
        [-25, 2, 10],
      ] as const)
  // A releasing thumb abducts to the outside of the handle before
  // uncurling. Interpolating directly to idle would cut through the grip.
  const xShift = new Vector3()
  const centers = path.map(([x, y, z], i) => {
    if (aroundHandle) {
      const reach = Math.min(1, Math.max(0, (i - 2) / 6))
      xShift.set(-32 * reach, 0, 38 * reach)
    } else xShift.set(0, 0, 0)
    return new Vector3(x, y, z).add(xShift).lerp(new Vector3(...closed[i]!), grip)
  })
  const tangent = new Vector3(),
    u = new Vector3(),
    v = new Vector3(),
    p = new Vector3()
  const outward = rod ? new Vector3(-0.28, 0.47, 0.97) : new Vector3(-0.55, 0.75, 0.6)
  body.strip(path.length, 20, (i, a) => {
    const center = centers[i]!
    if (!a) {
      tangent.subVectors(centers[i + 1] ?? center, centers[i - 1] ?? center).normalize()
      v.crossVectors(tangent, outward).normalize()
      u.crossVectors(v, tangent)
    }
    const width = rod ? (i < 2 ? .93 : i < 5 ? 1.45 : 1.12) : 1
    p.copy(center)
      .addScaledVector(u, Math.cos(a) * path[i]![3] * width)
      .addScaledVector(v, Math.sin(a) * path[i]![4] * width)
    body.vertex(p.x, p.y, p.z, i === 6 ? joint : i > 7 ? pad : skin, i === 6 ? 0.93 : 1)
  })
  nail(body, centers[8]!, tangent, u, rod ? 13.1 : 11.8)
}

// A power grip runs obliquely across the palm. The fifth metacarpal
// leads into the heel of the hand, not a wrist centred over the shaft.
function heel(z: number, grip: number) {
  return -grip * 31 * Math.min(1, Math.max(0, (z - 10) / 59))
}

function handShape(grip: number) {
  const body = new Loft()
  body.strip(palm.length, 40, (i, a) => {
    const [z, x, y, depth, width] = palm[i]!
    const c = Math.cos(a),
      s = -Math.sin(a)
    const tendon = Math.max(0, 1 - z / 53) * Math.max(0, c) ** 2 * Math.cos(s * 4 * Math.PI + Math.PI)
    body.vertex(
      x + c * depth + tendon * 1.15,
      y + s * width + heel(z, grip),
      z + Math.max(0, -s - 0.4) * 9 * Math.max(0, 1 - z / 40),
      z < 0 ? joint : skin,
      1 + 0.05 * tendon - 0.09 * s * s,
    )
  })
  fingers.forEach((_, i) => digit(body, i, grip))
  thumb(body, grip)
  return body.finish()
}

// Bake the curved joint trajectories once. Blend only adjacent samples,
// including normals, with no per-frame geometry construction or shader variant.
export function handModels() {
  const shapes = [0, 0.25, 0.5, 0.75, 1].map(handShape)
  const thumbStrip = new Loft()
  thumb(thumbStrip, 0, true)
  const openThumb = thumbStrip.finish()
  const rodStrip = new Loft()
  thumb(rodStrip, 1, false, true)
  const rodThumb = rodStrip.finish()
  const cloth = forearm(),
    upper = upperSleeve()
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.69 })
  function side() {
    const hand = new Mesh(shapes[0]!.clone(), material)
    // Flex updates both arrays, including on the first frame back in view.
    for (const name of ['position', 'normal']) {
      const attribute = hand.geometry.getAttribute(name)
      if (attribute instanceof BufferAttribute) attribute.setUsage(DynamicDrawUsage)
    }
    const arm = new Mesh(cloth, material),
      sleeve = new Mesh(upper, material)
    hand.geometry.boundingSphere = new Sphere(new Vector3(0, 0, 0.025), 0.19)
    const bend = new Quaternion(),
      point = new Vector3()
    const wrist = new Vector3(0.043, -0.008, 0.069)
    const bind = wrist.clone()
    const diagonalWrist = new Vector3(0.068, -0.071, 0.033)
    const center = new Vector3(),
      offset = new Vector3()
    const diagonal = new Quaternion().setFromUnitVectors(
      new Vector3(0, 0, 1),
      new Vector3(0.35, -0.77, 0.53).normalize(),
    )
    const orient = new Quaternion(),
      axis = new Vector3()
    // Skin the proximal rings of the same surface into the sleeve. Read
    // bind coordinates even on a frame where the fingers didn't change.
    function flex(rotation: Quaternion) {
      const out = hand.geometry.attributes
      const rest = shapes[0]!.attributes
      // Let the rod pass obliquely under the heel. Rotate each section
      // gradually, then blend to the solved forearm through the wrist.
      offset.subVectors(wrist, bind)
      for (let j = 0; j < 15; j++) {
        const weight = Math.min(1, Math.max(0, (palm[j]![0] - 44) / 48))
        const [z, x, y] = palm[j]!
        center.set(x / 1000, (y + heel(z, last)) / 1000, z / 1000)
        const t = Math.min(1, Math.max(0, (z - 4) / 65))
        orient.identity().slerp(diagonal, t * diagonalWeight)
        bend.copy(orient).slerp(rotation, weight * weight * (3 - 2 * weight))
        if (z >= 69)
          center.copy(wrist).addScaledVector(axis.set(0, 0, 1).applyQuaternion(bend), (z - 69) / 1000)
        else center.addScaledVector(offset, t)
        const breadth = 1 + 0.31 * diagonalWeight * Math.sin(Math.PI * t)
        for (let i = j * 40; i < (j + 1) * 40; i++) {
          point.fromBufferAttribute(rest.position!, i)
          point.x -= x / 1000
          point.y -= y / 1000
          point.z -= z / 1000
          // Fill the web between the thumb and the index as the grip turns.
          point.x *= breadth
          point.applyQuaternion(bend).add(center)
          out.position!.setXYZ(i, point.x, point.y, point.z)
          point.fromBufferAttribute(rest.normal!, i).applyQuaternion(bend)
          out.normal!.setXYZ(i, point.x, point.y, point.z)
        }
      }
      out.position!.needsUpdate = out.normal!.needsUpdate = true
    }
    let last = -1
    let onHandle = 0
    let diagonalWeight = 0
    function curl(amount: number, holding: number, oblique = 0) {
      if (last === amount && onHandle === holding && diagonalWeight === amount * oblique) return
      diagonalWeight = amount * oblique
      onHandle = holding
      last = amount
      bind.y = -0.008 - 0.031 * amount
      wrist.copy(bind).lerp(diagonalWrist, diagonalWeight)
      const index = Math.min(3, Math.floor(amount * 4))
      blend(hand.geometry, shapes[index]!, shapes[index + 1]!, amount * 4 - index)
      if (holding) {
        if (amount < 1 || oblique) {
          for (const name of ['position', 'normal']) {
            const out = hand.geometry.attributes[name]!.array
            const open = openThumb.attributes[name]!.array
            const closed = shapes[4]!.attributes[name]!.array
            const diagonal = rodThumb.attributes[name]!.array
            const start = out.length - open.length
            for (let i = start; i < out.length; i++) {
              const end = mix(closed[i]!, diagonal[i - start]!, oblique)
              const value = mix(open[i - start]!, end, amount)
              out[i] = mix(out[i]!, value, holding)
            }
          }
        }
        // Flatten the pads against the common 17 mm grip. Allow for chords
        // between adjacent vertices even between baked phalanx poses.
        const p = hand.geometry.attributes.position!
        for (let i = palm.length * 40; i < p.count; i++) {
          const x = p.getX(i),
            z = p.getZ(i),
            d2 = x * x + z * z
          // The opposed thumb has longer chords across the rod.
          const radius =
            i >= p.count - rodThumb.attributes.position!.count ? 0.0185 + oblique * 0.001 : 0.0185
          if (d2 >= radius ** 2) continue
          const k = mix(1, radius / Math.max(1e-8, Math.sqrt(d2)), holding)
          p.setX(i, x * k)
          p.setZ(i, z * k)
        }
      }
    }
    return { hand, arm, sleeve, curl, flex, wrist }
  }
  return { left: side(), right: side() }
}

function blend(out: BufferGeometry, a: BufferGeometry, b: BufferGeometry, t: number) {
  for (const name of ['position', 'normal']) {
    const attr = out.attributes[name]!,
      x = a.attributes[name]!.array,
      y = b.attributes[name]!.array
    for (let i = 0; i < x.length; i++) attr.array[i] = mix(x[i]!, y[i]!, t)
    attr.needsUpdate = true
  }
}

function upperSleeve() {
  const body = new Loft()
  const sections = [
    [-51, 0],
    [-47, 27],
    [-34, 45],
    [-11, 56],
    [21, 57],
    [34, 53],
    [48, 55],
    [87, 57],
    [124, 60],
    [180, 67],
    [226, 70],
    [268, 69],
    [315, 74],
    [340, 70],
    [366, 47],
    [380, 0],
  ] as const
  body.strip(sections.length, 32, (i, a) => {
    const [z, r] = sections[i]!
    const fold = Math.sin(a * 6 + z * 0.04)
    body.vertex(Math.cos(a) * r, Math.sin(a) * r, z + 3 * fold, '#416d62', 1 + 0.07 * fold)
  })
  return body.finish()
}

// Wrist to elbow. Rolled twill, a folded hem, two rows of topstitching.
function forearm() {
  const body = new Loft()
  const cloth = '#416d62',
    hem = '#618876'
  const sections = [
    [74, 27, cloth],
    [74, 34, cloth],
    [54, 34, cloth],
    [49, 36, hem],
    [48, 39, hem],
    [50, 41, hem],
    [54, 42, cloth],
    [56, 42, cloth],
    [57, 42, cloth],
    [58, 42, cloth],
    [64, 42, cloth],
    [65, 42, cloth],
    [66, 42, cloth],
    [88, 40, cloth],
    [91, 43, hem],
    [96, 44, hem],
    [100, 41, cloth],
    [104, 44, cloth],
    [116, 48, cloth],
    [130, 46, cloth],
    [153, 51, cloth],
    [165, 50, cloth],
    [199, 55, cloth],
    [222, 53, cloth],
    [243, 58, cloth],
    [269, 55, cloth],
    [288, 51, cloth],
    [303, 42, cloth],
    [319, 21, cloth],
    [322, 0, cloth],
  ] as const
  body.strip(sections.length, 64, (i, a) => {
    const [z, r, color] = sections[i]!
    const seam = (i === 8 || i === 11) && Math.cos(a * 32) > 0
    const fold = Math.sin(5 * a + z * 0.047) + 0.53 * Math.cos(9 * a - z * 0.02)
    const radius = r + (z > 102 ? 2.1 : 0.39) * fold
    body.vertex(
      Math.cos(a) * radius,
      Math.sin(a) * radius * 1.04,
      z + (z > 102 ? 2.6 : 0.9) * fold - 23 * Math.min(1, Math.max(0, (200 - z) / 96)),
      seam ? '#c9b184' : color,
      i === 1 || i === 16 ? 0.59 : 1,
    )
  })
  return body.finish()
}
