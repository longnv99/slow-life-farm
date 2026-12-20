import { bank, bodies, buildings, generator, lakeside, paths, trail } from '../world/layout'
import { pond } from '../world/ground'

// Frame the steps and leave an opening in the bank from H05/H06.
// The plant positions and baked contact shadows use the same footprint.
export const borders = [
  [[-1.88,-2.71,.46],[-2.49,-3.22,.57],[-3.16,-2.68,.8],[-4.64,-2.51,.92],[-5.34,-3.12,.63],
    [-2.15,-6.83,.38],[-2.94,-7.2,.54],[-5.16,-6.91,.89]],
  [[1.57,-2.6,.45],[2.42,-2.56,.74],[3.02,-3.12,.52],[4.87,-2.79,.82],[5.63,-2.44,.88],
    [2.48,-7.19,.46],[3.14,-6.77,.63],[5.67,-7.48,.86]],
] as const

// Retain the prototype's random sequence for the rocks nearest the pier.
const nearPier = (x: number, z: number) => Math.abs(x) < 8 && z > -18 && z < -7

type Rock = { x: number; z: number; w: number; d: number; h: number; y: number }

// All sizes in metres. Keep the trail clear and the fine gravel nearly flush.
export function stones() {
  const random = generator(917)
  const rocks: Rock[] = bodies.filter(b => b.kind === 'stone' && nearPier(b.x, b.z))
    .map(({ x, z, w, d, h }) => ({ x, z, w, d, h, y: 0 }))
  function scatter(x: number, z: number, size: number, shore: boolean) {
    const w = size * (.38 + random() * .62)
    const y = Math.min(0, bank(x, z))
    if ((shore && Math.abs(x) < 1.5) || y < -.55) return
    rocks.push({ x, z, w, d: w * (.5 + random() * .45), h: w * (shore ? .37 : .14), y })
  }
  for (let i = 0; i < 46; i++) {
    const a = (random() - .5) * .57
    const offset = random() * 1.13 - .39
    for (let j = 0; j < 6; j++) {
      const [x, z] = lakeside(a + random() * .018, offset + random() * .34)
      scatter(x, z, j ? .16 : .36, true)
    }
  }
  // Clusters along both worn verges. Avoid regular spacings at the crossings.
  for (let i = 0; i < 76; i++) {
    const side = (random() < .5 ? 1 : -1) * (.64 + .52 * random())
    const main = i < 32
    const x = main ? side : random() * 20 - 2
    const z = main ? -2.5 - random() * 7.8 : -5 + Math.max(0, x - 12) / 13 + side
    for (let j = 0; j < 4; j++) {
      scatter(x + random() * .36 - .18, z + random() * .35 - .18, j ? .066 : .135, false)
    }
  }
  for (let i = 0; i < 38; i++) scatter(10 + random()*8.5, -2.87 - random()*.4, .072, false)
  // Preserve the approved pier's seeded geometry. The other coves share
  // its silhouettes, with sparser clusters tucked into the waterline.
  for (const {kind,x,z,w,d,h} of bodies) {
    if (kind === 'stone' && !nearPier(x,z)) rocks.push({x,z,w,d,h,y:0})
  }
  for (let i=0;i<88;i++) {
    const a = .31 + random() * (Math.PI*2 - .62)
    const offset = random()*.95-.35
    for (let j=0;j<3;j++) {
      const [x,z] = lakeside(a+random()*.022, offset+random()*.33)
      scatter(x,z,j ? .14 : .245,true)
    }
  }
  return rocks
}

const boulder = [[.46,-.64], [.53,.19], [.42,.68], [.26,.86]] as const
const pebble = [[.52,-.20],[.39,.63]] as const

// Eroded rings share normals across facets. The bottom ring is buried, even
// on the sloping waterline. No new collider or independent draw submission.
export function addStones(rocks: Rock[], positions: number[], uv: number[], surface: number[], indices: number[]) {
  const random = generator(3901)
  for (const { x, z, w, d, h, y } of rocks) {
    const base = positions.length / 3
    const sides = w > .25 ? 10 : 5
    const tint = .55 + random() * .88
    const turn = random() * Math.PI
    const lean = random() * .24 - .12
    const rings = sides === 10 ? boulder : pebble
    for (let i = 0; i < sides; i++) {
      const angle = 2 * Math.PI * (i + random() * .4) / sides
      const r = .84 + random() * .24
      const u = r * Math.cos(angle), v = r * Math.sin(angle)
      const dx = w * u * Math.cos(turn) - d * v * Math.sin(turn)
      const dz = d * v * Math.cos(turn) + w * u * Math.sin(turn)
      for (let j = 0; j < rings.length; j++) {
        const [scale, level] = rings[j]!
        const s = scale * (.91 + random() * .16)
        const px = x + s * dx, pz = z + s * dz
        const py = y + h * (level + lean * u + random() * .08)
        positions.push(px, py, pz)
        // Unwrap from the crown outwards, keeping the UV rings concentric.
        const radius = .29 + .21 * (rings.length - j - 1)
        uv.push(.5 + (x + radius * dx) / 200, .5 - (z + radius * dz) / 200)
        surface.push(bank(px, pz), tint, level)
        const k = base + i * rings.length + j
        const next = base + ((i + 1) % sides) * rings.length + j
        if (j) indices.push(k - 1, k, next - 1, next - 1, k, next)
        else indices.push(k + rings.length - 1, base + sides * rings.length, next + rings.length - 1)
      }
    }
    positions.push(x, y + h * .94, z)
    uv.push(.5 + x / 200, .5 - z / 200)
    surface.push(bank(x, z), tint, 1)
  }
}

// One linear mask across the playable field. Keep a margin outside the fence
// so edge texels on the hills never stretch a path or a tree shadow.
export const fieldSpan = 160
export function paintVerge(canvas: HTMLCanvasElement, rocks: Rock[], roots: number[] = []) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  const half = fieldSpan / 2
  const scale = canvas.width / fieldSpan
  ctx.setTransform(scale, 0, 0, scale, canvas.width / 2, canvas.height / 2)
  ctx.fillStyle = '#00ff00'
  ctx.fillRect(-half, -half, fieldSpan, fieldSpan)

  // R: compacted soil. Stroke all branches together, widest first, so a
  // shoulder never paints over the centre of a crossing.
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.beginPath()
  for (const line of [...paths, trail]) {
    ctx.moveTo(...line[0]!)
    for (let i = 1; i < line.length; i++) ctx.lineTo(...line[i]!)
  }
  for (let i = 1; i <= 12; i++) {
    ctx.lineWidth = 3.34 - i * .21
    ctx.strokeStyle = `rgb(${i * 21},255,0)`
    ctx.stroke()
  }
  const glass = buildings.find(b => b.id === 'glass')!
  ctx.fillStyle = '#ffff00'
  ctx.fillRect(glass.x-glass.w/2, glass.z-glass.d/2, glass.w, glass.d)

  function patch(x: number, z: number, r: number, color: string) {
    const fade = ctx.createRadialGradient(x,z,0,x,z,r)
    fade.addColorStop(0,color)
    fade.addColorStop(1,color+'00')
    ctx.fillStyle = fade
    ctx.fillRect(x-r,z-r,2*r,2*r)
  }
  // B: loose organic cover. Overlapping pine duff, worn feeding areas
  // and tilled margins break up the meadow at a different scale than grain.
  ctx.globalCompositeOperation = 'lighter'
  for (const b of bodies) {
    if (b.kind === 'pine') patch(b.x,b.z,b.h*.31,'#0000bc')
    if (b.kind === 'trough') patch(b.x,b.z,b.w+1.2,'#0000eb')
    if (b.kind === 'plot') patch(b.x,b.z,b.w,'#000089')
  }
  patch(25,7,4.9,'#000096')
  patch(pond.x,pond.z,pond.rx+1.1,'#0000ce')
  const random = generator(710)
  for (let i=0;i<310;i++) {
    patch(random()*138-69,random()*138-69,1.2+random()*6,'#000040')
  }

  // G: contact light, independent of the sun shadow and movable objects.
  ctx.globalCompositeOperation = 'multiply'
  for (const { id, kind, x, z, w, d, base } of bodies) {
    if (kind === 'stone' || kind === 'rope' || base) continue
    if (kind === 'pine') {
      patch(x,z,w*3.6,'#ff00ff')
      patch(x,z,w*1.18,'#ff00ff')
      continue
    }
    // Match the foot positions of the boards in structures.ts, even on the rug.
    if (kind === 'table' || kind === 'counter' || kind === 'bench' || kind === 'stall') {
      const dx = w/2 - (id === 'cabinet' ? .064 : .1)
      const dz = d/2 - .1
      for (const side of [-1,1]) for (const end of [-1,1])
        patch(x+side*dx,z+end*dz,.273,'#ff00ff')
    }
    // Two scales: tight at the foot, broad and faint under the eave.
    if (kind === 'wall' || kind === 'post' || kind === 'lamp') {
      patch(x,z,.56,'#ff00ff')
      ctx.fillStyle = '#ff00ff20'
      ctx.fillRect(x-w/2-.42,z-d/2-.42,w+.84,d+.84)
    }
    for (let i = 1; i <= 4; i++) {
      const pad = i * i * .023
      ctx.fillStyle = '#ff00ff2e'
      ctx.fillRect(x-w/2-pad,z-d/2-pad,w+2*pad,d+2*pad)
    }
  }
  for (const {x,z,w} of rocks) {
    ctx.globalAlpha = w < .15 ? .43 : .94
    patch(x,z,w*.72+.025,'#ff00ff')
  }
  ctx.globalAlpha = 1
  for (let i=0;i<4;i++) {
    ctx.fillStyle = '#ff00ff2a'
    ctx.fillRect(-1.3,-12.5,2.6,2.02+i*.035)
  }
  for (const border of borders) for(const [x,z,size] of border)
    patch(x,z,.27+size*1.12,'#ff00ff')
  for (const { kind,x,z } of bodies) {
    if (kind==='post' || kind==='planter') patch(x,z,kind==='post' ? .46 : .72,'#ff00ff')
  }

  // Multiply only G once on the CPU. A canvas composite for each of the
  // thousands of small roots is expensive even before the first upload.
  if (!roots.length) return
  const size = canvas.width
  const image = ctx.getImageData(0, 0, size, size)
  const pixels = image.data
  for (let i = 0; i < roots.length; i += 3) {
    const x = (roots[i]!+half)*scale - .5, z = (roots[i+1]!+half)*scale - .5
    const radius = roots[i+2]! * scale
    for (let v = Math.ceil(z-radius); v <= z+radius; v++) {
      for (let u = Math.ceil(x-radius); u <= x+radius; u++) {
        const r2 = (x-u)**2 + (z-v)**2
        if (r2 >= radius*radius) continue
        const green = (v*size+u)*4+1
        pixels[green] = pixels[green]! * (.425+.575*Math.sqrt(r2)/radius)
      }
    }
  }
  ctx.putImageData(image,0,0)
}

// Keep the approved R bump. Fill unused channels with
// periodic value noise, fine grass fibres and embedded gravel, respectively.
export function packGrain(canvas: HTMLCanvasElement) {
  const random = generator(317)
  const size = canvas.width
  const pixels = canvas.getContext('2d')!.getImageData(0,0,size,size).data
  const mask = size - 1
  const offset = (x: number, y: number) => ((y & mask) * size + (x & mask)) * 4
  for (let p=0;p<pixels.length;p+=4) {
    pixels[p+1] = pixels[p+2] = pixels[p+3] = 128
  }
  for (const step of [64,32,16,8,4,2,1]) {
    const count = size / step
    const grid = Float32Array.from({length:count*count},()=> (random()-.5)*39*step**.23)
    const at = (x: number, y: number) => grid[(y%count)*count+x%count]!
    for (let y=0;y<count;y++) for (let x=0;x<count;x++) {
      const a = at(x,y), b = at(x+1,y), c = at(x,y+1), d = at(x+1,y+1)
      for (let j=0;j<step;j++) {
        const t = j/step, left = a+(c-a)*t, right = b+(d-b)*t
        let p = offset(x*step,y*step+j)+1
        for (let i=0;i<step;i++,p+=4) pixels[p] = pixels[p]! + left+(right-left)*i/step
      }
    }
  }
  // Stamps wrap at tile boundaries, including the recessed rim of each chip.
  for (let i=0;i<19000;i++) {
    const x = random()*size, y = random()*size, a = random()*Math.PI
    const u = Math.cos(a), v = Math.sin(a)
    const gravel = i<2400
    const l = gravel ? 1.2+random()**3*3.7 : 2+random()*6
    const w = gravel ? l*(.37+random()*.48) : .65+random()*.52
    const tint = random()
    for (let j=-Math.ceil(l);j<=l;j++) for (let k=-Math.ceil(l);k<=l;k++) {
      const q = ((j*u+k*v)/l)**2 + ((k*u-j*v)/w)**2
      if (q>1) continue
      const p = offset(Math.floor(x)+j,Math.floor(y)+k)
      if (gravel) pixels[p+3] = q>.68 ? 68 : 178+tint*76-q*42
      else pixels[p+2] = 12+tint*189+59*(1-q)
    }
  }
  return new Uint8Array(pixels.buffer)
}
