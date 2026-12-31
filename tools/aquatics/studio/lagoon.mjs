// Upper back, mid-flank, belly, fin membrane and iridescent or contrasting mark.
import {flake, mix, noise, rays, rgb, smooth} from './paint.mjs'
const palette = {
  '11.1':'414e4d 8fbabc dfdfbd 608597 bce8e7',
  '11.2':'1e3b52 9ad4ef dfe7c9 397c9c 203558',
  '11.3':'b07128 ffc952 fee6af f1ad35 aa501f',
  '11.4':'868d90 dfe6e9 faf0d5 bcc9d0 ffffff',
  '12.1':'b05113 f89020 ffc761 952f13 202730',
  '12.2':'c69135 ffdf70 ffeeb8 f5c263 fff587',
  '12.3':'953e18 f08312 ffd990 ee5314 ffc444',
  '13.1':'254963 5be0ed ffe1bb 188cba e73a24',
  '13.2':'143b84 16c3ff c8fcff 147ecc 8ee5ff',
  '13.3':'97251c f83a19 ff9743 d6401a 3be1e8',
  '16.1':'4c4036 53b9c8 ffce78 b31d23 c3341c',
  '16.2':'c97665 ffd5b1 fff4dc e78e7c f79683',
  '16.3':'15224a 116499 75a6b1 c9201b 3be6f5',
  '19.1':'8d6536 f8c542 f7b485 e48333 52e1ed',
  '19.2':'17457a 14addf 74deec 2282ba 53fcf2',
  '19.3':'c36627 ffc442 ffe394 ea7921 fff6c0',
  '20.1':'243938 347ac1 cedeca dcb04e f5a51c',
}
for(const k in palette) palette[k]=palette[k].split(' ').map(rgb)
const ink=rgb('101b27'),silver=rgb('f6fde7'),wine=rgb('c93924')
const {sin,cos,abs,hypot,floor,PI}=Math
const wave=t=>.5+.5*cos(2*PI*t)
const disc=(x,y,r)=>smooth(r+.022,r-.016,hypot(x,y))
function spots(x,y,w,h) {
  const a=x*w, b=y*h
  return disc(a%1-.45,b%1-.5,.13+.065*sin(6*floor(a)+floor(b)))
}
export function lagoon(id,x,y,fin) {
  const [back,side,belly,fan,mark]=palette[id]
  const n=Number(id.slice(0,2))
  if(fin){
    let c=mix(fan,side,.51*(1-x))
    if(n===11||n===19) c=mix(c,n===19?mark:silver,.77*spots(x+.06*cos(y*13),y,6,10))
    if(n===13||n===16) c=mix(c,mark,.67*smooth(.32,.73,wave(6*y+1.65*x))*x)
    if(n===12&&id==='12.1') c=mix(c,ink,.87*smooth(.57,.97,y))
    if(n===20)c=mix(c,ink,.62*smooth(.55,.75,x)*smooth(.95,.82,x))
    return rays(mix(c,n===13||n===16?rgb('93efff'):silver,.64*smooth(.87,.99,x)),x,y,13)
  }
  const band=wave(9*x-1.7*y+.27*sin(y*6)),v=y-.52
  const streaks=sin(20*x+2*sin(3*y))+sin(56*x+7*y)
  const s=smooth(.2,.32,x)
  let c=mix(side,y<.5?back:belly,Math.pow(abs(2*v),1.53))
  if(n===11){
    if(id==='11.2'){
      const marble=noise(14*x+1.7*sin(y*6),6*y)+.22*noise(x*24,y*15)
      c=mix(c,mark,.88*smooth(.49,.81,marble))
    }
    if(id==='11.3') c=mix(c,mark,.69*band*s*smooth(.67,.16,y))
    if(id==='11.1'||id==='11.2'){
      c=mix(c,ink,.15*s*(1+streaks*.48))
      c=mix(c,ink,.91*(disc(x-.52,.55*v,.063)+disc(x-.948,.43*v,.036)))
    }
  }
  if(n===12){
    if(id==='12.1')c=mix(c,mark,smooth(.39,.72,y)*smooth(.64,.24,x))
    else c=mix(c,back,.16*disc(0,v+.022*sin(6*x),.045))
    c=mix(c,mark,.32*s*smooth(.5,1,band))
  }
  if(n===13){
    const slash=wave(11*x-2.32*y+.18*cos(y*6)+.066*sin(27*y))
    const r=s*smooth(.41,.64,slash)
    c=mix(c,mark,r*(id==='13.1'?.93:id==='13.2'?.39:.87*smooth(.4,.03,y)))
    c=mix(c,silver,.38*spots(x,y,16,9)*s)
  }
  if(n===16){
    c=mix(c,mark,.79*s*smooth(.3,.8,wave(10*x-.31*y)))
    c=mix(c,ink,disc(x-.248,y*.53-.24,.047)*(id==='16.2'?.19:.85))
    c=mix(c,belly,.39*smooth(.52,.9,y))
  }
  if(n===19){
    if(id==='19.1'){
      c=mix(c,wine,.57*disc(x-.46,v*.55-.1,.14))
      c=mix(c,ink,.94*(disc(x-.48,v*.53+.055,.077)+smooth(.055,.021,abs(x-.18-.115*v))))
      c=mix(c,ink,.32*smooth(.67,.89,band)*smooth(.65,.26,y)*s)
    }else c=mix(c,mark,.8*smooth(.34,.01,y)*s)
    c=mix(c,mark,.91*spots(x+.014*sin(25*y),y+.02*cos(42*x),19,9))
  }
  if(n===20){
    const border=.55-.15*v+.026*sin(23*y)
    c=mix(c,mix(mark,belly,.52*smooth(.5,.97,y)),smooth(border-.095,border+.06,x))
    c=mix(c,ink,.32*smooth(.54,.93,wave(12*x-.62*y))*disc(x-.45,v*.21,.17))
    c=mix(c,wine,.7*smooth(.56,.89,x)*smooth(.75,1,wave(y*8)))
  }
  return flake(c,x,y,{11:26,12:22,13:23,16:22,19:18,20:22}[n],8,.83)
}
