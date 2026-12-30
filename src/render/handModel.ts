import { BufferAttribute, DataTexture, DynamicDrawUsage, Float32BufferAttribute, LinearMipmapLinearFilter, RepeatWrapping, Mesh, MeshStandardMaterial, Quaternion, Sphere, Vector3, type BufferGeometry, type Object3D } from 'three'
import { Loft } from './loft'

const skin = '#ca8d70',
  joint = '#bd795e',
  pad = '#da9278'
const clamp = (n: number) => Math.max(0, Math.min(1, n))
const ease = (n: number) => clamp(n) ** 2 * (3 - 2 * clamp(n))
const mix = (a: number, b: number, t: number) => a + (b - a) * t

// Wrist to metacarpal heads. The dorsal ridges fan towards the knuckles.
// Each section is [depth, centre x/y, dorsal radius, half breadth].
const palm = [
  [134, 43, -8, 28, 34],
  [118, 43, -8, 26, 33],
  [103, 43, -8, 24, 31],
  [94, 43, -8, 23, 30],
  [87, 43, -8, 22, 30],
  [80, 43, -8, 21, 29],
  [74, 43, -8, 21, 29],
  [69, 43, -8, 21, 30],
  [63, 42, -7, 20, 31],
  [59, 42, -6, 20, 32],
  [56, 41, -5, 20, 33],
  [53, 41, -5, 21, 34],
  [46, 40, -4, 22, 36],
  [37, 38, -3, 22, 39],
  [27, 37, -2, 20, 41],
  [16, 36, -1, 18, 42],
  [8, 36, 0, 17, 42],
  [2, 35, 0, 16, 42],
  [-4, 34, 0, 15, 42],
  [-9, 33, 0, 14, 41],
  [-14, 32, 1, 12, 39],
  [-18, 31, 2, 9, 36],
  [-21, 30, 4, 4, 32],
  [-22, 30, 6, 0, 0],
] as const
const fingers = [
  // metacarpal head, half width, phalange lengths, splay and resting bend
  [30.2, -12, 10.1, 32, 21, 16, 0.11, 0.06],
  [9.9, -16, 10.4, 35, 23, 17, 0.017, 0.12],
  [-10.2, -13, 9.8, 33, 22, 16, -0.036, 0.18],
  [-28.7, -6, 8.55, 28, 17, 14, -0.16, 0.29],
] as const

// Slightly convex nail plate, cuticle and a narrow pale free edge.
function nail(body: Loft, center: Vector3, tangent: Vector3, dorsal: Vector3, radius: number) {
  const across = new Vector3().crossVectors(tangent, dorsal)
  const p = new Vector3()
  const shape = [
    [-.83, .12], [-.74, .4], [-.55, .55], [-.29, .58],
    [.33, .56], [.49, .48], [.56, .34], [.6, .12], [.6, 0],
  ] as const
  body.strip(shape.length, 12, (i, a) => {
    const [d, w] = shape[i]!
    const side = w * Math.sin(a)
    p.copy(center)
      .addScaledVector(tangent, d * radius)
      .addScaledVector(across, side * radius)
      .addScaledVector(dorsal, radius * (.754 + .098 * Math.cos(a) - .38 * side * side - .105 * d * d))
    body.vertex(p.x, p.y, p.z, i >= 6 ? '#e7bfa6' : i === 0 ? joint : i < 3 ? '#dc9a83' : '#e5a891')
  })
}

type IndexPose = { bones: Vector3[], up: Vector3 }
type ThumbPose = { centers: Vector3[], outward: Vector3 }
function digit(body: Loft, index: number, grip: number, round = false, pose?: IndexPose) {
  const [y, z, r, proximal, middle, distal, splay, bend] = fingers[index]!
  // Stagger MCP, PIP and DIP. Closed angles circumscribe a 34 mm shaft.
  const t = grip + (index - 1.5) * 0.15 * grip * (1 - grip)
  const base = new Vector3(index === 3 ? 27 : 29, y, z)
  // Flexion in radians at each joint. In a power grip the pads converge
  // toward the scaphoid, with less travel on the shorter fifth ray.
  const mcp = mix(bend, [1.005, .985, 1.014, .84][index]!, t)
  const pipAngle = mix(.24 + bend * .27, [.96, 1.02, .96, .94][index]!, t)
  const dipAngle = mix(.145, [.77, .83, .83, .73][index]!, t)
  const angles = round
    ? [index === 3 ? .39 : .24, index === 3 ? .94 : .86, 1.58]
    : [mcp, mcp + pipAngle, mcp + pipAngle + dipAngle]
  const bones = pose?.bones ?? angles.map((a) => new Vector3(-Math.sin(a), splay * (1 - t) + (.012 * index - .011) * t, -Math.cos(a)).normalize())
  const pip = base.clone().addScaledVector(bones[0]!, proximal)
  const dip = pip.clone().addScaledVector(bones[1]!, middle)
  const tip = dip.clone().addScaledVector(bones[2]!, distal)
  const up = pose?.up ?? new Vector3(0, 1, 0)
  const tangent = new Vector3(),
    u = new Vector3(),
    v = new Vector3(),
    p = new Vector3()
  // Soft tissue bulges across each hinge, with a compression fold below it.
  const sections = [
    [base, 0, -14, 0, 0],
    [base, 0, -9, 1.055, 0],
    [base, 0, 0, 1.075, 0],
    [base, 0, 7, .99, 0],
    [pip, 0, -12, .885, 0],
    [pip, 0, -7, .88, .09],
    [pip, 0, -4, .94, .21],
    [pip, 0, -1.6, .97, .36],
    [pip, 0, 0, .956, .5],
    [pip, 1, 1.7, .965, .64],
    [pip, 1, 4.4, .903, .83],
    [pip, 1, 8, .837, 1],
    [dip, 1, -7, .799, 1],
    [dip, 1, -4, .815, 1.1],
    [dip, 1, -1.5, .869, 1.35],
    [dip, 1, 0, .854, 1.5],
    [dip, 2, 1.7, .859, 1.65],
    [dip, 2, 4, .817, 1.9],
    [tip, 2, -7, .783, 2],
    [tip, 2, -2.8, .774, 2],
    [tip, 2, .6, .73, 2],
    [tip, 2, 2.6, .629, 2],
    [tip, 2, 4.1, .49, 2],
    [tip, 2, 5.3, .28, 2],
    [tip, 2, 5.7, 0, 2],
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
      crease = j === 8 || j === 15
    const scale = r * width
    p.copy(origin)
      .addScaledVector(bones[bone]!, distance)
      .addScaledVector(u, scale * c * (c < 0 ? (crease ? .78 : j > 17 ? 1.14 : 1) : 1))
      .addScaledVector(v, scale * Math.sin(a))
    body.vertex(
      p.x,
      p.y,
      p.z,
      crease || j === 2 ? joint : j > 17 && c < 0 ? pad : skin,
      (crease ? (c < 0 ? .8 : .95) : 1) * (1 - .15 * Math.sin(a) ** 6 - .08 * Math.max(-c, 0) * t),
    )
  })
  nail(body, tip.clone().addScaledVector(tangent, -2.7), tangent, u, r)
}

function thumb(body: Loft, grip: number, aroundHandle = false, rod = false, pose?: ThumbPose) {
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
        [51, -47, 39],
        [40, -34, 32],
        [33, -21, 29],
        [25, -6, 27],
        [19, 6, 24],
        [12, 17, 25],
        [4, 26, 28],
        [-6, 34, 26],
        [-10, 42, 25],
        [-12, 47, 24],
        [-13, 50, 23],
        [-14, 52, 22],
        [-14, 53, 22],
      ] as const)
    : ([
        [43, -18, 47],
        [35, -8, 42],
        [27, 4, 36],
        [18, 15, 32],
        [7, 25, 30],
        [-4, 29, 28],
        [-13, 29, 25],
        [-20, 25, 21],
        [-24, 19, 17],
        [-26, 15, 14],
        [-27, 12, 11],
        [-27, 10, 9],
        [-27, 9, 8],
      ] as const)
  // A releasing thumb abducts to the outside of the handle before
  // uncurling. Interpolating directly to idle would cut through the grip.
  const xShift = new Vector3()
  const centers = pose?.centers ?? path.map(([x, y, z], i) => {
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
  const outward = pose?.outward ?? (rod ? new Vector3(-.39, .07, 1) : new Vector3(-.72, .64, .49))
  const plateAxis = new Vector3(), plateNormal = new Vector3()
  body.strip(path.length, 20, (i, a) => {
    const center = centers[i]!
    if (!a) {
      tangent.subVectors(centers[i + 1] ?? center, centers[i - 1] ?? center).normalize()
      v.crossVectors(tangent, outward).normalize()
      u.crossVectors(v, tangent)
      if (i === 8) {
        plateAxis.copy(tangent)
        plateNormal.copy(u)
      }
    }
    const width = i < 4 ? 1.08 : 1
    p.copy(center)
      .addScaledVector(u, Math.cos(a) * path[i]![3] * width)
      .addScaledVector(v, Math.sin(a) * path[i]![4] * width)
    body.vertex(p.x, p.y, p.z, i === 6 ? joint : i > 7 ? pad : skin,
      (i === 6 ? .91 : 1) * (1 - .08 * Math.sin(a) ** 4))
  })
  nail(body, centers[8]!, plateAxis, plateNormal, 12.2)
}

// A power grip runs obliquely across the palm. The fifth metacarpal
// leads into the heel of the hand, not a wrist centred over the shaft.
function heel(z: number, grip: number) {
  return -grip * 31 * Math.min(1, Math.max(0, (z - 10) / 59))
}

function handShape(grip: number, round = false) {
  const body = new Loft()
  body.strip(palm.length, 40, (i, a) => {
    const [z, x, y, depth, width] = palm[i]!
    const c = Math.cos(a),
      s = -Math.sin(a)
    const distal = ease((57 - z) / 50)
    const arch = Math.cos(s * 4 * Math.PI + Math.PI)
    const tendon = distal * Math.max(0, c) ** 2 * arch
    const pad = (1 - c) * .5 * Math.max(s, 0) * ease((z + 12) / 30) * ease((67 - z) / 28)
    const crease = z === 59 || z === 8
    body.vertex(
      x + c * depth * (1 + .15 * distal * s * s) + tendon * 1.48 - 4 * pad,
      y + s * width + heel(z, grip),
      z + (Math.max(0, -s - .28) * 12 + s * s * 3 - arch * 1.9) * distal,
      z < 0 && arch > .3 ? joint : skin,
      (crease && c < 0 ? .87 : 1) * (1 + .058 * tendon - .103 * s * s - .12 * pad),
    )
  })
  fingers.forEach((_, i) => digit(body, i, grip, round))
  thumb(body, grip)
  return body.finish()
}

// Bake the curved joint trajectories once. Blend only adjacent samples,
// including normals, with no per-frame geometry construction or shader variant.
export function handModels() {
  const shapes = [0, 0.25, 0.5, 0.75, 1].map(t => handShape(t))
  const cupped = handShape(1, true)
  const thumbStrip = new Loft()
  thumb(thumbStrip, 0, true)
  const openThumb = thumbStrip.finish()
  const rodStrip = new Loft()
  thumb(rodStrip, 1, false, true)
  const rodThumb = rodStrip.finish()
  const cloth = forearm(),
    upper = upperSleeve()
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: .86 })
  const fabric = new MeshStandardMaterial({ vertexColors: true, roughness: .95, map: twill() })
  const fingerStart = palm.length * 40
  const thumbStart = shapes[0]!.attributes.position!.count - openThumb.attributes.position!.count
  const fingerCount = (thumbStart - fingerStart) / 4
  function side() {
    const hand = new Mesh(shapes[0]!.clone(), material)
    // Flex updates both arrays, including on the first frame back in view.
    for (const name of ['position', 'normal']) {
      const attribute = hand.geometry.getAttribute(name)
      if (attribute instanceof BufferAttribute) attribute.setUsage(DynamicDrawUsage)
    }
    const arm = new Mesh(cloth, fabric),
      sleeve = new Mesh(upper, fabric)
    hand.geometry.boundingSphere = new Sphere(new Vector3(0, 0, 0.025), 0.19)
    const bend = new Quaternion(),
      point = new Vector3()
    const wrist = new Vector3(0.043, -0.008, 0.069)
    const bind = wrist.clone()
    const diagonalWrist = new Vector3(.057, -.060, .048)
    const center = new Vector3(),
      offset = new Vector3()
    const diagonal = new Quaternion().setFromUnitVectors(
      new Vector3(0, 0, 1),
      new Vector3(.26, -.66, .72).normalize(),
    )
    const orient = new Quaternion(),
      axis = new Vector3()
    // Skin the proximal rings of the same surface into the sleeve. Read
    // bind coordinates even on a frame where the fingers didn't change.
    const lastBend = new Quaternion()
    let dirty = true, lastScale = 1
    const toGrip = new Quaternion(), toHand = new Quaternion(), origin = new Vector3()
    let surface = 0, rounded = false, ratio = 1
    // The panel starts moving before the fingers close. Transform the actual
    // hardware into hand space for those partial frames, including withdrawal.
    function guard(target: Vector3, rotation: Quaternion, radius: number, ball: boolean, socket: Object3D) {
      toGrip.copy(rotation).invert()
      origin.subVectors(socket.position, target).applyQuaternion(toGrip)
      toGrip.multiply(socket.quaternion).multiply(hand.quaternion)
      toHand.copy(toGrip).invert()
      surface = radius
      rounded = ball
      ratio = rounded ? (surface > .05 ? .056/.048 : .044/.032) : 1
    }
    // The head moves under the pads. Fit only the contacting skin to its
    // crown, in the full-size socket frame, before the near-view transform.
    function stroke(center: Vector3, radius: number, socket: Object3D) {
      origin.subVectors(socket.position, center)
      toGrip.multiplyQuaternions(socket.quaternion, hand.quaternion)
      toHand.copy(toGrip).invert()
      rounded = true
      ratio = 1
      surface = radius
    }
    function flex(rotation: Quaternion) {
      if (!dirty && lastScale === hand.scale.x && lastBend.angleTo(rotation) < .0001) return
      lastScale = hand.scale.x
      lastBend.copy(rotation)
      dirty = false
      const out = hand.geometry.attributes
      const rest = shapes[0]!.attributes
      // Let the rod pass obliquely under the heel. Rotate each section
      // gradually, then blend to the solved forearm through the wrist.
      offset.subVectors(wrist, bind)
      for (let j = 0; palm[j]![0] >= 8; j++) {
        const weight = clamp((palm[j]![0] - 39) / 50)
        const [z, x, y] = palm[j]!
        center.set(x / 1000, (y + heel(z, last)) / 1000, z / 1000)
        const t = Math.min(1, Math.max(0, (z - 4) / 65))
        orient.identity().slerp(diagonal, t * diagonalWeight)
        bend.copy(orient).slerp(rotation, weight * weight * (3 - 2 * weight))
        if (z >= 69)
          center.copy(wrist).addScaledVector(axis.set(0, 0, 1).applyQuaternion(bend), (z - 69) / (1000 * lastScale))
        else {
          center.addScaledVector(offset, ease(t))
          center.x += (1 - ease(t)) * seatX
          center.z += (1 - ease(t)) * Math.max(0, wrist.z - bind.z)
        }
        const breadth = 1 + .19 * diagonalWeight * Math.sin(Math.PI * t)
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
      if (surface) {
        const p = out.position!
        const r = surface + .0013
        for (let i = 0; i < p.count; i++) {
          point.fromBufferAttribute(p, i).applyQuaternion(toGrip).add(origin)
          const d2 = point.x**2 + (rounded ? point.y**2 : 0) + (point.z * ratio)**2
          if (d2 >= r*r) continue
          const k = r / Math.max(.000001, Math.sqrt(d2))
          point.x *= k
          if (rounded) point.y *= k
          point.z *= k
          point.sub(origin).applyQuaternion(toHand)
          p.setXYZ(i, point.x, point.y, point.z)
        }
        // Re-sample the unmodified poses next time, even at the same curl.
        surface = 0
        last = -1
      }
      out.position!.needsUpdate = out.normal!.needsUpdate = true
    }
    let last = -1, seatX = 0
    let onHandle = 0
    let diagonalWeight = 0
    let lastStyle: Grasp = 'wrap'
    let lastRadius = 0
    const curls = new Float32Array(5)
    function curl(amount: number, holding: number, oblique = 0, style: Grasp = 'wrap', radius = .017) {
      amount = clamp(amount)
      holding = clamp(holding)
      if (!surface && last === amount && onHandle === holding && diagonalWeight === amount * oblique &&
          style === lastStyle && radius === lastRadius) return
      dirty = true
      diagonalWeight = amount * oblique
      onHandle = holding
      last = amount
      lastStyle = style
      lastRadius = radius
      bind.y = -.008 - .031 * amount
      wrist.copy(bind).lerp(diagonalWrist, diagonalWeight)
      // A wide knob seats in the palm. Smaller pulls sit further between
      // the phalanges. Keep the wrist, pads and web in the same frame.
      const seat = (radius - .017) * holding
      const ball = style === 'round'
      seatX = seat * (ball ? 1.18 : .88)
      const seatZ = Math.max(0, seat) * 1.21
      wrist.x += seatX
      wrist.z += seatZ
      const geometry = hand.geometry
      const positions = geometry.attributes.position!
      const pattern = grasps[style]
      for (let i = 0; i < 5; i++) {
        const t = clamp(amount * pattern[i]!)
        curls[i] = t
        const k = Math.min(3, Math.floor(t * 4))
        const from = fingerStart + i * fingerCount
        const to = i < 4 ? from + fingerCount : positions.count
        if (ball && i < 4) blend(geometry, shapes[0]!, cupped, holding, from, to)
        else blend(geometry, shapes[k]!, shapes[k + 1]!, t * 4 - k, from, to)
      }
      if (holding) {
        const t = curls[4]!
        if (t < 1 || oblique) {
          for (const name of channels) {
            const out = geometry.attributes[name]!.array
            const open = openThumb.attributes[name]!.array
            const closed = shapes[4]!.attributes[name]!.array
            const diagonal = rodThumb.attributes[name]!.array
            const start = thumbStart * 3
            for (let i = start; i < out.length; i++) {
              const end = mix(closed[i]!, diagonal[i - start]!, oblique)
              out[i] = mix(out[i]!, mix(open[i - start]!, end, t), holding)
            }
          }
        }
      }
      // Rebuild the distal palm from bind before shaping a new grip.
      const start = (palm.length - 7) * 40
      blend(geometry, shapes[0]!, shapes[4]!, amount, start, fingerStart)
      if (!holding) return
      const min = radius + .00155
      for (let i = start; i < positions.count; i++) {
        let x = positions.getX(i), z = positions.getZ(i)
        const y = positions.getY(i)
        if (seat) {
          const thumb = i >= thumbStart
          const web = thumb ? ease((z - .017) / .029) : 1
          x += seatX * web
          z += seatZ * (.76 + .24 * web)
        }
        // Cupped fingers follow an ellipsoid on the knob. A small allowance
        // on cylinders clears the chords between adjacent skin vertices.
        const d2 = ball ? x*x + y*y + z*z*1.89 : x*x + z*z
        if (d2 < min * min) {
          const k = mix(1, min / Math.max(1e-8, Math.sqrt(d2)), holding)
          x *= k
          z *= k
          if (ball) positions.setY(i, y * k)
        }
        positions.setX(i, x)
        positions.setZ(i, z)
      }
    }
    // Fit individual pads to an asymmetric grip after curl / flex. Keep
    // the gameplay mesh, phalanx lengths, nail plates and skin weights.
    function fitPads(pad: ThumbPose, index?: IndexPose) {
      const body = new Loft()
      if (index) digit(body, 0, 0, false, index)
      thumb(body, 0, false, false, pad)
      const fitted = body.finish()
      for (const name of channels) {
        const source = fitted.attributes[name]!.array
        const dest = hand.geometry.attributes[name]!
        const split = index ? fingerCount * 3 : 0
        if (index) dest.array.set(source.subarray(0, split), fingerStart * 3)
        dest.array.set(source.subarray(split), thumbStart * 3)
        dest.needsUpdate = true
      }
      fitted.dispose()
    }
    return { hand, arm, sleeve, curl, flex, wrist, curls, guard, stroke, fitPads }
  }
  return { left: side(), right: side() }
}

// Index, middle, ring, little and thumb. Joint limits come from the
// authored open/closed poses, even during interrupted transitions.
const grasps = {
  wrap: [1, 1, 1, 1, 1],
  round: [.96, .91, .97, 1.08, 1.09],
  point: [.065, .74, .9, 1, .69],
  pinch: [.95, .72, .56, .48, 1.21],
  cradle: [.73, .9, 1.02, 1.22, .64],
  stroke: [.5, .65, .8, .93, .26],
} as const
export type Grasp = keyof typeof grasps
const channels = ['position', 'normal'] as const

function blend(out: BufferGeometry, a: BufferGeometry, b: BufferGeometry, t: number, start: number, end: number) {
  for (const name of channels) {
    const attr = out.attributes[name]!,
      x = a.attributes[name]!.array,
      y = b.attributes[name]!.array
    for (let i = start * 3; i < end * 3; i++) attr.array[i] = mix(x[i]!, y[i]!, t)
  }
}

// Linear monochrome warp/weft. The tile and material are shared by all
// four sleeve pieces. Mipmaps keep the weave still as a hand moves away.
function twill() {
  const n = 64
  const bytes = new Uint8Array(n * n * 4)
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const i = 4 * (n * y + x)
      const thread = (x + y) % 8 < 4 ? x : y
      const value = 222 + (thread % 2 ? 10 : -10) + Math.sin(x * 13 + y * 7) * 7
      bytes[i] = bytes[i+1] = bytes[i+2] = value
      bytes[i+3] = 255
    }
  }
  const map = new DataTexture(bytes, n, n)
  map.wrapS = map.wrapT = RepeatWrapping
  map.generateMipmaps = true
  map.minFilter = LinearMipmapLinearFilter
  map.needsUpdate = true
  return map
}

const cloth = '#497569', hem = '#6e927f', welt = '#365a51'
type Course = readonly [z: number, radius: number, color?: string]

function tailoring(sections: readonly Course[], upper: boolean) {
  const body = new Loft()
  const sides = 48, uv: number[] = []
  body.strip(sections.length, sides, (i,a) => {
    const [z, r, color = cloth] = sections[i]!
    const cuff = !upper && z < 88
    const crease = Math.sin(a * 3 + z * .028) + .62 * Math.cos(a * 5 - z * .053)
    const fold = Math.sin(a * 6 + z * .034) + .5 * Math.cos(a * 9 - z * .018)
    const ridge = !cuff && Math.cos(a - .42) > .994
    const stitch = cuff && (z === 51 || z === 76) && Math.cos(a * 24) > 0
    const gather = !upper && z >= 90 && z < 140 ? Math.sin((z-90)*.19 + a*2) : 0
    const radius = r && r + (cuff ? .47 : 1.68) * fold + (ridge ? 1 : 0) + 1.95*gather
    body.vertex(
      Math.cos(a) * radius * (upper ? 1 : .94),
      Math.sin(a) * radius * (upper ? .98 : 1.04),
      z + (cuff ? 1.3 : 4.3) * crease - (upper ? 0 : 13 * (1 - ease(clamp((z - 87) / 57)))),
      stitch ? '#cfb98a' : ridge ? hem : color,
      1 + .058 * fold + .043 * crease + .081*gather - .09 * Math.max(0, -Math.cos(a + .32)),
    )
    uv.push(a * .42, z * .009)
  })
  const mesh = body.finish()
  mesh.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  return mesh
}

function upperSleeve() {
  return tailoring([
    [-32, 0], [-26, 28], [-18, 41], [-8, 46], [7, 48], [18, 47],
    [24, 44, welt], [29, 48], [36, 50], [46, 48], [65, 50],
    [96, 53], [148, 56], [197, 60], [248, 63], [305, 66], [342, 60], [370, 0],
  ], true)
}

function forearm() {
  return tailoring([
    [61, 25, welt], [55, 28, welt], [46, 30, welt], [43, 31, hem],
    [43, 34, hem], [45, 36, hem], [48, 37], [50, 37], [51, 37],
    [52, 37], [74, 38], [76, 38], [77, 38], [79, 39, hem],
    [81, 39, hem], [84, 37, welt], [87, 35, welt], [91, 38],
    [96, 40], [104, 40], [110, 39], [121, 42], [139, 43],
    [167, 46], [189, 47], [211, 46], [219, 44], [224, 45],
    [230, 48], [239, 47], [248, 44], [259, 47], [272, 45],
    [283, 39], [295, 26], [300, 0],
  ], false)
}
