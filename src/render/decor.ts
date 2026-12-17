import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, TorusGeometry } from 'three'
import { decorations, slots } from '../farm/homestead'
import type { FarmSession } from '../farm/session'
import { anchors, shelves, type Ornament } from '../world/decor'
import { Parts } from './parts'

const pine = '#b87444', walnut = '#5d3828', honey = '#e8ac52', linen = '#ffe5ac'
const jade = '#437c70', leaf = '#769242', rose = '#c54f37', ink = '#303d40'

function craft(id: Ornament, group: Group) {
  const p = new Parts()
  const box = (color:string,x:number,y:number,z:number,w:number,h:number,d:number,tilt=0) =>
    p.add(new BoxGeometry(),color,x,y,z,w,h,d,0,0,tilt)
  const pot = (color:string,y:number,r:number,b:number,h:number) =>
    p.add(new CylinderGeometry(r,b,h,16),color,0,y,0,1,1,1)
  const loop = (color:string,x:number,y:number,r:number,width:number,z=0) =>
    p.add(new TorusGeometry(r,width,6,28),color,x,y,z,1,1,1)
  switch (id) {
    case 'vase':
      pot(jade,.085,.1,.067,.17)
      pot(linen,.19,.047,.1,.045)
      pot(jade,.225,.047,.04,.04)
      for (let i=-1;i<=1;i++) {
        const x = i*.091, y = .41-.06*Math.abs(i), z = i*.05
        p.add(new BoxGeometry(),leaf,x/2,(.21+y)/2,z/2,.008,y-.18,.01,i*.33,0,-i*.53)
        for (let j=0;j<7;j++) {
          const a = j*Math.PI*2/7
          p.oval(i ? linen : '#ff9a57',x+.031*Math.cos(a),y+.031*Math.sin(a),z,.019,.02,.02)
        }
        p.oval(honey,x,y,z+.014,.023,.024,.02)
      }
      break
    case 'planter':
      pot(rose,.075,.145,.095,.15)
      pot('#f59262',.147,.157,.157,.035)
      pot(walnut,.167,.14,.14,.01)
      for (let i=0;i<16;i++) {
        const a = i*2.4, r = .096-i*.005
        p.oval(i<8 ? jade : '#9ab85e',r*Math.sin(a),.18+i*.004,r*Math.cos(a),.04,.035,.085,-.22-i*.05,a)
      }
      break
    case 'rug':
      box(rose,0,.013,0,.35,.026,.235)
      for (const s of [-1,1]) {
        for (let i=-5;i<=5;i++) box(linen,s*.18,.009,i*.021,.033,.014,.012)
        box(honey,s*.14,.027,0,.018,.003,.235)
        box(jade,s*.115,.027,0,.017,.003,.235)
        p.add(new BoxGeometry(),linen,s*.052,.027,0,.06,.003,.06,0,.785)
      }
      break
    case 'cushion':
      p.oval('#db8246',0,.075,0,.19,.08,.151)
      p.oval(linen,0,.075,0,.194,.016,.156)
      for (let i=0;i<8;i++) p.oval(rose,0,.152,0,.016,.006,.068,0,i*.785)
      p.oval(honey,0,.157,0,.02,.007,.02)
      break
    case 'clock':
      box(walnut,0,.026,0,.32,.052,.14)
      p.oval(pine,0,.183,0,.164,.165,.074)
      p.oval(linen,0,.183,.046,.141,.14,.036)
      loop(honey,0,.183,.135,.009,.062)
      for(let i=0;i<12;i++) box(walnut,.11*Math.sin(i*Math.PI/6),.183+.11*Math.cos(i*Math.PI/6),.074,.012,.017,.012)
      box(ink,.033,.212,.083,.012,.102,.01,-.85)
      box(ink,-.021,.2,.083,.015,.071,.012,.88)
      break
    case 'painting':
      box(walnut,0,.16,0,.384,.32,.045)
      box(linen,0,.16,.023,.35,.284,.008)
      box('#84b4b6',0,.16,.028,.308,.246,.005)
      p.oval('#ffce69',.071,.209,.032,.042,.042,.005)
      p.oval(jade,0,.095,.032,.153,.058,.006)
      for (let i=-1;i<=1;i++) {
        box(walnut,i*.084,.116,.038,.012,.12,.012)
        p.oval(leaf,i*.084,.157-.025*i,.041,.035,.085-.01*i,.011)
      }
      box(pine,0,.021,0,.32,.042,.135)
      break
    case 'basket':
      pot(pine,.075,.166,.112,.15)
      for(let i=1;i<6;i++) pot(honey,i*.026,.12+i*.009,.12+i*.009,.012)
      loop(walnut,0,.16,.145,.013)
      for(let i=0;i<6;i++) p.oval(i%2? '#ea7632':honey,.095*Math.sin(i),.164,.095*Math.cos(i),.051,.053,.052)
      break
    case 'books':
      for (let i=0;i<3;i++) {
        const y=.03+i*.06, c=[jade,rose,walnut][i]!
        box(c,0,y,0,.33-i*.027,.058,.22)
        box(linen,.006,y,-.006,.325-i*.027,.041,.216)
        for(const s of [-1,1]) box(honey,s*.1,y,.111,.018,.055,.006)
      }
      break
    case 'lantern':
      pot(ink,.028,.126,.136,.056)
      pot('#ffce72',.159,.089,.116,.21)
      for(const s of [-1,1]) for(const t of [-1,1]) box(ink,s*.078,.156,t*.078,.019,.22,.019)
      pot(ink,.29,.049,.147,.077)
      loop(walnut,0,.355,.053,.01)
      break
    case 'teapot':
      p.oval(jade,0,.108,0,.123,.11,.122)
      loop(honey,-.118,.117,.064,.016)
      box(jade,.126,.136,0,.053,.16,.061,-.65)
      pot(linen,.205,.074,.089,.024)
      p.oval(walnut,0,.231,0,.026,.018,.026)
      break
    case 'wreath':
      box(walnut,0,.02,0,.21,.04,.11)
      loop(leaf,0,.195,.148,.028)
      for(let i=0;i<22;i++) {
        const a=i*Math.PI/11,x=.145*Math.sin(a),y=.195+.145*Math.cos(a)
        p.oval(i%2?jade:leaf,x,y,0,.028,.05,.038,0,0,-a+.65)
        if(i%3===0) p.oval(rose,x,y,.037,.02,.02,.018)
      }
      break
    case 'figurine':
      p.oval(pine,0,.1,0,.12,.1,.163)
      p.oval(jade,0,.21,.066,.088,.09,.08)
      p.oval(honey,0,.19,.147,.055,.021,.05)
      for (const s of [-1,1]) {
        p.oval(linen,s*.085,.11,-.02,.049,.065,.13,-.3)
        p.oval(ink,s*.056,.23,.125,.014,.015,.013)
      }
  }
  const piece = p.finish(group)
  piece.geometry.computeBoundingBox()
  piece.geometry.translate(0,-piece.geometry.boundingBox!.min.y,0)
  return piece
}

export function displayCase() {
  const group = new Group(), p = new Parts()
  const board = (color:string,x:number,y:number,z:number,w:number,h:number,d:number) =>
    p.add(new BoxGeometry(),color,x,y,z,w,h,d)
  for (const {x,z,h,w,d} of shelves) {
    board(pine,x,h-.046,z,w,.092,d)
    board(walnut,x,h-.112,z,w-.03,.04,d-.03)
    board(jade,x,.18,z,w-.04,.07,d-.04)
    for(const s of [-1,1]) for (const t of [-1,1])
      board(walnut,x+s*(w/2-.065),.47,z+t*(d/2-.065),.08,.92,.08)
  }
  for (const {x,z,shelf} of anchors)
    board('#ce925b',x,shelf.h+.001,z,.41,.002,.41)
  p.finish(group)
  const pieces = new Map(decorations.map(id=>[id,craft(id,group)]))
  const marks = new Group()
  group.add(marks)
  for(const {x,z,shelf} of anchors) for(const s of [-1,1]) {
    board(linen,x,shelf.h+.006,z+s*.2,.41,.01,.012)
    board(linen,x+s*.2,shelf.h+.006,z,.012,.01,.41)
  }
  p.finish(marks)
  const cursor = new Mesh(new BoxGeometry(.414,.016,.414),new MeshBasicMaterial())
  marks.add(cursor)
  function update(session: FarmSession) {
    const { held, reason } = session.decor
    for (const piece of pieces.values()) piece.visible = false
    const layout = session.layout
    for (const entry of layout) {
      if (entry.id === held?.id) continue
      const piece = pieces.get(entry.id)!
      const {x,z,shelf} = anchors[slots.indexOf(entry.slot)]!
      piece.position.set(x,shelf.h+.002,z)
      piece.rotation.y = entry.rotation*Math.PI/180
      piece.visible = true
    }
    marks.visible = !!held
    if (!held) return
    const a = anchors[slots.indexOf(held.slot)]!
    cursor.visible = session.decor.marked
    cursor.position.set(a.x,a.shelf.h+.012,a.z)
    cursor.material.color.set(reason ? '#ff765a' : '#91ffba')
    const piece = pieces.get(held.id)!
    piece.visible = !reason
    piece.position.set(a.x,a.shelf.h+.02,a.z)
    piece.rotation.y = held.rotation*Math.PI/180
    return piece
  }
  return {group,update}
}
