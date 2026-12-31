// Pigments and markings in the individual Blender shapes' local UV coordinates.
import {mix, smooth, noise, flake, rays, rgb} from './paint.mjs'

const {sin, cos, abs, PI, hypot, exp, floor, atan2} = Math
const tau = 2*PI
const cream = rgb('fff3ce'), charcoal = rgb('121123'), coral = rgb('ff591c')
const palette = {
  // Back, flank, underside, fin base and edge.
  '08.1': '294344 a3aa83 e0daa7 536c6c d5a67e',
  '08.2': 'b93529 ff8561 fff1b5 dd5840 ffaa7b',
  '21.1': 'b74b14 ff941c ffdb82 dc2815 ff6b1c',
  '22.1': '283b32 8e9f80 f2eac5 354638 bba378',
  '23.1': '3f6f7d 94c6cd d5e9e2 5196b7 b5e3de',
  '25.1': '99a9b5 f8f8ee ebefe9 b5becf f8f4e0',
  '26.1': '262f33 8c916d aca47f 29353b 745841',
  '26.2': '21212a 474b42 694332 272735 994524',
  '26.3': 'dfad85 fbe4cc fff9da ee9860 ffd79d',
  '27.1': '203a44 80b5a5 f5f0de 34444d c79d84',
  '27.2': 'c57a0c ffd741 fff7cd b95623 ffbd33',
  '28.1': '302023 75422a ffaa35 4f332c c49868',
  '28.2': '855c44 d5a56f ffe2a4 8e5f45 e1b487',
  '29.1': '22413c 7cae94 e3e8bc 476c65 8cab68',
  '29.2': '733919 f7b125 ffe89a b25117 ff7e26',
  '29.3': '761422 ff5718 ffa952 b7161b f93415',
  '30.1': '23352f 657969 b6baa1 304741 ed4933',
}
for(const key of Object.keys(palette))palette[key] = palette[key].split(' ').map(rgb)

const fract = v=>v-floor(v)
const bell = (u,v)=>exp(-u*u-v*v)
const bar = (d,r,feather=.012)=>smooth(r+feather,r-feather,abs(d))

function ocelli(x,y,[dark,light,honey]) {
  // Disc coordinates are radial even where the trailing edge curls upwards.
  const dx = x*2-1, dy = y*2-1, r = hypot(dx,dy), a = atan2(dy,dx)
  const fleck = noise(x*63,y*35), wash = noise(x*16,y*12)
  const u = x+.009*(wash-.5), v = y+.012*(fleck-.5)
  let c = mix(dark,light,.14+.72*(1-r)+.37*(wash-.37)+.16*fleck)
  c = mix(c,cream,.061*(1+cos(a*77+4*r))*smooth(.62,.99,r))
  c = mix(c,honey,.41*smooth(.86,.99,fleck))
  const lens = (cx,cy,radius) => {
    const d = hypot((u-cx)/radius,(v-cy)/radius)
    c = mix(c,charcoal,smooth(1.24,.81,d)*.94)
    c = mix(c,honey,smooth(.91,.59,d))
    c = mix(c,cream,.69*smooth(.59,.24,d))
  }
  // Stagger the rings and leave room for the eye mounds and spiracles.
  for(let i=0;i<3;i++){
    const n = [21,13,7][i]
    const j = Math.round(a*n/tau+i*.19), t = (j-i*.19)*tau/n
    const radius = .408-.139*i+.011*cos(t*5)
    const px = .5+radius*cos(t), py = .5+radius*sin(t)
    if(px<.4 && abs(py-.5)<.167)continue
    lens(px,py,.033+.009*i+.004*cos(t*4))
  }
  lens(.5,.5,.052)
  return mix(c,cream,.52*smooth(.966,.994,r))
}

// A single rounded, offset freckle in an uneven patch of scales.
function speckles(x,y,n,m,seed) {
  const u = n*x, v = m*y
  const dx = fract(u)-.21-.58*noise(floor(u),floor(v)+seed)
  const dy = fract(v)-.22-.56*noise(floor(u)+seed,floor(v))
  const radius = noise(floor(u)+41,floor(v)-57)*.34
  return smooth(radius+.093,radius-.095,hypot(dx,dy))
}

function membrane(id,x,y,[,,,base,edge]) {
  const species = id.slice(0,2)
  const ray = y+.009*sin(7*y+5*x)
  let c = mix(base,edge,.15+.68*x+.16*sin(8*ray))
  if(species==='08'){
    const band = x+.039*sin(4*ray+.4)+.014*sin(17*ray)
    c = mix(c,id==='08.1'?charcoal:[163,37,29],.43*smooth(-.02,.74,cos(5*tau*band)))
  }else if(species==='25'){
    const stripe = x+.065*sin(4*ray-1.5)
    c = mix(c,charcoal,smooth(.08,.45,cos(tau*2.22*stripe)))
  }else if(species==='26'){
    c = mix(c,id==='26.1'?charcoal:coral,.78*smooth(.74,.88,noise(x*19,ray*11)))
  }else if(species==='27'){
    c = mix(c,id==='27.1'?charcoal:[160,66,19],.79*speckles(x,ray,9,7,137))
  }else if(species==='28'){
    const bands = sin(13*tau*x+sin(ray*4))
    return mix(mix(base,charcoal,.55*x),edge,.69*smooth(.15,.34,x)*smooth(.16,.87,bands))
  }else if(species==='29'||species==='30'){
    const rim = smooth(.72,1,x)*.52
    c = mix(c,id==='29.1'?cream:id==='29.2'?[255,213,77]:coral,rim)
  }
  return rays(c,x,ray,11,.88)
}

function trophy(id,x,y,body) {
  const giant = id==='30.1'
  const [dark,base,pale,,edge] = palette[id]
  const row = y*8, h = fract(row)-.5
  const s = x*(giant?18:11)+.5*(floor(row)%2)+.81*h*h
  const arc = fract(s), cell = noise(floor(s),floor(row))
  const plates = smooth(.205,.296,x+.048*y)*smooth(1,.83,y)*(.87+.13*cell)
  const gloss = bell((arc-.41)/.26,(h+.19)/.21)
  const trim = giant ? mix(pale,coral,smooth(.32,.75,x)) : pale
  let c = mix(body,dark,plates*(.19*(1-cell)+.48*bar(arc-.063,.072,.046)))
  c = mix(c,trim,plates*bar(arc-.215,.099,.049)*(giant?.89:.51))
  c = mix(c,cream,(.14+.38*cell)*gloss*plates)
  c = mix(c,edge,.52*bell((x-.176)/.093,(y-.56)/.33))
  const cheek = noise(97*x,45*y)
  return mix(c,base,.57*smooth(.65,.84,cheek)*smooth(.33,.19,x))
}

function oscar(id,x,y,c) {
  const pale = id==='26.3'
  const pigment = id==='26.1' ? charcoal : coral
  // Torn orange fields on the tiger morph, muted saddle patches on the wild type.
  const fleck = noise(63*x,21*y)
  const warped = x+.033*sin(8*y+sin(27*x))+.073*(noise(7*x,8*y)-.5)+.024*(fleck-.5)
  const cloud = .54*noise(15*warped,4*y)+.17*fleck+.22*y+.19*cos(32*warped+sin(y*11))
  const mask = smooth(.215,.313,x)*smooth(.98,.81,x)
  c = mix(c,pigment,mask*(.98*smooth(.48,.589,cloud)+.6*smooth(.74,.88,fleck)))
  c = mix(c,cream,mask*.34*smooth(.83,.99,cloud))
  const d = hypot((x-.892)/.059,(y-.391)/.244)
  c = mix(c,coral,smooth(1.21,.86,d))
  c = mix(c,pale?[139,25,28]:charcoal,smooth(.77,.52,d))
  return mix(c,cream,.29*bell((x-.882)/.013,(y-.34)/.06))
}

export function river(id,x,y,fin) {
  const colors = palette[id]
  if(fin)return membrane(id,x,y,colors)
  const s = id.slice(0,2)
  if(s==='28')return ocelli(x,y,colors)
  const [dark,side,belly] = colors
  const cloud = noise(19*x,7*y)-.5
  let c = mix(dark,side,.11+smooth(.04,.49,y)+.23*cloud)
  c = mix(c,belly,smooth(.49,.971,y)+.086*cloud)
  if(s==='29'||s==='30')return trophy(id,x,y,c)
  if(s==='25'){
    // Chevrons bend over the cheek and turn into upright bars on the armour.
    const neck = smooth(.407,.29,x)
    const z = x+neck*(.27*y-.139)+.044*sin(3.94*y+.71*x)+.035*cloud
    const ink = cos(8.52*tau*z+sin(11*x+y))
    c = mix(c,charcoal,smooth(-.211,.18,ink))
    return mix(c,[75,106,122],.096*smooth(.51,.03,y))
  }
  if(s==='21'){
    const mask = bar(x-.233+.12*(y-.28),.073)+bar(x-.48-.064*y,.084-.029*y)
      +bar(x-.87+.089*y+.024*sin(5*y),.086-.039*y)
    return mix(c,[22,22,34],mask*.97)
  }
  if(s==='23'){
    const spine = .411+.055*x
    const arch = 31*x-3.12*abs(y-spine)
    c = mix(c,[255,231,151],bell((x-.17)/.192,(y-.55)/.34))
    c = mix(c,[227,255,254],smooth(.196,.316,x)*(.78*bar(y-spine,.035)+.44*smooth(.46,.99,cos(tau*arch))))
    return mix(c,[47,119,144],bar(y-spine-.046,.026)*(.32+.47*cos(62*PI*x)))
  }
  if(s==='08'){
    const stripe = 8.8*x+.27*y+.15*cloud+.12*sin(6*y-3*x)
    const bars = smooth(.03,.93,cos(stripe*tau))*smooth(.27,.42,x)*smooth(.93,.33,y)
    c = mix(c,dark,bars*.67)
    c = mix(c,belly,.26*bell((x-.22)/.15,(y-.49)/.24))
  }
  if(s==='26')c = oscar(id,x,y,c)
  if(s==='27'){
    const golden = id==='27.2'
    const stripe = .532+.021*sin(8*x)+.031*cloud
    c = mix(c,[255,102,140],(golden?.46:.92)*(bell(0,(y-stripe)/.131)*smooth(.041,.297,x)+
      .77*bell((x-.195)/.077,(y-.57)/.21)))
    const spots = speckles(x,y,31,10,28)*smooth(.06,.24,x)*smooth(.77,.54,y)
    c = mix(c,golden?[166,62,11]:charcoal,(golden?.66:.96)*spots)
  }
  if(s==='22'||s==='08'||s==='27'){
    const line = y-.495-.057*sin(4.2*x+1.9)
    c = mix(c,charcoal,.48*bar(line,.011,.009)*smooth(.29,.38,x))
    c = mix(c,cream,.24*bar(line-.024,.011,.01)*smooth(.29,.38,x))
  }
  const columns = s==='27'?32:s==='08'?21:19
  return flake(c,x,y,columns,8,s==='22'?1.46:s==='27'?.38:.82)
}
