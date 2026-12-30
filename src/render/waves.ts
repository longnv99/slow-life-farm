import { BufferAttribute, BufferGeometry, MathUtils, Vector2, Vector4 } from 'three'
import { bank, land } from '../world/layout'
import type { Atmosphere } from '../world/atmosphere'
import type { Graphics } from './graphics'

// Short, fetch-limited waves. Wavelength (m), heading relative to the wind,
// amplitude (m), phase offset. Even in phase they fit the mirror's ±20 cm pad.
const spectrum = ([
  [3.65, .09, .066, 0],
  [2.48, -.43, .043, 2.7],
  [1.91, .63, .029, 1.2],
  [5.87, -.61, .024, 4.9],
] as const).map(([length, angle, amplitude, offset]) => {
  const k = 2*Math.PI/length
  return { x:k*Math.cos(angle), z:k*Math.sin(angle), speed:Math.sqrt(9.81*k),
    amplitude, offset }
})

// Both grids are anchored at the lake centre. Odd rows and columns of
// the fine mesh start on the next coarse line away from the centre.
function grid(step: number, fine: boolean) {
  const half = Math.ceil(27/step), n = half*2+1
  const xyz = new Float32Array(n*n*3)
  const stride = fine ? 2 : 1
  const shore = new Float32Array(n*n*stride)
  const indices = []
  for (let row=0;row<n;row++) for (let col=0;col<n;col++) {
    const i = row*n+col
    const x = (col-half)*step, z = (row-half)*step+land.lakeZ
    xyz[i*3] = x
    xyz[i*3+2] = z
    const depth = -bank(x,z)-land.level
    shore[i*stride] = depth
    if (fine) {
      const dx = (col-half)%2*step, dz = (row-half)%2*step
      shore[i*stride+1] = dx || dz ? -bank(x+dx,z+dz)-land.level : depth
    }
    if (row && col && shore[i*stride]! > -2*step) {
      const a = i-n-1
      indices.push(a,i-1,a+1,i-1,i,a+1)
    }
  }
  const mesh = new BufferGeometry()
  mesh.setAttribute('position',new BufferAttribute(xyz,3))
  mesh.setAttribute('shore',new BufferAttribute(shore,stride))
  mesh.setIndex(indices)
  mesh.computeBoundingSphere()
  return { mesh, shore, stride, half, n, step }
}

// Inverse of the vertex shader's shift. Each pair of cells still spans
// two steps. Only the split between them moves during a detail change.
function coordinate(value:number, collapse:number) {
  if (!collapse) return value
  const start = 2*Math.floor(value/2)
  const split = 1+(start<0 ? -collapse : collapse)
  const t = value-start
  return start+(t<split ? t/split : 1+(t-split)/(2-split))
}

export function lakeWaves(level: Graphics['level']) {
  const step = { low:.64, medium:.4, high:.28 }[level]
  const trains = spectrum.map(() => new Vector4(0,0,0,0))
  const direction = new Vector2(), subdivision = new Vector2(step,0)
  let coarse: ReturnType<typeof grid> | undefined
  let fine: ReturnType<typeof grid> | undefined
  let surface: ReturnType<typeof grid> | undefined
  let strength = 0

  function update(sky: Atmosphere, time: number, steady: boolean) {
    const { windX, windZ, windMps } = sky.value
    const speed = Math.hypot(windX,windZ)
    // Only the displayed energy matters, including during wind reversals.
    // Keep the radial fan below 6 mm of peak lift, then ease into the swell.
    const energy = steady ? 0 : MathUtils.smoothstep(windMps,5,20)*MathUtils.smoothstep(speed,.2,.85)
    strength = energy*MathUtils.smoothstep(energy,.036,.11)
    direction.set(windX,windZ).normalize().multiplyScalar(strength)
    subdivision.y = 0
    if (!strength) {
      surface = undefined
      trains[0]!.w = 0
      return
    }
    // Double the spacing until the wave envelope exceeds ~5.5 cm. Ease
    // the extra vertices apart in one draw, keeping time and phases intact.
    const detail = MathUtils.smoothstep(strength,.34,.55)
    if (detail < .0001) {
      surface = coarse ??= grid(2*step,false)
    } else {
      surface = fine ??= grid(step,true)
      subdivision.y = 1-detail
    }
    for (let i=0;i<trains.length;i++) {
      const w = spectrum[i]!
      trains[i]!.set((w.x*windX-w.z*windZ)/speed,(w.z*windX+w.x*windZ)/speed,
        w.offset-(time*w.speed)%(2*Math.PI),w.amplitude*strength)
    }
  }

  function vertex(col:number,row:number) {
    const { n, half, step, shore, stride } = surface!
    const index = (row*n+col)*stride, collapse = subdivision.y
    let depth = shore[index]!
    if (collapse) depth += collapse*(shore[index+1]!-depth)
    if (depth<=.18) return 0
    const x = (col-half+(col-half)%2*collapse)*step
    const z = (row-half+(row-half)%2*collapse)*step
    let lift = 0
    for (let i=0;i<trains.length;i++) {
      const t = trains[i]!
      lift += t.w*Math.sin(x*t.x+z*t.y+t.z)
    }
    return lift*MathUtils.smoothstep(depth,.18,2.4)
  }

  // Sample the actual triangle under a drop or float, including on Low.
  // Sampling the continuous sine here would leave rings hovering over troughs.
  function height(x:number,z:number, gradient?:Vector2) {
    gradient?.set(0,0)
    if (!surface) return 0
    const { step, half, n } = surface
    const collapse = subdivision.y
    const u = coordinate(x/step,collapse)+half
    const v = coordinate((z-land.lakeZ)/step,collapse)+half
    if (u<0 || v<0 || u>=n-1 || v>=n-1) return 0
    let col = Math.floor(u), row = Math.floor(v), sign = 1
    if ((u-col)+(v-row)>1) { col++; row++; sign=-1 }
    const h = vertex(col,row)
    const dx = (vertex(col+sign,row)-h)*sign, dz = (vertex(col,row+sign)-h)*sign
    if (gradient) {
      const sx = 1+sign*collapse*((col+sign-half)%2-(col-half)%2)
      const sz = 1+sign*collapse*((row+sign-half)%2-(row-half)%2)
      gradient.set(dx/(step*sx),dz/(step*sz))
    }
    return h+dx*(u-col)+dz*(v-row)
  }

  return { trains, direction, subdivision, update, height, get strength() { return strength },
    get geometry() { return surface?.mesh },
    dispose() { coarse?.mesh.dispose(); fine?.mesh.dispose() } }
}

export type LakeWaves = ReturnType<typeof lakeWaves>
