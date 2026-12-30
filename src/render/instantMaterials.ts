import {
  CanvasTexture, Float32BufferAttribute, Mesh, MeshStandardMaterial, SRGBColorSpace, type Group,
} from 'three'
import { Loft } from './loft'

export function fromCanvas(canvas: HTMLCanvasElement) {
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

function grain(r: number, g: number, b: number, strength: number) {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 256
  const ctx = tile.getContext('2d')!
  const image = ctx.createImageData(256, 256)
  let seed = 213
  for (let i = 0; i < image.data.length; i += 4) {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    const light = ((seed >>> 24)/255 - .5) * strength
    image.data[i] = r + light
    image.data[i+1] = g + light
    image.data[i+2] = b + light
    image.data[i+3] = 255
  }
  ctx.putImageData(image, 0, 0)
  return ctx
}

export function paperTexture() {
  const ctx = grain(246, 231, 210, 16)
  ctx.globalCompositeOperation = 'destination-in'
  ctx.beginPath()
  ctx.roundRect(0, 0, 256, 256, 3)
  ctx.fill()
  return fromCanvas(ctx.canvas)
}

// Shadows on the card are local to the pinch. No shadow maps or blur passes.
export function pinchTexture() {
  const tile = document.createElement('canvas')
  tile.width = tile.height = 64
  const ctx = tile.getContext('2d')!
  const spot = ctx.createRadialGradient(16, 32, 4, 16, 32, 30)
  spot.addColorStop(0, '#451504ac')
  spot.addColorStop(1, '#45150400')
  ctx.fillStyle = spot
  ctx.fillRect(0, 0, 64, 64)
  return fromCanvas(tile)
}

// The supplied GLB has plain PBR colours. Project a small tile onto the
// leather only, leaving all the model's trim and stitching intact.
export function finishCamera(model: Group) {
  model.traverse(part => {
    if (!(part instanceof Mesh) || !(part.material instanceof MeshStandardMaterial)) return
    const material = part.material
    if (material.name === 'Champagne') material.metalness = .43
    if (material.name !== 'Saddle leather') return
    const ctx = grain(238, 236, 232, 61)
    for (const x of [21, 235]) {
      const edge = ctx.createRadialGradient(x, 135, 5, x, 135, 76)
      edge.addColorStop(0, '#481404a2')
      edge.addColorStop(1, '#48140400')
      ctx.fillStyle = edge
      ctx.fillRect(0, 0, 256, 256)
    }
    material.map = fromCanvas(ctx.canvas)
    material.color.multiplyScalar(1.25)
    const p = part.geometry.getAttribute('position'), uv = []
    for (let i = 0; i < p.count; i++) uv.push(.5 + p.getX(i)/.16, (p.getY(i)+.045)/.076)
    part.geometry.setAttribute('uv', new Float32BufferAttribute(uv, 2))
  })

  const strap = new Loft()
  strap.strip(65, 12, (j, a) => {
    const t = j * Math.PI/64, x = Math.cos(t), y = Math.sin(t)
    const d = 4.25 * Math.cos(a), stitched = j%2 && Math.abs(Math.cos(a)) > .8
    strap.vertex((84+d)*x, 18-(147+d)*y, 4+1.3*Math.sin(a)+14*y, stitched ? '#d39659' : '#743820')
  })
  model.add(new Mesh(strap.finish(), new MeshStandardMaterial({vertexColors:true, roughness:.73})))
}
