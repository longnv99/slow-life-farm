import { CanvasTexture, SRGBColorSpace } from 'three'
import { generator } from '../world/layout'

// Hedera helix 'Shamrock'. From the petiole at (50,22), three primary
// veins fan into a long central lobe and two shorter, rounded shoulders.
// The lower atlas row holds the paler, less deeply cut new growth.
const blades = [
  {
    outline: 'M50 22 C37 1 19 6 12 24 Q9 33 4 40 C10 54 23 56 34 48 C30 71 48 82 52 95 C57 82 72 69 67 47 C81 56 91 46 96 34 Q90 31 87 21 C82 6 62 3 50 22Z',
    tips: [[4,40],[52,95],[96,34]], tones: ['#284627','#48713c','#84a449'],
  },
  {
    outline: 'M50 22 C39 5 26 4 18 17 Q10 33 5 47 C16 58 26 54 34 45 C28 66 41 81 46 94 C55 84 71 73 66 48 Q84 64 95 44 C85 28 94 19 77 12 Q63 6 50 22Z',
    tips: [[5,47],[46,94],[95,44]], tones: ['#243e2e','#396d45','#729141'],
  },
  {
    outline: 'M50 22 C31 3 14 14 12 31 L7 44 Q12 55 31 57 C33 73 47 78 55 93 Q70 74 69 55 C82 56 92 48 94 37 C84 31 89 17 78 12 Q65 6 50 22Z',
    tips: [[7,44],[55,93],[94,37]], tones: ['#466332','#79993c','#bec965'],
  },
  {
    outline: 'M50 22 C36 2 17 14 15 29 Q13 38 9 44 Q14 57 31 60 Q34 80 45 94 C55 78 68 80 69 58 Q84 60 91 47 C85 34 89 19 73 14 Q60 11 50 22Z',
    tips: [[9,44],[45,94],[91,47]], tones: ['#3c5828','#658c38','#abc45a'],
  },
] as const

export function ivyAtlas() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const c = canvas.getContext('2d')!
  const random = generator(1347)
  for (const [i,{outline,tips,tones}] of blades.entries()) {
    const blade = new Path2D(outline)
    c.save()
    c.translate((i%2)*128,i>=2 ? 128 : 0)
    c.scale(1.28,1.28)
    const green = c.createRadialGradient(48,24,1,53,31,64)
    green.addColorStop(0,tones[0])
    green.addColorStop(.54,tones[1])
    green.addColorStop(1,tones[2])
    c.fillStyle = green
    c.fill(blade)
    c.clip(blade)
    // A wash to one side of each rib keeps the fold visible in the mip levels.
    for (const [x,y] of tips) {
      const dx=x-50, dy=y-22
      const bend=.06*(i%2 ? -1 : 1)
      const cx=50+dx*.5-dy*bend, cy=22+dy*.5+dx*bend
      for (const side of [-1,1]) {
        c.beginPath()
        c.moveTo(50,22)
        c.quadraticCurveTo(cx,cy,x,y)
        c.quadraticCurveTo(cx-dy*side*.36,cy+dx*side*.36,50,22)
        c.fillStyle=side>0 ? '#dded8a28' : '#082e223b'
        c.fill()
      }
      c.beginPath()
      for (let j=0;j<8;j++) {
        const t=.14+.092*j, s=j%2 ? .2 : -.2
        const u=50+dx*t-dy*bend*2*t*(1-t), v=22+dy*t+dx*bend*2*t*(1-t)
        c.moveTo(u,v)
        c.quadraticCurveTo(u+dx*.09-dy*s*.28,v+dy*.09+dx*s*.28,
          u+dx*.14-dy*s,v+dy*.14+dx*s)
      }
      c.strokeStyle='#d2df9180'
      c.lineWidth=.69
      c.stroke()
      const w=1.14/Math.hypot(dx,dy)
      c.beginPath()
      c.moveTo(50-w*dy,22+w*dx)
      c.quadraticCurveTo(cx,cy,x,y)
      c.quadraticCurveTo(cx+w*dy,cy-w*dx,50+w*dy,22-w*dx)
      c.fillStyle='#deec9dc4'
      c.fill()
    }
    for (let j=0;j<180;j++) {
      c.fillStyle = j%2 ? '#d1d67924' : '#142b192a'
      c.fillRect(random()*100,random()*100,.6+random()*2,1+random()*2)
    }
    // Keep the thin rim inside the silhouette to avoid bright sticker edges.
    c.lineJoin = 'round'
    c.lineWidth = 3
    c.strokeStyle = '#ccdc7485'
    c.stroke(blade)
    c.restore()
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  return map
}
