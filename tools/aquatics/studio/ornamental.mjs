import {mix,smooth,noise,flake,rays,rgb} from "./paint.mjs"

// Dorsum, flank, underside and distal fin. All ramps are in sRGB, then
// multiplied by the sculpted folds and the light field in the tank.
const palettes = {
  '09.1':'564a34 b28e50 e9c796 ca753e',
  '09.2':'9da6b9 fff8eb f8e9c9 fff8ec',
  '09.3':'a7a9b5 fafaf8 fff8ec fffbf1',
  '09.4':'202739 fdf7e5 f5e5c2 fffbf5',
  '09.5':'ac520c ffbc18 ffd451 ffe686',
  '09.6':'8696a9 eaf7ff ffefdd f9fdff',
  '09.7':'9ba8bd fbf7f2 f9eccf fcfbfa',
  '09.8':'142440 4876a4 c1d4d8 e95929',
  '10.1':'c12206 ff8811 ffd274 ffe9af',
  '10.2':'a6260e ff5916 ffbd55 ffa132',
  '10.3':'9aa5b7 fffefe f4e6dd fff3ec',
  '10.4':'0c101d 333649 231d29 404258',
  '10.6':'a7100f ff3711 ffe0b8 ffe3bc',
  '10.7':'421a25 a96337 c88653 d48b5c',
  '17.1':'9c2411 ff9630 d63810 ffd478',
  '17.2':'081937 22d4bd 0b4684 a0f4fa',
  '17.3':'778cad fffaff c1d8f0 fffafb',
  '17.4':'760d2c ff3347 b91026 fff9e9',
  '17.5':'600e28 f63520 b50d1c ff864c',
  '17.6':'944911 ffea37 ff880b fff8a6',
  '17.7':'250e5c 8872ff 5314b2 de96ff',
  '18.1':'363345 e0ebf6 fff2dd f8f7ed',
  '18.2':'402929 ffbb3e ffe099 ffe1a4',
  '18.3':'f4680d ffdb95 fff0dd fdebd3',
  '18.4':'d87d1b ffe58f fff0db fff6da',
  '24.1':'043655 19d3d8 0a3d6f ff6e41',
  '24.2':'653626 d79b32 692a26 33d3b0',
  '24.3':'1145ae 4fe9fe 1062cd 9bffef',
  '24.4':'94151c f93017 b91912 fff6d8',
}
for (const id in palettes) {
  palettes[id] = palettes[id].split(' ').map(rgb)
}

const {sin,cos,hypot,PI,abs,exp,floor} = Math
const coal = rgb('101623'), rice = rgb('fffbeb'), vermilion = rgb('ef3712')
const bell = d => exp(-d*d)
const spot = (x,y,rx,ry) => smooth(1.12,.84,hypot(x/rx,y/ry))

// Lacquer plates drift with the contours. Kohaku has three separate steps
// of red, Showa carries its black pattern below the lateral line, and
// Tancho keeps a single red mark high on the crown.
function carp(id,x,y,c) {
  const wave = noise(13*x,6*y)-.5, fine = noise(38*x,16*y)-.5
  const u = x+.05*wave+.03*fine, v = y+.093*wave+.052*fine
  const patch = (a,b,w,h)=>spot(u-a,v-b,w,h)
  const red = mix(rgb('ae1207'),rgb('ff5b16'),.25+.77*y+wave*.6)
  if (id==='09.1') {
    c=mix(c,[64,56,38],.14+.19*wave+.15*fine)
    c=mix(c,[242,171,66],.37*bell((y-.61)/.22))
    c=mix(c,coal,.29*bell((v-.42-.08*sin(x*6))/.02))
  } else if (id==='09.8') {
    const row=8*y, s=21*x+.5*floor(row)
    const center=bell((s-Math.round(s))*3)*bell((row%1-.53)*2.8)
    c=mix(c,[181,208,221],.8-.71*center)
    c=mix(c,[8,35,68],center*smooth(.19,.27,x))
    c=mix(c,[255,66,13],smooth(.58,.67,v+.1*sin(4*x))*smooth(.99,.73,y))
  } else if (id==='09.5'||id==='09.6') {
    c=mix(c,rice,.37*bell((v-.36)/.23)+.13*fine)
  } else {
    if (id!=='09.7') {
      const hi=patch(.16,.17,.109,.36)+patch(.375,.29,.102,.28)+
               patch(.466,.06,.09,.26)+patch(.745,.21,.099,.31)+patch(.818,.32,.09,.22)
      c=mix(c,red,hi)
    }
    if (id==='09.4') {
      c=mix(c,red,patch(.29,.64,.124,.23)+patch(.65,.54,.117,.32))
      c=mix(c,coal,patch(.199,.33,.035,.36)+patch(.52,.32,.109,.41)+
          patch(.415,.58,.05,.25)+patch(.72,.17,.06,.22)+patch(.94,.49,.073,.26))
    }
    if (id!=='09.2') {
      const sumi=patch(.31,.32,.052,.15)+patch(.438,.61,.027,.081)+
                 patch(.51,.13,.048,.088)+patch(.687,.416,.048,.105)+
                 patch(.94,.37,.029,.127)+patch(.58,.76,.04,.084)
      c=mix(c,coal,sumi+.63*smooth(.87,.99,noise(36*x,14*y))*smooth(.22,.33,x))
    }
    if (id==='09.7') c=mix(c,vermilion,spot(x-.168,y-.07,.087,.222))
    if (id==='09.3') return c // Doitsu's flanks have no scale lattice.
  }
  return flake(c,x,y,id==='09.1'?17:21,8,id==='09.1'?1.23:.69)
}

function goldfish(id,x,y,c) {
  const crown = id==='10.2'||id==='10.3'||id==='10.7'
  const fog = noise(x*9,y*5)
  if (crown) {
    const lump = .53*noise(x*28,y*17)+.47*noise(x*54,y*29)
    const tint = id==='10.7'?[121,51,27]:id==='10.2'?[255,98,15]:[237,39,14]
    c=mix(c,mix(tint,coal,.24-.33*lump),smooth(.49,.39,x+y*.18+.044*fog)*smooth(.44,.36,y))
  }
  if (id==='10.6') {
    const edge=.68+.08*sin(6*x)+.23*(fog-.5)-.39*bell((x-.23)*16)
    c=mix(c,[255,238,206],smooth(edge-.027,edge+.028,y))
  }
  if (id==='10.4') c=mix(c,[92,76,73],.63*bell((y-.88)/.08)*fog)
  return flake(c,x,y,15,8,id==='10.4'?.53:.84)
}

function betta(id,x,y,c) {
  const bars = .5+.5*sin(x*39+1.5*sin(4*y))
  const iridescent = id==='17.2'||id==='17.7'
  const glint = iridescent ? id==='17.2'?[29,255,212]:[141,174,255] : rice
  const grain = noise(x*62,y*23)
  c=mix(c,coal,(iridescent?.6:.21)*smooth(.33,.1,x))
  c=mix(c,glint,(iridescent?.57:.23)*bell((y-.34)*5)*(.44*bars+.56*grain))
  c=mix(c,glint,smooth(.58,.88,grain)*smooth(.37,.17,x)*.72)
  return flake(c,x,y,18,8,iridescent?.91:.73)
}

function angel(id,x,y,c) {
  const n=noise(x*15,y*12)
  if(id==='18.1'){
    const u=x+.099*y-.034*sin(4*y)
    const bars=spot(u-.175,y-.37,.036,.66)+spot(u-.465,y-.5,.068,.66)+
              spot(u-.729,y-.45,.064,.79)+spot(u-.956,y-.42,.047,.88)
    c=mix(c,coal,.95*bars)
  } else if(id==='18.2'){
    const brush=noise(x*6+y*.83,3.3*y)+.31*n+.18*noise(x*33,y*26)
    c=mix(c,[255,231,183],.65*n)
    c=mix(c,coal,smooth(.73,.84,brush)*smooth(.074,.27,x)+smooth(.8,1,n))
  } else if(id==='18.3'){
    c=mix(c,[255,80,33],.8*bell((x-.29)*7)*bell((y-.44)*3.8))
  } else {
    const dots=bell(4*((x*16+floor(16*y)*.5)%1-.5))*bell(4*((16*y)%1-.5))
    c=mix(c,rice,.86*dots*smooth(.22,.33,x))
  }
  return flake(c,x,y,16,16,id==='18.4'?1:.47)
}

function discus(id,x,y,c,trim) {
  const n=noise(x*18,y*17)
  const vermiculation=y*14+.45*sin(19*x+7*y)+.37*sin(28*y-6*x)+.54*n
  const curl=abs(vermiculation-Math.round(vermiculation))
  const opacity=id==='24.3'?.4:.89
  c=mix(c,trim,opacity*smooth(.32,.08,curl)*smooth(.01,.28,n))
  if (id==='24.2'||id==='24.1') {
    const u=8.6*x+.12*cos(7*y)+.24*y
    c=mix(c,coal,(id==='24.2'?.5:.35)*bell(6*(u-Math.round(u))))
    if(id==='24.2') c=mix(c,vermilion,smooth(.78,.95,noise(31*x,29*y)))
  }
  return flake(c,x,y,22,16,.31)
}

function membrane(id,x,y,[deep,mid,,tip]) {
  const root=smooth(0,.35,x), edge=smooth(.75,1,x)
  let c=mix(deep,mid,.29+.47*root)
  if (id.startsWith('17.')) {
    // Narrow, branching striae radiate out to the folded fin margin.
    const t=13*y+.097*cos(6*x+17*y)
    c=mix(c,deep,.47*bell((t-Math.round(t))*4))
    c=mix(c,tip,root*.12*(1+cos(4*PI*t)))
    c=mix(c,tip,id==='17.4'?smooth(.836,.893,x+.023*sin(27*y)):.75*edge)
  } else if (id.startsWith('24.')) {
    c=mix(c,tip,.64*bell(4*sin(13*x+2*cos(y*16))))
    c=mix(c,tip,smooth(.86,.95,x))
  } else if (id==='18.1'||id==='18.2') {
    c=mix(c,coal,.62*smooth(.45,.58,sin(17*y+1.2*x)))
    c=mix(c,tip,.64*edge)
  } else {
    c=mix(c,tip,.91*smooth(.11,1,x))
    if (id==='09.4'||id==='09.7'||id==='09.3') c=mix(c,coal,smooth(.7,.89,noise(2*x,11*y))*(1-x))
  }
  return rays(c,x,y,id.startsWith('17.')?13:11,.79)
}

export function ornamental(id,x,y,fin) {
  const palette=palettes[id]
  if (fin) return membrane(id,x,y,palette)
  const [back,side,belly,trim]=palette
  const t=y+.063*(noise(x*12,y*7)-.5)
  const c=mix(mix(back,side,smooth(-.13,.49,t)),belly,smooth(.47,1,t))
  switch(id.slice(0,2)) {
    case '09': return carp(id,x,y,c)
    case '10': return goldfish(id,x,y,c)
    case '17': return betta(id,x,y,c)
    case '18': return angel(id,x,y,c)
    case '24': return discus(id,x,y,c,trim)
    default: throw new RangeError(id)
  }
}
