import {
  BufferGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute,
  Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3,
} from 'three'

import { generator } from '../world/layout'

// A broken, high canopy on the two distant ridgelines. Fixed in world space.
export function pineTexture() {
  const random = generator(87)
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 256
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = '#eee'
  ctx.beginPath()
  ctx.moveTo(60, 256)
  ctx.lineTo(68, 14)
  ctx.lineTo(70, 256)
  ctx.fill()
  for (let j = 0; j < 38; j++) {
    const t = random()
    const y = 38 + t * 127, x = 68 - t * 3
    const dir = j % 2 ? -1 : 1
    const span = dir * (9 + 39 * Math.sqrt(t)) * (.43 + random() * .57)
    const lift = 24 * (1 - t) + 9 * random()
    ctx.fillStyle = ctx.strokeStyle = 'hsl(0 0% ' + (68 + random() * 31) + '%)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.quadraticCurveTo(x + span * .55, y + 3, x + span, y - lift)
    ctx.stroke()
    for (let k = 0; k < 18; k++) {
      const f = .37 + random() * .63
      ctx.beginPath()
      ctx.ellipse(x + span * f + random() * 8 - 4, y - lift*f*f + random()*12-6,
        2 + random()*4, 4 + random()*8, dir*(.2 + random()), 0, Math.PI*2)
      ctx.fill()
    }
  }
  return new CanvasTexture(canvas)
}

export function createShore(texture: CanvasTexture) {
  const group = new Group()
  const random = generator(23)
  const treePlane = new PlaneGeometry(1, 1)
  const treeMaterial = new MeshBasicMaterial({ map: texture, alphaTest: .42, side: DoubleSide })
  const layers = [
    { radius: 185, height: 34, tint: '#bf9590', haze: '#ffe0af', trees: 0 },
    { radius: 138, height: 20, tint: '#8e8184', haze: '#fbd39d', trees: 1.8 },
    { radius: 119, height: 12, tint: '#66757a', haze: '#ffce96', trees: 4.3 },
  ]
  for (const [layer, { radius, height, tint, haze, trees }] of layers.entries()) {
    const vertices: number[] = [], colors: number[] = [], faces: number[] = []
    const count = 840
    const forest = new InstancedMesh(treePlane, treeMaterial, count)
    let index = 0
    for (let i = 0; i <= count; i++) {
      const a = (i / count - .5) * Math.PI*2
      const valley = Math.abs(Math.sin(a - .24))
      const ridge = .64 + Math.sin(5 * a + layer * 4) * .22 + Math.sin(12 * a + layer) * .09 +
        Math.cos(a * 25 + layer) * .046 + Math.sin(a * 47) * .023 + random() * .022
      const y = height * ridge * (.48 + valley * 1.3)
      const dist = radius * (1 + Math.sin(4 * a + layer) * .13)
      const x = Math.sin(a) * dist, z = -Math.cos(a) * dist
      const sun = Math.exp(-Math.abs(a - .21) * 3)
      const top = new Color(tint).lerp(new Color(haze), sun * .53)
      const base = top.clone().lerp(new Color(haze), .52)
      vertices.push(x, -.08, z, x, y, z)
      colors.push(...base.toArray(), ...top.toArray())
      const k = i * 2
      if (i) faces.push(k-2, k-1, k, k-1, k+1, k)
      if (!trees || i === count) continue
      const size = trees * (.31 + random() * .95)
      const matrix = new Matrix4().makeRotationY(-a)
      matrix.scale(new Vector3(size * (.27 + random() * .12), size, 1))
      matrix.setPosition(x * 1.002, y + size * .25, z * 1.002)
      forest.setMatrixAt(index, matrix)
      forest.setColorAt(index++, top.clone().multiplyScalar(.65 + random() * .44))
    }
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
    geometry.setAttribute('color', new Float32BufferAttribute(colors, 3))
    geometry.setIndex(faces)
    group.add(new Mesh(geometry, new MeshBasicMaterial({ vertexColors: true, side: DoubleSide })))
    forest.count = index
    group.add(forest)
  }
  return group
}
