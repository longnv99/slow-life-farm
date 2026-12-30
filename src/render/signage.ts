import {
  BufferGeometry, CanvasTexture, Float32BufferAttribute, Mesh, MeshStandardMaterial, SRGBColorSpace,
  type Texture,
} from 'three'
import { subscribe } from '../ui/i18n/locale'
import { translate } from '../ui/i18n/messages'

// The key is the original caption, never the translation (two labels translate
// to "Water"). Hand-cut pictograms in a 64-unit square, independent of font.
const cuts: Record<string, string> = {
  'Bến câu': 'M5 31Q22 7 46 27L60 17Q56 31 60 45L46 35Q22 55 5 31ZM21 19Q30 31 21 43M15 29h.4M12 52q7 5 14 0t14 0t14 0',
  'Vườn rau': 'M31 54Q33 23 13 16M29 34Q6 35 5 9Q32 8 29 34ZM33 44Q33 23 59 21Q58 44 33 44L49 31M13 57Q31 49 51 57',
  'Đồng cỏ': 'M5 49Q18 25 58 35M27 53Q35 41 58 42M8 31Q16 30 23 34M20 24a13 13 0 0 1 26 0M33 5V3M12 12l-3 -3M53 12l3 -3',
  'Nhà kho': 'M4 30L14 13L32 6L50 13L60 30M10 30V55H54V30M20 55V31H44V55M20 55L44 31M20 31L44 55M28 19H36',
  'Nhà kính': 'M6 55V25L32 6L58 25V55ZM6 25H58M32 6V25M32 54Q31 33 47 34Q47 49 32 49Q31 36 18 37Q19 50 32 49',
  'Nhà gà': 'M10 34Q15 60 40 54Q58 50 53 28L59 25L52 20Q51 9 40 12Q32 13 32 28Q17 29 6 17L10 34ZM40 12Q34 1 44 5Q53 0 49 14M44 21h.1M22 35Q39 29 39 39Q37 48 22 35',
  'Tưới': 'M21 25H49V52H21L7 23L21 34M49 29Q70 35 49 47M26 24V17Q26 3 44 14L48 24M4 24L12 19',
  'Thóc': 'M31 58V22Q20 15 31 4Q42 15 31 22M31 35Q15 33 15 18Q31 19 31 35Q47 33 47 18Q31 19 31 35M31 52Q15 50 15 35Q31 36 31 52Q47 50 47 35Q31 36 31 52',
  'Nước': 'M32 5C21 21 12 27 12 39C12 64 52 64 52 39C52 27 43 21 32 5ZM22 39Q22 46 29 47',
  'Nông sản': 'M5 29H59L51 54H13ZM15 29Q32 -9 49 29M20 37l2 10M32 37v10M44 37l-2 10',
  'Mở tại quầy': 'M12 26H52V55H12ZM20 26V17C20 1 44 1 44 17V26M32 38v6',
  'Chuồng vịt': 'M7 28Q23 37 35 29Q28 10 42 9Q51 8 52 18L60 22L51 26Q61 53 34 53Q9 53 7 28ZM44 18h.1M21 39Q32 47 39 37',
  'Chuồng dê': 'M19 22Q19 13 32 15Q45 13 45 22L42 41L32 50L22 41ZM25 16Q20 5 15 5M39 16Q44 5 49 5M19 23L5 20Q8 31 20 30M45 23L59 20Q56 31 44 30M26 28h.1M38 28h.1M27 47L32 59L37 47M30 38H34',
  'Chuồng cừu': 'M18 24Q6 13 20 12Q26 2 32 9Q43 2 46 13Q59 15 46 24Q39 29 32 23Q26 29 18 24ZM18 24Q18 55 32 55Q46 55 46 24M17 25Q3 22 6 36L18 32M47 25Q61 22 58 36L46 32M26 34h.1M38 34h.1M30 45h4',
  'Chuồng bò': 'M15 25Q15 12 32 13Q49 12 49 25L46 44M15 25L18 44M20 15L13 6Q8 12 15 22L4 21Q5 32 16 30M44 15L51 6Q56 12 49 22L60 21Q59 32 48 30M25 28h.1M39 28h.1M32 38C9 38 10 57 32 57C54 57 55 38 32 38ZM26 47h.1M38 47h.1',
}
const labels = Object.keys(cuts)
const blank = 15

function engrave(c: CanvasRenderingContext2D, caption: string, icon: Path2D) {
  // Bound the ink itself, including Vietnamese and Thai ascenders. Split long
  // translations before fitting so multi-word labels don't become hairlines.
  const metrics = c.measureText(caption)
  const split = caption.indexOf(' ', Math.floor(caption.length * .3))
  const lines = metrics.width > 510 && split > 0
    ? [caption.slice(0, split), caption.slice(split+1)] : [caption]
  const size = lines.length === 1 ? 70 : 39
  c.textAlign = 'center'
  c.lineJoin = c.lineCap = 'round'
  for (const [i, line] of lines.entries()) {
    const m = c.measureText(line)
    const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
    const scale = Math.min(size / 70, size / h)
    c.save()
    c.translate(296, 64 + (i - (lines.length-1)/2)*44)
    c.scale(Math.min(scale, 318/m.width), scale)
    const y = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent)/2
    c.lineWidth = 6
    c.strokeStyle = '#d48a50'
    c.strokeText(line, 0, y+2)
    c.strokeStyle = '#472515'
    c.strokeText(line, 0, y-1)
    c.fillStyle = '#fff0c9'
    c.fillText(line, 0, y)
    c.restore()
  }
  c.save()
  c.translate(47, 23)
  c.scale(1.34, 1.28)
  c.lineWidth = 7.5
  c.strokeStyle = '#512814'
  c.stroke(icon)
  c.translate(0, 1)
  c.strokeStyle = '#ffdfa1'
  c.lineWidth = 4.1
  c.stroke(icon)
  c.restore()
}

// One 2 x 8 atlas per scene, including a spare unlettered tile for the
// backs and bevels. Mipmaps supply distant detail without a camera loop.
function signMaterial(wood: Texture) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 1024
  const c = canvas.getContext('2d')!
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  map.anisotropy = 4
  let revision = 0
  function redraw() {
    const current = ++revision
    const font = '700 70px ' + getComputedStyle(document.documentElement).getPropertyValue('--game-font')
    const captions = labels.map(source => translate(source))
    function paint() {
      if (revision !== current) return
      const grain = wood.image
      for (let i=0; i<=blank; i++) {
        c.save()
        c.translate((i%2)*512, Math.floor(i/2)*128)
        const stain = c.createLinearGradient(0,0,0,128)
        stain.addColorStop(0, '#a56436')
        stain.addColorStop(.22, '#c5844f')
        stain.addColorStop(.78, '#b57043')
        stain.addColorStop(1, '#89502a')
        c.fillStyle = stain
        c.fillRect(0,0,512,128)
        if (grain instanceof HTMLImageElement) {
          // Two passes deepen the contrast of the pale, unstained pine.
          c.globalCompositeOperation = 'multiply'
          const x = i*173%512, y = i*93%384
          c.drawImage(grain,x,y,512,128,0,0,512,128)
          c.drawImage(grain,x,y,512,128,0,0,512,128)
          c.globalCompositeOperation = 'source-over'
        }
        if (i !== blank) {
          c.font = font
          engrave(c, captions[i]!, new Path2D(cuts[labels[i]!]!))
          // Domed iron studs with a warm countersunk rim, baked at atlas scale.
          for (const x of [35,477]) for (const y of [33,95]) {
            const metal = c.createRadialGradient(x-2,y-3,.5,x,y,9)
            metal.addColorStop(0,'#fff7df')
            metal.addColorStop(.35,'#b2ab91')
            metal.addColorStop(.68,'#585750')
            metal.addColorStop(.8,'#32231b')
            metal.addColorStop(1,'#c48448')
            c.fillStyle = metal
            c.beginPath()
            c.arc(x,y,9,0,2*Math.PI)
            c.fill()
          }
        }
        c.restore()
      }
      map.needsUpdate = true
    }
    paint()
    const text = captions.join('')
    if (document.fonts && !document.fonts.check(font, text))
      void document.fonts.load(font, text).then(paint, () => { /* retain fallback */ })
  }
  redraw()
  const unsubscribe = subscribe(redraw)
  // Reuse the existing decoded grain on its first upload, without loading
  // a second image or retaining a callback after this scene retires.
  function grainReady() {
    wood.onUpdate = null
    redraw()
  }
  if (!wood.image) wood.onUpdate = grainReady
  map.addEventListener('dispose', () => {
    revision++
    unsubscribe()
    if (wood.onUpdate === grainReady) wood.onUpdate = null
  })
  return new MeshStandardMaterial({ map, roughness: .8 })
}

export type Sign = {
  text: string
  x: number
  y: number
  z: number
  w: number
  h: number
  d: number
  both?: boolean
}

const outline = [
  [12,1], [216,4], [493,0], [512,15], [510,108], [493,126],
  [332,124], [21,128], [0,115], [3,20],
] as const

// A single mesh per visibility group (static world, locked door, each pen).
// Face rims taper into the slab. Rear UVs read normally from the other side.
export function signboards(signs: Sign[], maps: { wood: Texture; signs?: MeshStandardMaterial }) {
  const position: number[] = [], uv: number[] = []
  for (const {text,x,y,z,w,h,d,both} of signs) {
    const tile = labels.indexOf(text)
    const bevel = Math.min(h*.05,d*.28)
    function point(i: number, layer: number, face = false) {
      const [tx,ty] = i < 0 ? [256,64] as const : outline[i%outline.length]!
      const rear = layer > 1
      const edge = layer === 1 || layer === 2
      const inset = edge ? 0 : bevel*2
      position.push(x+(tx/512-.5)*(w-inset), y+(.5-ty/128)*(h-inset),
        z+(rear ? 1 : -1)*(d/2-(edge ? bevel : 0)))
      const cell = face && (!rear || both) && tile >= 0 ? tile : blank
      const u = rear && face ? tx : 512-tx
      uv.push((cell%2*512+5+u*502/512)/1024, 1-(Math.floor(cell/2)*128+5+ty*118/128)/1024)
    }
    for (let i=0; i<outline.length; i++) {
      point(-1,0,true); point(i,0,true); point(i+1,0,true)
      point(-1,3,true); point(i+1,3,true); point(i,3,true)
      for (let j=0; j<3; j++) {
        point(i,j); point(i,j+1); point(i+1,j+1)
        point(i,j); point(i+1,j+1); point(i+1,j)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position,3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv,2))
  geometry.computeVertexNormals()
  const mesh = new Mesh(geometry, maps.signs ??= signMaterial(maps.wood))
  mesh.name = 'signs'
  mesh.receiveShadow = true
  return mesh
}
