import { MathUtils, Object3D } from 'three'
import type { FishSpecimen } from '../../fishing/catalog'
import { fullness } from './shoal'

const { min, max, sin, cos, abs, PI, sqrt } = Math
const { clamp } = MathUtils
function band(id: number) {
  if ([1,2,4,12,13,14,29,30].includes(id)) return 1
  if ([6,19,21,25,28].includes(id)) return -1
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

// Angles are in the tank's XZ plane. Blender models point along local -X.
// Select a gait once per resident, not during the pairwise steering pass.
function gait(id:number) {
  if (id===28) return 'ray'
  if (id===29 || id===30) return 'patrol'
  if (id===17) return 'betta'
  if ([6,19,21,25].includes(id)) return 'forage'
  if ([2,5,7,14,15,20,23].includes(id)) return 'school'
  return 'cruise'
}

const cruising = {ray:.048, patrol:.095, betta:.052, forage:.069, school:.122, cruise:.082}

// Keep all behaviour local to the renderer. Decisions never use the catch RNG.
function sample(s:{seed:number}) {
  s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0
  return s.seed/4294967296
}

function resident(fish:FishSpecimen, size:number, x:number, y:number, layer:number, direction:number) {
  const id=fish.speciesId, style=gait(id)
  const seed={seed:Math.imul(Number(fish.uid.slice(6))+1,0x9e3779b1) ^ id}
  const phase=sample(seed)*2*PI
  const pace=cruising[style]*(.85+.3*sample(seed))
  const depth=(layer<0 ? .18 : layer>0 ? .08 : .135)+.044*(sample(seed)-.5)
  const clock=(5.5+13/(1+fish.cm*.45))*(.89+.22*sample(seed))
  return {
    fish, layer, style, phase, pace, depth, clock, body:new Object3D(),
    size, half:0, breadth:0, reach:0, radius:0, placed:false,
    x,y,tx:0,ty:0,tz:0,yaw:direction>0 ? PI : 0, direction, turn:0, goal:0,
    time:0, think:0, speed:pace*.65, effort:.65, effortTime:.3+1.6*sample(seed),
    seed:seed.seed, stroke:phase, amplitude:.07, bend:0, pitch:0,
    leader:-1, align:0, sinceTurn:2, blocked:0, brake:1, lift:0, drift:0, follow:0, vx:0,
  }
}
type Swimmer = ReturnType<typeof resident>

// Stagger starts by layer. A change of stock or display scale preserves the
// pose, destination, phase of the tail stroke and glide of every survivor.
export function lanes(fish: FishSpecimen[], actual: boolean, previous: Swimmer[]) {
  const result: Swimmer[] = []
  const schools=new Map<number,number[]>()
  let longest = turnLength, area = 0
  for (const layer of [-1,0,1]) {
    const members = fish.filter(f=>band(f.speciesId)===layer)
    const n = members.length
    const rows = n>14 ? 4 : n>6 ? 3 : n>2 ? 2 : 1
    for (const [j, f] of members.entries()) {
      const row = j%rows
      const columns = Math.ceil((n-row)/rows)
      const x = ((Math.floor(j/rows)+.5)/columns-.5)*.84 + (row-(rows-1)/2)*.043
      const y = (layer>0 ? 1.162 : layer<0 ? .922 : 1.06) +
        (row-(rows-1)/2)*(layer ? .031 : .068)
      const old = previous.find(s=>s.fish.uid===f.uid)
      const size = displayLength(f,actual)
      const shape = fullness(f.speciesId,f.cm,f.grams)
      const direction=row%2 && columns>1 ? -1 : 1
      const s=old ? {...old,fish:f,size} : resident(f,size,x,y,layer,direction)
      s.leader=-1
      if (s.style==='school') {
        // Loose groups of up to eight keep a common bearing. Smaller
        // schools still choose different speeds and stagger their turns.
        const peers=schools.get(f.speciesId) ?? []
        const rank=peers.length%8
        if(rank) s.leader=peers[peers.length-rank]!
        if(!old && members.filter(o=>o.speciesId===f.speciesId).length>=3) {
          s.direction=peers.length%16<8 ? 1 : -1
          s.x=s.direction*((peers.length>=16 ? .064 : -.105)-.103*Math.floor(rank/3)+.012*(rank%3))
          s.y=(layer===1 ? 1.15 : 1.055)+(rank%3-1)*.057
        }
        peers.push(result.length)
        schools.set(f.speciesId,peers)
      }
      s.body.scale.set(size,size*shape,f.speciesId===28 ? size : size*shape)
      s.half=size*height[f.speciesId]!
      s.breadth=size*width[f.speciesId]!
      longest=max(longest,size)
      area+=2*s.half*size
      result.push(s)
    }
  }
  const fit = min(turnLength/longest, sqrt(profileArea/max(profileArea,area)))
  for (const s of result) {
    s.body.scale.multiplyScalar(fit)
    s.size*=fit
    s.half*=fit
    s.breadth*=fit
    if (s.placed) {
      s.goal=min(s.goal,turnEdge(s))
    } else {
      s.goal=destination(s)
      s.x=clamp(s.x,-s.goal,s.goal)
      if (s.x*s.direction>.47*s.goal) s.direction*=-1
      s.yaw=s.direction>0 ? PI : 0
      if(s.half>.07) s.y=1.069
      s.body.position.set(s.x,s.y,s.depth)
    }
  }
  return result
}

function turnEdge(s:Swimmer) {
  // The ray turns over the open sand. Long fish start banking well before
  // the ends of the driftwood, small fish can explore the planted edges.
  return s.style==='ray' ? .085 : .534-.64*s.size
}

function destination(s:Swimmer) {
  return turnEdge(s)*(1-(s.style==='patrol' ? .13 : .37)*sample(s))
}

// Anticipate a crossing about half a second ahead. Use one symmetric
// neighbourhood scan at 8 Hz, sharing it with schooling and speed matching.
function steer(group:Swimmer[]) {
  for (const s of group) {
    s.brake=1
    const leader=s.leader>=0 ? group[s.leader] : undefined
    s.align=leader && leader.sinceTurn<.35 ? leader.direction : 0
    s.lift=s.drift=s.follow=0
  }
  for (let i=0;i<group.length;i++) {
    const a=group[i]!, p=a.body.position
    for(let j=i+1;j<group.length;j++) {
      const b=group[j]!, q=b.body.position
      const dx=q.x-p.x
      if (abs(dx)>.36) continue
      const dy=q.y-p.y, dz=q.z-p.z
      if (a.style==='school' && a.fish.speciesId===b.fish.speciesId && a.direction===b.direction) {
        const pace=dx*a.direction*.68+(b.speed-a.speed)*1.15
        a.follow+=pace
        b.follow-=pace
        a.lift+=dy*.09
        b.lift-=dy*.09
        a.drift+=dz*.08
        b.drift-=dz*.08
      }
      const gap=abs(dx)-a.reach-b.reach
      const closing=(a.vx-b.vx)*Math.sign(dx)
      if(gap>max(0,closing)*.64+.022 || closing<-.015) continue
      const y=a.half+b.half+.02, z=.48*(a.size+b.size)+.014
      const lateral=dy*dy/(y*y)+dz*dz/(z*z)
      if(lateral>=1.3) continue
      const risk=clamp(1-lateral*.76,0,1)
      // Choose opposite passing sides and brake before contact, instead of
      // displacing one fish backwards with the other's nose.
      const rise=(dy<0 ? 1 : -1)*risk*y*.94
      const shift=(dz<0 ? 1 : -1)*risk*z*.5
      // Smaller fish give way early to a wide body or a surface patrol.
      const share=b.size/(a.size+b.size)
      a.lift+=2*share*rise
      b.lift-=2*(1-share)*rise
      a.drift+=2*share*shift
      b.drift-=2*(1-share)*shift
      if (dx*a.direction>0) a.brake=min(a.brake,1-risk*min(1,2*share))
      if (dx*b.direction<0) b.brake=min(b.brake,1-risk*min(1,2*(1-share)))
    }
  }
}

// Share the frame-rate independent response factors across the whole tank.
function response(dt:number) {
  return {
    steer:1-Math.exp(-8*dt), thrust:1-Math.exp(-4*dt), coast:1-Math.exp(-2.2*dt),
    bend:1-Math.exp(-9*dt), beat:1-Math.exp(-7*dt), pitch:1-Math.exp(-5*dt),
  }
}

// Independent bursts and coasting. Foragers dip towards the sand while
// searching, bettas hold position and fan their fins, rays rarely stop.
function drive(s:Swimmer,dt:number,curious:number,ease:ReturnType<typeof response>,food:number,tap:number) {
  s.time+=dt
  s.effortTime-=dt
  const p=s.body.position, t=s.time, style=s.style
  if (s.effortTime<=0) {
    const active=s.effort<.65
    const hold=style==='forage' || style==='betta'
    s.effort=active ? .97+.46*sample(s) : hold ? .04 : (style==='patrol' || style==='ray') ? .54 : .12+.35*sample(s)
    s.effortTime=active ? .85+sample(s)*2.1 : hold ? .89+sample(s)*1.65 : .38+sample(s)*.94
  }
  const search=style==='forage' && s.effort<.1
  // Follow falling flakes toward the centre, then fan out again. A tap
  // startles each resident briefly, preserving its own heading and gait.
  const feeding=food*(style==='ray' ? .18 : style==='forage' ? .5 : 1)
  const target=(s.goal-s.direction*curious*.055)*(1-.62*feeding)
  s.sinceTurn+=dt
  const regroup=s.align && s.align!==s.direction && s.sinceTurn>2.8 && p.x*s.direction>-.1
  const yieldWay=s.blocked>1.15 && p.x*s.direction>-.19 && s.sinceTurn>3.6
  const yaw=s.yaw
  if (!s.turn && dt && (p.x*s.direction>=target-s.speed*.48 || yieldWay || regroup)) {
    s.sinceTurn=0
    s.blocked=0
    s.direction*=-1
    s.goal=destination(s)
    s.turn=s.direction*(p.z>.218-.58*s.size-.048 ? -1 : 1)
  }
  // Rise over the crowns of the roots before a broad turn. The sand
  // in the centre stays available for the ray, even in a full tank.
  const root=clamp((abs(p.x+.7*s.vx)-.075)*10,0,1)*clamp((s.size-.105)*14,0,1)
  const y=s.y+(1.174-s.y)*feeding+.02*sin(t*.91+s.phase)+.017*sin(t*.53-s.phase)+s.lift+root*.079
  const depth=s.depth-.082*tap+.027*sin(t*.58+s.phase)+s.drift
  const bank=s.turn ? 0 : clamp((depth-p.z)*3,-.25,.25)
  const heading=(s.direction>0 ? PI : 0)-s.direction*bank
  let delta=MathUtils.euclideanModulo(heading-yaw+PI,PI*2)-PI
  if (s.turn && s.turn*delta < -PI/2) delta+=s.turn*2*PI
  const rate=style==='ray' ? 1.82 : style==='school' ? 3.8 : 3.3-s.size*4.5
  const change=clamp(delta*ease.steer,-rate*dt,rate*dt)
  s.yaw=yaw+change
  if(dt && abs(delta)<.1) s.turn=0
  const hx=-cos(s.yaw), hz=sin(s.yaw)
  const throttle=(s.effort+.47*feeding+1.5*tap+clamp(s.follow,-.28,.28))*(.25+.75*s.brake)
  const pace=s.pace*max(.035,throttle)*(s.turn ? .54 : 1)
  s.speed+=(pace-s.speed)*(s.brake<.6 ? ease.steer : pace>s.speed ? ease.thrust : ease.coast)
  s.vx=hx*s.speed
  s.tx=p.x+s.vx*dt
  s.ty=p.y+clamp((y-(search ? .032 : 0)-p.y)*1.6,-.061,.061)*dt
  s.tz=p.z+(hz*s.speed+(s.turn ? 0 : clamp(depth-p.z,-.023,.023)))*dt
  if(dt) {
    const bend=change/(dt*rate)
    s.bend+=(bend-s.bend)*ease.bend
    const effort=(.53*s.speed/s.pace+.38*throttle)/(1+min(2,s.blocked*4))
    const power=clamp(effort+.45*abs(s.bend),0,1)
    s.amplitude+=(.019+.098*power-s.amplitude)*ease.beat
    s.stroke+=dt*s.clock*(.46+.83*power)
    const pitch=search ? .05+.012*cos(6*t+s.phase) : clamp((p.y-s.ty)/dt*1.8,-.062,.062)
    s.pitch+=(pitch-s.pitch)*ease.pitch
  }
  // Project the swept profile onto both axes. Keep the tail clear of
  // the front pane as the head swings into the deeper part of the tank.
  s.reach=min(.58*s.size,.55*s.size*abs(hx)+s.breadth*abs(hz))
  s.radius=min(.58*s.size,.55*s.size*abs(hz)+s.breadth*abs(hx))
}

function separate(a: Swimmer,b: Swimmer,paused:boolean) {
  const x=.58*(a.size+b.size)+.012, y=a.half+b.half+.012, z=.58*(a.size+b.size)+.01
  if (abs(a.tx-b.tx)>=x || abs(a.ty-b.ty)>=y || abs(a.tz-b.tz)>=z) return false
  const dx=(a.tx-b.tx)/x, dy=(a.ty-b.ty)/y, dz=(a.tz-b.tz)/z
  const r2=dx*dx+dy*dy+dz*dz
  if (r2>=1) return false
  const distance=sqrt(r2)
  const share=paused && a.placed ? 0 : paused && b.placed ? 1 : b.size/(a.size+b.size)
  // Restocking a vacated slot while paused can give two fish identical
  // starts. In that case send the newcomer towards the centre.
  const push=distance<.001 ? 0 : 1/distance-1
  let mx=x*push*dx
  if (!push) {
    const inward=a.tx>0 ? -x : x
    mx=share ? inward : -inward
  }
  const my=y*push*dy, mz=z*push*dz
  if(mx && a.placed && b.placed) {
    // Roll back the closing motion first. Do not push a blocked fish
    // backwards when a neighbour catches up or is still turning.
    const da=a.tx-a.body.position.x, db=b.tx-b.body.position.x
    const ca=mx*da<0 ? abs(da) : 0, cb=mx*db>0 ? abs(db) : 0
    const portion=mx/max(abs(mx),ca+cb)
    a.tx+=portion*ca
    b.tx-=portion*cb
  } else {
    a.tx+=mx*share
    b.tx-=mx*(1-share)
  }
  a.ty+=my*share
  b.ty-=my*(1-share)
  a.tz+=mz*share
  b.tz-=mz*(1-share)
  return true
}

function constrain(s:Swimmer) {
  const front=.218-.58*s.size
  const bottom=s.ty-s.half
  const root=abs(s.tx)<.11 ? -.044 : bottom<1.02 ? .145 : bottom<1.146 ? .078 : .015
  const back=s.placed ? min(s.body.position.z,root+s.breadth) : root+s.breadth
  s.tz=clamp(s.tz,min(front,back),front)
  s.tx=clamp(s.tx,.58*s.size-.54,.54-.58*s.size)
  s.ty=clamp(s.ty,.874+s.half,1.226-s.half)
}

export function swim(group:Swimmer[], dt:number, curious:number, food=0, tap=0) {
  if (!group.length) return
  const paused=dt===0, ease=response(dt)
  const leader=group[0]!
  leader.think-=dt
  if (!paused && leader.think<=0) {
    steer(group)
    leader.think=.125
  }
  // Extra settling for broad turns in small groups. Bound the steady-state
  // work of a full tank to the same three passes as before.
  let passes=group.length<10 ? 5 : 3
  for (const s of group) {
    if (!s.placed) passes=12
    drive(s,dt,curious,ease,food,tap)
    constrain(s)
  }
  // Resolve the poses that will be drawn. Separating only distant lane
  // targets lets neighbours pass through one another on the way there.
  for (let pass=0;pass<passes;pass++) {
    let contact=false
    for (let i=0;i<group.length;i++) {
      const a=group[i]!
      for (let j=i+1;j<group.length;j++) {
        const b=group[j]!
        if ((!paused || !a.placed || !b.placed) && separate(a,b,paused)) contact=true
      }
      if (!paused || !a.placed) constrain(a)
    }
    if (!contact) break
  }
  for (const s of group) {
    const {body, time, phase} = s
    if (dt && s.placed) {
      const yielding=!s.turn && (s.brake<.21 || abs(s.tx-body.position.x)<.35*abs(s.vx)*dt)
      s.blocked=yielding ? s.blocked+dt : max(0,s.blocked-dt*2)
    }
    body.position.set(s.tx,s.ty,s.tz)
    body.rotation.set(.022*sin(phase+time*1.3)+.058*s.bend,s.yaw,s.pitch,'YXZ')
    body.updateMatrix()
    s.placed=true
  }
}
