import { BufferGeometry, Color, Float32BufferAttribute, Group, TorusGeometry } from 'three'
import { Coat } from '../animalCoat'
import { joint } from '../parts'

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
  p.oval('#fff7e6', -.0041, .0057, .0068, .0039, .0039, .001, 0, 0, 0, 8)
  p.oval('#ffeabd', .0038, -.006, .0065, .0009, .0009, .0006, 0, 0, 0, 6)
  p.roughness = .88
}

function whiskers(p: Coat, side: number) {
  p.detail = 2
  for (let i = 0; i < 4; i++) {
    const length = .048 + Math.sin(i) * .014
    const y = -.008 - .0029 * i
    p.sweep(i === 2 ? '#d4be9d' : '#b69a77', [
      [0, y, 0, 0], [.017, y + .004, .00069, .0007],
      [length * .6, y + .009 - i * .006, .00042, .00049], [length, y + .01 - i * .012, 0, 0],
    ], false, 4, 2)
    p.pieces.at(-1)!.rotateY(side * (1.59 + i * .074)).translate(side * .012, 0, .05)
  }
  p.detail = 1
  for (let i = -1; i <= 1; i++)
    p.oval('#554e51', side * (.012 + i * .003), -.009 - .001 * i, .051 - .001 * i,
      .0012, .0008, .001, 0, 0, 0, 5)
  p.detail = 0
}

export function face(root: Group) {
  const skull = joint(root)
  skull.scale.setScalar(1.29)
  const p = new Coat()
  for (const side of sides) whiskers(p, side)
  p.finish(skull)
  const ears = sides.map(side => joint(skull, side * .027, .032, .002))
  const eyes = sides.map(side => {
    const orbit = joint(skull, side * .0205, .013, .0349)
    orbit.scale.setScalar(.68)
    orbit.rotation.set(-.29, side * .48, side * .13, 'YXZ')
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
  return { skull, eyes, ears, head: joint(skull, 0, .045, -.002) }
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
