import type { DataTexture, Group } from 'three'
import { seatHeading, windowEye } from '../world/cabin'
import { Upholstery } from './upholstery'
import { body, flax, moss, type V } from './workshop'

export function cushions(cloth:Upholstery) {
  const {x,z,w}=body('window-seat')
  // The lower roll and the crowned, deformable top share a welt.
  cloth.cushion(moss,x,.509,z,w-.08,.14,.774)
  cloth.sheet(moss,64,18,w,.78,(u,v)=>{
    const a=2*u-1, b=1-2*v
    const rim=Math.max(Math.abs(a)**54,Math.abs(b)**13)
    return [x+a*(w/2-.064-.034*b**12),.645-.105*rim-.009*b*b,
      z+b*(.384-.035*a**32)]
  })
  // Rest the tilted backs on a low bolster and tuck their feet into the pad.
  cloth.cushion('#396c65',-2.978,.775,2.532,.344,.305,.58,0,0,-.09,true)
  cloth.cushion(flax,-2.768,.85,2.505,.59,.235,.584,0,.09,-.96,true)
  cloth.cushion('#d79237',-2.512,.827,2.535,.506,.213,.526,0,-.12,-1.05,true)
}

// Cross-sections along +X, from the hip, over the bent knee, into the
// tucked shin. Keep the cut ends underneath the upholstery.
const profile = [
  [-.25,.57,.012,.081],[-.208,.68,.11,.12],[-.135,.716,.15,.132],[.03,.729,.147,.128],
  [.105,.732,.134,.12],[.135,.744,.139,.123],[.165,.746,.127,.117],
  [.216,.758,.133,.115],[.31,.771,.129,.112],[.397,.786,.127,.108],
  [.447,.796,.122,.106],[.491,.791,.121,.10],[.535,.774,.112,.087],
  [.566,.737,.098,.071],[.587,.684,.077,.05],[.597,.621,.043,.03],
  [.597,.572,.015,.04],
] as const

export function denim(group:Group, textile:DataTexture) {
  const jeans=new Upholstery()
  const rows=profile.length-1
  const slope=Math.cos(seatHeading)
  for (const side of [-1,1]) {
    function surface(angle:number,v:number,offset=0):V {
      const [x,y,h,r]=profile[Math.round(v*rows)]!
      const knee=Math.max(0,Math.min(1,(x-.31)/.16))
      const fold=(1-knee)*Math.sin(4*angle+v*7)*Math.sin(v*Math.PI)
      const cap=knee*.042*Math.sin(angle)**2
      const z=windowEye.z+.07-slope*x*.9+side*(.113+.014*v)
      return [windowEye.x+x*.88-.026*side*v+.012*fold-cap,
        y+(h+offset)*Math.cos(angle)+.009*fold-side*.019*v-.3*cap,
        z+(r*(1-.1*v)+offset)*Math.sin(angle)]
    }
    jeans.sheet('#344c68',20,rows,1.2,1.42,(u,v)=>surface((2*u-1)*Math.PI,v))
    // Darken the inside of the folds and the contact along the inseam.
    const cloth=jeans.pieces[jeans.pieces.length-1]!
    const colors=cloth.getAttribute('color'), p=cloth.getAttribute('position')
    for (let i=0;i<p.count;i++) {
      const depth=Math.max(0,1-Math.abs(p.getZ(i)-windowEye.z-.07+slope*(p.getX(i)-windowEye.x))*13)
      const x=p.getX(i)-windowEye.x
      const crease=Math.exp(-(((x-.152)/.024)**2))
      const fade=Math.exp(-(((x-.365)/.12)**2))
      const ao=(1-.43*depth)*Math.min(1,.52+2.18*(p.getY(i)-.64))*(1-.32*crease+.24*fade)
      colors.setXYZ(i,colors.getX(i)*ao,colors.getY(i)*ao,colors.getZ(i)*ao)
    }
    // A folded seam with two narrow lines of contrasting topstitching.
    jeans.sheet('#263e60',2,rows,.017,.88,(u,v)=>surface(.47+u*.155,v,.002))
    for (const a of [.499,.584])
      jeans.sheet('#ce9b65',1,rows,.002,.88,(u,v)=>surface(a+u*.016,v,.0025))
  }
  // A short knit hem overlaps the hips at the very bottom of a deep
  // downward look, so the two trouser legs never end against the pillow.
  const hem=[[.71,.12],[.85,.153],[.879,.155],[.89,.16],[.917,.158],
    [.921,.151],[.934,.16],[.965,.145],[1.02,.11],[1.08,.05],[1.09,0]] as const
  jeans.sheet('#dab987',48,hem.length-1,1.18,.42,(u,v)=>{
    const [y,r]=hem[Math.round(v*(hem.length-1))]!
    const a=2*Math.PI*u
    const radius=r*(1+.017*Math.cos(18*a)*Math.sin(v*Math.PI))
    return [windowEye.x-.18+radius*Math.cos(a),y+.007*Math.sin(4*a)*r,
      windowEye.z+.06+radius*1.51*Math.sin(a)]
  })
  const legs=jeans.sew(group,textile)
  legs.name='seated jeans'
  legs.visible=false
  return legs
}
