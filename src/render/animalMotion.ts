import { Group, MathUtils, Vector3 } from 'three'
import { species, type Species } from '../animals/config'
import { progress } from '../animals/gesture'
import type { Agent } from '../animals/ai'
import type { Coat } from './animalCoat'
import { joint } from './parts'

const down = new Vector3(0,-1,0)
export const tau = Math.PI*2
export const pulse = (t: number, period: number, duration: number) =>
  Math.sin(Math.PI*Math.min(1,(t%period)/duration)) ** 2

// A stance anchor is stored in metres in paddock space. During swing,
// interpolate from that same anchor towards the predicted next footprint.
export function legs(p: Coat, root: Group, k: Species, coat: string, shade: string) {
  const bird = k==='chicken' || k==='duck', duck = k==='duck'
  const scale = root.scale.x, stride = species[k].stride/scale
  const width = bird ? .067 : k==='goat' ? .124 : .151
  const length = bird ? .128 : .257
  const base = bird ? .012 : .039
  const feet = Array.from({ length:bird ? 2 : 4 }, (_,i) => {
    const side = i < (bird ? 1 : 2) ? -1 : 1
    const end = bird ? 0 : i%2 ? 1 : -1
    const x = side*width, z = end*.296
    const upper = joint(root), lower = joint(root), foot = joint(root,x,base,z)
    const phase = bird ? i*.5 : [0,.32,.5,.82][i]!
    const h = bird ? .042 : k==='goat' ? .064 : .088
    p.roughness = .9
    p.sweep(end===-1 && k!=='sheep' ? shade : coat,[
      [-length-.026,0,0,0],[-length,0,h*.49,h*.52],[-length*.72,0,h*.65,h*.8],
      [-.05,0,h,h*1.25],[.055,0,h*.91,h],[.115,0,0,0]],true,12,2)
    p.finish(upper)
    const w = bird ? .012 : k==='goat' ? .027 : .035
    const skin = duck ? '#cd621c' : '#d89339'
    p.roughness = bird ? .63 : .88
    p.sweep(bird ? skin : coat,[[-length-.01,0,0,0],[-length+.017,0,w*1.13,w*1.22],
      [-length*.55,0,w*.83,w],[-.01,0,w*1.18,w*1.3],[.022,0,0,0]],true,10,2)
    p.finish(lower)
    p.roughness = .57
    if (bird) {
      if (duck) p.sweep('#ed8427',[[-.014,0,0,0],[.015,0,.026,.01],[.095,0,.065,.007],[.113,0,0,0]],false,12)
      for (const j of [-1,0,1]) {
        const d = duck ? .058 : .039
        p.oval(skin,j*d*.52,0,d*.89,.009,.009,d+.007,0,j*.53,0,8)
        p.detail = 1
        p.oval('#b27335',j*d,0,d*1.83,.005,.006,.015,.26,j*.53,0,6)
        p.detail = 0
      }
      p.oval(skin,0,0,-.018,.008,.008,.029)
    } else {
      for (const s of [-1,1]) p.oval('#48352e',s*w*.69,0,.016,w*.76,.039,w*1.92,.13,s*.085)
      p.oval(shade,0,.039,0,w*1.32,.029,w*1.42)
    }
    p.finish(foot)
    return {x,z,phase,end,upper,lower,foot,plant:new Vector3(),last:-1}
  })
  const target = new Vector3(), axis = new Vector3(), pole = new Vector3()
  let phase = 0, speed = 0, yaw = 0, walked = -1
  const gait = {beat:0,walk:0,phase:0,feet,
    step(a: Agent, dt: number, sit: number, height: number) {
      const snap = walked<0 || dt>.32 || Math.hypot(root.position.x-a.x,root.position.z-a.z)>.6
      const turn = snap ? 0 : a.yaw-yaw
      const distance = snap ? 0 : Math.max(0,a.walked-walked)/scale
      const arc = Math.abs(turn)*(bird ? .108 : .46)
      const moving = distance+arc>.00001
      if (dt>0 || snap) speed = MathUtils.damp(speed,+moving,16,snap ? 1 : dt)
      phase += (distance+arc)/stride
      yaw=a.yaw
      walked=a.walked
      root.position.x = snap ? a.x : MathUtils.damp(root.position.x,a.x,28,dt)
      root.position.z = snap ? a.z : MathUtils.damp(root.position.z,a.z,28,dt)
      root.rotation.y = yaw
      gait.walk=speed
      gait.phase=phase
      gait.beat=Math.sin(phase*tau)*speed
      const c=Math.cos(yaw), s=Math.sin(yaw)
      for (const f of feet) {
        const u = (phase+f.phase)%1, stance = bird ? .55 : .62
        const swing = Math.max(0,(u-stance)/(1-stance))
        const advance = distance/(distance+arc || 1)
        const reach = stride*stance*.5*advance*speed
        const lead = MathUtils.clamp(turn/(distance+arc || 1)*stride*stance*.5,-.42,.42)
        const dx = f.x*Math.cos(lead)+f.z*Math.sin(lead)
        const dz = f.z*Math.cos(lead)-f.x*Math.sin(lead)+reach
        target.set(root.position.x+scale*(dx*c+dz*s),0,root.position.z+scale*(dz*c-dx*s))
        if (snap || f.last<0) f.plant.copy(target)
        else if (swing || u<f.last) {
          const from = progress((f.last-stance)/(1-stance))
          const to = u<f.last ? 1 : progress(swing)
          f.plant.lerp(target,(to-from)/Math.max(1e-8,1-from))
        }
        f.last=u
        const x=(f.plant.x-root.position.x)/scale, z=(f.plant.z-root.position.z)/scale
        const lift = Math.sin(Math.PI*swing)**2*speed
        f.foot.position.set(x*c-z*s,base+lift*(bird ? .057 : .083),x*s+z*c)
        f.foot.rotation.x = lift*.21*Math.cos(swing*Math.PI)
        const reach2 = (f.foot.position.x-f.x)**2 + (f.foot.position.z-f.z)**2
        const hip = Math.sqrt(Math.max(.001,4*length*length-reach2))
        f.upper.position.set(f.x,Math.min(height,f.foot.position.y+hip),f.z)
        // Two equal links, opposite bend poles for carpus and hock.
        axis.subVectors(f.foot.position,f.upper.position)
        const span=axis.length()
        axis.normalize()
        pole.set(0,0,f.end===1 ? 1 : -1)
        pole.addScaledVector(axis,-pole.dot(axis)).normalize()
        f.lower.position.copy(f.upper.position).lerp(f.foot.position,.5)
          .addScaledVector(pole,Math.sqrt(Math.max(0,length*length-span*span*.25)))
        f.upper.quaternion.setFromUnitVectors(down,axis.subVectors(f.lower.position,f.upper.position).normalize())
        f.lower.quaternion.setFromUnitVectors(down,axis.subVectors(f.foot.position,f.lower.position).normalize())
        // A folded leg stays above the floor. The feathered thigh nests
        // inside the breast as the animal settles.
        f.upper.scale.y = 1-.025*sit
      }
    }}
  return gait
}

// Solve the vertical target with the beak/muzzle pitch held independently.
// Positive pitch dips local +Z. Both pivots stay on their original arcs.
export function lowerHead(neck: Group, head: Group, goal: number, pitch: number,
  tipY: number, tipZ: number, weight: number) {
  if (!weight) return
  const p = head.position
  const y = goal - neck.parent!.position.y - neck.position.y - tipY*Math.cos(pitch) + tipZ*Math.sin(pitch)
  const angle = Math.acos(MathUtils.clamp(y/Math.hypot(p.y,p.z),-.999,.999))-Math.atan2(p.z,p.y)
  neck.rotation.x = MathUtils.lerp(neck.rotation.x,angle,weight)
  head.rotation.x = MathUtils.lerp(head.rotation.x,pitch-angle,weight)
  neck.rotation.y *= 1-weight
  head.rotation.y *= 1-weight
  head.rotation.z *= 1-weight
}
