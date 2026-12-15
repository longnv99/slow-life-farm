import {
  BufferGeometry,
  Color,
  Euler,
  Float32BufferAttribute,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
// Bake painted parts into a single mesh per joint. Local +Z points toward the beak.
export class Parts {
  pieces: BufferGeometry[] = []
  add(
    g: BufferGeometry,
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    const paint = new Color(color)
    const attr = g.getAttribute('position')
    const colors = []
    for (let i = 0; i < attr.count; i++) {
      const light = 0.9 + 0.16 * attr.getY(i)
      colors.push(paint.r * light, paint.g * light, paint.b * light)
    }
    g.setAttribute('color', new Float32BufferAttribute(colors, 3))
    g.scale(w, h, d)
      .applyQuaternion(new Group().quaternion.setFromEuler(new Euler(rx, ry, rz, 'YXZ')))
      .translate(x, y, z)
    this.pieces.push(g)
  }
  oval(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
    detail = 10,
  ) {
    this.add(new SphereGeometry(1, detail, Math.max(5, detail / 2)), color, x, y, z, w, h, d, rx, ry, rz)
  }
  feather(
    color: string,
    x: number,
    y: number,
    z: number,
    w: number,
    len: number,
    rx: number,
    ry: number,
    rz = 0,
  ) {
    const g = new SphereGeometry(1, 10, 8)
    const p = g.getAttribute('position')
    for (let i = 0; i < p.count; i++) {
      const v = p.getY(i)
      p.setXYZ(i, p.getX(i) * (1 - 0.28 * v), v, p.getZ(i) - v * v * 0.96)
    }
    g.computeVertexNormals()
    this.add(g, color, x, y, z, w, len, 0.014, rx, ry, rz)
  }
  finish(parent: Group) {
    const mesh = new Mesh(
      mergeGeometries(this.pieces),
      new MeshStandardMaterial({ vertexColors: true, roughness: 0.79 }),
    )
    mesh.receiveShadow = true
    parent.add(mesh)
    this.pieces = []
    return mesh
  }
}

export function joint(parent: Group, x = 0, y = 0, z = 0) {
  const g = new Group()
  parent.add(g)
  g.position.set(x, y, z)
  return g
}
