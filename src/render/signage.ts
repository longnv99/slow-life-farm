import {
  BufferGeometry, CanvasTexture, Float32BufferAttribute, Mesh, MeshStandardMaterial, SRGBColorSpace,
  type Texture,
} from 'three'
import { subscribe } from '../ui/i18n/locale'
import { translate } from '../ui/i18n/messages'

// The key is the original caption, never the translation (two labels translate
// to "Water"). Hand-cut pictograms in a 64-unit square, independent of font.
const cuts: Record<string, string> = {
  'Bến câu': 'M2 27Q6 24 14 25Q21 15 27 12L23 8Q28 4 35 8Q50 -2 62 11L58 16L62 15Q56 27 43 29L37 35L38 30Q30 32 18 31Q14 33 11 43Q9 39 9 32ZM45 8Q36 21 49 25Q41 19 45 8ZM50 12a2.5 2.7 0 1 0 5 0a2.5 2.7 0 1 0 -5 0M2 46q6 4 13 0t14 0t14 0t14 0l5 1q-5 3 -9 1q-4 -1 -10 2t-14 0t-14 0T2 46M5 56q6 3 12 0t13 0t13 0t16 1q-6 -1 -16 3q-7 3 -13 0t-13 0T5 56',
  'Vườn rau': 'M30 52Q30 41 25 33Q5 35 4 8Q32 7 30 29L15 17Q31 33 32 40L48 29L34 38Q35 20 60 18Q59 43 36 43L35 52Q48 52 54 58Q32 56 10 58Q15 52 30 52Z',
  'Đồng cỏ': 'M3 49Q24 25 61 33Q37 36 22 51ZM27 53Q44 38 61 41L57 54ZM5 29Q16 26 28 32L16 37ZM19 25a14 14 0 0 1 28 0L34 28ZM31 3h4v5h-4ZM8 11l3 -3 5 6 -3 3ZM58 11l-3 -3 -5 6 3 3Z',
  'Nhà kho': 'M2 30L13 12L32 4L51 12L62 30H55V55H46V28H18V55H9V30ZM27 15V22H37V15ZM21 31L43 53V56H40L21 37ZM21 52L28 45L31 48L23 56H21ZM34 39L42 31H44V36L37 42Z',
  'Nhà kính': 'M4 56V24L32 4L60 24V56ZM12 23H29V11ZM52 23H35V11ZM9 28V51H29Q29 49 28 47Q17 48 15 34Q28 34 31 45Q32 32 48 31Q47 47 35 47V51H55V28Z',
  'Chuồng gà': 'M4 18Q17 25 28 24Q35 24 38 15Q34 9 41 10Q40 3 46 7Q54 4 51 12Q56 13 56 18L62 21L56 24Q58 27 54 29Q52 48 38 50L39 55H45V58H34L33 51H27L26 56H31V59H21L23 50Q10 47 10 34L5 30L10 29L3 24L8 24ZM48 17a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M18 31Q28 49 39 33Q27 43 18 31Z',
  'Tưới': 'M21 25H49V29C67 27 66 48 49 48V53H21V46L5 23L3 24L2 20L11 15L13 19L10 21L21 34ZM49 33V44C61 44 61 32 49 33ZM23 22Q21 -6 49 15L45 19Q28 5 28 22Z',
  'Thóc': 'M29 59V23Q20 15 31 3Q42 15 34 23V59ZM27 36Q14 34 14 18Q27 19 27 36ZM36 36Q49 34 49 18Q36 19 36 36ZM27 53Q14 51 14 35Q27 36 27 53ZM36 53Q49 51 49 35Q36 36 36 53Z',
  'Nước': 'M32 5C21 21 12 27 12 39C12 64 52 64 52 39C52 27 43 21 32 5ZM21 33Q17 50 33 50Q22 45 21 33Z',
  'Nông sản': 'M4 27H14Q32 -12 50 27H60L52 54H12ZM20 27H44Q32 1 20 27ZM18 34L20 47H25L23 34ZM30 34V47H34V34ZM46 34L44 47H39L41 34Z',
  'Mở tại quầy': 'M12 26H18V18C18 0 46 0 46 18V26H52V55H12ZM24 26H40V18C40 8 24 8 24 18ZM30 40V47H34V40a4 4 0 1 0 -4 0',
  'Chuồng vịt': 'M5 27Q18 36 34 28Q26 10 42 9Q51 8 52 18L62 22L51 26Q62 53 34 53Q9 53 5 27ZM42 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M20 38Q32 50 41 35Q32 44 20 38Z',
  'Chuồng dê': 'M18 22L22 16Q21 9 13 4Q23 2 28 14H36Q41 2 51 4Q43 9 42 16L46 22L60 18Q59 31 45 31L42 41L36 48L32 61L28 48L22 41L19 31Q5 31 4 18ZM23 25L28 26L29 30L24 29ZM41 25L36 26L35 30L40 29ZM28 38H36L32 42Z',
  'Chuồng cừu': 'M16 22Q7 13 19 11Q25 1 32 7Q44 1 46 12Q57 14 48 22Q62 23 59 36L47 33Q42 55 32 55Q22 55 17 33L5 36Q2 23 16 22ZM20 21Q26 28 32 23Q38 28 44 21Q37 24 32 19Q27 24 20 21ZM23 33a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M37 33a2 2 0 1 0 4 0a2 2 0 1 0 -4 0M28 43H36L32 47Z',
  'Chuồng bò': 'M15 21Q7 15 13 5L22 14Q32 11 42 14L51 5Q57 15 49 21H61Q60 33 49 32L46 41C57 62 7 62 18 41L15 32Q4 33 3 21ZM22 27a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M37 27a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0M20 41Q32 35 44 41Q32 29 20 41ZM24 45h4v5h-4ZM36 45h4v5h-4Z',
}
const labels = Object.keys(cuts)
const blank = 15

function engrave(c: CanvasRenderingContext2D, caption: string, icon: Path2D, roadside: boolean) {
  // Bound the ink itself, including Vietnamese and Thai ascenders. Split long
  // translations before fitting so multi-word labels don't become hairlines.
  const metrics = c.measureText(caption)
  const split = caption.indexOf(' ', Math.floor(caption.length * .3))
  const lines = metrics.width > 510 && split > 0
    ? [caption.slice(0, split), caption.slice(split+1)] : [caption]
  const size = lines.length === 1 ? 56 : 35
  c.textAlign = 'center'
  c.lineJoin = c.lineCap = 'round'
  for (const [i, line] of lines.entries()) {
    const m = c.measureText(line)
    const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
    const scale = Math.min(size / 70, size / h)
    c.save()
    c.translate(roadside ? 320 : 311, 64 + (i - (lines.length-1)/2)*39)
    c.scale(Math.min(scale, (roadside ? 244 : 260)/m.width), scale)
    const y = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent)/2
    c.lineWidth = 3
    c.strokeStyle = '#502311'
    c.strokeText(line, -1, y+1.6)
    c.fillStyle = '#ffe7b1'
    c.fillText(line, 0, y)
    c.restore()
  }
  c.save()
  c.translate(79, 30)
  c.scale(roadside ? 1.74 : 1.45, 1.14)
  c.fillStyle = '#502311'
  c.fill(icon, 'evenodd')
  c.translate(.8, -1.7)
  c.fillStyle = '#ffe4a5'
  c.fill(icon, 'evenodd')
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
          engrave(c, captions[i]!, new Path2D(cuts[labels[i]!]!), i < 3)
          // Domed iron studs with a warm countersunk rim, baked at atlas scale.
          for (const x of [44,468]) {
            c.save()
            c.translate(x,64)
            c.scale(i < 3 ? 1.25 : 1.06, 1)
            const metal = c.createRadialGradient(-3,-4,.3,0,0,12)
            metal.addColorStop(0,'#fff6ea')
            metal.addColorStop(.19,'#c1bbb3')
            metal.addColorStop(.53,'#655853')
            metal.addColorStop(.69,'#393735')
            metal.addColorStop(.78,'#897262')
            metal.addColorStop(.85,'#2b1a14')
            metal.addColorStop(1,'#67341e')
            c.fillStyle = metal
            c.beginPath()
            c.arc(0,0,12,0,2*Math.PI)
            c.fill()
            c.restore()
          }
        } else {
          // Reserve the upper strip of the unlettered cell for the freshly cut rim.
          const rim = c.createLinearGradient(0,0,0,28)
          rim.addColorStop(0,'#ffcf79')
          rim.addColorStop(.42,'#f39b54cf')
          rim.addColorStop(.94,'#b3623000')
          c.fillStyle = rim
          c.fillRect(0,0,512,28)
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

// The three freestanding signs retain two gently undulating live edges.
// Smaller labels mounted on buildings and bins use a shorter round-over.
const liveEdge = [
  [0,61],[3,37],[13,21],[29,10],[58,3],[94,0],[128,2],[176,10],[205,12],
  [244,6],[267,4],[294,6],[349,15],[371,14],[407,9],[440,8],[466,12],
  [491,22],[505,37],[512,57],[510,81],[501,101],[485,112],[459,119],
  [434,121],[375,115],[344,114],[304,121],[263,128],[227,127],[175,120],
  [151,119],[100,123],[61,122],[30,116],[12,104],[3,88],
] as const
const mounted = [
  [0,64],[4,36],[16,17],[33,6],[59,2],[453,0],[484,7],[506,29],
  [512,59],[507,95],[486,117],[453,126],[61,128],[31,121],[13,108],[4,89],
] as const

// A single mesh per visibility group (static world, locked door, each pen).
// Face rims taper into the slab. Rear UVs read normally from the other side.
export function signboards(signs: Sign[], maps: { wood: Texture; signs?: MeshStandardMaterial }) {
  const position: number[] = [], uv: number[] = []
  for (const {text,x,y,z,w,h,d,both} of signs) {
    const tile = labels.indexOf(text)
    const outline = both ? liveEdge : mounted
    const bevel = Math.min(h*.034,d*.25)
    function point(i: number, layer: number, part: 'face' | 'rim' | 'side' | 'end' = 'face') {
      const [tx,ty] = i < 0 ? [256,64] as const : outline[i%outline.length]!
      const rear = layer > 1
      const edge = layer === 1 || layer === 2
      const inset = edge ? 0 : bevel*2
      position.push(x+(tx/512-.5)*(w-inset), y+(.5-ty/128)*(h-inset),
        z+(rear ? 1 : -1)*(d/2-(edge ? bevel : 0)))
      const cell = part === 'face' && (!rear || both) && tile >= 0 ? tile : blank
      // Unwrap the thickness across the lower part of the clear tile. Turn
      // the grain at each end so nearly vertical segments still span the image.
      const u = part === 'end' ? 192+ty : rear && part === 'face' ? tx : 512-tx
      const v = part === 'rim' ? (edge ? 22 : 6) :
        part !== 'face' ? (layer === 1 ? 36 : 116) :
        cell === blank ? 30+ty*.72 : 5+ty*118/128
      uv.push((cell%2*512+5+u*502/512)/1024, 1-(Math.floor(cell/2)*128+v)/1024)
    }
    for (let i=0; i<outline.length; i++) {
      point(-1,0); point(i,0); point(i+1,0)
      point(-1,3); point(i+1,3); point(i,3)
      const a = outline[i]!, b = outline[(i+1)%outline.length]!
      const end = Math.abs(a[0]-b[0]) < Math.abs(a[1]-b[1])
      for (let j=0; j<3; j++) {
        const part = j !== 1 ? 'rim' : end ? 'end' : 'side'
        point(i,j,part); point(i,j+1,part); point(i+1,j+1,part)
        point(i,j,part); point(i+1,j+1,part); point(i+1,j,part)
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
