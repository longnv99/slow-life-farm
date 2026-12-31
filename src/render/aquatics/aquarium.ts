import {
  Box3, Frustum, Group, Matrix4, Ray, Vector3, type PerspectiveCamera, type Texture,
} from 'three'
import type { FarmSession } from '../../farm/session'
import type { FishSpecimen } from '../../fishing/catalog'
import { aquariumAnchor, entry, picture, sash } from '../../world/cabin'
import { land } from '../../world/layout'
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
function behindWall(eye: Vector3) {
  if (eye.x>5 || eye.x< -5) return true
  if (eye.z>=picture.z && eye.z<=10) return false
  const back = eye.z>10
  const t = ((back ? 10 : picture.z)-eye.z)/(z-eye.z)
  const at = eye.x+(x-eye.x)*t
  const margin = t*(.26+.64*Math.abs((x-eye.x)/(z-eye.z)))
  if (back) return Math.abs(at-sash.x)>.8+margin
  return (at<picture.left-margin || at>picture.right+margin) &&
    Math.abs(at-entry.x)>entry.width*.5+margin
}

export function aquariumView(buffer: ArrayBuffer, skin: Texture, models?: ArrayBuffer) {
  const group = new Group(), tank = cove(buffer), school = shoal(skin,models)
  group.position.set(x,y,z)
  group.rotation.y=-Math.PI/2
  group.add(tank.cabinet,tank.glass,school.mesh)
  group.visible=false
  const frustum = new Frustum(), viewProjection = new Matrix4()
  let last: FishSpecimen[] | undefined, actual=false, occupants: ReturnType<typeof lanes>=[]
  let elapsed=0, interest=0, orientation=1, range=1
  let marked = '', still = false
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
  function update(camera: PerspectiveCamera, session: FarmSession, dt:number, low:boolean, reduced:boolean, daylight:number) {
    const distance=camera.position.distanceTo(centre)
    group.visible=distance<12 && !behindWall(camera.position) &&
      frustum.setFromProjectionMatrix(viewProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
        .intersectsBox(bounds) && !document.hidden
    if (!group.visible) return
    orientation=camera.projectionMatrix.elements[0]!
    range=x-camera.position.x
    const level=distance>4.8 ? 2 : low || distance>2.45 ? 1 : 0
    const lamp=session.tankLight==='auto' ? daylight : Number(session.tankLight==='day')
    elapsed+=Math.min(.1,dt)
    const dirty=last!==session.inspection.specimens || actual!==session.trueSize
    const interval=level===2 ? .125 : low ? 1/30 : level===1 ? 1/24 : 0
    const advance=dirty || elapsed>=interval
    const step=advance && !reduced ? elapsed : 0
    if (advance) elapsed=0
    tank.update(level,step,lamp,daylight,!low && level===0 && !reduced)
    if (dirty) {
      last=session.inspection.specimens
      actual=session.trueSize
      const next=lanes(last.filter(f=>f.location==='tank'),actual,occupants)
      if (next.length!==occupants.length || next.some((s,i)=>s.fish.uid!==occupants[i]!.fish.uid ||
          s.fish.formId!==occupants[i]!.fish.formId))
        school.reset(next.map(s=>s.fish.formId))
      occupants=next
    }
    if (!occupants.length) {
      tank.marker.y=-10
      return
    }
    // Save the fine fins of large schools for inspection. Both LODs use
    // the same poses, so changing the view does not restart any fish.
    const simple = session.viewingTank ? low && occupants.length>4 : level>0 || occupants.length>12
    school.detail(simple)
    school.day.value=lamp
    const selected=session.viewingTank ? session.selectedFish : ''
    if (!step && !dirty && selected===marked && still===reduced) return
    still=reduced
    marked=selected
    tank.marker.y=-10
    if (step || dirty) {
      const watching=session.cat.mode==='fish' && Math.abs(session.cat.z-z)<.85
      interest+=(Number(watching)-interest)*(1-Math.exp(-step*1.5))
      swim(occupants,step,interest)
    }
    for (let i=0;i<occupants.length;i++) {
      const s=occupants[i]!
      const chosen=selected===s.fish.uid
      if (chosen) {
        tank.marker.copy(s.body.position)
        tank.marker.y=Math.min(1.202,tank.marker.y+s.half+.009)
        tank.marker.z+=.008
      }
      school.poses[i]!.copy(s.body.matrix)
      school.motions[i]!.set(s.time*(5.5+13/(1+s.fish.cm*.45))+s.phase,
        reduced ? 0 : .117,Number(chosen),Number(s.fish.speciesId===23))
    }
  }
  return { group, update, pick, dispose() { school.dispose(); tank.dispose() } }
}
