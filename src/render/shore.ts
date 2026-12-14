import {
  BufferGeometry, CanvasTexture, Color, DoubleSide, Float32BufferAttribute,
  Group, InstancedMesh, MathUtils, Matrix4, Mesh, MeshBasicMaterial, PlaneGeometry, Vector3,
} from 'three'

export function generator(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// A jagged pine silhouette cut out once, then tinted and instanced around the lake.
function pineTexture() {
  const random = generator(87)
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 640
  const ctx = canvas.getContext('2d')!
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
      const size = (1.6 + height * 6) * (0.6 + random())
      ctx.fillRect(tx - size / 2, ty, size, size * 1.35)
      ctx.beginPath()
      ctx.moveTo(tx, ty)
      ctx.lineTo(tx + side * size, ty - random() * size * 1.8)
      ctx.lineTo(tx + side * size * .65, ty + size)
      ctx.fill()
    }
  }
  return new CanvasTexture(canvas)
}

export function createShore() {
  const group = new Group()
  const random = generator(23)
  const texture = pineTexture()
  const treePlane = new PlaneGeometry(1, 1)
  const treeMaterial = new MeshBasicMaterial({ map: texture, alphaTest: .42, side: DoubleSide })
  const layers = [
    { radius: 185, height: 34, tint: '#bf9590', haze: '#ffe0af', trees: 0 },
    { radius: 138, height: 20, tint: '#8e8184', haze: '#fbd39d', trees: 1.8 },
    { radius: 91, height: 11, tint: '#66757a', haze: '#ffce96', trees: 3.3 },
    { radius: 58, height: 5, tint: '#385655', haze: '#dba87d', trees: 5.2 },
    { radius: 35, height: 2, tint: '#203e39', haze: '#8b9372', trees: 11 },
  ]
  for (const [layer, { radius, height, tint, haze, trees }] of layers.entries()) {
    const vertices: number[] = [], colors: number[] = [], faces: number[] = []
    const count = 840
    const forest = new InstancedMesh(treePlane, treeMaterial, count)
    let index = 0
    for (let i = 0; i <= count; i++) {
      const a = (i / count - .5) * 4.8
      const valley = Math.abs(Math.sin(a - .24))
      const ridge = .64 + Math.sin(5 * a + layer * 4) * .22 + Math.sin(12 * a + layer) * .09 +
        Math.cos(a * 25 + layer) * .046 + Math.sin(a * 47) * .023 + random() * .022
      const taper = layer === 4 ? MathUtils.smoothstep(Math.abs(a - .06), .56, .93) : 1
      const y = height * ridge * (.48 + valley * 1.3) * taper
      const dist = radius * (1 + Math.sin(4 * a + layer) * .13)
      const x = Math.sin(a) * dist, z = -Math.cos(a) * dist
      const sun = Math.exp(-Math.abs(a - .21) * 3)
      const top = new Color(tint).lerp(new Color(haze), sun * .53)
      const base = top.clone().lerp(new Color(haze), layer < 3 ? .52 : layer === 3 ? .18 : .025)
      vertices.push(x, -.08, z, x, y, z)
      colors.push(...base.toArray(), ...top.toArray())
      const k = i * 2
      if (i && taper > 0) faces.push(k-2, k-1, k, k-1, k+1, k)
      if (!taper || !trees || i === count) continue
      const size = trees * (.31 + random() * .95) * taper * (layer === 3 ? .34 + valley : 1)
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
