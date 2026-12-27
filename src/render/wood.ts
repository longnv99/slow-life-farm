import { ImageLoader, SRGBColorSpace, Texture } from 'three'

// One texture per owner. Never upload a late response to a retired scene.
// On request/decode failure retain the model and its baked vertex colours.
export function woodMap(url: string, loader = new ImageLoader()) {
  const map = new Texture()
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  let active = true
  const retire = () => { active = false }
  const finish = (image: HTMLImageElement | HTMLCanvasElement) => {
    map.removeEventListener('dispose', retire)
    if (!active) return
    map.image = image
    map.needsUpdate = true
  }
  map.addEventListener('dispose', retire)
  loader.load(url, finish, undefined, () => {
    if (!active) return
    const tile = document.createElement('canvas')
    tile.width = tile.height = 1
    const context = tile.getContext('2d')!
    context.fillStyle = '#ffffff'
    context.fillRect(0,0,1,1)
    finish(tile)
  })
  return map
}
