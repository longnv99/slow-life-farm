import { nectar, type Nectar } from '../bloom/patch'
import { Color, Frustum, Group, InstancedMesh, MathUtils, Matrix4, Object3D, Sphere, Vector3 } from 'three'
import { playSeconds } from '../../companion/play'
import { generator, land } from '../../world/layout'
import { daisyReach } from '../flowers'
import { butterflyMesh } from './butterfliesMesh'
import type { NatureFrame } from './frame'

const density = { low:3, medium:5, high:7 }
const cadence = { low:30, medium:45, high:60 }
const colours = ['#ffa430','#ffe96a','#f98932','#84ceef'].map(hex=>new Color(hex))
const { smoothstep } = MathUtils

class Visitor {
  perch:Nectar|undefined
  readonly flower = new Matrix4()
  readonly home = new Vector3()
  readonly location = new Vector3()
  readonly retreat = new Vector3()
  readonly from = new Vector3()
  rootX=0; rootZ=0; height=0; twist=0; bush=false
  active=false
  atPaw=false; dodge=0; strength=0
  away=0; escape=0; visit=0; phase=0; flight=0; rest=0
  yaw=0; roll=0; bearing=0; speed=0; scale=1; garden=false
  beat=0; opening=0; alpha=0
  colour=colours[0]!
}

function open(frame:NatureFrame, season:number) {
  return !season || !frame.foliage || frame.foliage.seasons.value.getComponent(season-1)>.94
}

// Read the same instances as the visible crowns, including the compacted
// nearby daisy batch. Store the transform so culling can reuse its slots.
function settle(b:Visitor, flowers:InstancedMesh[], pool:Visitor[], frame:NatureFrame, random:()=>number) {
  const p=frame.player
  let best=Infinity
  for (const mesh of flowers) {
    if (!mesh.visible) continue
    const bush=mesh.name==='bush'
    if(bush && !open(frame,3)) continue
    const data=mesh.instanceMatrix.array
    for (let k=0;k<mesh.count*16;k+=16) {
      const x=data[k+12]!, z=data[k+14]!, y=data[k+13]!
      if (y>.75 || (p.x-x)**2+(p.z-z)**2>100) continue
      const u=bush ? 0 : .012, v=bush ? .27 : .043
      const headX=x+u*data[k]!+v*data[k+8]!, headZ=z+u*data[k+2]!+v*data[k+10]!
      const d=(p.x-headX)**2+(p.z-headZ)**2
      if (d<1.15 || d>90) continue
      const height=(bush ? .74 : .28)*data[k+5]!
      // Pick exposed, taller heads and leave room between neighbours.
      const score=d*(.8+.65*random())+(bush ? 0 : 2.4)-height*2
      if (score>=best) continue
      let occupied=false
      for (const other of pool) if ((other.active || (other.escape>=1 && other.away>0)) &&
        (other.home.x-headX)**2+(other.home.z-headZ)**2<.55) {
        occupied=true
        break
      }
      if (occupied) continue
      best=score
      mesh.getMatrixAt(k/16,b.flower)
      b.perch=undefined
      b.bush=bush
      b.rootX=x
      b.rootZ=z
      b.twist=2.4*data[k]!
      b.height=height
      b.home.set(headX,y+height+(bush ? .23*height : .011)+.01,headZ)
      b.garden=false
    }
  }
  // The merged beds retain only their outdoor nectar-bearing flower tips.
  for(const perch of nectar.get(frame.world) ?? []) {
    const {x,y,z}=perch.at
    const d=(p.x-x)**2+(p.z-z)**2
    if(d<1.15 || d>90 || !open(frame,perch.season)) continue
    const score=d*(.8+.65*random())-y*2
    if(score>=best || pool.some(other=>(other.active || (other.escape>=1 && other.away>0)) &&
      (other.home.x-x)**2+(other.home.z-z)**2<.55)) continue
    best=score
    b.perch=perch
    b.bush=false
    b.height=y
    b.rootX=x
    b.rootZ=z
    b.twist=x
    b.home.set(x,y+.021,z)
    b.garden=perch.season===2
  }
  return best<Infinity
}

// Auto can replace the meadow with fewer daisies in a different order.
// Compare the transform, not the old index, only when the batches change.
function hasFlower(b:Visitor, flowers:InstancedMesh[], scratch:Matrix4) {
  for (const mesh of flowers) {
    if (!mesh.visible || (mesh.name==='bush')!==b.bush) continue
    const data=mesh.instanceMatrix.array
    for (let k=0;k<mesh.count*16;k+=16) {
      if (data[k+12]!==b.rootX || data[k+14]!==b.rootZ) continue
      mesh.getMatrixAt(k/16,scratch)
      if (scratch.equals(b.flower)) return true
    }
  }
  return false
}

function takeOff(b:Visitor, player:NatureFrame['player']) {
  const dx=b.location.x-player.x, dz=b.location.z-player.z
  const d=Math.hypot(dx,dz)
  b.from.copy(b.location)
  b.retreat.set(d ? dx/d : 1,0,d ? dz/d : 0)
  b.escape=.001
}

type Cat = NonNullable<NatureFrame['cat']>

// Dip towards the raised paw, arcing clear of the flower on the way down.
// The target is local to Bug, +Z forward, so neither camera nor zoom matters.
function hover(b:Visitor, cat:Cat) {
  const t=smoothstep(cat.play.time,.035,playSeconds.crouch*.94)
  const arc=Math.sin(Math.PI*t)
  const side=cat.play.side*(.05+.09*arc+.015*Math.sin(b.phase*6))
  const forward=.42+.018*Math.cos(b.phase*8)
  const c=Math.cos(cat.yaw), s=Math.sin(cat.yaw)
  const pos=b.location
  pos.x+=(cat.x+forward*s+side*c-pos.x)*t
  pos.z+=(cat.z+forward*c-side*s-pos.z)*t
  pos.y+=(cat.y+.37+.016*Math.sin(b.phase*12)-pos.y)*t+.22*arc
  b.atPaw=t>0
  return smoothstep(t,0,.2)
}

// Leave just ahead of the paw. The rest of the flight is independent of
// Bug's turns, so interrupting the chase cannot pull the insect backwards.
function dodge(b:Visitor, dt:number) {
  const duration=playSeconds.swat+playSeconds.follow
  b.escape+=dt/duration
  const t=Math.min(1,b.escape)
  const flick=smoothstep(t*duration,.14,.49)
  const glide=smoothstep(t,.05,.96)
  const side=b.dodge*flick*(.23+.31*Math.sin(9*t))
  const pos=b.location.copy(b.from).addScaledVector(b.retreat,.18*flick+2.16*glide)
  pos.x+=b.retreat.z*side
  pos.z-=b.retreat.x*side
  pos.y+=flick*(.35+.07*Math.sin(20*t))+.61*glide
}

function tour(b:Visitor, random:()=>number) {
  b.flight=b.garden ? 8+random()*4 : 3.9+random()*3.1
  b.rest=2.6+random()*4.1
  b.bearing=b.garden ? (14-b.home.x)*.13 : random()*Math.PI*2
}

// Flight paths start and end at the moving flower. Slow lateral turns,
// brief glides and smaller vertical bobs have independent frequencies.
function advance(b:Visitor, frame:NatureFrame, dt:number, random:()=>number, watching:Cat|undefined) {
  const { player, reduced, foliage, cat }=frame
  const pos=b.location
  const px=pos.x, pz=pos.z
  if (!b.escape && (px-player.x)**2+(pz-player.z)**2<.97**2) takeOff(b,player)
  const stage=watching?.play.stage
  let dodgeStep=dt
  if (!b.escape && watching && stage==='swat') {
    takeOff(b,watching)
    b.dodge=watching.play.side
    // A fixed step may have started the swat partway through this frame.
    dodgeStep=watching.play.time
  }
  if (!b.escape && b.atPaw && stage!=='crouch') takeOff(b,cat ?? player)
  if (!b.escape && !watching && cat && !reduced && !cat.play.reduced && Math.abs(pos.y-cat.y)<.74 &&
    (px-cat.x)**2+(pz-cat.z)**2<.36**2) takeOff(b,cat)
  b.phase+=dt*(reduced ? .54 : 1)
  const t=b.phase
  const flutter=.5+.5*Math.sin(3.8*t+Math.sin(t*2.8))
  b.visit+=dt*(reduced ? .58 : 1)
  // A selected returning visitor finishes landing, then stays with its
  // moving flower. Never restart a tour while Bug is stalking this perch.
  if (watching && !b.escape) b.visit=Math.min(b.flight,b.visit)
  if (b.visit>b.flight+b.rest) {
    b.visit=0
    tour(b,random)
  }
  const u=Math.min(1,b.visit/b.flight)
  const arc=Math.sin(Math.PI*u)
  const lift=smoothstep(arc,0,.39)
  const travel=arc*arc*(reduced ? .7 : 1)
  const wind=frame.sky.value
  const across=.53*Math.sin(t*1.7)+.33*Math.cos(t*2.8)+wind.windX*.26
  const along=(b.garden ? 6.3 : 1.1)+.43*Math.sin(t*1.2)+wind.windZ*.19
  pos.copy(b.home)
  // flowerMaterial shortens only daisies at the edge of their LOD range.
  let lod=1
  if (!b.bush && !b.perch) {
    const end=daisyReach(frame.level==='low')*(.96+.04*MathUtils.clamp(b.flower.elements[0],-1,1))
    lod=1-smoothstep(Math.hypot(player.x-b.rootX,player.z-b.rootZ),.62*end,end)
    pos.x+=(b.rootX-pos.x)*(1-lod)
    pos.z+=(b.rootZ-pos.z)*(1-lod)
    pos.y-=(b.height+.011)*(1-lod)
  }
  if (foliage) {
    // Match the pinned-root wave in foliageShader until the legs lift.
    const gust=foliage.breeze.value, front=foliage.front.value
    const a=gust.x*1.17-b.rootX*front.x-b.rootZ*front.y-(b.perch ? .32*b.height : .15+.5*b.height)
    const wave=.49+.32*Math.sin(a)+.14*Math.sin(a*2.31+b.twist)
    const flex=(1-travel)*Math.min(1,b.height*1.6)*smoothstep(lod,0,1)
    const sway=wave*(b.perch ? (1-travel)*b.perch.flex : flex*(.13-.056*(b.bush ? .74 : .28)))
    pos.x+=gust.y*sway
    pos.z+=gust.z*sway
    pos.y-=foliage.damp.value*(b.perch ? .32*b.perch.flex*(1-travel) : .025*b.height*lod*flex)
  }
  pos.x+=travel*(across*Math.cos(b.bearing)+along*Math.sin(b.bearing))
  pos.z+=travel*(across*Math.sin(b.bearing)-along*Math.cos(b.bearing))
  pos.y+=lift*((b.bush ? .48 : .69)+.14*Math.cos(t*3.9)+.055*Math.sin(t*8)+.13*travel)
  let flying=lift
  if (b.dodge) dodge(b,dodgeStep*(reduced ? .62 : 1))
  else if (b.escape) {
    b.escape+=dt*(reduced ? .48 : .65)
    const progress=Math.min(1,b.escape)
    const climb=1-(1-progress)**3
    pos.copy(b.from).addScaledVector(b.retreat,climb*(reduced ? 1 : 2.6))
    pos.y+=climb*(.94+.14*Math.sin(6*progress))
    pos.x+=b.retreat.z*climb*.32*Math.sin(8*progress)
  } else if (watching && stage==='crouch') flying=Math.max(flying,hover(b,watching))
  if (b.escape) flying=1
  const yaw=Math.atan2(px-pos.x,pz-pos.z)
  const turn=Math.atan2(Math.sin(yaw-b.yaw),Math.cos(yaw-b.yaw))
  b.yaw+=turn*Math.min(1,dt*7)*flying
  b.roll+=(MathUtils.clamp(turn,-.42,.42)*flying-b.roll)*Math.min(1,dt*5)
  b.beat+=dt*b.speed*(reduced ? .35 : 1)*(.62+.38*flutter)*(b.escape ? 1.28 : 1)
  b.opening=flying
  b.alpha=Math.min(1,b.alpha+dt*1.1)
}

export function butterflies() {
  const group=new Group()
  const { mesh, motion, coarse }=butterflyMesh(density.high)
  group.add(mesh)
  const pool=Array.from({ length:density.high },()=>new Visitor())
  const matrix=new Matrix4(), frustum=new Frustum(), sphere=new Sphere(new Vector3(),.12)
  const pose=new Object3D()
  let seed:number|undefined, random=generator(1)
  let world:Group|undefined, level:NatureFrame['level']|undefined, flowers:InstancedMesh[]=[]
  let elapsed=0
  function update(frame:NatureFrame) {
    mesh.count=0
    group.visible=false
    if (frame.strength<=0 || seed!==frame.seed) {
      for (const b of pool) { b.active=false; b.away=0 }
      if (frame.strength<=0) {
        world=undefined
        flowers.length=0
        elapsed=0
        return
      }
      seed=frame.seed
      random=generator(seed ^ 0x1c0b64)
    }
    // The rebuilt flower batch is centred on the player on its first live tick.
    const changed=frame.dt>0 && (world!==frame.world || level!==frame.level)
    if (changed) {
      world=frame.world
      level=frame.level
      flowers=world.children.filter((m):m is InstancedMesh=>m instanceof InstancedMesh &&
        (m.name==='bush' || m.name==='bloom'))
      for (const b of pool) {
        if (b.active && !b.escape && (b.perch || !hasFlower(b,flowers,matrix))) takeOff(b,frame.player)
      }
    }
    elapsed+=frame.dt
    const step=frame.dt>0 && (changed || elapsed>=1/cadence[frame.level]-1e-6) ? elapsed : 0
    if (step) elapsed=0
    const camera=frame.camera
    frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    let close=false
    for (let i=0;i<pool.length;i++) {
      const b=pool[i]!
      const wanted=i<density[frame.level]
      const cat=frame.cat
      const selected=cat?.play.target===i
      if (!b.active) {
        // A recycled slot must not inherit an encounter that is winding down.
        if (selected) continue
        b.away-=step
        if (!wanted || !step || b.away>0) continue
        b.escape=0
        if (!settle(b,flowers,pool,frame,random)) {
          b.away=.8+random()
          continue
        }
        b.active=true
        b.location.copy(b.home)
        b.atPaw=false
        b.alpha=b.roll=b.dodge=b.strength=0
        b.phase=b.beat=random()*37
        b.yaw=random()*6.28
        b.speed=24+random()*8
        b.scale=.91+random()*.24
        b.colour=colours[i%colours.length]!
        tour(b,random)
        b.visit=i===0 ? b.flight : b.flight*(.12+random()*.7)
      }
      const d=(frame.player.x-b.home.x)**2+(frame.player.z-b.home.z)**2
      if (!b.escape && !open(frame,b.perch?.season ?? (b.bush ? 3 : 0))) takeOff(b,frame.player)
      const ready=wanted && d<=100 && frame.strength>=.7 && frame.strength>=b.strength
      b.strength=frame.strength
      if (step) {
        const watching=cat && selected && ready && !frame.reduced && !cat.play.reduced ? cat : undefined
        advance(b,frame,step,random,watching)
        if (!wanted || d>100) b.alpha-=step*2.5
        if (b.alpha<=0 || b.escape>=1) {
          b.active=false
          b.away=b.escape ? 4+random()*6 : .2
          continue
        }
      }
      // Publish the real pose even when the lens is pointing away. Only
      // settled or returning insects can start a new encounter.
      if (cat) {
        const near=selected || (b.visit>=b.flight*.94 && b.location.y>=.13 && b.location.y<=1 &&
          b.location.distanceToSquared(b.home)<.3**2 &&
          (cat.x-b.location.x)**2+(cat.z-b.location.z)**2<=16)
        cat.play.observe(i,b.location,ready && near && !b.escape && b.alpha>.72)
      }
      sphere.center.copy(b.location)
      sphere.center.y+=land.level
      if (!frustum.intersectsSphere(sphere)) continue
      const distance=camera.position.distanceTo(sphere.center)
      const fade=frame.strength*b.alpha*(1-smoothstep(b.escape,.48,1))*
        (1-smoothstep(distance,8,11))*smoothstep(distance,.26,.6)
      if (fade<.008) continue
      const n=mesh.count++
      close ||= distance<4*camera.projectionMatrix.elements[5]
      pose.position.copy(b.location)
      pose.rotation.set(.19+.1*b.opening*Math.cos(b.phase*4),b.yaw,b.roll,'YXZ')
      pose.scale.setScalar(b.scale)
      pose.updateMatrix()
      mesh.setMatrixAt(n,pose.matrix)
      mesh.setColorAt(n,b.colour)
      const rest=1.01+.28*Math.sin(2*b.phase)
      const spread=frame.reduced ? .29 : .78
      const centre=rest+(.43-rest)*b.opening
      motion.setXYZ(n,centre+spread*b.opening*Math.sin(b.beat),
        centre+spread*b.opening*Math.sin(b.beat-.24),fade)
    }
    if (mesh.count) {
      mesh.geometry.setDrawRange(0,close ? Infinity : coarse)
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor!.needsUpdate=motion.needsUpdate=true
      group.visible=true
    }
  }
  return { group, update }
}
