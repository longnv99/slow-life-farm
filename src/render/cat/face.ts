import { BufferGeometry, Color, Float32BufferAttribute, Group, TorusGeometry } from 'three'
import { Coat } from '../animalCoat'
import { joint } from '../parts'

const charcoal = '#252328'
const ink = '#0b090f'
const sides = [-1, 1]

// Almond sections share one rim. The pupil, iris and eyelid follow the
// same corneal curvature and collapse together on a blink.
function eye(p: Coat) {
  const rings: [number, number, number, string][] = [
    [.0001, .0001, .0072, ink], [.0078, .0115, .0061, ink],
    [.0086, .012, .0058, '#ffb638'], [.0115, .0132, .0043, '#ffd66b'],
    [.0145, .0142, .002, '#c57614'], [.0163, .0148, .0004, '#804019'],
    [.0168, .015, 0, ink], [.0192, .0168, -.0014, '#141219'],
  ]
  const xyz: number[] = [], colors: number[] = [], indices: number[] = []
  const c = new Color()
  const n = 24
  for (const [w, h, z, shade] of rings) {
    for (let j = 0; j < n; j++) {
      const t = j * Math.PI * 2 / n
      const x = Math.cos(t), y = Math.sin(t)
      const i = xyz.length / 3
      const rim = w / .0192
      xyz.push(w * x, h * y * (1 - rim * .21 * x * x), z - .003 * rim * rim * x * x)
      c.set(shade).multiplyScalar((1.17 - .37 * y) * (1 + .13 * Math.cos(11 * t)))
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
  p.oval('#fff7e6', -.0041, .0057, .0068, .003, .0031, .001, 0, 0, 0, 8)
  p.oval('#ffeabd', .0038, -.006, .0065, .0009, .0009, .0006, 0, 0, 0, 6)
  p.roughness = .88
}

function ear(p: Coat, side: number) {
  p.sweep(charcoal, [
    [-.018, 0, 0, 0], [0, .001, .032, .018], [.023, -.001, .028, .014],
    [.046, -.004, .019, .009], [.067, -.008, .007, .004], [.071, -.009, 0, 0],
  ], true, 20, 2)
  const shell = p.pieces[0]!
  const pos = shell.getAttribute('position'), paint = shell.getAttribute('color')
  const color = new Color(), rose = new Color('#a75a48')
  for (let j = 0; j < pos.count; j++) {
    const x = pos.getX(j), y = pos.getY(j), z = pos.getZ(j)
    const inner = Math.max(0, Math.sin(-j * Math.PI / 10))
    const hollow = inner ** 1.75 * Math.min(1, Math.max(0, y * 65)) * Math.min(1, (.072 - y) * 100)
    pos.setXYZ(j, x + side * y * .33, y, z - hollow * .014)
    color.fromBufferAttribute(paint, j).lerp(rose, hollow * (.32 + 7 * y))
    paint.setXYZ(j, color.r, color.g, color.b)
  }
  shell.computeVertexNormals()
  p.detail = 1
  for (let i = 0; i < 3; i++) {
    p.oval(i % 2 ? '#46414c' : '#554651', side * (.021 - i * .0029), .005 + .003 * i, .009,
      .002, .0028, .012, -.91, -side * 1.38, 0, 6)
  }
  p.detail = 0
}

function whiskers(p: Coat, side: number) {
  p.detail = 2
  for (let i = 0; i < 4; i++) {
    const length = .065 + Math.sin(i) * .019
    const y = -.019 - .0045 * i
    p.sweep(i === 2 ? '#d4be9d' : '#b69a77', [
      [0, y, 0, 0], [.017, y + .004, .00069, .0007],
      [length * .6, y + .009 - i * .006, .00042, .00049], [length, y + .01 - i * .012, 0, 0],
    ], false, 4, 2)
    p.pieces.at(-1)!.rotateY(side * (1.59 + i * .074)).translate(side * .018, 0, .082)
  }
  p.detail = 1
  for (let i = -1; i <= 1; i++)
    p.oval('#554e51', side * (.017 + i * .005), -.022 - .001 * i, .083 - .001 * i,
      .0012, .0008, .001, 0, 0, 0, 5)
  p.detail = 0
}

export function face(root: Group) {
  const skull = joint(root)
  skull.scale.setScalar(1.1)
  const p = new Coat()
  const highlight = new Color('#403e49')
  p.sweep(charcoal, [
    [-.056, .021, 0, 0], [-.051, .018, .033, .038], [-.039, .01, .057, .056],
    [-.017, .005, .075, .063], [.005, 0, .071, .065], [.028, -.002, .067, .06],
    [.05, -.006, .05, .042], [.062, -.011, .023, .02], [.064, -.012, 0, 0],
  ], true, 28, 3, (c, x, y, z) => {
    const brow = Math.exp(-(((Math.abs(x) - .037) * 53) ** 2 + ((y - .025) * 160) ** 2))
    const orbit = Math.exp(-(((Math.abs(x) - .032) * 48) ** 2 + (y * 73) ** 2))
    if (z > .012) c.lerp(highlight, brow).multiplyScalar(1 - orbit * .69)
    return z < .012 ? 1 : 1 + .03 * brow - .09 * orbit
  })
  p.oval('#302b2f', 0, -.042, .055, .022, .014, .023)
  p.oval('#242128', 0, -.003, .053, .016, .026, .017, -.45)
  for (const side of sides) {
    p.oval('#302c31', side * .015, -.026, .064, .024, .017, .019, -.24, side * .19)
    p.oval(ink, side * .008, -.038, .074, .01, .0011, .004, 0, 0, side * .15, 8)
    whiskers(p, side)
    p.detail = 1
    // Broken edges catch light on the cheek ruff.
    for (let i = 0; i < 9; i++) {
      const y = -.003 - .004 * i
      p.oval(i % 2 ? '#2e2c36' : '#24232d', side * (.065 - .00021 * i * i), y, .002,
        .007, .007, .019 - i * .0006, .55 + .049 * i, side * 2.13, 0, 6)
    }
    p.detail = 0
  }
  p.roughness = .61
  p.sweep('#21171b', [
    [-.025, .082, 0, 0], [-.019, .083, .006, .004],
    [-.015, .081, .0105, .005], [-.012, .08, .008, .004], [-.011, .079, 0, 0],
  ], true, 12, 1)
  p.oval('#714f49', 0, -.012, .084, .006, .0012, .0011, 0, 0, 0, 8)
  p.oval(ink, 0, -.03, .079, .0012, .01, .0026)
  p.finish(skull)
  p.roughness = .94
  const ears = sides.map(side => {
    const pivot = joint(skull, side * .04, .031, -.009)
    ear(p, side)
    p.finish(pivot)
    return pivot
  })
  const eyes = sides.map(side => {
    const orbit = joint(skull, side * .031, .003, .0575)
    orbit.rotation.set(-.055, side * .46, side * .17, 'YXZ')
    const blink = joint(orbit)
    eye(p)
    p.finish(blink)
    // A slight curve stays visible when the eyelids meet.
    p.sweep('#08070d', [
      [-.018, -.003, 0, 0], [-.013, .0004, .0022, .0024],
      [0, .0035, .0024, .0024], [.013, .0004, .0022, .0024], [.018, -.003, 0, 0],
    ], false, 6, 2)
    p.pieces[0]!.rotateY(Math.PI / 2).translate(0, 0, .001)
    const lid = joint(orbit)
    p.finish(lid)
    return { blink, lid }
  })
  return { skull, eyes, ears, head: joint(skull, 0, .063, -.002) }
}

export function collar(root: Group) {
  const p = new Coat()
  p.sweep(charcoal, [
    [0, 0, 0, 0], [.018, 0, .066, .069], [.057, 0, .058, .059],
    [.111, 0, .046, .051], [.148, 0, 0, 0],
  ], true, 16, 2)
  const neck = joint(root)
  p.finish(neck)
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
  return { neck, band, bell, strap }
}
