import { MathUtils, Object3D } from 'three'
import type { FishSpecimen } from '../../fishing/catalog'
import { fullness } from './shoal'

const { min, max, sin, cos, abs, PI, sqrt } = Math
const { clamp } = MathUtils
function band(id: number) {
  if ([1,2,4,12,14].includes(id)) return 1
  if ([6,21,25].includes(id)) return -1
  return 0
}

// Each fish has a cruising lane in the open water in front of the roots.
// The arc widens on the long side and slows into a three-dimensional turn.
// Replanning after a transfer keeps existing bodies in place.
export function lanes(fish: FishSpecimen[], actual: boolean, previous: Swimmer[]) {
  const result: Swimmer[] = []
  for (const layer of [-1,0,1]) {
    const members = fish.filter(f=>band(f.speciesId)===layer)
    const n = members.length
    const rows = n>14 ? 4 : n>6 ? 3 : n>2 ? 2 : 1
    for (const [j, f] of members.entries()) {
      const row = j%rows
      const columns = Math.ceil((n-row)/rows)
      const x = ((Math.floor(j/rows)+.5)/columns-.5)*.74
      const y = (layer>0 ? 1.162 : layer<0 ? .942 : 1.06) +
        (row-(rows-1)/2)*(layer ? .029 : .052)
      const old = previous.find(s=>s.fish.uid===f.uid)
      const size = f.cm*.01*(actual ? 1 : clamp((30/f.cm)**.33,1,2.15))
      const shape = fullness(f.speciesId,f.cm,f.grams)
      const body = old?.body ?? new Object3D()
      body.scale.set(size,size*shape,size*shape)
      const half = size*shape*(f.speciesId===18 ? .71 : f.speciesId===24 ? .43 :
        [10,15,17].includes(f.speciesId) ? .36 : .24)
      const phase = j*2.399+f.speciesId*.61
      const rate = layer<0 ? .25 : [2,14,20].includes(f.speciesId) ? .57 : size>.1 ? .29 : .425
      result.push({fish:f, body, half, x, y, layer, phase, size, rate,
        arc:n>5 ? .38*sin(phase)+.33*row : phase,
        time:old?.time ?? 0, placed:!!old, tx:0, ty:0, tz:0, yaw:0, reach:0, radius:0})
    }
  }
  return result
}
type Swimmer = {
  fish: FishSpecimen
  body: Object3D
  placed: boolean
  half: number
  layer: number
  phase: number
  size: number
  rate: number
  arc: number
  time: number
  x: number
  y: number
  tx: number
  ty: number
  tz: number
  yaw: number
  reach: number
  radius: number
}

function guide(s: Swimmer, dt: number, curious: number) {
  s.time+=dt
  const t=s.time, p=s.phase
  const angle=s.arc+t*s.rate+.08*sin(.73*t+p)
  const turn=sin(angle), glide=cos(angle)
  const edge=.485-.47*s.size
  // Broad-bodied fish must finish their turn inside the central clearing.
  const amplitude=min(.38,edge-abs(s.x))*(1-.56*clamp((s.size-.125)/.155,0,1))
  s.tx=s.x+amplitude*turn+curious*(-.28-s.x)*.32
  s.ty=s.y+.018*sin(t*.63+p)+.012*sin(t*.84+p*.47)
  const forward=.15+.026*sin(.49*t+p)
  const z=s.layer===1 ? .081 : s.layer<0 ? .177 : forward
  s.yaw=Math.atan2(-.224*turn,-glide)
  // Keep the whole swept volume between the roots, the surface and
  // the front pane, even for a 30 cm Koi at right angles to the glass.
  s.reach=s.size*(.12+.4*abs(cos(s.yaw)))
  s.radius=s.size*(.14+.39*abs(sin(s.yaw)))
  s.tz=z+.021*glide
}

function separate(a: Swimmer,b: Swimmer) {
  const x=a.reach+b.reach+.012, y=a.half+b.half+.008, z=a.radius+b.radius+.004
  const dx=(a.tx-b.tx)/x, dy=(a.ty-b.ty)/y, dz=(a.tz-b.tz)/z
  const r2=dx*dx+dy*dy+dz*dz
  if (r2>=1) return
  const push=.505*(1-sqrt(r2))/max(.001,sqrt(r2))
  a.tx+=x*push*dx
  b.tx-=x*push*dx
  a.ty+=y*push*dy
  b.ty-=y*push*dy
  a.tz+=z*push*dz
  b.tz-=z*push*dz
}

function constrain(s: Swimmer) {
  const front=.218-s.radius
  const closeToRoot=abs(s.tx)>.11
  const root=closeToRoot ? s.ty-s.half<1.02 ? .145 : s.ty-s.half<1.146 ? .078 : .015 : -.044
  s.tz=clamp(s.tz,min(front,root+s.radius),front)
  // Reserve the deep water in the middle for broad turns.
  const edge=front<root+s.radius ? max(.11,.41-2.2*s.radius) : .525-s.reach
  s.tx=clamp(s.tx,-edge,edge)
  s.ty=clamp(s.ty,.874+s.half,1.226-s.half)
}

export function swim(group:Swimmer[], dt:number, curious:number) {
  for (const s of group) guide(s,dt,curious)
  for (let pass=0;pass<3;pass++) {
    for (let i=0;i<group.length;i++) {
      const a=group[i]!
      for (let j=i+1;j<group.length;j++) separate(a,group[j]!)
      constrain(a)
    }
  }
  for (const s of group) {
    const {body, time, phase} = s
    const p=body.position
    const dx=s.tx-p.x, dy=s.ty-p.y, dz=s.tz-p.z
    const gain = s.placed && dt>0 ? min(1-Math.exp(-10*dt),dt*.22/max(.001,Math.hypot(dx,dy,dz))) : 1
    p.x+=dx*gain
    p.y+=dy*gain
    p.z+=dz*gain
    const turn=MathUtils.euclideanModulo(s.yaw-body.rotation.y+PI,PI*2)-PI
    const heading=s.placed && dt>0 ? body.rotation.y+clamp(turn,-2.9*dt,2.9*dt) : s.yaw
    // Keep the nose and tail clear during the smoothed part of the turn.
    p.z=min(p.z,.218-s.size*(.14+.39*abs(sin(heading))))
    body.rotation.set(.08*sin(phase+time*1.3),heading,.062*cos(time*.63+phase),'YXZ')
    body.updateMatrix()
    s.placed=true
  }
}
