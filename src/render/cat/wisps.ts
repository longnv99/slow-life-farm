import { BufferAttribute, BufferGeometry, MathUtils } from 'three'

// Fine guard hairs only appear at the nearest LOD. Each curved, tapered
// lock borrows the coat colour beneath it. Both sides share five vertices.
// Position in skull space, in metres. The same pair of joints fans the
// whiskers, with the root pinned and more give towards the free end.
export function wisps(trim: BufferGeometry, skull: number, brushes: number[]) {
  const slots = trim.getAttribute('skinIndex')
  const amounts = trim.getAttribute('skinWeight')
  const rest = trim.getAttribute('position')
  const detail = trim.getAttribute('uv')
  for (let i = 0; i < rest.count; i++) {
    if (slots.getX(i) !== skull || detail.getX(i) !== 2) continue
    const x = rest.getX(i)
    const bend = MathUtils.smoothstep(Math.abs(x), .016, .071)
    slots.setY(i, brushes[+(x > 0)]!)
    amounts.setXY(i, 1 - bend, bend)
  }

  const xyz: number[] = [], normal: number[] = [], uv: number[] = []
  const colours: number[] = [], joints: number[] = [], weights: number[] = [], faces: number[] = []
  for (let i = 0; i < 2; i++) {
    const side = i ? 1 : -1
    // Alternate lengths and angles so the cheek breaks into small tufts.
    for (let j = 0; j < 19; j++) {
      const ear = j >= 14
      const v = ear ? (j - 14) / 4 : j / 13
      const wave = Math.sin(j * 4.6 + side * .73)
      const y = ear ? .016 + v * .006 : .004 - .026 * v
      const x = ear ? .035 + .006 * v : .048 - .006 * v * v
      const z = ear ? -.004 + .001 * wave : -.003 + .005 * wave
      const dx = ear ? .004 + .003 * wave : .0096 + .0015 * wave
      const dy = ear ? .018 + .003 * wave : -.004 - .004 * v + .002 * Math.cos(j * 2.8)
      const width = ear ? .00033 : .00061
      const u = ear ? .864 + .021 * v : .358 + side * (.146 - .012 * wave)
      const h = ear ? .116 : .18 - v * .086
      const first = xyz.length / 3
      for (let k = 0; k < 5; k++) {
        const t = k < 2 ? 0 : k < 4 ? .59 : 1
        const spread = (k % 2 ? 1 : -1) * width * (1 - t)
        const curve = .0025 * t * (1 - t)
        xyz.push(side * (x + t * dx + (ear ? spread + curve : 0)),
          y + t * dy + (ear ? 0 : spread + curve), z - .005 * t)
        normal.push(side * .74, ear ? .17 : -.17, .65)
        uv.push(u, h + .012 * t)
        const l = .9 + t * (ear ? .56 : .19) + .08 * wave
        colours.push(l, l, l)
        const amount = Math.round((ear ? 42 : 91) * t * t)
        joints.push(skull, brushes[i]!, 0, 0)
        weights.push(255 - amount, amount, 0, 0)
      }
      for (let k = first; k < first + 3; k++) faces.push(k, k+1, k+2, k, k+2, k+1)
    }
  }
  const shape = new BufferGeometry()
  shape.setAttribute('position', new BufferAttribute(new Float32Array(xyz), 3))
  shape.setAttribute('normal', new BufferAttribute(new Float32Array(normal), 3))
  shape.setAttribute('uv', new BufferAttribute(new Float32Array(uv), 2))
  shape.setAttribute('color', new BufferAttribute(new Float32Array(colours), 3))
  shape.setAttribute('skinIndex', new BufferAttribute(new Uint8Array(joints), 4))
  shape.setAttribute('skinWeight', new BufferAttribute(new Uint8Array(weights), 4, true))
  shape.setIndex(faces)
  return shape
}
