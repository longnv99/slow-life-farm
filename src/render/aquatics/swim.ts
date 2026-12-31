import { MathUtils, Object3D } from 'three'
import type { FishSpecimen } from '../../fishing/catalog'
import { fullness } from './shoal'

const { min, max, sin, cos, abs, PI, sqrt } = Math
const { clamp } = MathUtils
function band(id: number) {
  if ([1,2,4,12,14].includes(id)) return 1
  if ([6,21,25,28].includes(id)) return -1
  return 0
}

// Half-height and half-width in units of model length, by species ID.
// Rounded out from both Blender LODs, including fin flex and body roll.
// Using the envelopes here avoids reading vertex buffers during animation.
const height = [0,
  .34,.23,.31,.28,.35,.36,.26,.32,.30,.43,
  .36,.35,.40,.30,.44,.36,.47,.84,.42,.33,
  .30,.24,.22,.53,.37,.32,.24,.13,.24,.21,
]
const width = [0,
  .18,.18,.20,.16,.21,.25,.17,.24,.31,.36,
  .19,.19,.19,.17,.21,.19,.23,.28,.19,.19,
  .20,.18,.15,.29,.35,.24,.18,.33,.29,.19,
]

// The central turning pocket has 26.2 cm of depth. Even the widest
// rotating model fits within 2 * .58 * 22 cm. Reserve open water in
// crowded schools by limiting their combined side profiles to 0.11 m².
const turnLength = .22
const profileArea = .11
function displayLength(f: FishSpecimen, proportional: boolean) {
  // Rays are measured across the disc. Their mesh is normalized nose to tail.
  const length = f.cm * .01 / (f.speciesId===28 ? .54 : 1)
  if (proportional) return length
  const visible = length * clamp((.3/length)**.33,1,2.15)
  // Retain the existing magnification for tiny fish. Gradually compress
  // larger sizes so different lengths still read differently in the tank.
  if (visible<=.16) return visible
  const extra = visible-.16
  return .16 + .06*extra/(.06+extra)
}

// Each fish has a cruising lane in the open water in front of the roots.
// The arc widens on the long side and slows into a three-dimensional turn.
// Replanning after a transfer keeps existing bodies in place.
export function lanes(fish: FishSpecimen[], actual: boolean, previous: Swimmer[]) {
  const result: Swimmer[] = []
  let longest = turnLength, area = 0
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
      const size = displayLength(f,actual)
      const shape = fullness(f.speciesId,f.cm,f.grams)
      const body = old?.body ?? new Object3D()
      body.scale.set(size,size*shape,f.speciesId===28 ? size : size*shape)
      const half = size*height[f.speciesId]!
      longest = max(longest,size)
      area += 2*half*size
      const phase = old?.phase ?? j*2.399+f.speciesId*.61
      const rate = old?.rate ?? (layer<0 ? .25 : [2,14,20].includes(f.speciesId) ? .57 : size>.1 ? .29 : .425)
      result.push({fish:f, body, half, breadth:size*width[f.speciesId]!, x, y, layer, phase, size, rate,
        // Stagger neighbouring lanes around the turn so a large school
        // doesn't sweep into the same corner at once.
        arc:old?.arc ?? (n>5 ? .38*sin(phase)+2*PI*row/rows : phase),
        time:old?.time ?? 0, placed:old?.placed ?? false, tx:0, ty:0, tz:0, yaw:0, reach:0, radius:0})
    }
  }
  // One shared scale preserves all ratios in proportional mode. Apply
  // it once when the stock or display mode changes, outside the frame loop.
  const fit = min(turnLength/longest, sqrt(profileArea/max(profileArea,area)))
  if (fit<1) for (const s of result) {
    s.body.scale.multiplyScalar(fit)
    s.size*=fit
    s.half*=fit
    s.breadth*=fit
  }
  return result
}
type Swimmer = {
  fish: FishSpecimen
  body: Object3D
  placed: boolean
  half: number
  breadth: number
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
  // Project the fish onto the tank axes during turns, including broad fins.
  const along=abs(cos(s.yaw)), across=abs(sin(s.yaw))
  s.reach=min(.58*s.size,.55*s.size*along+s.breadth*across)
  s.radius=min(.58*s.size,.55*s.size*across+s.breadth*along)
  s.tz=z+.021*glide
  constrain(s, false)
  if (s.placed) {
    const p=s.body.position
    const dx=s.tx-p.x, dy=s.ty-p.y, dz=s.tz-p.z
    const gain=min(1-Math.exp(-10*dt),dt*.22/max(.001,Math.hypot(dx,dy,dz)))
    s.tx=p.x+dx*gain
    s.ty=p.y+dy*gain
    s.tz=p.z+dz*gain
    // Taking out the biggest fish can enlarge the others while paused.
    if (!dt) constrain(s,true)
  }
}

function separate(a: Swimmer,b: Swimmer,paused:boolean) {
  const x=a.reach+b.reach+.012, y=a.half+b.half+.008, z=a.radius+b.radius+.01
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
  // Extra settling for broad turns in small groups. Bound the steady-state
  // work of a full tank to the same three passes as before.
  let passes=group.length<10 ? 5 : 3
  for (const s of group) {
    if (!s.placed) passes=6
    guide(s,dt,curious)
  }
  // Resolve the poses that will be drawn. Separating only distant lane
  // targets lets neighbours pass through one another on the way there.
  for (let pass=0;pass<passes;pass++) {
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
