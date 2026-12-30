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

// The small radial fan is still used in calm weather. Only allocate this
// regular grid on the first windy day. Bury its rim in the existing bank.
function grid(half: number, step: number) {
  const n = half*2+1
  const xyz = new Float32Array(n*n*3), shore = new Float32Array(n*n)
  const indices = []
  for (let row=0;row<n;row++) for (let col=0;col<n;col++) {
    const i = row*n+col
    const x = (col-half)*step, z = (row-half)*step+land.lakeZ
    xyz[i*3] = x
    xyz[i*3+2] = z
    shore[i] = -bank(x,z)-land.level
    if (row && col && shore[i]! > -2*step) {
      const a = i-n-1
      indices.push(a,i-1,a+1,i-1,i,a+1)
    }
  }
  const mesh = new BufferGeometry()
  mesh.setAttribute('position',new BufferAttribute(xyz,3))
  mesh.setAttribute('shore',new BufferAttribute(shore,1))
  mesh.setIndex(indices)
  mesh.computeBoundingSphere()
  return { mesh, shore }
}

export function lakeWaves(level: Graphics['level']) {
  const step = { low:.64, medium:.4, high:.28 }[level]
  const half = Math.ceil(27/step), n = half*2+1
  const trains = spectrum.map(() => new Vector4(0,0,0,0))
  const direction = new Vector2()
  let surface: ReturnType<typeof grid> | undefined
  let strength = 0

  function update(sky: Atmosphere, time: number, steady: boolean) {
    const { windX, windZ, windMps } = sky.value
    const speed = Math.hypot(windX,windZ)
    // The shared foliage wind saturates early. Use the blended m/s for wave
    // energy, letting the surface settle during a complete wind reversal.
    strength = steady ? 0 : MathUtils.smoothstep(windMps,5,20)*MathUtils.smoothstep(speed,.2,.85)
    direction.set(windX,windZ).normalize().multiplyScalar(strength)
    if (!strength) {
      trains[0]!.w = 0
      return
    }
    surface ??= grid(half,step)
    for (let i=0;i<trains.length;i++) {
      const w = spectrum[i]!
      trains[i]!.set((w.x*windX-w.z*windZ)/speed,(w.z*windX+w.x*windZ)/speed,
        w.offset-(time*w.speed)%(2*Math.PI),w.amplitude*strength)
    }
  }

  function vertex(col:number,row:number) {
    const shore = surface!.shore[row*n+col]!
    if (shore<=.18) return 0
    const x = (col-half)*step, z = (row-half)*step
    let lift = 0
    for (let i=0;i<trains.length;i++) {
      const t = trains[i]!
      lift += t.w*Math.sin(x*t.x+z*t.y+t.z)
    }
    return lift*MathUtils.smoothstep(shore,.18,2.4)
  }

  // Sample the actual triangle under a drop or float, including on Low.
  // Sampling the continuous sine here would leave rings hovering over troughs.
  function height(x:number,z:number, gradient?:Vector2) {
    gradient?.set(0,0)
    if (!strength) return 0
    const u = x/step+half, v = (z-land.lakeZ)/step+half
    if (u<0 || v<0 || u>=n-1 || v>=n-1) return 0
    let col = Math.floor(u), row = Math.floor(v), sign = 1
    if ((u-col)+(v-row)>1) { col++; row++; sign=-1 }
    const h = vertex(col,row)
    const dx = (vertex(col+sign,row)-h)*sign, dz = (vertex(col,row+sign)-h)*sign
    gradient?.set(dx/step,dz/step)
    return h+dx*(u-col)+dz*(v-row)
  }

  return { trains, direction, update, height, get strength() { return strength },
    get geometry() { return strength ? surface?.mesh : undefined },
    dispose() { surface?.mesh.dispose() } }
}

export type LakeWaves = ReturnType<typeof lakeWaves>
