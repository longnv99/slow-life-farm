import {
  Bone, Color, Group, Matrix4, Skeleton, Sphere, Vector3, type SkinnedMesh,
} from 'three'
import { Coat } from '../animalCoat'
import { joint } from '../parts'

// A single coat continues around the back as the cat curls. Each row
// gets a movable cross section, preserving both volume and the fur UVs.
function section(root: Group, tail: boolean) {
  const p = new Coat()
  const width = tail ? 12 : 24
  const chest = new Color('#3c3334'), gloss = new Color('#302e32')
  const start = tail ? 0 : -.195
  const end = tail ? .364 : .176
  p.sweep('#201e22', tail ? [
    [0, 0, .017, .017], [.05, 0, .028, .028], [.19, 0, .029, .029],
    [.305, 0, .027, .027], [.341, 0, .019, .019], [.358, 0, .012, .012],
    [.364, 0, 0, 0],
  ] : [
    [-.195, 0, 0, 0], [-.178, 0, .045, .056], [-.135, 0, .085, .092],
    [-.083, 0, .079, .088], [-.041, 0, .072, .082], [.02, 0, .074, .088],
    [.092, 0, .072, .084], [.136, 0, .061, .07], [.166, 0, .035, .041], [.176, 0, 0, 0],
  ], false, width, 3, (c, x, y, z) => {
    const sheen = .48 + .23 * Math.sin(z * 54 + x * 24) + .24 * Math.cos(x * 90 - y * 72)
    c.lerp(tail || y > .01 ? gloss : chest, sheen * .55)
    c.multiplyScalar(.97 + Math.sin(139 * z + x * 74 + 80 * y) * .035)
    return 1
  })
  const g = p.finish(root).geometry
  const count = g.getAttribute('position').count / width
  const rows = Array.from({ length: count }, (_, i) => {
    const z = g.getAttribute('position').getZ(i * width)
    const bone = new Bone()
    return { bone, z, u: (z - start) / (end - start), point: new Vector3() }
  })
  const tangent = new Vector3()
  const forward = new Vector3(0, 0, 1)
  return {
    rows,
    attach(skin: SkinnedMesh, offset: number) {
      const index = skin.geometry.getAttribute('skinIndex')
      for (let i = 0; i < count; i++) {
        const bone = rows[i]!.bone
        root.add(bone)
        const n = skin.skeleton.bones.length
        skin.skeleton.bones.push(bone)
        skin.skeleton.boneInverses.push(new Matrix4())
        for (let j = 0; j < width; j++) index.setX(offset++, n)
      }
      return offset
    },
    orient() {
      for (let i = 0; i < count; i++) {
        const { bone, point, z } = rows[i]!
        tangent.subVectors(rows[Math.min(i + 1, count - 1)]!.point, rows[Math.max(0, i - 1)]!.point).normalize()
        bone.quaternion.setFromUnitVectors(forward, tangent)
        bone.position.copy(point).addScaledVector(tangent, -z)
      }
    },
  }
}

export function body(root: Group) {
  const torso = section(root, false)
  const tail = section(root, true)
  function bind(skin: SkinnedMesh) {
    tail.attach(skin, torso.attach(skin, 0))
    const { bones, boneInverses } = skin.skeleton
    skin.skeleton.dispose()
    skin.bind(new Skeleton(bones, boneInverses), new Matrix4())
    skin.boundingSphere = new Sphere(new Vector3(0,.2,0), .69)
  }
  return { torso, tail, bind }
}

export function legs(root: Group) {
  const p = new Coat()
  const down = new Vector3(0, -1, 0)
  const axis = new Vector3()
  function link(joint: Group, a: Vector3, b: Vector3) {
    axis.subVectors(b, a)
    joint.position.copy(a)
    joint.scale.y = axis.length()
    joint.quaternion.setFromUnitVectors(down, axis.normalize())
  }
  return Array.from({ length: 4 }, (_, i) => {
    const side = i < 2 ? -1 : 1, front = i % 2 === 0
    const thigh = joint(root), shank = joint(root), paw = joint(root)
    p.sweep('#232124', [
      [-1.11, 0, 0, 0], [-1, 0, .022, .023], [-.73, .004, .029, front ? .033 : .045],
      [-.36, 0, front ? .033 : .045, front ? .041 : .05],
      [.093, -.006, front ? .031 : .044, front ? .035 : .056],
      [.36, -.006, .019, .036], [.46, 0, 0, 0],
    ], true, 12, 2)
    p.finish(thigh)
    p.sweep('#211e21', [
      [-1.09, 0, 0, 0], [-.95, .003, .016, .017], [-.69, 0, .015, .016],
      [-.38, 0, .019, .02], [-.06, .002, .024, .025], [.14, 0, .018, .018],
      [.23, 0, 0, 0],
    ], true, 10, 2)
    p.finish(shank)
    p.sweep('#232124', [
      [-.021, .005, 0, 0], [-.012, .003, .017, .016], [.005, .005, .022, .021],
      [.019, -.001, .024, .015], [.033, -.002, .018, .011], [.038, -.003, 0, 0],
    ], false, 10, 1)
    p.detail = 1
    for (const toe of [-1, 0, 1])
      p.oval('#302b30', toe * .012, -.002, .027 - Math.abs(toe) * .003, .0102, .0136, .014, 0, toe * .12, 0, 6)
    p.detail = 0
    p.finish(paw)
    const hip = new Vector3(), elbow = new Vector3()
    return {
      hip, elbow, paw, side, front,
      bend(curl: number) {
        link(thigh, hip, elbow)
        thigh.scale.x = front ? 1 : 1 + curl * .46
        thigh.scale.z = front ? 1 : 1 + curl * .17
        link(shank, elbow, paw.position)
      },
    }
  })
}
