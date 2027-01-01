import {
  Box3, Frustum, Group, Matrix4, Ray, Vector3, type PerspectiveCamera, type Texture,
} from 'three'
import type { FarmSession } from '../../farm/session'
import type { FishSpecimen } from '../../fishing/catalog'
import { aquariumAnchor, entry, picture, sash } from '../../world/cabin'
import { land } from '../../world/layout'
import type { Level } from '../adaptive'
import { cove } from './cove'
import { shoal } from './shoal'
import { lanes, swim } from './swim'

const {x,y,z} = aquariumAnchor
const base = land.level+y
const centre = new Vector3(x,base+1.035,z)
const bounds = new Box3(new Vector3(x-.26,base,z-.63),new Vector3(x+.26,base+1.36,z+.63))

// Keep views through the door and both windows, but never tick the
// aquarium across a solid wall. The few unobstructed outdoor sightlines
// use the same distant LOD as the indoor view from the opposite wall.
function behindWall(eye: Vector3, session: FarmSession) {
  if (eye.x>5 || eye.x< -5) return true
  if (eye.z>=picture.z && eye.z<=10) return false
  if (eye.z>10) {
    const shutter=session.fixtures.window
    if (!shutter.progress || eye.x>=sash.x+.8) return true
    // Project the full tank width onto both planes. The sliding panel sits
    // inside the rear wall, so oblique sightlines shift between the two.
    const left=(bounds.min.x-eye.x)/(eye.z-bounds.min.z)
    const right=(bounds.max.x-eye.x)/(eye.z-bounds.max.z)
    if (eye.x+right*(eye.z-10)<sash.x-.8 || eye.x+left*(eye.z-10)>sash.x+.8) return true
    const offset=eye.z-sash.z
    return eye.x+left*offset>=shutter.body.x-.8 && eye.x+right*offset<=shutter.body.x+.8
  }
  const t = (picture.z-eye.z)/(z-eye.z)
  const at = eye.x+(x-eye.x)*t
  const margin = t*(.26+.64*Math.abs((x-eye.x)/(z-eye.z)))
  return (at<picture.left-margin || at>picture.right+margin) &&
    Math.abs(at-entry.x)>entry.width*.5+margin
}

// Recompute only on a stock, scale or profile change. Reserve detailed fins
// for the largest visible fish, even if all 20 would pass the size threshold.
function closeDetail(fish: ReturnType<typeof lanes>, profile: Level) {
  if (profile==='high') return false
  const threshold=profile==='low' ? .15 : .11
  const budget=profile==='low' ? 1 : 3
  const large=fish.filter(s=>s.size>=threshold).sort((a,b)=>b.size-a.size)
  if (!large.length) return true
  if (large.length===fish.length && large.length<=budget) return false
  const detailed=large.slice(0,budget)
  return fish.map(s=>!detailed.includes(s))
}

export function aquariumView(buffer: ArrayBuffer, skin: Texture, models: ArrayBuffer) {
  const group = new Group(), tank = cove(buffer), school = shoal(skin,models)
  group.position.set(x,y,z)
  group.rotation.y=-Math.PI/2
  group.add(tank.cabinet,tank.glass,school.mesh)
  group.visible=false
  const frustum = new Frustum(), viewProjection = new Matrix4()
  let last: FishSpecimen[] | undefined, actual=false, occupants: ReturnType<typeof lanes>=[]
  let elapsed=0, interest=0, orientation=1, range=1
  let lastProfile: Level | undefined, near: ReturnType<typeof closeDetail> = true
  let marked = '', still = false
  // Track the last rendered position, including collision avoidance. The
  // optical zoom leaves the entire dolly path on the room side of the glass.
  const tracking = new Vector3()
  function frame(eye: {x:number; y:number; z:number; yaw:number; pitch:number; fov:number},
    session: FarmSession, aspect: number, dt: number, steady: boolean) {
    const subject=session.followFish && occupants.find(s=>s.fish.uid===session.selectedFish)
    const p=subject ? subject.body.position : undefined
    const blend=steady ? 1 : 1-Math.exp(-Math.min(.1,dt)*5)
    tracking.x+=((p?.x ?? 0)-tracking.x)*blend
    tracking.y+=((p ? p.y-1.025 : 0)-tracking.y)*blend
    tracking.z+=((subject ? 1 : 0)-tracking.z)*blend
    const full=Math.max(.72/aspect,.345)
    const close=Math.max(.29/aspect,.165)
    eye.x=x-1.31
    eye.y=base+1.025+tracking.y
    eye.z=z+tracking.x
    eye.yaw=-Math.PI/2
    eye.pitch=0
    eye.fov=360/Math.PI*Math.atan2(full+(close-full)*tracking.z,1.085)
  }

  const screen = new Vector3()
  function pick(nx:number, ny:number) {
    if (!group.visible || !school.mesh.visible) return
    const inverse=new Matrix4().copy(viewProjection).invert()
    const origin=new Vector3(nx,ny,-1).applyMatrix4(inverse)
    const direction=new Vector3(nx,ny,1).applyMatrix4(inverse).sub(origin).normalize()
    const ray=new Ray(origin,direction).applyMatrix4(inverse.copy(group.matrixWorld).invert())
    const index=school.hit(ray)
    if (index!==undefined) return occupants[index]?.fish.uid
    // A forgiving touch target around the nearest tiny silhouette.
    let best=1, uid:string | undefined
    for (const s of occupants) {
      const p=s.body.position
      screen.set(x-p.z,base+p.y,z+p.x).applyMatrix4(viewProjection)
      const scale=orientation/(range-p.z)
      const dx=(nx-screen.x)/Math.max(.027,(s.reach+.008)*scale)
      const dy=(ny-screen.y)/Math.max(.048,(s.half+.008)*viewProjection.elements[5]!/(range-p.z))
      const error=dx*dx+dy*dy
      if (error<best) {
        best=error
        uid=s.fish.uid
      }
    }
    return uid
  }
  function update(camera: PerspectiveCamera, session: FarmSession, dt:number, profile:Level, reduced:boolean, daylight:number) {
    if (!session.viewingTank) tracking.set(0,0,0)
    const low=profile==='low'
    const distance=camera.position.distanceTo(centre)
    group.visible=!document.hidden && distance<12 && !behindWall(camera.position,session) &&
      frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
        .intersectsBox(bounds)
    if (!group.visible) return
    orientation=camera.projectionMatrix.elements[0]!
    range=x-camera.position.x
    const level=distance>4.8 ? 2 : low || distance>2.45 ? 1 : 0
    const lamp=session.tankLight==='auto' ? daylight : Number(session.tankLight==='day')
    elapsed+=Math.min(.1,dt)
    const dirty=last!==session.inspection.specimens || actual!==session.trueSize
    const interval=level===2 ? .125 : low ? 1/30 : level===1 ? 1/24 : 0
    const advance=dirty || elapsed>=interval
    const step=advance && dt>0 && !reduced ? elapsed : 0
    if (advance) elapsed=0
    tank.update(level,step,lamp,daylight,!low && level===0 && !reduced,session.fixtures.style.tank,
      session.viewingTank ? session.tankGesture : undefined, reduced)
    if (session.tankGesture) delete session.tankGesture
    if (dirty) {
      const resized=actual!==session.trueSize
      last=session.inspection.specimens
      actual=session.trueSize
      const next=lanes(last.filter(f=>f.location==='tank'),actual,occupants)
      if (next.length!==occupants.length || next.some((s,i)=>s.fish.uid!==occupants[i]!.fish.uid ||
          s.fish.formId!==occupants[i]!.fish.formId)) {
        school.reset(next.map(s=>s.fish.formId))
        lastProfile=undefined
      }
      if (resized) lastProfile=undefined
      occupants=next
    }
    if (!occupants.length) {
      tank.halo.set(0,0)
      return
    }
    if (profile!==lastProfile) {
      near=closeDetail(occupants,profile)
      lastProfile=profile
    }
    school.detail(!session.viewingTank && (level>0 || occupants.length>12) ? true : near)
    school.day.value=lamp
    const selected=session.viewingTank ? session.selectedFish : ''
    if (!step && !dirty && selected===marked && still===reduced) return
    still=reduced
    marked=selected
    tank.halo.set(0,0)
    if (step || dirty) {
      const watching=session.cat.mode==='fish' && Math.abs(session.cat.z-z)<.85
      interest+=(Number(watching)-interest)*(1-Math.exp(-step*1.5))
      swim(occupants,step,interest,tank.feed,tank.tap)
    }
    for (let i=0;i<occupants.length;i++) {
      const s=occupants[i]!
      const chosen=selected===s.fish.uid
      if (chosen) {
        tank.focus.copy(s.body.position)
        tank.halo.set(s.reach+.034,s.half+.029)
      }
      school.poses[i]!.copy(s.body.matrix)
      school.motions[i]!.set(s.stroke,reduced ? 0 : s.amplitude,Number(chosen),Number(s.fish.speciesId===23))
      school.bends[i]!.set(reduced ? 0 : s.bend,s.style==='betta' ? 1 : s.style==='ray' ? 2 : 0)
    }
  }
  return { group, frame, update, pick, dispose() { school.dispose(); tank.dispose() } }
}
