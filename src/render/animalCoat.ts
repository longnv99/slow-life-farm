import { BufferGeometry, Color, Float32BufferAttribute } from 'three'
import { Parts } from './parts'

// Station along the spine, centre height, half width and depth. For a
// vertical sweep the second component is the forward offset instead.
type Section = [number, number, number, number]
type Finish = (paint: Color, x: number, y: number, z: number, t: number) => number

function cubic(u: number, a: number, b: number, c: number, d: number) {
  return b + 0.5 * u * (c - a + u * (2 * a - 5 * b + 4 * c - d + u * (3 * (b - c) + d - a)))
}

export class Coat extends Parts {
  roughness = 0.91
  detail = 0

  override add(...args: Parameters<Parts['add']>) {
    super.add(...args)
    const uv = args[0].getAttribute('uv')
    for (let i = 0; i < uv.count; i++) uv.setXY(i, this.detail, this.roughness)
  }

  // Closed rings without a UV seam. Use rounded cubic
  // transitions at the brisket and rump instead of intersecting ellipsoids.
  sweep(color: string, rows: Section[], vertical = false, sides = 20, steps = 3, finish?: Finish) {
    const positions: number[] = [],
      indices: number[] = [],
      colors: number[] = []
    const last = (rows.length - 1) * steps
    const base = new Color(color),
      c = new Color()
    for (let j = 0; j <= last; j++) {
      const r = Math.min(rows.length - 2, Math.floor(j / steps))
      const u = j / steps - r
      const at = (i: number) =>
        cubic(
          u,
          rows[Math.max(0, r - 1)]![i]!,
          rows[r]![i]!,
          rows[r + 1]![i]!,
          rows[Math.min(rows.length - 1, r + 2)]![i]!,
        )
      const axis = at(0),
        center = at(1),
        w = Math.max(0.0001, at(2)),
        h = Math.max(0.0001, at(3))
      for (let k = 0; k < sides; k++) {
        const a = (k * Math.PI * 2) / sides
        const x = w * Math.cos(a),
          v = Math.sin(a) * (vertical ? -1 : 1)
        const y = vertical ? axis : center + h * v,
          z = vertical ? center + h * v : axis
        c.copy(base).multiplyScalar(0.89 + 0.14 * (vertical ? j / last : v))
        const scale = finish?.(c, x, y, z, j / last) ?? 1
        positions.push(
          x * scale,
          vertical ? axis : center + h * v * scale,
          vertical ? center + h * v * scale : axis,
        )
        colors.push(c.r, c.g, c.b)
        const i = j * sides + k,
          n = j * sides + ((k + 1) % sides)
        if (j) indices.push(i - sides, n - sides, i, n - sides, n, i)
      }
    }
    const g = new BufferGeometry()
    g.setAttribute('position', new Float32BufferAttribute(positions, 3))
    g.setAttribute('uv', new Float32BufferAttribute(new Float32Array((positions.length / 3) * 2), 2))
    g.setIndex(indices)
    g.computeVertexNormals()
    this.add(g, color, 0, 0, 0, 1, 1, 1)
    // Collapse alternate rings and spokes only at distance. Store a local
    // index delta in the high bits until the private pieces are merged.
    const uv = g.getAttribute('uv')
    for (let j = 0; j <= last; j++)
      for (let i = 0; i < sides; i++) {
        const offset = (j === last ? 0 : (j % 2) * sides) + (sides >= 16 ? i % 2 : 0)
        uv.setX(j * sides + i, this.detail + 4 * offset)
      }
    g.setAttribute('color', new Float32BufferAttribute(colors, 3))
  }
}
