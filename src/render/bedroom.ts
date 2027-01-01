import type { Mesh } from 'three'
import { memoryWall } from '../world/fixtures'
import { ease, fold, pressure, push, settle, touchTime } from '../world/wake'
import { bedside, dresser, lampPull, mattress, nightstandTop } from '../world/cabin'
import { body, dark, oak, honey, flax, cream, brass, half, tintParts, type Workshop, type V } from './workshop'
import { Upholstery } from './upholstery'

export function bedroom(a:Workshop) {
  const { board, cloth, paint } = a
  const { x, z, width:w, length:d, top } = mattress
  const head = z+d/2-.06
  board(dark,x,.265,z,w,.22,d)
  board(honey,x,.374,z,w+.022,.052,d+.015)
  for (const s of [-1,1]) for(const t of [-1,1]) {
    const px=x+s*(w/2-.07)
    board(oak,px,.19,z+t*(d/2-.07),.119,.372,.119)
    if (t>0) {
      board(oak,px,.705,head,.117,1.13,.11)
      a.rod(brass,px,1.286,head,.066,.045)
      paint.oval(oak,px,1.351,head,.064,.076,.064)
    }
  }
  for (let i=-7;i<=7;i++) {
    const u=i/7
    const h=.824-.106*u*u
    board(i%2 ? honey : '#ba773d',x+i*.097,.365+h/2,head,.1,h,.069)
  }
  a.curve(dark,.039,[[x-.76,1.089,head],[x-.44,1.168,head],[x,1.2,head],[x+.44,1.168,head],[x+.76,1.089,head]])
  cloth.cushion(cream,x,top-.112,z-.044,w,.252,d-.08)
  const p=bedside.pillow
  for(const s of [-1,1]) {
    cloth.cushion('#f1bd86',x+s*.385,p.y+.076,p.z+.112,.754,.301,.486,-.71+s*.084,s*.079,s*.062,true)
    cloth.cushion('#fff3d8',x+s*(x-p.x),p.y+.005,p.z-.081+.019*s,.812,.283,.568,-.22+s*.032,s*.111,-s*.037,true)
  }
  // Bound albums and a posy sit behind the drawer's moving grip.
  for(let i=0;i<3;i++) {
    const cx=dresser.x+.422+i*.022
    a.box(i%2 ? dark : '#395347',cx,1.09+i*.058,dresser.z,.401,.058,.292,0,i*.072)
    a.box(flax,cx,1.09+i*.058,dresser.z-.008,.389,.044,.297,0,i*.072)
  }
  a.vase(dresser.x-.452,1.06,dresser.z,1.326)
  const night=body('nightstand')
  board(oak,night.x,.32,night.z,.547,.572,.515)
  board(honey,night.x,.617,night.z,.62,.055,.6)
  for (let i=0;i<2;i++){
    board('#d79b66',night.x,.203+.24*i,night.z-.263,.478,.213,.043)
    a.rod(brass,night.x,.203+.24*i,night.z-.298,.031,.064,half)
  }
  a.lamp(night.x,nightstandTop,night.z,.214)
  const pullX=night.x+lampPull.x, pullZ=night.z+lampPull.z
  a.rod(brass,pullX,lampPull.y+.09,pullZ,.005,.18)
  paint.oval(brass,pullX,lampPull.y,pullZ,.025,.036,.025,0,0,0,8)
  // Permanent rails and hanging cord share the cabin batches. Empty albums
  // require no extra textures or draws and remain usable offline.
  const wall = memoryWall, cy = wall.base!+wall.h/2
  board('#90603a',wall.x,cy,9.848,wall.w,wall.h,.072)
  for (const side of [-1,1]) {
    board(dark,wall.x,cy+side*.525,9.797,1.66,.07,.063)
    board(honey,wall.x,cy+side*.487,9.787,1.54,.016,.036)
    board(oak,wall.x+side*.795,cy,9.797,.07,.997,.063)
    a.rod(brass,wall.x+side*.79,cy+.52,9.761,.019,.015,half)
    a.rod(brass,wall.x+side*.79,cy-.52,9.761,.019,.015,half)
  }
  a.curve(flax,.006,[[wall.x-.77,cy+.416,9.782],[wall.x,cy+.353,9.782],[wall.x+.77,cy+.416,9.782]])
  for (let i=-2;i<=2;i++) {
    const py = cy+.353+.011*i*i
    a.box(honey,wall.x+i*.289,py,9.742,.026,.102,.025,0,0,i*.16)
    a.box(brass,wall.x+i*.289,py,9.728,.03,.009,.006,0,0,i*.16)
  }

  // Pressed sprigs between a pair of narrow rails.
  const prints=paint.pieces.length
  for(let j=0;j<2;j++) {
    const cx=x-.34+j*.68
    board(dark,cx,1.958,9.836,.594,.742,.041)
    a.box('#fff1d0',cx,1.958,9.807,.529,.677,.026)
    a.curve('#695532',.006,[[cx-.09,1.705,9.787],[cx,1.94,9.786],[cx+.055,2.128,9.786]])
    for(let i=0;i<8;i++)
      paint.oval(j ? '#868c4e' : '#a66233',cx-.053+.015*i+(i%2 ? .068 : -.068),1.81+i*.045,9.778,
        .037,.092,.007,0,0,i%2 ? -.994 : .84,7)
  }

  tintParts(paint,prints,'print')

  // The quilt stays a separate mesh. Its free edge, in mattress space,
  // terminates at the contact height reserved for the hand.
  const quilt=new Upholstery()
  const hem=bedside.hem
  // A rolled edge turns down at the sides and foot. The ridges run
  // obliquely from the gathered corners and relax over the centre.
  const surface=(u:number,v:number):V=>{
    const side=2*u-1, dist=Math.abs(side)
    const drop=Math.max(0,(dist-.8)*5), foot=Math.max(0,1-v*6)
    const seam=Math.sin(31*u+6*v)+.56*Math.sin(63*u-5*v)
    const fold=.022*Math.sin(11*u+4*v)+.011*Math.cos(27*u-5*v)+.009*seam
      +.026*Math.exp(-((v-.19-.32*dist)**2)*178)
      -.027*Math.exp(-((v-.25-.32*dist)**2)*192)
    const edge=.029*Math.cos(31*v+side)+.012*Math.sin(48*v-side*4)
    const radius=w/2-.048
    const span=radius*Math.min(1,dist/.8)+.122*Math.sin(drop*1.97)+edge*drop
    const reach=(hem.z-z+d/2-.05)/5
    return [
      x+Math.sign(side)*span,
      top+.114+fold-.382*drop**1.52-.342*foot**1.52+.19*foot*drop,
      hem.z+Math.max(-5,(v-1)*6)*reach-.116*Math.sin(foot*1.84)
        +.017*seam*foot+.039*v*Math.sin(9*u+.12),
    ]
  }
  quilt.sheet('#688b80',56,36,2.25,1.96,surface)
  for (const band of [.231,.265,.295,.78,.82])
    quilt.sheet(band===.82 ? '#994435' : flax,56,1,2.25,.023,(u,v)=>{
      const [cx,y,cz]=surface(u,band+v*.011)
      return [cx+(u-.5)*.016,y+.006,cz]
    })
  // Distribute each hand's correction along a whole strip of lining.
  // Pinning only one vertex would pull the next row back through the cuff.
  const crest=.75
  const contacts=[.1875,.421875].map((u,i)=>{
    const [cx,y,cz]=surface(u,.86+.14*crest)
    const target=i===0 ? hem.x : 2*bedside.lying.x-hem.x
    return {u,dx:target-cx-.017*(u-.5),dy:hem.y-y-.057,dz:hem.z-cz-.03}
  })
  const cuff=(u:number,v:number):V=>{
    const [cx,y,cz]=surface(u,.86+.14*v)
    const curl=Math.sin(Math.min(1,v/crest)*Math.PI/2)
    const turn=Math.max(0,(v-crest)/(1-crest))
    const contact=contacts[u<.305 ? 0 : 1]!
    const pin=1-ease(Math.abs(u-contact.u)/.115)
    return [
      cx+.017*(u-.5)+contact.dx*pin,
      y+.005+curl*(.052+contact.dy*pin)-.078*turn*turn,
      cz+curl*(.03+contact.dz*pin)+.012*turn,
    ]
  }
  quilt.sheet('#ffe9c6',64,12,2.25,.27,cuff)
  for(const band of [.12,.19]) quilt.sheet('#c89563',64,1,2.25,.008,(u,v)=>{
    const [cx,y,cz]=cuff(u,band+.026*v)
    return [cx+.009*(u-.5),y+.005,cz]
  })
  return quilt
}

// Precompute the falloff in the undeformed sheet once. The folded edge,
// embroidery and lining all follow the same displacement, including H06.
export function drape(mesh: Mesh) {
  const positions = mesh.geometry.getAttribute('position')
  const base = positions.array.slice()
  const weights = new Float32Array(positions.count)
  const palms = new Float32Array(positions.count)
  const span = bedside.lying.x-bedside.hem.x
  for (let i=0;i<positions.count;i++) {
    const dx = positions.getX(i)-bedside.lying.x
    const z = positions.getZ(i)
    weights[i] = ease((z-7.91)/.81)*ease((.94-Math.abs(dx))/.64)
    palms[i] = (1-ease((Math.abs(Math.abs(dx)-span)-.065)/.1)) *
      (1-ease((Math.abs(z-bedside.hem.z)-.105)/.12))
  }
  let last = 0, lastLift = 0, lastPress = 0
  return (time:number, waking = false) => {
    if (time >= 3.44 && last === 1 && !lastLift && !lastPress) return
    const slide = waking ? push(time) : ease((time-touchTime)/.58)
    const lift = fold(slide)+(waking ? settle(time) : 0)
    const press = waking ? pressure(time) : 0
    if (last === slide && lastLift === lift && lastPress === press) return
    last = slide
    lastLift = lift
    lastPress = press
    for (let i=0;i<positions.count;i++) {
      const w = weights[i]!
      if (!w) continue
      positions.setY(i,base[3*i+1]!+w*(lift+.062*(1-w)*slide)-palms[i]!*press)
      positions.setZ(i,base[3*i+2]!-.18*w*slide)
    }
    positions.needsUpdate = true
  }
}
