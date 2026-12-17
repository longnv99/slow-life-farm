import { bank, bodies, generator, lakeside, paths, trail } from '../world/layout'

// The same selection removes only these stones from the old instance batch.
export const nearPier = (x: number, z: number) => Math.abs(x) < 8 && z > -18 && z < -7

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

// A unique local mask, 16 texels/m. R = packed earth, G = contact light.
// Stroke the actual layout, including every crossing that touches this tile.
export function paintVerge(canvas: HTMLCanvasElement, rocks: Rock[]) {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.scale(16, 16)
  ctx.translate(9, 19)
  ctx.fillStyle = '#00ff00'
  ctx.fillRect(-9, -19, 32, 24)
  ctx.lineJoin = ctx.lineCap = 'round'
  ctx.globalCompositeOperation = 'lighten'
  for (const line of [...paths, trail]) {
    ctx.beginPath()
    for (const [x,z] of line) ctx.lineTo(x,z)
    for (let i = 1; i <= 18; i++) {
      ctx.lineWidth = 3.34 - i * .14
      ctx.strokeStyle = `rgb(${i * 14},255,0)`
      ctx.stroke()
    }
  }
  ctx.globalCompositeOperation = 'multiply'
  for (const { kind, x, z, w, d } of bodies) {
    if (x < -9 || x > 23 || z < -19 || z > 5 || kind === 'stone' || kind === 'rope') continue
    for (let i = 1; i <= 6; i++) {
      const pad = i * .044
      ctx.fillStyle = '#ff00ff1f'
      ctx.fillRect(x-w/2-pad,z-d/2-pad,w+2*pad,d+2*pad)
    }
  }
  function contact(x: number, z: number, r: number) {
    const shade = ctx.createRadialGradient(x,z,0,x,z,r)
    shade.addColorStop(0,'#ff00ffe0')
    shade.addColorStop(.5,'#ff00ff79')
    shade.addColorStop(1,'#ff00ff00')
    ctx.fillStyle = shade
    ctx.fillRect(x-r,z-r,2*r,2*r)
  }
  for (const {x,z,w} of rocks) {
    ctx.globalAlpha = w < .15 ? .43 : .94
    contact(x,z,w*.72+.025)
  }
  ctx.globalAlpha = 1
  for (let i=0;i<4;i++) {
    ctx.fillStyle = '#ff00ff2a'
    ctx.fillRect(-1.3,-12.5,2.6,2.02+i*.035)
  }
  for (const s of [-1,1]) {
    for (let i=0;i<5;i++) contact(s*(2.55+i*.86),-2.44,1.23)
    for (let i=0;i<4;i++) contact(s*(2.28+i*.84),-7.6,1.16)
  }
}

// Keep the original R bump outside the sample. Fill unused channels with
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
