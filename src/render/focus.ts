import { DoubleSide, Group, Mesh, MeshBasicMaterial, RingGeometry, Shape, ShapeGeometry } from 'three'
import { land, type Body, type Point } from '../world/layout'

// Open corners keep soil, lettering and faces clear. One visible draw, depth tested.
export function focusMark() {
  const group = new Group()
  const material = new MeshBasicMaterial({ color: '#ffe39a', side: DoubleSide })
  const corners: Shape[] = []
  for (const x of [-1, 1]) for (const y of [-1, 1]) {
    const s = new Shape()
    s.moveTo(x * .32, y * .5)
    s.lineTo(x * .46, y * .5)
    s.quadraticCurveTo(x * .5, y * .5, x * .5, y * .46)
    s.lineTo(x * .5, y * .32)
    s.lineTo(x * .487, y * .32)
    s.lineTo(x * .487, y * .46)
    s.quadraticCurveTo(x * .487, y * .487, x * .46, y * .487)
    s.lineTo(x * .32, y * .487)
    corners.push(s)
  }
  const frame = new Mesh(new ShapeGeometry(corners, 4), material)
  const ring = new Mesh(new RingGeometry(.60, .63, 48), material)
  ring.rotation.x = -Math.PI / 2
  group.add(frame, ring)
  group.visible = false
  function update(b: Body | undefined, eye: Point) {
    group.visible = !!b
    if (!b) return
    group.rotation.y = b.yaw ?? 0
    const animal = b.kind === 'animal'
    ring.visible = animal
    frame.visible = !animal
    const sign = b.kind === 'sign'
    const upright = (b.kind === 'fixture' && b.id !== 'flowers') || sign || b.kind === 'gate' || b.kind === 'broom' || b.kind === 'lamp'
    const h = sign ? .52 : b.kind === 'lamp' ? .46 : b.h
    const top = b.kind === 'stall' ? 1 : b.kind === 'counter' ? 1.1 : b.kind === 'bench' ? .51 : b.h
    if (animal) {
      ring.scale.setScalar(b.w)
      group.position.set(b.x, land.level + .035, b.z)
    } else if (upright) {
      frame.rotation.x = 0
      frame.scale.set(b.w + .04, h + .03, 1)
      const s = Math.sin(group.rotation.y), c = Math.cos(group.rotation.y)
      const side = Math.sign((eye.x - b.x)*s + (eye.z - b.z)*c) * (b.d / 2 + .025)
      group.position.set(b.x + s*side, land.level + (b.base ?? 0) + b.h - h/2, b.z + c*side)
    } else {
      frame.rotation.x = -Math.PI / 2
      frame.scale.set(b.w, b.d, 1)
      group.position.set(b.x, land.level + top + .06, b.z)
    }
  }
  return { group, update }
}
