import {mix as blend,smooth,noise,flake,rays,rgb} from './paint.mjs'

// Dorsum, flank, belly, fin membrane and rays. Values in display sRGB.
const paints = {
  '01.1':'665334 93d8c3 ffe8b4 267eaf ffc347',
  '01.2':'091632 16438e 1d253e 0e195a 4dceff',
  '01.3':'796710 f7dc62 f6e99a f8bc25 fff993',
  '02.1':'503a3b e9dda3 fff1bd 6b95ad ffdc8d',
  '02.2':'7d5026 ffe19b fffbd1 d98b3b fff397',
  '03.1':'994410 82d5c7 f7d79a 121123 674e47',
  '03.2':'b2510e ffd019 fff695 ec9610 fff78c',
  '03.3':'113c63 0ac6df aae5e8 122542 67e4ff',
  '04.1':'714e37 98c7a1 f9e6bd 739678 fbf69a',
  '04.2':'8c091b ff351c ff8534 100e1d 684d47',
  '04.3':'bd350c ffa524 fff3a4 ff881e fff390',
  '05.1':'8c421a ffbd52 ffe9a4 ec3a10 ffc339',
  '05.2':'0a1825 137266 6c968d e93313 ff9c23',
  '06.1':'493323 ac905c e2c590 825c34 eaba73',
  '06.2':'bb6956 ffb796 ffe1bd eb9784 ffeab7',
  '14.1':'50382e b5a261 ffd498 d41b1e ffaf68',
  '14.2':'c34a19 ffc322 fff5ad e3210d ffb445',
  '14.3':'543639 c8b271 ffdf9e b50822 ff7144',
  '15.1':'243243 c5d2cc 94a7ae 111723 58718b',
  '15.2':'a41768 ff56a1 ffcccc c60f56 ff83a1',
  '15.3':'287538 a1f529 e0ffa4 31a337 b8ff39',
  '15.4':'411f88 b35cf4 dcb6ff 6531af d38eff',
}
for(const [id, row] of Object.entries(paints)) {
  paints[id] = row.split(' ').map(rgb)
}
const {sin, cos, abs, hypot, floor, PI} = Math
const coal=[17,20,32], red=[244,57,16], lake=[11,43,92], pearl=[255,248,197]
const spots = [
  [.32,.68,.043,.12,coal], [.41,.48,.067,.15,[255,124,15]],
  [.56,.27,.062,.15,[29,142,201]], [.63,.6,.072,.24,coal],
  [.76,.47,.043,.19,[62,186,229]], [.88,.39,.079,.28,red]
]

function guppy(c,id,x,y) {
  if(id==='01.1'){
    const v=y+.036*sin(y*15+x*35), u=x+.017*cos(x*39+y*6)
    c=blend(c,[227,163,78],smooth(.41,.23,y))
    for(const [a,b,w,h,col] of spots) {
      c=blend(c,col,smooth(1.14,.8,hypot((u-a)/w,(v-b)/h)))
    }
    return c
  }
  if(id==='01.2'){
    const band=abs(y-.434-.029*sin(x*7))
    c=blend(c,[28,149,225],smooth(.26,0,band)*smooth(.12,.44,x))
    c=blend(c,[122,240,251],smooth(.042,.005,band)*smooth(.16,.4,x)*.88)
    return blend(c,[64,56,133],smooth(.35,.11,x)*.78)
  }
  // The snakeskin pattern breaks into linked, sinuous rosettes.
  const mask=smooth(.2,.35,x)*smooth(1,.7,y)
  const ripple=sin(x*72+1.7*cos(y*17))+sin(y*27+1.8*sin(x*41+y*9))
  c=blend(c,[70,216,178],.72*smooth(.32,.14,abs(y-.46))*smooth(.86,.36,x))
  c=blend(c,[78,75,26],mask*smooth(.34,.04,abs(ripple)))
  return blend(c,[46,48,24],mask*smooth(1.24,1.72,ripple))
}

function danio(c,id,x,y){
  // Danio stripes start behind the gill cover and meet the tail rays.
  const v=(y-.47-.034*sin(x*7))*(6.55-.88*x)
  c=blend(c,[146,217,219],smooth(.31,.1,abs(y-.52))*.76)
  const band=floor(v+.5)
  const k=id==='02.1' ? abs(v-band) :
    hypot((v-band+.18*sin(x*56+band*5))*1.05,
          1.54*sin(PI*(x*16+.13*sin(x*21+band)+.36*band))*.39)
  return blend(c,lake,smooth(.19,.28,x)*smooth(.38,.175,k)*Number(abs(band)<3))
}

function barb(c,id,x,y) {
  const v=y-.5, green=id==='05.2'
  const stripe=(a,w,d)=>smooth(w+.013,w-.009,abs(x-a+d*v+.012*cos(6*y)))
  const bars=stripe(.155,.042,.062)+stripe(.369,.049,.065)+
    stripe(.638,.058,.063)+stripe(.917,.038,-.033)
  c=blend(c,green?[84,199,150]:[255,213,92],smooth(.33,.08,abs(y-.43))*.46)
  c=blend(c,coal,bars*(green?.45:1))
  return blend(c,[248,63,16],smooth(.106,.044,x)*smooth(.98,.76,y))
}

function cory(c,id,x,y){
  const albino=id==='06.2'
  const flank=smooth(.235,.34,x)*smooth(.28,.11,abs(y-.452+.072*sin(x*5)))
  if(albino)c=blend(c,[235,126,114],flank*.39)
  else {
    c=blend(c,[37,80,72],flank)
    c=blend(c,[100,195,148],flank*.62*smooth(.12,.06,abs(y-.34)))
    c=blend(c,[194,136,53],.5*smooth(.18,.03,abs(y-.203)))
  }
  // Angled overlaps of the two rows of armour plates above and below the lateral line.
  const p=x*19-abs(y-.495)*1.14+.14*cos(17*x)
  const r=p-floor(p)
  const mask=smooth(.284,.42,x)*smooth(.99,.74,y)
  c=blend(c,[99,47,28],.51*mask*smooth(.73,.985,r))
  return blend(c,pearl,.41*mask*smooth(.23,.018,r))
}

function body(id,x,y){
  const [back,flank,belly]=paints[id]
  const sp=Number(id.slice(0,2))
  const grain=noise(66*x,23*y)-.5
  const band=y+.048*grain
  const v=y+.016*grain
  let c=blend(back,flank,smooth(-.12,.48,band))
  c=blend(c,belly,smooth(.51,.984,band))
  c=blend(c,[255,123,58],.35*smooth(.25,.07,x)*smooth(.48,.75,y))
  switch(sp){
    case 1: c=guppy(c,id,x,v);break
    case 2: c=danio(c,id,x,v);break
    case 3: {
      if(id==='03.1') {
        c=blend(c,[255,168,57],smooth(.62,.15,x)*smooth(.66,.27,v))
        c=blend(c,[250,65,17],smooth(.42,.948,x-.05*sin(10*y)))
      }else if(id==='03.2'){
        c=blend(c,[248,134,8],.9*smooth(.43,.04,x))
      }else {
        c=blend(c,[17,44,104],.84*smooth(.54,.99,x))
        c=blend(c,[61,244,246],smooth(.19,.32,grain)*smooth(.19,.41,x)*.58)
      }
      break
    }
    case 4: {
      const stripe=abs(v-.42-.08*x+.034*sin(x*7))
      if(id!=='04.2') {
        c=blend(c,id==='04.1'?[127,36,30]:red,smooth(.069,.035,stripe)*smooth(.097,.25,x))
        c=blend(c,pearl,smooth(.021,.005,abs(stripe-.088))*.54*smooth(.11,.25,x))
      }else c=blend(c,[158,10,20],.54*smooth(.64,.978,x))
      break
    }
    case 5: c=barb(c,id,x+.006*grain,v);break
    case 6: c=cory(c,id,x,v);break
    case 14: {
      const gold=id==='14.2',line=.416+.1*x+.036*cos(7*x)
      const reach=smooth(.108,.23,x)
      c=blend(c,gold?red:[34,28,44],reach*smooth(.115,.052,abs(v-line)))
      c=blend(c,[162,252,247],reach*smooth(.071,.024,abs(v-line+.109)))
      c=blend(c,gold?[225,65,15]:coal,smooth(1.12,.86,hypot((x-.921)/.049,(v-.5)/.27)))
      break
    }
    case 15: {
      const black=id==='15.1'
      const line=abs(x+.013*sin(6*v)-.349)
      const stripe=smooth(.053,.018,line)+smooth(.045,.009,abs(line-.17))*smooth(.22,.42,x)
      c=blend(c,black?coal:back,stripe*(black?.9:.38))
      c=blend(c,paints[id][3],smooth(.68,.802,x+.175*v)*(black?.933:.49))
      break
    }
  }
  const n={1:16,2:25,3:17,4:18,5:17,14:22,15:20}[sp]
  if(n)c=flake(c,x,y,n,8,sp===2||sp===14?.41:.8)
  // Pigment enters the caudal rays from the last rows of scales.
  const edge=.06*abs(2*y-1)+.02*grain
  if(x>.83)c=blend(c,membrane(id,.08,y),.84*smooth(.915-edge,1-edge*.3,x))
  return c
}

function membrane(id,x,y){
  const [,,belly,base,tip]=paints[id]
  const v=y+.019*sin(x*4+7*y)
  const edge=abs(v-.5)*2
  let c=blend(base,tip,.16+.25*sin(PI*x)+.4*smooth(.77,1,x))
  switch(id){
    case '01.1':
      c=blend(c,[247,79,20],smooth(.35,.58,v)*smooth(.97,.69,v))
      c=blend(c,[37,186,210],smooth(.78,.99,v))
      c=blend(c,coal,smooth(1.2,.8,hypot((x-.55)/.116,(v-.51)/.096)))
      break
    case '01.2':
      c=blend([17,26,72],[32,107,186],.24+.5*edge+.21*cos(v*6.28))
      c=blend(c,[96,235,255],smooth(.76,.99,edge)*.74)
      break
    case '01.3': {
      const u=x*5+.24*sin(y*13), w=y*6+.267*cos(x*14)
      const center=hypot(u-floor(u)-.5,w-floor(w)-.5)
      c=blend(c,coal,smooth(.35,.164,center)*smooth(.085,.28,x))
      break
    }
    case '02.1':
      c=blend(c,lake,smooth(.17,.052,abs(sin(v*PI*5.9))*.24)*smooth(1,.41,x)*.82)
      break
    case '02.2':
      c=blend(c,lake,smooth(.68,.9,noise(x*9,v*10))*.87)
      break
    case '03.2':
      c=blend(c,coal,smooth(.659,.826,edge))
      break
    case '05.1':
    case '05.2':
      c=blend(c,coal,smooth(.65,.42,x)*smooth(.15,.43,v)*.77)
      break
    case '14.1':
    case '14.2':
    case '14.3':
      c=blend(c,belly,smooth(.63,.986,edge)*.9+smooth(.82,.998,x)*.84)
      break
    case '15.1': c=blend(c,[127,155,164],.54*smooth(.7,1,x));break
  }
  return rays(c,x,y,9,.79)
}

export function stream(id,x,y,fin){
  return fin ? membrane(id,x,y) : body(id,x,y)
}
