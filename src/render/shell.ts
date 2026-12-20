import { entry, picture, sash } from '../world/cabin'
import { bodies } from '../world/layout'
import { gable } from '../world/shelter'
import type { Batch } from './batch'

// All stationary cuts share the existing timber and glass batches.
export function shell(b: Batch, height: number) {
  const oak = '#975c37', pine = '#dfab76', dark = '#633d2a'
  const { left, right, sill, head, z } = picture
  const w = right-left, x = (left+right)/2
  for (const wall of bodies) {
    if (wall.kind !== 'wall' || !wall.id.startsWith('cabin-') || wall.id === 'cabin-picture') continue
    const side = wall.d > wall.w
    const n = Math.ceil(Math.max(wall.d,wall.w)/.235)
    for (let i=0;i<n;i++) {
      const u = (i+.5)/n-.5
      b.board(pine,wall.x+(side ? 0 : u*wall.w),(wall.base ?? 0)+wall.h/2,
        wall.z+(side ? u*wall.d : 0),side ? wall.w : wall.w/n,wall.h,side ? wall.d/n : wall.d)
    }
    if (!wall.base) b.board(oak,wall.x,.109,wall.z,side ? .28 : wall.w,.218,side ? wall.d : .28)
  }
  b.board(oak,x,sill/2,z,w,sill,.2)
  b.board(pine,x,(height+head)/2,z,w,height-head,.2)
  b.put('pane','#dbefed',x,(sill+head)/2,z,w,head-sill,.012)
  for (const at of [left,...picture.bars,right]) {
    const jamb = at===left || at===right
    b.board(jamb ? oak : dark,at,(sill+head)/2,z,jamb ? .112 : .035,head-sill,jamb ? .27 : .073)
  }
  for (const y of [sill,picture.rail,head]) {
    b.board(oak,x,y,z,w+.12,y===picture.rail ? .045 : .124,y===picture.rail ? .09 : .29)
  }
  b.board(dark,x,head+.106,z+.1,w+.46,.074,.18)
  b.board(oak,0,3.62,z+.284,9.74,.35,.186)
  b.put('plank',dark,0,3.69,z+.445,9.62,.211,.09)
  b.put('plank',oak,0,3.806,z+.43,9.46,.055,.126)
  for(const side of [-1,1])for(const at of [2.23,5.055,8.835,9.766])
    b.board(oak,side*4.82,1.726,at,.157,3.45,.164)
  b.board(oak,entry.x,(height+2.5)/2,z,entry.width,height-2.5,.23)
  for (const s of [-1,1]) {
    b.board(oak,entry.x+s*.965,1.26,z,.105,2.52,.23)
    b.board(dark,entry.x+s*.933,1.26,z+.041,.104,2.52,.054)
    b.board(oak,sash.x+s*.854,1.65,10,.109,1.42,.22)
    b.board(oak,sash.x+sash.travel/2,1.65+s*.7,sash.z+.05,3.5,.094,.193)
    b.put('box','#483a32',sash.x+sash.travel/2,1.65+s*.651,sash.z,3.36,.008,.079)
  }
  // Tongue and groove lining follows the existing pitched roof. Leave
  // space for the underside of each rafter and the king post at the tie.
  const pitch = Math.atan(gable.slope), ridge = height+5*gable.slope
  b.board(dark,0,ridge-.22,6,.25,.36,8)
  for (const s of [-1,1]) {
    const y = ridge-2.5*gable.slope
    const len = 5/Math.cos(pitch)
    for (let i=0;i<35;i++) b.board('#e1aa70',s*2.5,y-.122,2+(i+.5)*8/35,len,.082,8/35,-s*pitch)
    for (let i=0;i<=8;i++) b.board(oak,s*2.5,y-.295,2.22+i*.945,len,.268,.168,-s*pitch)
    b.board(dark,s*4.82,3.34,6,.188,.265,8)
  }
  for (const at of [2.22,5.055,8.835]) {
    b.board(oak,0,3.42,at,9.72,.244,.215)
    b.board(oak,0,4.62,at,.21,2.22,.196)
    for (const s of [-1,1]) b.board(oak,s*3.34,3.954,at,2.05,.143,.135,-s*.574)
  }
}
