import { BufferGeometry, Color, Float32BufferAttribute, Group, TorusGeometry } from 'three'
import { Coat } from '../animalCoat'
import { joint } from '../parts'

const ink = '#100e12'
const sides = [-1, 1]

// Almond sections share one rim. The pupil, iris and eyelid follow the
// same corneal curvature and collapse together on a blink.
function eye(p: Coat, side: number) {
  const rings: [number, number, number, string][] = [
    [.0001, .0001, .0064, ink], [.00584, .00975, .0058, ink],
    [.00665, .0104, .0055, '#95501f'], [.0093, .0108, .0047, '#ffcf59'],
    [.0134, .0112, .0034, '#eeb54c'], [.0167, .0117, .0018, '#91501d'],
    [.0173, .0122, .0016, '#321e18'], [.020, .0142, .0003, '#221819'],
  ]
  const xyz: number[] = [], colors: number[] = [], indices: number[] = []
  const c = new Color()
  const n = 24
  for (const [w, h, z, shade] of rings) {
    for (let j = 0; j < n; j++) {
      const t = j * Math.PI * 2 / n
      const x = Math.cos(t), y = Math.sin(t)
      const i = xyz.length / 3
      const rim = w / .0196
      const inward = side * .0037 * Math.max(0, 1 - rim * rim * 1.35)
      xyz.push(w * x - inward, h * y * (1 - rim * .49 * x * x), z - .0019 * rim * rim * x * x)
      c.set(shade).multiplyScalar((1.12 - .66 * y) * (1 + .21 * Math.cos(11 * t + .4)))
      colors.push(c.r, c.g, c.b)
      const next = i - j + (j + 1) % n
      if (i >= n) indices.push(i - n, i, next, i - n, next, next - n)
    }
  }
  const shape = new BufferGeometry()
  shape.setIndex(indices)
  shape.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  shape.setAttribute('uv', new Float32BufferAttribute(new Float32Array(colors.length / 3 * 2), 2))
  shape.computeVertexNormals()
  p.roughness = .38
  p.add(shape, ink, 0, 0, 0, 1, 1, 1)
  shape.setAttribute('color', new Float32BufferAttribute(colors, 3))
  p.oval('#fff7e6', -.0043 - side * .003, .0044, .0061, .0026, .00255, .0006, 0, 0, 0, 8)
  p.oval('#ffeabd', .0052 - side * .003, -.0054, .00595, .00085, .00085, .0004, 0, 0, 0, 6)
  p.roughness = .88
}

function whiskers(p: Coat, side: number) {
  p.detail = 2
  for (let i = 0; i < 4; i++) {
    const length = .048 + Math.sin(i) * .014
    const y = -.013 - .0029 * i
    p.sweep(i === 2 ? '#d4be9d' : '#b69a77', [
      [0, y, 0, 0], [length * .29, y + .004 - i * .0012, .00041, .00041],
      [length * .64, y + .005 - i * .0043, .0003, .0003], [length, y + .002 - i * .009, 0, 0],
    ], false, 4, 3)
    p.pieces.at(-1)!.rotateY(side * (1.59 + i * .074)).translate(side * .014, 0, .0532)
  }
  p.detail = 1
  for (let i = -1; i <= 1; i++)
    p.oval('#554e51', side * (.014 + i * .003), -.014 - .001 * i, .054 - .001 * i,
      .0008, .00064, .00075, 0, 0, 0, 5)
  p.detail = 0
}

// Two lobes sit just beneath the whisker pads. The lower edge rounds
// toward the chin. Both the shadow and tongue fold behind the painted lip.
function mouthShape(parent: Group, p: Coat, tongue: boolean) {
  const xyz: number[] = [], colours: number[] = [], indices: number[] = []
  const paint = new Color()
  for (let row = tongue ? 3 : 0; row < (tongue ? 5 : 3); row++) {
    for (let i = -6; i <= 6; i++) {
      const u = i / 6, v = Math.abs(u)
      const bowl = Math.sqrt(1 - u * u)
      const pad = Math.sin(Math.PI * v)
      const x = (tongue ? .0081 : .0158) * u
      const top = .001 - .0024 * pad
      const y = tongue ? -.0098 + (row === 3 ? .0036 : -.0024) * bowl
        : top - row * .5 * (.014 + top) * bowl ** 1.4
      const z = tongue ? .0515 - .0018 * v * v - .0037 * (row - 3)
        : .0502 + .0021 * pad - .0031 * v ** 4 - row * .0036 * bowl
      // Hinge the tongue at its upper edge, just behind the lip.
      if (tongue) xyz.push(x, y + .0062, z - .0515)
      else xyz.push(x, y, z)
      paint.set(tongue ? (row === 3 ? '#e58688' : '#953d4c') : (row === 2 ? '#652c35' : '#240f19'))
      colours.push(paint.r, paint.g, paint.b)
      if (i === -6 || row === 0 || row === 3) continue
      const at = xyz.length / 3 - 1
      indices.push(at - 14, at - 1, at, at - 14, at, at - 13)
    }
  }
  const shape = new BufferGeometry()
  shape.setIndex(indices)
  shape.setAttribute('position', new Float32BufferAttribute(xyz, 3))
  shape.setAttribute('uv', new Float32BufferAttribute(new Float32Array(xyz.length / 3 * 2), 2))
  shape.computeVertexNormals()
  p.add(shape, ink, 0, 0, 0, 1, 1, 1)
  shape.setAttribute('color', new Float32BufferAttribute(colours, 3))
  p.finish(parent)
}

export function face(root: Group) {
  const skull = joint(root)
  skull.scale.setScalar(1.49)
  const p = new Coat()
  p.sweep('#bb716b', [
    [-.005, .055, .0004, .0007], [-.0034, .055, .0035, .0026],
    [0, .054, .00655, .0041], [.002, .053, .0058, .0038], [.003, .053, .0005, .0025],
  ], true, 12, 2)
  p.pieces[0]!.translate(0, -.0055, .0005)
  for (const side of sides) {
    p.oval('#663836', side * .0037, -.0066, .05785, .00165, .00073, .00048,
      0, side * .48, side * .41, 6)
    whiskers(p, side)
  }
  p.finish(skull)
  const ears = sides.map(side => joint(skull, side * .035, .027, -.011))
  const eyes = sides.map(side => {
    const orbit = joint(skull, side * .023, .0076, .0327)
    orbit.scale.setScalar(.77)
    orbit.rotation.set(-.10, side * .34, side * .117, 'YXZ')
    const blink = joint(orbit)
    eye(p, side)
    p.finish(blink)
    // A slight curve stays visible when the eyelids meet.
    p.sweep('#08070d', [
      [-.019, -.001, 0, 0], [-.013, .0005, .0016, .0017],
      [0, .0026, .0021, .002], [.013, .0005, .0016, .0017], [.019, -.001, 0, 0],
    ], false, 6, 2)
    p.pieces[0]!.rotateY(Math.PI / 2).translate(0, 0, .0021)
    const lid = joint(orbit)
    p.finish(lid)
    return { blink, lid }
  })
  // Separate the existing tongue vertices, retaining the same draw ranges.
  const mouth = joint(skull), tongue = joint(mouth)
  mouthShape(mouth, p, false)
  mouthShape(tongue, p, true)
  return { skull, eyes, ears, mouth, tongue, head: joint(skull, 0, .045, -.002) }
}

export function collar(root: Group) {
  const p = new Coat()
  const band = joint(root)
  p.roughness = .69
  p.sweep('#124758', [
    [-.012, 0, .054, .054], [-.009, 0, .061, .062],
    [.009, 0, .061, .062], [.012, 0, .054, .054],
  ], true, 24, 1)
  p.detail = 1
  for (const y of [-.008, .008]) {
    p.add(new TorusGeometry(.061, .0007, 4, 24), '#255363', 0, y, 0, 1, 1.033, 1, Math.PI / 2)
  }
  p.detail = 0
  p.roughness = .55
  p.oval('#ca8536', 0, 0, .063, .005, .005, .003)
  p.finish(band)
  const strap = joint(root)
  p.roughness = .72
  p.sweep('#144653', [
    [0, 0, .009, .004], [.34, .002, .009, .004], [.82, 0, .007, .004],
    [1, 0, .005, .003],
  ], true, 8, 1)
  p.finish(strap)
  const bell = joint(root)
  bell.scale.setScalar(.79)
  p.roughness = .45
  p.add(new TorusGeometry(.006, .0015, 5, 10), '#edaf54', 0, -.005, .006, 1, 1, 1, 0, .8)
  p.sweep('#d88a35', [
    [-.044, .013, 0, 0], [-.041, .013, .01, .01], [-.035, .013, .015, .015],
    [-.027, .013, .017, .017], [-.017, .013, .014, .014], [-.011, .013, .007, .007],
    [-.009, .013, 0, 0],
  ], true, 16, 1, (c, x, y) => {
    c.multiplyScalar(.8 + .4 * Math.sin(155 * y) + .25 * Math.cos(410 * x))
    return 1
  })
  p.detail = 2
  p.add(new TorusGeometry(.017, .0017, 5, 16), '#ffcc68', 0, -.027, .013, 1, 1, 1, 1.57)
  p.oval('#472012', 0, -.035, .028, .0031, .0031, .0015, 0, 0, 0, 8)
  p.oval('#472012', 0, -.039, .024, .0009, .0067, .0012, .78, 0, 0, 6)
  p.finish(bell)
  return { band, bell, strap }
}
