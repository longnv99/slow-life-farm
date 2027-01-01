import { DoubleSide, Group, Mesh, MeshBasicMaterial, RingGeometry, Shape, ShapeGeometry } from 'three'
import { CurtainPanel } from '../world/cabin'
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
    // The reticle and prompt track the cloth. A rigid rectangle would span
    // bare glass when gathered and intersect the pleats as the fabric moves.
    group.visible = !!b && !(b instanceof CurtainPanel)
    if (!b || !group.visible) return
    // The tank faces -X. Orient the cue to the glass while preserving its
    // axis-aligned collision box and targeting dimensions.
    const tank = b.id === 'aquarium'
    group.rotation.y = tank ? -Math.PI/2 : b.yaw ?? 0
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
    } else if (b.id === 'nightstand') {
      frame.rotation.x = 0
      frame.scale.set(b.w + .06, b.h, 1)
      group.rotation.y = Math.atan2(eye.x-b.x, eye.z-b.z)
      group.position.set(b.x, land.level + (b.base ?? 0) + b.h/2 + .035, b.z)
    } else if (upright) {
      frame.rotation.x = 0
      frame.scale.set((tank ? b.d : b.w) + .04, h + .03, 1)
      const s = Math.sin(group.rotation.y), c = Math.cos(group.rotation.y)
      const side = Math.sign((eye.x - b.x)*s + (eye.z - b.z)*c) * ((tank ? b.w : b.d) / 2 + .025)
      group.position.set(b.x + s*side, land.level + (b.base ?? 0) + b.h - h/2, b.z + c*side)
    } else {
      frame.rotation.x = -Math.PI / 2
      frame.scale.set(b.w, b.d, 1)
      group.position.set(b.x, land.level + top + .06, b.z)
    }
  }
  // compile() does not upload vertex data or the rug texture. Submit the
  // objects that first enter the frustum when turning to the receiver during
  // the covered screen pass. A zero-length marker primes its buffers without
  // drawing an interaction cue. Leave an existing target alone on restore.
  function primeWindow(meshes: Mesh[], draw: () => void) {
    const culled = meshes.filter(m => m.frustumCulled)
    const hidden = !group.visible
    const {start,count} = frame.geometry.drawRange
    const showFrame = frame.visible, showRing = ring.visible, cullFrame = frame.frustumCulled
    try {
      for (const m of culled) m.frustumCulled = false
      if (hidden) {
        group.visible = frame.visible = true
        ring.visible = frame.frustumCulled = false
        frame.geometry.setDrawRange(0,0)
      }
      draw()
    } finally {
      for (const m of culled) m.frustumCulled = true
      if (hidden) {
        group.visible = false
        ring.visible = showRing
        frame.visible = showFrame
        frame.frustumCulled = cullFrame
        frame.geometry.setDrawRange(start,count)
      }
    }
  }
  return { group, update, primeWindow }
}
