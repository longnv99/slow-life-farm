import {
  Bone, BufferAttribute, BufferGeometry, Group, MathUtils, Matrix4, MeshStandardMaterial,
  Quaternion, Skeleton, Sphere, SRGBColorSpace, Texture, Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { batchAnimal } from '../animalBatch'
import { wisps } from './wisps'
import type { face } from './face'

// Original Blender lofts. One design unit is 43 mm, Y up, +Z forward.
const unit = .043
const { clamp, smoothstep } = MathUtils
const down = new Vector3(0, -1, 0)

export function body(root: Group, buffer: ArrayBuffer, coat: Texture, band: Group, { skull, ears, mouth, tongue }: ReturnType<typeof face>) {
  // The loader cache owns the source image. Dispose only our own texture.
  const map = coat.clone()
  map.colorSpace = SRGBColorSpace
  map.flipY = false
  const material = new MeshStandardMaterial({ vertexColors: true, map, roughness: .86 })
  const skin = batchAnimal(root, material)
  const trim = skin.geometry
  const [, core, full] = skin.userData.ranges as [number, number, number]
  // The eyes, whiskers and collar use vertex colours on an unpainted texel.
  const trimUV = trim.getAttribute('uv')
  const bones = skin.skeleton.bones.slice()
  bones.find(bone => bone.parent === mouth)!.name = 'Mouth'
  bones.find(bone => bone.parent === tongue)!.name = 'Tongue'
  const neck = bones.findIndex(bone => bone.parent === band)
  const inverses = skin.skeleton.boneInverses.slice()
  function attach(parent: Group, x: number, y: number, z: number) {
    const bone = new Bone()
    parent.add(bone)
    const slot = bones.length
    bones.push(bone)
    inverses.push(new Matrix4().makeTranslation(-x, -y, -z))
    return { slot, bone, point: bone.position }
  }

  const head = attach(skull, 0, 7.1 * unit, 4.7 * unit)
  const jaw = attach(skull, 0, 7.1 * unit - .016, 4.7 * unit + .008)
  jaw.point.set(0, -.016, .008)
  jaw.bone.name = 'Jaw'
  const tips = ears.map(ear => attach(ear, ear.position.x, 7.1 * unit + ear.position.y, 4.7 * unit + ear.position.z))
  const spine = Array.from({ length: 9 }, (_, i) => attach(root, 0, 5.25 * unit, (i - 4) * .8 * unit))
  const tail = Array.from({ length: 13 }, (_, i) => attach(root, 0, 6.16 * unit, (-4.25 - i * .5) * unit))
  const axis = new Vector3()
  const legs = Array.from({ length: 4 }, (_, i) => {
    const front = i % 2 === 0, side = i < 2 ? -1 : 1
    const hip = new Vector3(), elbow = new Vector3()
    const haunch = new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), -.98)
    const upper = attach(root, side * (front ? .93 : 1.21) * unit, 4.7 * unit, (front ? 2.43 : -2.27) * unit)
    const lower = attach(root, side * (front ? .86 : 1.42) * unit, (front ? 2.63 : 2.05) * unit, (front ? 2.2 : -3.02) * unit)
    const foot = attach(root, side * (front ? .8 : 1.52) * unit, .62 * unit, (front ? 2.92 : -2.24) * unit)
    foot.bone.name = (front ? 'Front' : 'Hind') + (side < 0 ? '.R' : '.L')
    function link(bone: Bone, start: Vector3, end: Vector3, length: number, rest: number) {
      bone.position.copy(start)
      axis.subVectors(end, start)
      bone.quaternion.setFromUnitVectors(down, axis.normalize())
      bone.rotateX(rest)
      bone.scale.y = start.distanceTo(end) / length
    }
    return {
      front, side, hip, elbow, upper, lower, foot, paw: foot.bone,
      bend(curl: number, sit: number) {
        link(upper.bone, hip, elbow, front ? .09 : .118, front ? -.11 : -.28)
        link(lower.bone, elbow, foot.point, front ? .092 : .07, front ? .34 : .5)
        upper.bone.rotateY(curl * (front ? 1.2 : -1.23))
        lower.bone.rotateY(curl * 1.43)
        upper.bone.scale.x = upper.bone.scale.z = front ? 1 + curl * .19 : 1 + sit * .21
        if (!front) {
          upper.bone.scale.y += .14 * sit
          upper.bone.rotateX(.2 * sit)
          // Fold the thigh along the flank as the ankle comes forward.
          // Following the paw direction here would twist the entire rump.
          upper.bone.quaternion.slerp(haunch, curl)
          upper.bone.scale.lerp(axis.set(1.1, .68, 1.08), curl)
        }
        lower.bone.scale.x = lower.bone.scale.z = 1 + .41 * curl
      },
    }
  })

  const brushes = [-1, 1].map(side => {
    const joint = attach(skull, side * .014, -.014, .0532)
    joint.point.set(side * .014, -.014, .0532)
    joint.bone.name = side < 0 ? 'Whiskers.R' : 'Whiskers.L'
    return joint
  })
  const tipsMesh = wisps(trim, bones.findIndex(bone => bone.parent === skull), brushes.map(b => b.slot))
  for (let i = 0; i < trimUV.count; i++) trimUV.setXY(i, .45, .94)

  // Packed once offline. Four u16 counts (vertices, near/mid/far indices),
  // then i16 position, normal and UV per vertex and three u16 index lists.
  const header = new Uint16Array(buffer, 0, 4)
  const count = header[0]!
  const packed = new Int16Array(buffer, 8, 8 * count)
  const triangles = new Uint16Array(buffer, 8 + packed.byteLength)
  const geometry = new BufferGeometry()
  const position = new BufferAttribute(new Float32Array(count * 3), 3)
  const normal = new BufferAttribute(new Float32Array(count * 3), 3)
  const uv = new BufferAttribute(new Float32Array(count * 2), 2)
  const color = new BufferAttribute(new Float32Array(count * 3).fill(1), 3)
  const indices = new BufferAttribute(new Uint8Array(count * 4), 4)
  const weights = new BufferAttribute(new Uint8Array(count * 4), 4, true)
  // The atlas separates overlapping lofts without another attribute.
  // Left column: face and torso. Right column: ears, forelegs, hind legs.
  // The bottom strips wrap around the tail and the neck under the collar.
  for (let i = 0; i < count; i++) {
    const k = i * 8
    const x = packed[k]! / 3000, y = packed[k+1]! / 3000, z = packed[k+2]! / 3000
    const side = +(x > 0)
    const front = z > 0
    const limb = legs[side * 2 + (front ? 0 : 1)]!
    position.setXYZ(i, x * unit, y * unit, z * unit)
    normal.setXYZ(i, packed[k+3]! / 32767, packed[k+4]! / 32767, packed[k+5]! / 32767)
    const u = packed[k+6]! / 32767, v = packed[k+7]! / 32767
    uv.setXY(i, u, v)
    const s = clamp(4 + z / .8, 0, 8)
    const b = Math.min(7, Math.floor(s))
    let a: number, c: number, blend: number, share: number
    if (v > .9) {
      a = c = neck
      blend = 0
      share = 1
    } else if (v > .77) {
      const t = clamp((-z - 4.25) * 2, 0, 12)
      const j = Math.min(11, Math.floor(t))
      a = tail[j]!.slot
      c = tail[j+1]!.slot
      blend = t - j
      share = smoothstep(-z, 3.52, 4.51)
    } else if (v < (u < .72 ? .415 : .21)) {
      a = head.slot
      c = u < .72 ? jaw.slot : tips[side]!.slot
      blend = u < .72
        ? (1 - smoothstep(y, 6.41, 6.66)) * smoothstep(z, 4.83, 5.42) * (1 - smoothstep(Math.abs(x), .19, .68))
        : smoothstep(y, 7.62, 8.17)
      share = 1
    } else if (u >= .72) {
      const foot = 1 - smoothstep(y, .76, 1.33)
      a = foot > 0 ? limb.foot.slot : limb.upper.slot
      c = limb.lower.slot
      blend = foot > 0 ? 1 - foot : 1 - smoothstep(y, front ? 2.25 : 1.73, front ? 3.1 : 2.58)
      share = 1 - smoothstep(y, 4.12, 5.94)
    } else {
      a = c = head.slot
      blend = 0
      share = smoothstep(z, 2.9, 4.07) * smoothstep(y, 4.79, 6.79)
    }
    indices.setXYZW(i, spine[b]!.slot, spine[b+1]!.slot, a, c)
    const w = Math.round(255 * share)
    const l = Math.round((255 - w) * (s - b)), r = Math.round(w * blend)
    weights.array.set([255 - w - l, l, w - r, r], i * 4)
  }
  geometry.setAttribute('position', position).setAttribute('normal', normal).setAttribute('uv', uv)
  geometry.setAttribute('color', color).setAttribute('skinWeight', weights).setAttribute('skinIndex', indices)
  geometry.setIndex(new BufferAttribute(triangles, 1))
  skin.geometry = mergeGeometries([geometry, trim, tipsMesh])
  const ranges: [number, number][] = []
  const order: number[] = []
  let start = 0
  for (const lod of [0, 1, 2]) {
    const end = start + header[lod + 1]!
    const offset = order.length
    for (let i = start; i < end; i++) order.push(triangles[i]!)
    const detail = lod === 0 ? full : lod === 1 ? core : 0
    for (let i = 0; i < detail; i++) order.push(count + trim.index!.getX(i))
    if (lod === 0) {
      const base = count + trimUV.count
      for (let i = 0; i < tipsMesh.index!.count; i++) order.push(base + tipsMesh.index!.getX(i))
    }
    ranges.push([offset, order.length - offset])
    start = end
  }
  skin.geometry.setIndex(order)
  skin.geometry.setDrawRange(0, ranges[0]![1])
  delete skin.userData.ranges
  skin.skeleton.dispose()
  skin.bind(new Skeleton(bones, inverses), new Matrix4())
  skin.boundingSphere = new Sphere(new Vector3(0,.2,0), .69)
  return { skin, material, ranges, tail, spine, legs, brushes, jaw }
}
