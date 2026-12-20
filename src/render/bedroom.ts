import { bedside, dresser, mattress } from '../world/cabin'
import { body, dark, oak, honey, flax, cream, brass, half, type Workshop, type V } from './workshop'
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
    board(i%2 ? honey : '#ba773d',x+i*.101,.365+h/2,head,.1,h,.069)
  }
  a.curve(dark,.039,[[x-.8,1.089,head],[x-.44,1.168,head],[x,1.2,head],[x+.44,1.168,head],[x+.8,1.089,head]])
  cloth.cushion(cream,x,top-.112,z-.044,w,.252,d-.08)
  const p=bedside.pillow
  for(const s of [-1,1]) {
    cloth.cushion('#f1bd86',x+s*.385,p.y+.047,p.z+.125,.754,.266,.513,-.55,s*.06,0,true)
    cloth.cushion('#fff3d8',x+s*(x-p.x),p.y-.022,p.z-.081,.799,.242,.554,-.21,s*.09,0,true)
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
  a.lamp(night.x,.645,night.z,.214)
  // Pressed sprigs between a pair of narrow rails.
  for(let j=0;j<2;j++) {
    const cx=x-.34+j*.68
    board(dark,cx,1.958,9.836,.594,.742,.041)
    a.box('#fff1d0',cx,1.958,9.807,.529,.677,.026)
    a.curve('#695532',.006,[[cx-.09,1.705,9.787],[cx,1.94,9.786],[cx+.055,2.128,9.786]])
    for(let i=0;i<8;i++)
      paint.oval(j ? '#868c4e' : '#a66233',cx-.053+.015*i+(i%2 ? .068 : -.068),1.81+i*.045,9.778,
        .037,.092,.007,0,0,i%2 ? -.994 : .84,7)
  }

  // The quilt stays a separate mesh. Its free edge, in mattress space,
  // terminates at the contact height reserved for the hand.
  const quilt=new Upholstery()
  const surface=(u:number,v:number):V=>{
    const side=u*2-1
    const sag=Math.max(0,Math.abs(side)-.805)*5.13
    const foot=Math.max(0,.15-v)/.15
    const ripple=.017*Math.sin(36*u+v*6)+.009*Math.cos(73*u+v*4)+.013*Math.sin(16*u-9*v)
    return [x+side*(w*.612-.135*sag)+ripple*sag,
      top+.107+ripple-.263*sag**1.56-.223*foot**1.75+.045*Math.sin(v*17)*v*v,
      z-d/2+1.627*(v-.15)-.042+.248*foot+.034*Math.sin(11*u)*v]
  }
  quilt.sheet('#739389',48,26,2.1,1.8,surface)
  for (const band of [.24,.29,.33,.85,.891,.96])
    quilt.sheet(band===.891 ? '#994435' : flax,48,2,2.1,.032,(u,v)=>{
      const [x,y,z]=surface(u,band+v*.016)
      return [x+(u-.5)*.014,y+.008,z]
    })
  quilt.sheet('#ffdfad',48,7,2.1,.19,(u,v)=>{
    const [x,y,z]=surface(u,.914+.1*v)
    return [x+.021*(u-.5),y+.016+.022*Math.sin(v*Math.PI),z+.018]
  })
  return quilt
}
