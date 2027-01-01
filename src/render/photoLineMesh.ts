import {
  BoxGeometry, CanvasTexture, Group, Mesh, MeshBasicMaterial, PlaneGeometry, QuadraticBezierCurve3,
  SRGBColorSpace, TubeGeometry, Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { wallPaper } from './photoLineWall'
import type { Print, Wall } from '../memories/store'
import { picture } from '../world/cabin'
import { Parts } from './parts'

// One atlas for the five small prints and warm pools of light. The timber,
// paper backs, twine and brass share the other draw. No point lights or ticks.
const width = 256, height = 192
async function atlas(pins: Print[]) {
  const canvas = document.createElement('canvas')
  canvas.width = pins.length * width + height
  canvas.height = height
  const ctx = canvas.getContext('2d')!
  await Promise.all(pins.map(async ({ thumbnail }, i) => {
    const image = new Image()
    image.src = URL.createObjectURL(thumbnail)
    try {
      await image.decode()
      ctx.drawImage(image, i*width, 0, width, height)
    } finally {
      URL.revokeObjectURL(image.src)
    }
  }))
  const r = height / 2, x = canvas.width - r
  const glow = ctx.createRadialGradient(x,r,0,x,r,r)
  glow.addColorStop(0,'#fffde1')
  glow.addColorStop(.2,'#ffe8a4')
  glow.addColorStop(.26,'#ffb037dc')
  glow.addColorStop(.43,'#ff96274f')
  glow.addColorStop(1,'#ff862000')
  ctx.fillStyle = glow
  ctx.fillRect(x-r,0,height,height)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}

export async function photoLine(pins: Print[], wall: Wall) {
  const keepsakes = new Group()
  const texture = pins.length ? await atlas(pins) : null
  keepsakes.add(wallPaper(wall,pins.length,texture?.image,width,height))
  if (!texture) return keepsakes
  const atlasWidth = texture.image.width
  const group = new Group(), p = new Parts()
  keepsakes.add(group)
  const images: PlaneGeometry[] = []
  // Mount in front of the deepest pleat, including the back of each clip.
  const reach = 1.8, z = picture.z+.40
  const wire = (x: number) => picture.head - .04 - .36*(1 - (x/reach)**2)
  group.name = 'window memories'
  group.position.set((picture.left+picture.right)/2,0,z)
  const anchor = wire(reach)
  const curve = new QuadraticBezierCurve3(
    new Vector3(-reach,anchor,0), new Vector3(0,2*wire(0)-anchor,0), new Vector3(reach,anchor,0))
  p.add(new TubeGeometry(curve,32,.009,5),'#dfa967',0,0,0,1,1,1)
  for (const x of [-reach,reach]) {
    p.add(new BoxGeometry(),'#956037',x,wire(x)+.145,-.017,.029,.29,.029)
    p.oval('#956037',x,wire(x),-.019,.053,.053,.016)
    p.oval('#f1b44f',x,wire(x),0,.031,.031,.03)
  }
  function card(w:number,h:number,x:number,y:number,d:number,angle:number,i:number) {
    const plane = new PlaneGeometry(w,h)
    const uv = plane.getAttribute('uv')
    const span = i === pins.length ? height : width
    for (let v=0;v<uv.count;v++) {
      // Keep a small inset between neighbouring images when mipmapped.
      uv.setX(v,(i*width + 4 + uv.getX(v)*(span-8))/atlasWidth)
    }
    images.push(plane.rotateZ(angle).translate(x,y,d))
  }
  for (let i=0;i<pins.length;i++) {
    const x = (i-(pins.length-1)/2)*.61, y = wire(x)
    const angle = [-.137,.056,-.035,.108,-.066][i]!
    // Rotate the paper around the point caught in the jaws of the peg.
    const dx = Math.sin(angle), dy = Math.cos(angle)
    p.add(new BoxGeometry(),'#fff1d7',x+dx*.25,y-dy*.25,.009,.50,.457,.007,0,0,angle)
    card(.46,.345,x+dx*.216,y-dy*.216,.014,angle,i)
    p.add(new BoxGeometry(),'#9f5427',x,y,0,.038,.15,.038,0,0,angle)
    p.add(new BoxGeometry(),'#e7ab69',x,y,.022,.035,.15,.016,.09,0,angle)
    p.add(new BoxGeometry(),'#69412b',x,y,.032,.038,.009,.005,0,0,angle)
  }
  for (let i=0;i<=pins.length;i++) {
    const x = (i-pins.length/2)*.61
    const y = wire(x)
    p.add(new BoxGeometry(),'#704422',x,y-.02,0,.027,.043,.027)
    card(.202,.202,x,y-.059,.021,0,pins.length)
  }
  p.finish(group)
  const mounted = new Mesh(mergeGeometries(images),new MeshBasicMaterial({
    map: texture, transparent: true, depthWrite: false, toneMapped: false,
  }))
  group.add(mounted)
  return keepsakes
}
