import { Color, Frustum, Group, InstancedMesh, MathUtils, Matrix4, Object3D, Sphere, Vector3 } from 'three'
import { generator, land } from '../../world/layout'
import { daisyReach } from '../flowers'
import { butterflyMesh } from './butterfliesMesh'
import type { NatureFrame } from './frame'

const density = { low:3, medium:5, high:7 }
const cadence = { low:30, medium:45, high:60 }
const colours = ['#ffa430','#ffe96a','#f98932','#84ceef'].map(hex=>new Color(hex))
const { smoothstep } = MathUtils

class Visitor {
  readonly flower = new Matrix4()
  readonly home = new Vector3()
  readonly location = new Vector3()
  readonly retreat = new Vector3()
  readonly from = new Vector3()
  rootX=0; rootZ=0; height=0; twist=0; bush=false
  active=false
  away=0; escape=0; visit=0; phase=0; flight=0; rest=0
  yaw=0; roll=0; bearing=0; speed=0; scale=1; garden=false
  beat=0; opening=0; alpha=0
  colour=colours[0]!
}

// Read the same instances as the visible crowns, including the compacted
// nearby daisy batch. Store the transform so culling can reuse its slots.
function settle(b:Visitor, flowers:InstancedMesh[], pool:Visitor[], frame:NatureFrame, random:()=>number) {
  const p=frame.player
  let best=Infinity
  for (const mesh of flowers) {
    if (!mesh.visible) continue
    const bush=mesh.name==='bush'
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
      b.bush=bush
      b.rootX=x
      b.rootZ=z
      b.twist=2.4*data[k]!
      b.height=height
      b.home.set(headX,y+height+(bush ? .23*height : .011)+.01,headZ)
      b.garden=bush && x>9 && x<19 && z>4 && z<6
    }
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

function tour(b:Visitor, random:()=>number) {
  b.flight=b.garden ? 8+random()*4 : 3.9+random()*3.1
  b.rest=2.6+random()*4.1
  b.bearing=b.garden ? (14-b.home.x)*.13 : random()*Math.PI*2
}

// Flight paths start and end at the moving flower. Slow lateral turns,
// brief glides and smaller vertical bobs have independent frequencies.
function advance(b:Visitor, frame:NatureFrame, dt:number, random:()=>number) {
  const { player, reduced, foliage }=frame
  const pos=b.location
  const px=pos.x, pz=pos.z
  if (!b.escape && (px-player.x)**2+(pz-player.z)**2<.97**2) takeOff(b,player)
  b.phase+=dt*(reduced ? .54 : 1)
  const t=b.phase
  const flutter=.5+.5*Math.sin(3.8*t+Math.sin(t*2.8))
  b.visit+=dt*(reduced ? .58 : 1)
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
  if (!b.bush) {
    const end=daisyReach(frame.level==='low')*(.96+.04*MathUtils.clamp(b.flower.elements[0],-1,1))
    lod=1-smoothstep(Math.hypot(player.x-b.rootX,player.z-b.rootZ),.62*end,end)
    pos.x+=(b.rootX-pos.x)*(1-lod)
    pos.z+=(b.rootZ-pos.z)*(1-lod)
    pos.y-=(b.height+.011)*(1-lod)
  }
  if (foliage) {
    // Match the pinned-root wave in foliageShader until the legs lift.
    const gust=foliage.breeze.value, front=foliage.front.value
    const a=gust.x*1.17-b.rootX*front.x-b.rootZ*front.y-.15-.5*b.height
    const wave=.49+.32*Math.sin(a)+.14*Math.sin(a*2.31+b.twist)
    const flex=(1-travel)*Math.min(1,b.height*1.6)*smoothstep(lod,0,1)
    const sway=wave*flex*(.13-.056*(b.bush ? .74 : .28))
    pos.x+=gust.y*sway
    pos.z+=gust.z*sway
    pos.y-=.025*b.height*lod*foliage.damp.value*flex
  }
  pos.x+=travel*(across*Math.cos(b.bearing)+along*Math.sin(b.bearing))
  pos.z+=travel*(across*Math.sin(b.bearing)-along*Math.cos(b.bearing))
  pos.y+=lift*((b.bush ? .48 : .69)+.14*Math.cos(t*3.9)+.055*Math.sin(t*8)+.13*travel)
  if (b.escape) {
    b.escape+=dt*(reduced ? .48 : .65)
    const progress=Math.min(1,b.escape)
    const climb=1-(1-progress)**3
    pos.copy(b.from).addScaledVector(b.retreat,climb*(reduced ? 1 : 2.6))
    pos.y+=climb*(.94+.14*Math.sin(6*progress))
    pos.x+=b.retreat.z*climb*.32*Math.sin(8*progress)
  }
  const flying=b.escape ? 1 : lift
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
        if (b.active && !b.escape && !hasFlower(b,flowers,matrix)) takeOff(b,frame.player)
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
      if (!b.active) {
        b.away-=step
        if (!wanted || !step || b.away>0) continue
        b.escape=0
        if (!settle(b,flowers,pool,frame,random)) {
          b.away=.8+random()
          continue
        }
        b.active=true
        b.location.copy(b.home)
        b.alpha=b.roll=0
        b.phase=b.beat=random()*37
        b.yaw=random()*6.28
        b.speed=24+random()*8
        b.scale=.91+random()*.24
        b.colour=colours[i%colours.length]!
        tour(b,random)
        b.visit=i===0 ? b.flight : b.flight*(.12+random()*.7)
      }
      const d=(frame.player.x-b.home.x)**2+(frame.player.z-b.home.z)**2
      if (step) {
        advance(b,frame,step,random)
        if (!wanted || d>100) b.alpha-=step*2.5
        if (b.alpha<=0 || b.escape>=1) {
          b.active=false
          b.away=b.escape ? 4+random()*6 : .2
          continue
        }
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
