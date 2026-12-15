import { BufferGeometry, Color, Float32BufferAttribute, Vector3 } from 'three'

// Indexed strips. Profiles are authored in mm. The two radial axes cross in
// the direction of travel, so coincident seam vertices share their normal.
export class Loft {
  private positions: number[] = []
  private colors: number[] = []
  private indices: number[] = []
  private color = new Color()

  strip(rows: number, sides: number, sample: (row: number, angle: number) => void) {
    for (let j = 0; j < rows; j++) {
      const start = this.positions.length / 3
      for (let i = 0; i < sides; i++) {
        sample(j, (i * 2 * Math.PI) / sides)
        if (!j) continue
        const a = start + i,
          b = start + ((i + 1) % sides)
        this.indices.push(a - sides, b - sides, a, a, b - sides, b)
      }
    }
  }

  vertex(x: number, y: number, z: number, color: string, shade = 1) {
    this.positions.push(x / 1000, y / 1000, z / 1000)
    this.color.set(color).multiplyScalar(shade)
    this.colors.push(this.color.r, this.color.g, this.color.b)
  }

  // Parallel transport along bent handles and the thumb. Keep the radial
  // reference perpendicular to each segment, including at the bend.
  tube(points: [number, number, number, number][], color: string, sides = 12) {
    const centers = points.map(([x, y, z]) => new Vector3(x, y, z))
    const u = new Vector3(1, 0, 0),
      v = new Vector3(),
      tangent = new Vector3()
    this.strip(points.length, sides, (j, a) => {
      const p = centers[j]!
      if (a === 0) {
        tangent.subVectors(centers[j + 1] ?? p, centers[j - 1] ?? p).normalize()
        if (!j && Math.abs(tangent.x) > 0.9) u.set(0, 1, 0)
        v.crossVectors(tangent, u).normalize()
        u.crossVectors(v, tangent)
      }
      const r = points[j]![3],
        x = Math.cos(a) * r,
        y = Math.sin(a) * r
      this.vertex(p.x + u.x * x + v.x * y, p.y + u.y * x + v.y * y, p.z + u.z * x + v.z * y, color)
    })
  }

  finish() {
    const geo = new BufferGeometry()
    geo.setIndex(this.indices)
    geo.setAttribute('position', new Float32BufferAttribute(this.positions, 3))
    geo.setAttribute('color', new Float32BufferAttribute(this.colors, 3))
    geo.computeVertexNormals()
    return geo
  }
}
