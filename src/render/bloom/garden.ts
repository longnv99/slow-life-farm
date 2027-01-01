import { Color, Vector3 } from 'three'
import { generator } from '../../world/layout'
import { Patch, type Plant } from './patch'

const tau = 2 * Math.PI
const radial = (a:number, r:number, y=0) => new Vector3(Math.sin(a)*r,y,Math.cos(a)*r)

// Shared by the wall brackets and the plants. The pot lip is 11 cm above centre.
export const glassPot = (side:number, j:number) => ({
  x:14+side*3.54, y:2.36, z:10.64+j*1.33,
})

const colours = {
  straw: ['#fcad47','#d35856','#ffeabc','#e37b48','#cf5083'],
  tithonia: ['#ffca33','#ffad19','#ffbe24','#ffcf54'],
  cosmos: ['#d4497f','#fbb0bb','#fff6ee','#dd77ab','#a33867'],
  gerbera: ['#fb6e5f','#ffa86a','#f76487','#fff0be','#f7c451'],
}
type Kind = keyof typeof colours

// All four are composite flowers. The narrow rays of gerberas, notched
// cosmos, and overlapping paper bracts need different profiles in silhouette.
function head(p:Patch, kind:Kind, base:Vector3, normal:Vector3, radius:number,
  variant:number, flex:number, low:boolean, dry=false) {
  const straw = kind==='straw', cosmos = kind==='cosmos', long = kind==='gerbera'
  const hue = new Color(colours[kind][variant]!)
  if (dry) hue.lerp(new Color('#cf9e70'),.45)
  const seed = base.x*27+base.z*19
  const up = normal.normalize()
  const u = new Vector3(0,0,1).cross(up).normalize(), v = up.clone().cross(u)
  function point(a:number,r:number,h:number,color:Color|string) {
    return p.vertex(base.clone().addScaledVector(u,radius*r*Math.cos(a))
      .addScaledVector(v,radius*r*Math.sin(a)).addScaledVector(up,h*radius),color,flex)
  }
  if (cosmos || kind==='tithonia') {
    // A green receptacle remains at the stem tip between blooms.
    const neck = point(0,0,-.19,'#566a35'), bud = point(0,0,.16,'#a2ad49')
    for (let i=0;i<5;i++) {
      const rim = point(i*tau/5,.165,0,'#738536'), next = i===4 ? bud+1 : rim+1
      p.tri(neck,next,rim)
      p.tri(bud,rim,next)
    }
  }
  p.bloom(cosmos ? 'spring' : kind==='tithonia' ? 'autumn' : 'always',base,.5+.49*Math.sin(seed),dry || long ? undefined : flex)
  const rays = cosmos ? 8 : long ? 19+variant : straw ? 13+variant : 10+variant
  const layers = straw ? low ? 2 : 3 : long && !low ? 2 : 1
  for (let j=0;j<layers;j++) {
    const pigment = hue.clone().lerp(new Color('#ffedbf'),j*.21)
    const root = point(0,0,j*.06,pigment.clone().multiplyScalar(.39))
    for (let i=0;i<rays;i++) {
      const a = seed+(i+j*.46)*tau/rays, t = Math.sin(a*13+seed)
      const w = (straw ? 4.1 : long ? 3.54 : 3.5)/rays
      const r = (1+.072*t)*(1-j*(long ? .35 : .19))
      const lift = (straw ? .18+j*.17 : long ? .02+j*.16 : .12)+.14*Math.sin(5*a)
      const light = pigment.clone().multiplyScalar(.9+.16*t)
      const edge = light.clone().lerp(new Color('#fff8d7'),.1)
      const left = point(a-w,.63*r,lift*.38+.07,light)
      const right = point(a+w,.63*r,lift*.38+.04,light)
      const fold = point(a,.54*r,lift*.32,light.clone().multiplyScalar(.78))
      p.tri(root,left,fold)
      p.tri(root,fold,right)
      if (straw || long && low) {
        p.tri(left,point(a,r,lift,edge),right)
        // Close the valley behind the pointed bract.
        p.tri(left,right,fold)
      } else {
        const l = point(a-w*.61,r*.96,lift+.04,edge)
        const mid = point(a,r*(long ? 1 : .9),lift-.04,light)
        const h = point(a+w*.65,r,lift,edge)
        p.tri(left,l,fold)
        p.tri(l,mid,fold)
        p.tri(mid,h,fold)
        p.tri(h,right,fold)
      }
    }
  }
  const n = low ? 10 : 16
  const centre = point(0,0,straw ? .39 : .27,long ? '#572725' : '#b85c12')
  const ring = straw ? .36 : long ? .32 : .29
  const pollen = straw ? .27 : .12
  for (let i=0;i<n;i++) {
    const a = tau*i/n
    const rim = point(a,ring,pollen,i%2 ? '#ffbd30' : '#db7419')
    const foot = point(a,ring*1.11,0,long || cosmos ? '#8e3133' : '#a74715')
    const next = i===n-1 ? centre+1 : rim+2
    p.tri(centre,rim,next)
    p.quad(rim,foot,next+1,next)
  }
  if (!low) for (let i=0;i<n;i+=2) {
    const k = centre+1+2*i
    p.tri(k,k+2,point(tau*(i+.4)/n,ring*.83,pollen+.06,'#ffe479'))
  }
  p.green()
}

function leaf(p:Patch, at:Vector3, a:number, length:number, kind:Kind, flex:number, low:boolean) {
  const dir = radial(a,length), side = radial(a+Math.PI/2,length)
  const broad = kind==='tithonia' || kind==='gerbera'
  const green = new Color(broad ? '#4e7641' : '#738a42').multiplyScalar(1+.41*Math.sin(a))
  const steps = broad ? (low ? 4 : 6) : 3
  const width = kind==='tithonia' ? .267 : broad ? .31 : kind==='cosmos' ? .05 : .13
  let mid = p.vertex(at,green,flex)
  for (let i=1;i<=steps;i++) {
    const t = i/steps
    const c = at.clone().addScaledVector(dir,t)
    c.y += length*(.24*Math.sin(t*Math.PI)+t*(broad ? -.09+.25*Math.sin(a) : .47))
    const tone = green.clone().multiplyScalar(.52+t*.72)
    const w = Math.sin(Math.PI*t)*(broad && i%2===0 ? width*.47 : width)
    const sway = flex+.013*t
    const m = p.vertex(c,tone,sway)
    for (const s of [-1,1]) {
      const last = mid+(s<0 ? 1 : 2)
      const from = s<0 ? m : mid, to = s<0 ? mid : m
      if (i===steps) p.tri(from,to,last)
      else {
        const tip = c.clone().addScaledVector(side,s*w)
        tip.y += length*w*(.38+.28*s*Math.cos(a))
        const k = p.vertex(tip,tone.clone().multiplyScalar(1.2),sway)
        if (i===1) p.tri(from,to,k)
        else p.quad(from,to,s<0 ? last : k,s<0 ? k : last)
      }
    }
    mid = m
  }
  if (kind==='cosmos') {
    // Bipinnate leaflets on a wiry central rib.
    for (const s of [-1,1]) for (let i=1;i<=2;i++) {
      const k = mid-(steps-i)*3
      const c = at.clone().addScaledVector(dir,.34+i*.28).addScaledVector(side,s*(.49-.1*i))
      c.y += length*(.31+i*.09+.05*s)
      p.tri(k,k+(s<0 ? 1 : 2),p.vertex(c,green,flex+.016))
    }
  }
}

type Clump = [x:number,z:number,count:number,radius:number]
// A few unequal clumps with gaps for the shed doors, paths and grazing gate.
// Use a private seed so the same stalks frame the approach on all presets.
function stand(kind:Exclude<Kind,'gerbera'>, sites:Clump[], low:boolean) {
  const p = new Patch()
  const random = generator(Math.round(sites[0]![0]*103))
  const tall = kind==='tithonia', fine = kind==='cosmos'
  for (const [x,z,count,spread] of sites) {
    const turn = random()*tau
    for (let i=0;i<count;i++) {
      const a = turn+i*2.4
      const r = spread*Math.sqrt(i/count)
      const root = new Vector3(x+Math.cos(a)*r,-.008,z+.23*Math.sin(a)*r/spread)
      const height = (tall ? 1.34 : fine ? 1.02 : .68)*(.62+.45*random()-.09*i/count)
      const tip = root.clone().add(radial(a,random()*.15,height))
      const node = root.clone().lerp(tip,.56).add(radial(a+2,.06))
      const flex = height*(fine ? .103 : .071)
      const thickness = tall ? .012 : fine ? .007 : .005
      p.stem(root,node,thickness,'#68703d',0,flex*.44)
      p.stem(node,tip,thickness*.69,'#769448',flex*.44,flex)
      const leaves = fine ? 10 : tall ? 7 : 6
      for (let j=0;j<leaves;j++) {
        const f = (j+1)/(leaves+2)
        const leafBase = f<.56 ? root.clone().lerp(node,f/.56) : node.clone().lerp(tip,(f-.56)/.44)
        leaf(p,leafBase,a+j*2.53,(tall ? .315 : fine ? .241 : .18)*(1.18-.42*f),kind,
          flex*(f<.56 ? .44*f/.56 : .44+.56*(f-.56)/.44),low)
      }
      const axis = new Vector3(Math.cos(a),.67+random(),Math.sin(a)-.61)
      const variant = Math.floor(random()*colours[kind].length)
      const size = (tall ? .102 : fine ? .079 : .07)*(.74+.33*random())
      head(p,kind,tip,axis,size,variant,flex,low)
      if (i%3===1 || (tall && i%3===2)) {
        const shoot = node.clone().add(radial(a+1.8,tall ? .235 : .148,height*(.22+.11*Math.cos(a))))
        p.stem(node,shoot,thickness*.61,'#829546',flex*.44,flex*.81)
        leaf(p,node.clone().lerp(shoot,.46),a+.71,tall ? .174 : .106,kind,flex*.61,low)
        head(p,kind,shoot,radial(a+1.8,1,.94),size*.78,variant,flex*.81,low)
      }
    }
  }
  return p
}

function gerberas(low:boolean) {
  const p = new Patch(), random = generator(810)
  for (const side of [-1,1]) for (let j=0;j<6;j++) {
    const {x,y,z} = glassPot(side,j)
    const root = new Vector3(x,y+.113,z)
    const centre = p.vertex(root,'#39291b')
    for (let i=0;i<12;i++) {
      const k = p.vertex(root.clone().add(radial(i*tau/12,.137)),'#593e28')
      p.tri(centre,k,i===11 ? centre+1 : k+1)
    }
    const turn = random()*tau
    for (let k=0;k<7;k++) {
      leaf(p,root,turn+k*2.4,.18+.104*random(),'gerbera',0,low)
    }
    const variant = Math.floor(random()*colours.gerbera.length)
    const count = j%3===2 ? 3 : 2
    for (let i=0;i<count;i++) {
      const a = (count===2 ? .42*Math.cos(turn) : turn)+i*tau/count
      const base = root.clone().add(radial(a,.045,-.01))
      const tip = root.clone().add(radial(a,.124,.14+random()*.132))
      tip.x -= side*.095
      p.stem(base,tip,.006,'#769447',0,.009)
      const axis = new Vector3(-side+.36*Math.sin(a),random()*.57-.32,.56*Math.cos(a))
      head(p,'gerbera',tip,axis,.081+.025*random(),variant,.009,low)
    }
  }
  return p
}

// The stall's left corner holds a shallow willow basket of the same strawflowers,
// dried to ochre and dusty pink. The offset ribs catch light between woven rows.
function dryBasket(low:boolean) {
  const p = new Patch(), random = generator(4408)
  const seat = new Vector3(-10.95,1,-2.65)
  const loc = (a:number,r:number,h:number) => seat.clone().add(radial(a,r,h))
  const sides = 28, rows = 10
  const centre = p.vertex(seat.clone().setY(1.168),'#553623')
  for (let j=0;j<=rows;j++) for (let i=0;i<sides;i++) {
    const a = i*tau/sides, r = .16+.044*Math.sin(j*.14)
    const pos = loc(a,r+.004*((i+j)%2),.017*j)
    const k = p.vertex(pos,(i+j)%2 ? '#ad7345' : '#da9e5d')
    const next = i===sides-1 ? k+1-sides : k+1
    if (j) p.quad(k-sides,next-sides,next,k)
    if (j===rows) p.tri(centre,k,next)
  }
  for (let i=0;i<sides;i++) {
    const a = i*tau/sides
    p.stem(loc(a,.205,.17),loc(a+tau/sides,.205,.17),.011,i%2 ? '#bc8148' : '#d59857')
    if (i%2===0) p.stem(loc(a,.164,.003),loc(a,.207,.17),.006,'#976032')
  }
  const arch = (t:number) => loc(1.83,.207*Math.cos(t),.17+.375*Math.sin(t))
  for (let i=0;i<16;i++) p.stem(arch(i*tau/32),arch((i+1)*tau/32),.011,'#b57a41',0,0,6)
  for (let i=0;i<24;i++) {
    const a = i*2.4
    const root = loc(a,.102,.16)
    const tip = loc(a,.226*Math.sqrt(i/24),.382+random()*.082-i*.005)
    if (i%4) {
      p.stem(root,tip,.003,'#98814b')
      head(p,'straw',tip,radial(a,1,.61+random()),.051+random()*.016,i%5,0,low,true)
    } else {
      tip.y += .145
      p.stem(root,tip,.003,'#c0a056')
      for (let j=0;j<8;j++) {
        const start = tip.clone().lerp(root,(j+1)*.035)
        const end = start.clone().add(radial(a+j*2.4,.012,.025))
        p.stem(start,end,.005,j%2 ? '#e4c488' : '#cc9b54',0,0,3)
      }
    }
  }
  return p
}

export const garden:Plant = (add,low) => {
  add('straw',stand('straw',[
    [-21.43,.89,7,.73],[-20.59,.71,3,.22],[-14.44,.93,6,.65],
  ],low),16)
  add('tithonia',stand('tithonia',[
    [-23.46,1.24,8,.63],[-24.25,2.34,5,.49],
  ],low),21)
  add('tithonia',stand('tithonia',[
    [-26.01,13.44,7,.91],[-31.65,13.48,5,.79],[-32.87,13.48,2,.23],
  ],low),21)
  add('cosmos',stand('cosmos',[
    [11.14,9.24,12,.78],[12.24,9.48,3,.22],[16.28,9.39,9,.78],[17.33,9.23,3,.23],
  ],low),18)
  add('gerbera',gerberas(low),16)
  add('dry-basket',dryBasket(low),14)
}
