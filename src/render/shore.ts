import {
  BufferGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute,
  Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3,
} from 'three'

import { generator } from '../world/layout'

// A jagged pine silhouette cut out once, then tinted and instanced around the lake.
export function pineTexture() {
  const random = generator(87)
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 640
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.fillStyle = '#fff'
  ctx.beginPath()
  ctx.moveTo(121, 640)
  ctx.lineTo(128, 3)
  ctx.lineTo(135, 640)
  ctx.fill()
  for (let j = 0; j < 160; j++) {
    const height = random() ** 1.25
    const y = 12 + height * 495
    const width = (10 + height * 100) * (0.35 + random() * .8)
    const side = random() < .5 ? 1 : -1
    const tilt = 0.25 + random() * .7
    for (let x = 0; x < width; x += 2) {
      const tx = 128 + side * x
      const ty = y + tilt * x - 0.003 * x * x
      const size = (1.4 + height * 4.3) * (0.6 + random())
      const shade = Math.round(230-80*height+25*Math.sin(j)+random()*28)
      ctx.fillStyle = 'rgb('+shade+','+shade+','+shade+')'
      ctx.fillRect(tx - size / 2, ty, size, size * 1.35)
      ctx.beginPath()
      ctx.moveTo(tx, ty)
      ctx.lineTo(tx + side * size, ty - random() * size * 1.8)
      ctx.lineTo(tx + side * size * .65, ty + size)
      ctx.fill()
    }
  }
  const texture = new CanvasTexture(canvas)
  texture.anisotropy = 4
  return texture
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
