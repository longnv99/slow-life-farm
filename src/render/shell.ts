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

// Outside faces only. The picture window, door swing and ridge all
// remain cuts in the same shell as the room.
export function facade(b:Batch, height:number) {
  const oak='#9e5a31', light='#d29659', umber='#66351e'
  const ridge=height+5*gable.slope
  const angle=Math.atan(gable.slope)
  const face=picture.z-gable.overhang-.13
  const peak=ridge-.22
  // Recessed gable boards, double bargeboards and a pegged king post.
  for(let i=-17;i<=17;i++){
    const h=peak-3.63-Math.abs(i*.247)*gable.slope
    b.board(i%3 ? '#c1814a' : '#ce8952',i*.247,3.63+h/2,1.866,.244,h,.088)
  }
  b.board(oak,0,3.81,face,8.96,.22,.22)
  b.board(oak,0,4.93,face,.253,2.31,.252)
  for(const s of [-1,1]){
    const span=5+gable.eave
    b.board(oak,s*span/2,ridge-span*gable.slope/2,face,span/Math.cos(angle),.284,.21,-s*angle)
    b.board(light,s*span/2,ridge-span*gable.slope/2+.065,face-.114,span/Math.cos(angle),.053,.041,-s*angle)
    b.board(umber,s*1.07,4.415,face,2.316,.19,.186,s*.476)
    for(const [x,y] of [[.07,3.82],[.07,5.86],[2.04,4.91],[3.98,3.82]] as const)
      b.put('pot','#45362c',s*x,y,face-.141,.067,.035,.067,Math.PI/2)
    // Overlapping slate courses follow the slope, sharing the box batch.
    for(let i=0;i<19;i++){
      const u=span*(i+.5)/19
      b.put('box',i%3 ? '#41464b':'#4e5053',s*u,ridge-u*gable.slope+.088,6,
        span/19/Math.cos(angle)+.018,.043,9.48,0,0,-s*angle+.05*s)
    }
    b.board(umber,s*5.09,1.72,2,.235,3.45,.31)
    b.board(oak,entry.x+s*1.003,1.295,1.886,.229,2.59,.244)
    b.board(light,entry.x+s*.935,1.26,1.74,.037,2.52,.033)
  }
  for(let i=-5;i<=5;i++) b.board('#bc7849',entry.x+i*.182,3.044,1.85,.18,.86,.103)
  // Overlap the bevel at the head and stop short of the swept leaf
  // (closed front Z 2.075). This seals both bright upper corners.
  b.board(umber,entry.x,2.567,1.881,2.297,.252,.347)
  b.board(light,entry.x,2.71,1.785,2.376,.056,.25)
  const centre=(picture.left+picture.right)/2
  for(const x of [picture.left,picture.right]) b.board(oak,x,1.81,1.842,.129,2.58,.156)
  for(const y of [picture.sill,picture.head]){
    b.board(umber,centre,y,1.808,4.684,.135,.209)
    b.board(light,centre,y+.061,1.776,4.746,.041,.251)
  }
  for(let i=0;i<16;i++) b.board(oak,picture.left+.14+i*.275,.25,1.87,.272,.479,.088)
}
