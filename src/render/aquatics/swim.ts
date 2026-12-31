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
      const phase = old?.phase ?? j*2.399+f.speciesId*.61
      const rate = layer<0 ? .25 : [2,14,20].includes(f.speciesId) ? .57 : size>.1 ? .29 : .425
      result.push({fish:f, body, half, x, y, layer, phase, size, rate,
        // Stagger neighbouring lanes around the turn so a large school
        // doesn't sweep into the same corner at once.
        arc:old?.arc ?? (n>5 ? .38*sin(phase)+2*PI*row/rows : phase),
        time:old?.time ?? 0, placed:old?.placed ?? false, tx:0, ty:0, tz:0, yaw:0, reach:0, radius:0})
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
  const target=Math.atan2(-.224*turn,-glide)
  const heading=s.body.rotation.y
  const delta=MathUtils.euclideanModulo(target-heading+PI,PI*2)-PI
  s.yaw=s.placed ? heading+clamp(delta,-2.9*dt,2.9*dt) : target
  // Keep the whole swept volume between the roots, the surface and
  // the front pane, even for a 30 cm Koi at right angles to the glass.
  s.reach=s.size*(.12+.4*abs(cos(s.yaw)))
  s.radius=s.size*(.14+.39*abs(sin(s.yaw)))
  s.tz=z+.021*glide
  constrain(s, false)
  if (s.placed) {
    const p=s.body.position
    const dx=s.tx-p.x, dy=s.ty-p.y, dz=s.tz-p.z
    const gain=min(1-Math.exp(-10*dt),dt*.22/max(.001,Math.hypot(dx,dy,dz)))
    s.tx=p.x+dx*gain
    s.ty=p.y+dy*gain
    s.tz=p.z+dz*gain
  }
}

function separate(a: Swimmer,b: Swimmer,paused:boolean) {
  const x=a.reach+b.reach+.012, y=a.half+b.half+.008, z=a.radius+b.radius+.004
  if (abs(a.tx-b.tx)>=x || abs(a.ty-b.ty)>=y || abs(a.tz-b.tz)>=z) return
  const dx=(a.tx-b.tx)/x, dy=(a.ty-b.ty)/y, dz=(a.tz-b.tz)/z
  const r2=dx*dx+dy*dy+dz*dz
  if (r2>=1) return
  const distance=sqrt(r2)
  const share=paused && a.placed ? 0 : paused && b.placed ? 1 : .5
  // Restocking a vacated slot while paused can give two fish identical
  // starts. In that case send the newcomer towards the centre.
  const push=distance<.001 ? 0 : 1/distance-1
  let mx=x*push*dx
  if (!push) {
    const inward=a.tx>0 ? -x : x
    mx=share ? inward : -inward
  }
  const my=y*push*dy, mz=z*push*dz
  a.tx+=mx*share
  b.tx-=mx*(1-share)
  a.ty+=my*share
  b.ty-=my*(1-share)
  a.tz+=mz*share
  b.tz-=mz*(1-share)
}

function constrain(s: Swimmer, moving:boolean) {
  const front=.218-s.radius
  const closeToRoot=abs(s.tx)>.11
  const root=closeToRoot ? s.ty-s.half<1.02 ? .145 : s.ty-s.half<1.146 ? .078 : .015 : -.044
  // Enter shallower water progressively; don't snap to a step in the roots.
  const back=moving ? min(s.body.position.z,root+s.radius) : root+s.radius
  s.tz=clamp(s.tz,min(front,back),front)
  // Reserve the deep water in the middle for broad turns.
  const edge=!moving && front<root+s.radius ? max(.11,.41-2.2*s.radius) : .525-s.reach
  s.tx=clamp(s.tx,-edge,edge)
  s.ty=clamp(s.ty,.874+s.half,1.226-s.half)
}

export function swim(group:Swimmer[], dt:number, curious:number) {
  const paused=dt===0
  for (const s of group) guide(s,dt,curious)
  // Resolve the poses that will be drawn. Separating only distant lane
  // targets lets neighbours pass through one another on the way there.
  for (let pass=0;pass<3;pass++) {
    for (let i=0;i<group.length;i++) {
      const a=group[i]!
      for (let j=i+1;j<group.length;j++) {
        const b=group[j]!
        if (!paused || !a.placed || !b.placed) separate(a,b,paused)
      }
      if (!paused || !a.placed) constrain(a,a.placed)
    }
  }
  for (const s of group) {
    const {body, time, phase} = s
    body.position.set(s.tx,s.ty,s.tz)
    body.rotation.set(.08*sin(phase+time*1.3),s.yaw,.062*cos(time*.63+phase),'YXZ')
    body.updateMatrix()
    s.placed=true
  }
}
