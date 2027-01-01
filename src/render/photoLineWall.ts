import { CanvasTexture, Mesh, MeshStandardMaterial, PlaneGeometry, SRGBColorSpace } from 'three'
import { captionGraphemes, type Wall } from '../memories/store'
import { memoryWall } from '../world/fixtures'

// The five thumbnails have already been decoded for the line at the window.
// Paint their duplicates, note, flowers and ribbon onto one cutout at the dresser.
export function wallPaper(wall:Wall,count:number,atlas:HTMLCanvasElement|undefined,w:number,h:number) {
  const canvas = document.createElement('canvas')
  canvas.width = 768
  canvas.height = 480
  const c = canvas.getContext('2d')!
  function oval(x:number,y:number,rx:number,ry:number,color:string,rotation=0) {
    c.fillStyle = color
    c.beginPath()
    c.ellipse(x,y,rx,ry,rotation,0,2*Math.PI)
    c.fill()
  }

  function paper(x:number,y:number,width:number,height:number,angle:number,color:string) {
    c.translate(x,y)
    c.rotate(angle)
    c.fillStyle = '#4523169c'
    c.fillRect(-width/2+3,4,width,height)
    c.fillStyle = color
    c.fillRect(-width/2,0,width,height)
  }
  for (let i=0;atlas && i<count;i++) {
    const index = [0,-1,1,-2,2][i]!
    c.save()
    paper(384+index*148,58-index*index*5,133,130,.05*index-.034,'#fff4dd')
    c.drawImage(atlas,i*w,0,w,h,-60,8,120,90)
    c.restore()
  }

  if (wall.note) {
    c.save()
    paper(384,226,339,200,.048,'#ffe5a6')
    c.fillStyle='#d7aa6c'
    for (let i=0;i<4;i++) c.fillRect(-147,62+i*38,294,2)
    c.fillStyle='#4b352b'
    c.textAlign='center'
    c.font='500 24px '+(getComputedStyle(document.documentElement).getPropertyValue('--game-font') || 'sans-serif')
    // Break at grapheme boundaries. The editor always keeps the full note.
    const lines:string[] = []
    for (const row of wall.note.split('\n')) {
      const letters = captionGraphemes(row)
      while (letters.length>20) lines.push(letters.splice(0,20).join(''))
      lines.push(letters.join(''))
    }
    lines.forEach((line,i)=>c.fillText(line,0,56+i*38,292))
    oval(0,12,10,10,'#a8412d')
    oval(-3,8,4,3,'#ef9f63')
    c.restore()
  }

  if (wall.flower) {
    c.save()
    paper(101,216,159,225,-.07,'#ffefce')
    c.strokeStyle='#496347'
    c.lineWidth=4
    c.beginPath()
    c.moveTo(-13,203)
    c.quadraticCurveTo(-28,132,9,81)
    c.stroke()
    for (let i=0;i<5;i++) {
      const side = i%2 ? -1 : 1
      oval(-14+side*19,167-i*14,29,8,i%2 ? '#787739' : '#607644',-side*.76)
    }
    const petal = { white:'#fffdf1',gold:'#ec9636',purple:'#9677ad' }[wall.flower]
    for (let i=0;i<13;i++) {
      const a = i*2*Math.PI/13
      oval(10+28*Math.cos(a),72+28*Math.sin(a),24,8,petal,a)
    }
    oval(10,72,15,15,'#bf682a')
    oval(5,68,8,6,'#e8a13b')
    c.fillStyle='#c8ab72'
    c.fillRect(-37,176,50,11)
    oval(0,10,7,7,'#8a5234')
    c.restore()
  }

  if (wall.milestone) {
    c.save()
    c.translate(656,296)
    for (const side of [-1,1]) {
      c.save()
      c.rotate(side*.24)
      c.fillStyle='#803834'
      c.fillRect(-24,26,48,116)
      c.fillStyle='#f6bf6c'
      c.fillRect(13,26,4,116)
      c.restore()
    }
    for (let i=0;i<14;i++) {
      const a = i*2*Math.PI/14
      oval(56*Math.cos(a),56*Math.sin(a),17,17,'#e9b35e')
    }
    oval(0,0,57,57,'#ffdf92')
    oval(0,0,52,52,'#366559')
    const glyph = {
      garden:'M-3 31V5Q-34 5 -35 -26Q-4 -25 0 -4Q6 -32 35 -30Q34 4 3 5V31Z',
      fish:'M-38 0Q-14 -33 17 -5L34 -19V19L17 5Q-14 33 -38 0Z',
      kitchen:'M-35 1H35Q32 27 0 27Q-32 27 -35 1M-13 -6Q-29 -13 -14 -27Q-18 -18 -8 -13ZM7 -6Q-9 -16 9 -30Q4 -18 13 -13Z',
    }
    c.fillStyle='#fff3c3'
    c.fill(new Path2D(glyph[wall.milestone]))
    c.restore()
  }
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  const mesh = new Mesh(new PlaneGeometry(1.5,.938),new MeshStandardMaterial({
    map,alphaTest:.45,emissiveMap:map,emissive:'#836c54',roughness:.96,
  }))
  mesh.name = 'pinned memories'
  mesh.rotation.y = Math.PI
  mesh.position.set(memoryWall.x,memoryWall.base!+memoryWall.h/2,9.757)
  return mesh
}
