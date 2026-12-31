// Studio pigment studies. The three colourways of Paracheirodon innesi
// share a cage but not the distribution of iridophores on the lateral line.
const {sin, cos, floor, abs, hypot, exp, PI, max, min} = Math
const saturate = t => max(0,min(1,t))
const blend = (a,b,t) => a.map((v,i)=>v+(b[i]-v)*saturate(t))
const smooth = (a,b,x) => {const q=saturate((x-a)/(b-a));return q*q*(3-2*q)}
const pearl = [255,250,221], ink = [20,32,48], flame = [240,80,25]
const salt = (u,v) => sin(u*91.67+v*309.11)*42904.3
const fract = a => a-floor(a)
function noise(u,v) {
  const x=floor(u), y=floor(v), dx=smooth(0,1,u-x), dy=smooth(0,1,v-y)
  const row = j => fract(salt(x,j))*(1-dx)+fract(salt(x+1,j))*dx
  return (1-dy)*row(y) + dy*row(y+1)
}

function neon(id,x,y) {
  const gold=id==='07.2', diamond=id==='07.3'
  let c=blend(gold?[135,76,19]:[31,42,51],gold?[255,217,115]:[91,142,146],y*2.2)
  c=blend(c,gold?pearl:[227,236,222],smooth(.38,.81,y))
  c=blend(c,[233,185,129],.47*smooth(.19,.03,x))
  const line=.306+.14*x-.095*sin(PI*x)+.075*sin(2*PI*x)
  const end=.79-.085*abs(y-.48)
  const width=.065+.05*x+.017*sin(9*x)
  const behind=smooth(.49,.56,x-.038*sin(y*4))
  c=blend(c,[130,19,31],behind*smooth(line+.018,line+.088,y))
  c=blend(c,[255,18,38],behind*smooth(.51,.7,y)*smooth(1.04,.82,y))
  c=blend(c,[247,128,72],behind*.47*smooth(.76,.93,y))
  const mask=smooth(.045,.135,x)*(diamond?smooth(.45,.22,x):smooth(end+.065,end,x))
  const d=abs(y-line)/width
  c=blend(c,gold?[255,188,33]:[8,48,125],mask*smooth(1.6,1,d))
  c=blend(c,gold?[255,244,112]:[0,181,254],mask*smooth(1.13,.71,d))
  c=blend(c,gold?[255,255,237]:[47,255,242],mask*smooth(.84,.12,d))
  c=blend(c,pearl,mask*smooth(.46,.05,d)*(.32+.25*sin(72*x)))
  if(diamond)c=blend(c,[94,251,255],smooth(1,.28,hypot((x-.255)*6,y*2.21)))
  return c
}

function calico(x,y) {
  const grain=noise(x*51,y*22)
  const d=noise(x*11,y*5)-.5
  const u=x+.046*d+.024*(grain-.5), v=y+.064*d+.043*(noise(76*x,30*y)-.5)
  const daub=(a,b,w,h) => smooth(1.08,.84,hypot((u-a)/w,(v-b)/h))
  let c=blend([112,150,189],[246,237,215],y+.1+.6*d)
  c=blend(c,[69,99,147],.7*daub(.54,.46,.15,.25)+.46*daub(.77,.7,.07,.25))
  c=blend(c,[253,245,213],daub(.155,.55,.105,.3))
  const red=daub(.136,.119,.101,.22)+daub(.39,.34,.145,.24)+daub(.718,.159,.104,.29)+
    daub(.814,.48,.075,.125)+daub(.906,.56,.076,.243)+daub(.29,.651,.071,.145)
  c=blend(c,blend(flame,[180,37,12],.36+.63*d-.58*y),red)
  const coal=daub(.25,.234,.045,.103)+daub(.43,.47,.046,.093)+daub(.634,.14,.052,.19)+
    daub(.719,.535,.039,.111)+daub(.875,.415,.024,.096)+daub(.51,.665,.067,.071)
  const flecks=noise(x*33,y*15)+.12*grain+.083*d
  c=blend(c,ink,coal+smooth(.796,.924,flecks)*smooth(.99,.72,y))
  return blend(c,[255,200,138],.62*daub(.076,.68,.074,.15))
}

function turquoise(x,y) {
  let c=blend([9,31,43],[18,93,103],1.37*y)
  const bars=.5+.5*sin(x*52+2*sin(y*6))
  const patch=noise(13*x,6*y)
  const light=exp(-10*(y-.39)**2)
  c=blend(c,[36,219,197],(.49*light+patch*.38+.23*bars)*smooth(.16,.41,x))
  c=blend(c,[14,58,91],smooth(.62,1,y)*.7)
  c=blend(c,[183,93,74],.65*smooth(.27,.17,x)*smooth(.58,.84,y))
  return blend(c,[60,203,209],.77*smooth(.34,.07,x)*smooth(.64,.85,noise(x*65,y*27)))
}

function membrane(id,x,y) {
  const w=y+.012*sin(7*x+12*y)
  const rays=.5+.5*cos((id==='17.8'?16:11)*2*PI*w)
  const tip=smooth(.78,1,x)
  if(id==='17.8') {
    let c=blend([19,61,102],[38,247,213],.19+.55*rays+.34*x)
    c=blend(c,[132,48,58],.5*smooth(.52,.22,x)*(.5+.5*cos(w*39)))
    return blend(c,[152,255,226],tip*.6)
  }
  if(id==='10.5'){
    let c=blend([168,171,191],[255,245,221],rays*.57+.42*x)
    const cloud=noise(5*x,25*w)
    c=blend(c,flame,smooth(.75,.95,cloud)+smooth(.057,0,abs(w-.32))*(1-x))
    return blend(c,ink,smooth(.75,.91,noise(4*x+16,38*w))*.87)
  }
  return blend(id==='07.2'?[205,162,78]:[92,144,153],pearl,.23+.35*rays+.37*tip)
}

export function markings(id,x,y,fin) {
  if(fin)return membrane(id,x,y)
  const shubunkin=id==='10.5', betta=id==='17.8'
  const base=betta?turquoise(x,y):shubunkin?calico(x,y):neon(id,x,y)
  const row=8*y, h=fract(row)-.5
  const arc=fract((betta?18:shubunkin?14:23)*x+.5*(floor(row)%2)+.81*h*h)
  const flake=noise(x*83,y*42)
  const sheen=smooth(.18,.32,x)*(betta?1:shubunkin?.56:.28)
  const c=blend(base,ink,sheen*(.53*smooth(.195,.04,arc)+.21*(1-flake)))
  const flash=smooth(.26,.02,abs(arc-.27))*smooth(.5,.05,abs(h+.13))
  return blend(c,betta?[160,255,242]:pearl,sheen*(.55*flash+.12*flake))
}
