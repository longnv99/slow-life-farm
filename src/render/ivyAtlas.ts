import { CanvasTexture, SRGBColorSpace } from 'three'
import { generator } from '../world/layout'

// The petiole meets each blade at (50,22). Draw the two older, broader leaves
// above the spring growth. CanvasTexture flips Y, so their bases are at v=.78.
const blades = [
  ['M50 20 C38 6 19 6 4 18 Q8 33 25 39 Q12 43 8 71 Q26 67 36 59 Q37 75 50 96 Q61 79 64 61 Q76 68 93 73 Q91 49 76 41 Q91 33 96 16 Q69 4 50 20Z',
    [[4,18],[8,71],[50,96],[93,73],[96,16]]],
  ['M50 21 Q34 2 7 12 Q8 27 20 35 Q7 43 4 64 Q21 64 34 57 C35 74 45 83 50 96 Q63 79 66 54 Q78 63 96 61 Q90 40 78 36 Q91 29 92 10 Q66 4 50 21Z',
    [[7,12],[4,64],[50,96],[96,61],[92,10]]],
  ['M50 20 Q34 2 10 15 Q12 30 21 36 Q11 43 9 69 Q21 67 34 59 Q40 81 50 96 Q62 80 65 60 Q74 67 90 71 Q91 52 79 39 Q89 31 93 15 Q68 3 50 20Z',
    [[10,15],[9,69],[50,96],[90,71],[93,15]]],
  ['M50 20 Q28 3 5 21 Q9 33 23 39 Q16 50 15 62 Q24 63 34 58 Q35 74 50 96 Q66 76 67 56 Q76 62 88 62 Q86 45 77 39 Q91 33 95 19 Q69 6 50 20Z',
    [[5,21],[15,62],[50,96],[88,62],[95,19]]],
] as const

export function ivyAtlas() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const c = canvas.getContext('2d')!
  const random = generator(1347)
  for (const [i,[outline,lobes]] of blades.entries()) {
    const young = i >= 2
    const blade = new Path2D(outline)
    c.save()
    c.translate((i%2)*128,young ? 128 : 0)
    c.scale(1.28,1.28)
    const green = c.createRadialGradient(48,23,0,52,29,70)
    green.addColorStop(0,young ? '#3e661b' : '#1a391b')
    green.addColorStop(.6,['#386422','#305c26','#779d2c','#94af32'][i]!)
    green.addColorStop(1,young ? '#afbf38' : '#618132')
    c.fillStyle = green
    c.fill(blade)
    c.save()
    c.clip(blade)
    for (const [x,y] of lobes) {
      const dx = x-50, dy = y-22
      // A broad fold beside each vein, with small alternating forks.
      c.beginPath()
      c.moveTo(50,22)
      c.quadraticCurveTo(50+dx*.54-dy*.18,22+dy*.54+dx*.18,x,y)
      c.fillStyle = '#c5dc5726'
      c.fill()
      c.beginPath()
      for (let j=0;j<6;j++) {
        const t = .24+j*.105, s = j%2 ? 1 : -1
        const u = 50+dx*t, v = 22+dy*t
        c.moveTo(u,v)
        c.quadraticCurveTo(u+dx*.08-dy*s*.11,v+dy*.08+dx*s*.11,
          u+dx*.18-dy*s*.15,v+dy*.18+dx*s*.15)
      }
      c.strokeStyle = young ? '#e2df7888' : '#b3c46a80'
      c.lineWidth = .52
      c.stroke()
      const w = .7/Math.hypot(dx,dy)
      c.beginPath()
      c.moveTo(50-w*dy,22+w*dx)
      c.lineTo(x,y)
      c.lineTo(50+w*dy,22-w*dx)
      c.fillStyle = young ? '#e5dd79' : '#aec465'
      c.fill()
    }
    for (let j=0;j<220;j++) {
      c.fillStyle = j%2 ? '#feff9b20' : '#142b1928'
      c.fillRect(random()*100,random()*100,.5+random()*1.5,1+random()*2)
    }
    c.lineJoin = 'round'
    c.lineWidth = 5
    c.strokeStyle = '#c9dc5533'
    c.stroke(blade)
    c.restore()
    c.lineJoin = 'round'
    c.lineWidth = 1.65
    c.strokeStyle = young ? '#d6dd66' : '#acbe5d'
    c.stroke(blade)
    c.restore()
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return map
}
