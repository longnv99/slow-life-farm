import { Color, Vector3 } from 'three'
import { generator } from '../../world/layout'
import { Patch, type Plant } from './patch'

const tau = 2*Math.PI
const radial = (a:number, r:number, y:number) => new Vector3(Math.sin(a)*r,y,Math.cos(a)*r)
const up = new Vector3(0,1,0)

// A folded blade with a lifted midrib and a turned tip. The rounder
// pansy leaves have their widest point considerably nearer the tip.
function leaf(p:Patch, root:Vector3, flex:number, a:number, length:number, rise:number, round=false) {
  const blade = radial(a,length,rise*length)
  const side = radial(a+Math.PI/2,length*(round ? .37 : .305),0)
  const tone = new Color(round ? '#729548' : rise>.25 ? '#8fa341':'#548347')
    .multiplyScalar(.85+.31*Math.sin(18*a))
  const point = (t:number,w:number,lift:number,shade:number) => p.vertex(
    root.clone().addScaledVector(blade,t).addScaledVector(up,length*lift).addScaledVector(side,w),
    tone.clone().multiplyScalar(shade),flex+t*.012)
  const base = point(0,0,0,.46)
  const front = round ? .44 : .32, back = round ? .83 : .64
  const l = point(front,-.81,.12,.81), m = point(front,0,.18,1), r = point(front,.94,.12,.68)
  const u = point(back,-.9,.03,1.08), v = point(back,0,.11,1.18), w = point(back,.83,.09,.85)
  const tip = point(1,.06,-.07,1.13)
  p.tri(base,l,m)
  p.tri(base,m,r)
  p.quad(l,u,v,m)
  p.quad(m,v,w,r)
  p.tri(u,tip,v)
  p.tri(v,tip,w)
}

// Local corolla frame. Curl opposite edges by different amounts so
// neighbouring petals overlap like shingles without coincident planes.
function corolla(p:Patch, root:Vector3, axis:Vector3, size:number, flex:number) {
  const x = new Vector3().crossVectors(up,axis).normalize()
  const y = new Vector3().crossVectors(axis,x)
  return (a:number, width:number, reach:number, cup:number, curl:number,
    throat:string, pigment:string, rim:string) => {
    const ray = y.clone().multiplyScalar(size*Math.cos(a)).addScaledVector(x,size*Math.sin(a))
    const across = ray.clone().cross(axis).multiplyScalar(width)
    const point = (t:number,s:number,h:number,color:string,shade=1) => p.vertex(
      root.clone().addScaledVector(ray,t*reach).addScaledVector(across,s).addScaledVector(axis,h*size),
      new Color(color).multiplyScalar(shade),flex)
    const base = point(0,0,0,throat,.62)
    const l = point(.32,-.62,.52*cup+curl*.5,throat,.8)
    const m = point(.44,0,.39*cup,throat)
    const r = point(.32,.72,.52*cup,throat,.88)
    const i = point(.64,-.95,.91*cup+curl,pigment,.94)
    const j = point(.7,0,.7*cup,pigment)
    const k = point(.62,1,.85*cup,pigment,.78)
    const u = point(.9,-.72,cup+curl*.68,rim)
    const v = point(1,0,cup-curl*.18,rim,1.08)
    const w = point(.91,.65,cup+curl*.21,rim,.94)
    p.tri(base,l,m)
    p.tri(base,m,r)
    p.quad(l,i,j,m)
    p.quad(m,j,k,r)
    p.quad(i,u,v,j)
    p.quad(j,v,w,k)
  }
}

const violas = [
  ['#63348f','#c0a2f2','#57307d'], ['#7652a9','#fef2cf','#4e236f'],
  ['#b04832','#ff991e','#641732'], ['#662d66','#ffe566','#471138'],
] as const

function pansies(p:Patch, side:number, random:()=>number) {
  const soil = new Vector3(side*3.61,.718,-1.115)
  for (let i=0;i<15;i++) {
    const a = 2.4*i+side+random()*.32, distance = Math.sqrt((i+.5)/15)
    const stem = radial(a,.198*distance,0).add(soil)
    const mid = radial(a,.243*distance,.083+.023*random()).add(soil)
    const face = radial(a,.31*distance,.346-.126*distance+.106*random()).add(soil)
    // Slip behind the upper rail and its finial.
    face.z = Math.max(-1.306,face.z)
    mid.z = Math.max(-1.285,mid.z)
    p.stem(stem,mid,.005,'#697d39',0,.006,3)
    p.stem(mid,face,.0039,'#91a94e',.006,.026,3)
    if (stem.z> -1.21) leaf(p,stem.clone().lerp(mid,.59),.004,a,.205,.09,true)
    for (let j=0;j<6;j++) {
      const angle = j*2.4+a
      const at = j<4 ? stem.clone().lerp(mid,.55+.15*j) : mid.clone().lerp(face,.16*(j-3))
      leaf(p,at,j<4 ? .006 : .009+.003*(j-4),angle,.095+.076*random(),
        .2+.52*random(),true)
    }

    p.bloom('always',face)
    const axis = radial(a+1.24*(random()-.5),1,.37+random()*1.55).normalize()
    const radius = .048+.022*random()
    const petal = corolla(p,face,axis,radius,.026)
    const [top,lower,stain] = violas[(side>0 ? 2 : 0)+Number(Math.cos(a*2+i*1.8)<0)]!
    const twist = .91*(random()-.5)
    // Two raised ears, two lateral cheeks and a broad marked lip.
    for (const sign of [-1,1]) {
      petal(twist+.53*sign,.58,1.14,-.12,.15,stain,top,top)
      petal(twist+1.76*sign,.58,.96,.16,.13,stain,lower,lower)
    }
    petal(twist+Math.PI,.76,1.07,.32,.14,stain,lower,lower)
    const eye = p.vertex(face.clone().addScaledVector(axis,.012),'#f5a517',.026)
    const edge = axis.clone().cross(up).normalize().multiplyScalar(.008)
    for (let j=0;j<6;j++) {
      const rim = face.clone().addScaledVector(axis,.004).add(edge.clone().applyAxisAngle(axis,j*tau/6))
      p.tri(eye,p.vertex(rim,'#fff1ad',.026),eye+1+(j+1)%6)
    }
    p.green()
  }
}

const bells = [
  ['#e52b53','#772798','#ce79cf'], ['#fa5978','#fff7da','#fbbcb8'],
  ['#fff2ce','#dc304f','#ff9b9d'], ['#d92c45','#99358d','#f283b7'],
] as const

function fuchsia(p:Patch, neck:Vector3, a:number, scale:number, variety:number, low:boolean) {
  const [sepal,skirt,hem] = bells[variety]!
  const base = neck.clone().add(radial(a,.006*scale,-.034*scale))
  p.bloom('always',neck)
  p.stem(neck,base,.009*scale,sepal,.035,.036,5)
  function point(angle:number,r:number,drop:number,tone:string) {
    return p.vertex(radial(angle,r*scale,-drop*scale).add(base),tone,.036+drop*.08)
  }
  for (let j=0;j<4;j++) {
    const b = j*Math.PI/2+a
    const start = point(b,0,0,sepal)
    const l = point(b-.5,.025,.021,sepal), r = point(b+.5,.025,.021,sepal)
    const ridge = point(b,.029,.024,'#ffac99')
    const tip = point(b,.065,-.013+.018*Math.sin(a+j),sepal)
    p.tri(start,l,ridge)
    p.tri(start,ridge,r)
    p.tri(l,tip,ridge)
    p.tri(ridge,tip,r)
    // The flared skirt peeks through the reflexed sepals.
    const u = point(b-.94,.024,.039,skirt), v = point(b,.029,.035,skirt)
    const w = point(b+.94,.023,.036,skirt)
    const h = point(b-.9,.035,.052,hem), i = point(b,.033,.066,hem)
    const k = point(b+.9,.031,.056,hem)
    p.tri(start,u,v)
    p.tri(start,v,w)
    p.quad(u,h,i,v)
    p.quad(v,i,k,w)
  }
  for (let j=0;j<(low ? 4 : 7);j++) {
    const end = radial(a+2.4*j,j ? .018*scale : 0,scale*(j ? -.091+.011*Math.cos(a+j) : -.119)).add(base)
    p.stem(base,end,j ? .0016 : .0021,j ? '#ed8293':'#e5365a',.036,.044,3)
    p.stem(end,end.clone().add(radial(j,.002,-.007)),.0031,'#ffc682',.044,.044,3)
  }
  p.green()
}

function basket(p:Patch, side:number, random:()=>number, low:boolean) {
  const soil = new Vector3(side*3.23,2.443,-1.45)
  for (let i=0;i<10;i++) {
    const a = (.07+random()*.47+i)*tau/10+side
    const start = radial(a,.108*random(),0).add(soil)
    const rise = radial(a,.187,.136+.088*random()).add(soil)
    const arc = radial(a,.302,.03+.099*random()).add(soil)
    const reach = .32+.105*random()
    const tip = radial(a,reach,-.04-.238*random()).add(soil)
    p.stem(start,rise,.006,'#7c5634',0,.008,3)
    p.stem(rise,arc,.005,'#9e5443',.008,.017,3)
    p.stem(arc,tip,.004,'#b3574e',.017,.029,3)
    for (const sign of [-1,1]) {
      leaf(p,rise,.008,a+sign*1.55,.167,.53)
      leaf(p,rise.clone().lerp(arc,.42),.012,a+sign*1.02,.15,.22)
      leaf(p,arc,.017,a+sign*1.52,.169,-.42)
      leaf(p,arc.clone().lerp(tip,.48),.023,a+sign*1.24,.145,-.57)
      leaf(p,tip,.029,a+sign*1.68,.105,-.31)
    }
    const neck = tip.clone().add(radial(a,.022,-.052))
    p.stem(tip,neck,.0034,'#a75949',.029,.035,3)
    const variety = (side>0 ? 0 : 2)+Number(i%4===1)
    fuchsia(p,neck,a,.79+.43*random(),variety,low)
  }
}

const roses = [
  ['#b83447','#e75e64','#ffa190'], ['#c74645','#ef7c65','#ffbb95'],
  ['#a92b4a','#d63e5c','#ff8390'], ['#dd595a','#ffa487','#ffcfaa'],
] as const

function climbingRose(p:Patch, random:()=>number) {
  function flower(tip:Vector3, a:number, age:number, variation:number, colour:number) {
    const axis = radial(a,1,variation-.29).normalize()
    const [heart,body,rim] = roses[colour]!
    const radius = .054+age*.062
    p.bloom('summer',tip,variation)
    const petal = corolla(p,tip,axis,radius,.022)
    const layers = age<.25 ? 7 : 14
    for (let j=0;j<layers;j++) {
      const t = (j+1)/layers
      const opening = .41+age*.59
      petal(a+2.4*j,(.16+t*.39)*opening,(.11+t*.96)*opening,.96-t*.56*opening,
        .22,heart,t<.42 ? heart : body,t<.42 ? body : rim)
    }
    p.green()
  }
  // The grown canes follow the outer post by the bench. Keep the inside
  // of the railing open and tuck the root outside the veranda boards.
  const cane = [
    [4.93,0,-2.036],[4.83,.49,-1.742],[4.93,.85,-1.65],[4.79,1.26,-1.61],
    [4.66,1.58,-1.64],[4.82,1.95,-1.626],[4.89,2.19,-1.65],
    [4.68,2.51,-1.608],[4.44,2.729,-1.597],[4.025,2.81,-1.536],
  ].map(([x,y,z]) => new Vector3(x,y,z))
  for (let i=1;i<cane.length;i++) {
    const node = cane[i]!
    p.stem(cane[i-1]!,node,.023-i*.0016,i<4 ? '#815138' : '#685833')
    for (let j=0;j<7;j++) {
      const base = node.clone().lerp(cane[i-1]!,(j+1)/8)
      leaf(p,base,0,Math.PI+Math.sin(j*2.7+i)*1.98,.18+.038*Math.sin(i+j),.77*Math.cos(i*j))
    }
    for (const facing of [-1,1]) {
      const a = facing*(1.68+random()*.99)
      const fork = node.clone().lerp(cane[i-1]!,random()*.64)
      const mid = radial(a,.115,.06+.11*random()).add(fork)
      const tip = radial(a+.43,.183+.18*random(),.1+.188*random()).add(fork)
      p.stem(fork,mid,.007,'#765135',0,.007,3)
      p.stem(mid,tip,.005,'#758544',.007,.022,3)
      for (const sign of [-1,1]) {
        const offshoot = radial(a+sign*1.32,.148,-.073+.166*random()).add(mid)
        p.stem(mid,offshoot,.003,'#758544',.007,.014,3)
        leaf(p,mid.clone().lerp(offshoot,.52),.011,a+sign*.28,.142,.46)
        leaf(p,mid.clone().lerp(offshoot,.52),.011,a+sign*2.35,.127,-.51)
        leaf(p,offshoot,.014,a+sign*1.32,.158,.23)
        leaf(p,mid.clone().lerp(tip,.54),.014,a+sign*1.35,.116,.55)
      }
      if (i<2 || random()<.14) continue
      const age = random()
      const tilt = random(), colour = Math.floor(random()*4)
      flower(tip,a,age,tilt,colour)
      // Stagger secondary buds along only some of the twigs.
      const offset = random()
      if (offset<.69) {
        const bud = radial(a+1.21*facing,.16,.155*offset-.048).add(mid)
        p.stem(mid,bud,.004,'#758544',.007,.022,3)
        flower(bud,a+1.4*facing,offset,1-tilt,colour)
      }
    }
  }
}

export const porch: Plant = (add,low) => {
  const p = new Patch()
  const random = generator(5423)
  for (const side of [-1,1]) {
    pansies(p,side,random)
    basket(p,side,random,low)
  }
  climbingRose(p,random)
  add('porch',p,22)
}
