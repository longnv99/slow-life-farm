import { BufferGeometry, Color, Float32BufferAttribute } from 'three'
import { tileFor } from './tiles'

// All distances in the profiles are percentages of tip-to-tail length. The
// stingray has its own horizontal disc and whip, measured across the disc.
type Profile = [
  peduncle: number, height: number, thickness: number, snoutRise: number,
  tailSpread: number, fork: number, dorsal: number, eyeRadius: number,
  family: 'livebearer' | 'minnow' | 'barb' | 'benthic' | 'cichlid' | 'carp' |
          'fancy' | 'labyrinth' | 'skirt' | 'betta' | 'angel' | 'salmon' |
          'discus' | 'dragon' | 'glass',
]
const profiles: Record<number, Profile> = {
   1: [66, 11, 6, 4, 21,-3, 17, 3.5,'livebearer'],
   2: [82, 10, 6, 3, 12, 7, 15, 3.5,'minnow'],
   3: [78, 15, 8, 4, 13,-2, 22, 3.7,'livebearer'],
   4: [59, 11, 6, 3, 11, 1, 18, 3.3,'livebearer'],
   5: [81, 18, 9, 0, 14, 7, 26, 3.6,'barb'],
   6: [81, 14,10,-9, 12, 6, 24, 3.7,'benthic'],
   7: [81, 10, 5, 3, 11, 6, 17, 4.0,'minnow'],
   8: [81, 18, 9,-1, 12,-2, 24, 3.1,'cichlid'],
   9: [78, 14,10,-3, 13,10, 20, 2.3,'carp'],
  10: [67, 21,14,-2, 24, 7, 34, 3.5,'fancy'],
  11: [78, 17, 7, 4, 14,-2, 24, 3.3,'labyrinth'],
  12: [78, 17, 7, 4, 13,-3, 23, 3.3,'labyrinth'],
  13: [78, 20, 7, 4, 14,-4, 26, 3.5,'labyrinth'],
  14: [81, 10, 5, 3, 12, 5, 15, 3.4,'minnow'],
  15: [81, 20, 8, 2, 14, 8, 33, 4.3,'skirt'],
  16: [71, 13, 6, 3, 23,12, 19, 3.3,'labyrinth'],
  17: [62, 11, 6, 3, 38,-5, 28, 3.0,'betta'],
  18: [73, 29, 7, 0, 21, 5, 69, 3.9,'angel'],
  19: [78, 19, 9, 0, 14,-2, 30, 4.6,'cichlid'],
  20: [81, 18, 7, 3, 14, 7, 26, 3.3,'barb'],
  21: [82, 14, 9,-8, 15, 8, 23, 3.6,'benthic'],
  22: [80, 12, 8,-1, 13,10, 18, 2.5,'carp'],
  23: [84,  9, 5, 3, 11, 6,  0, 3.3,'glass'],
  24: [80, 35, 9, 0, 15,-2, 42, 4.8,'discus'],
  25: [84, 11,13,-9, 14, 6, 28, 3.2,'benthic'],
  26: [82, 19,10, 2, 12,-3, 24, 3.2,'cichlid'],
  27: [81, 12, 8, 0, 10, 3, 18, 2.3,'salmon'],
  29: [88, 11, 7, 6,  8,-2, 14, 2.6,'dragon'],
  30: [88, 11, 8, 4,  8,-2, 15, 2.1,'dragon'],
}

const { sin, cos, abs, min, max, sqrt, PI } = Math

// Indexed cross sections for the body, pleated membranes for the fins. The
// skin coordinates and fin rays occupy separate regions of the same tile.
export function anatomy(formId: string, coarse: boolean) {
  const id = Number(formId.slice(0,2)), v = Number(formId.slice(3)) - 1
  const tile = tileFor(formId)
  const positions: number[] = [], pigment: number[] = [], uv: number[] = [], index: number[] = []
  const colour = new Color()
  // Flexion grows from a fin's hinge to its tips. Signed values spread
  // opposing fins in opposite directions. Above two denotes a ray's wing.
  // Channel two stores negative fin relief or positive skin plate count.
  const flex: number[] = []
  const ivory = '#fff3ba', dark = '#0b1422', copper = '#f8ad47'
  function vertex(x:number, y:number, z:number, u = -1, w = 0, tone = '#ffffff', fin = false, spread = 0, relief = 0) {
    positions.push((x-50)*.01, y*.01, z*.01)
    flex.push(spread, relief)
    colour.set(tone)
    pigment.push(colour.r, colour.g, colour.b)
    uv.push(u < 0 ? -1 : (188*(tile%10)+5+178*u)/1880,
      1 - (112*Math.floor(tile/10)+(fin ? 94+13*w : 38+33*w))/1008)
  }
  // Rings at the nose, tail and eye poles collapse to a point. Keep the
  // distinct atlas coordinates, but don't submit zero-area faces.
  function edge(a:number,b:number) {
    return positions[3*a]!==positions[3*b] || positions[3*a+1]!==positions[3*b+1] || positions[3*a+2]!==positions[3*b+2]
  }
  function net(rows: number, sides: number, closed: boolean, sample:(t:number,s:number)=>void) {
    const n = positions.length/3, count = closed ? sides : sides+1
    for (let i=0;i<=rows;i++) {
      for (let j=0;j<count;j++) sample(i/rows,j/sides)
      if (!i) continue
      for (let j=0;j<sides;j++) {
        const a=n+i*count+j, b=n+i*count+(j+1)%count
        if (edge(a-count,b-count)) index.push(a-count,b-count,a)
        if (edge(a,b)) index.push(a,b-count,b)
      }
    }
  }
  function membrane(x:number,y:number,z:number,t:number,s:number,rays:number,spread=1) {
    // Raised rays with fine pale ribs, shaded valleys and a thin outer rim.
    const ridge = .5+.5*cos(2*PI*rays*s)
    const tone = t===1 ? '#fff6df' : t===0 ? '#bfaca6' : ridge>.65 ? '#ffffff' : '#e5dbdf'
    vertex(x,y,z,t,s*2-1,tone,true,spread*t*t,-(.2+.8*ridge)*t)
  }
  function pearl(x:number,y:number,z:number,r:number,col:string) {
    net(coarse ? 3 : 5,coarse ? 5 : 8,true,(t,a) => {
      const k = sin(t*PI)*r
      vertex(x-r*cos(t*PI),y+k*cos(2*PI*a),z+k*sin(2*PI*a),-1,0,col)
    })
  }
  function eye(x:number,y:number,z:number,r:number,side:number,ray=false) {
    // A convex cornea, limbal ring, iris and pupil on each side.
    const rings = coarse ? [1,.8,.6,0] : [1,.92,.84,.67,.6,.39,0]
    const ruby = formId==='06.2' || formId==='16.2' || formId==='26.3'
    const iris = id===7 || id===19 ? '#51eaff' : id===18 || id===26 ? '#ee6224' : copper
    const pupil = ruby ? '#831323' : '#061323'
    function cornea(dx:number,dy:number,bulge:number,tone:string) {
      vertex(x+dx*r,y+(ray ? bulge : dy)*r,z+(ray ? dy : bulge*side)*r,-1,0,tone)
    }
    net(rings.length-1,coarse ? 7 : 13,true,(t,s) => {
      const k = rings[Math.round(t*(rings.length-1))]!
      const dy = sin(2*PI*s)*k
      const tint = k>.91 ? dark : k>.61 ? dy<-.32 ? ivory : iris :
        k<.4 && dy<-.15 && !ruby ? '#23344b' : pupil
      cornea(cos(2*PI*s)*k-.095*(1-k),dy,.53-k*k*.54,tint)
    })
    // Keep the larger catchlight visible on the swimming Low mesh.
    for (const sign of coarse ? [1] : [1,-1]) {
      const radius=sign>0 ? .218 : .09
      const n=positions.length/3
      const cx=sign>0 ? -.31 : .24, cy=sign>0 ? .27 : -.29
      cornea(cx,cy,.58,'#ffffff')
      for (let j=0;j<6;j++) {
        const dx=cx+radius*cos(PI*j/3), dy=cy+radius*sin(PI*j/3)
        cornea(dx,dy,.56-.46*(dx*dx+dy*dy),'#f4ffff')
        index.push(n,n+1+j,n+1+(j+1)%6)
      }
    }
  }
  function whisker(x:number,y:number,z:number,dx:number,dy:number,dz:number,r:number,tone:string) {
    net(coarse ? 3 : 7,coarse ? 3 : 5,true,(t,a) => {
      const radius = r*(1-.74*t)
      vertex(x+dx*t+sin(2*PI*a)*radius,y+dy*(1-(1-t)**2)+cos(2*PI*a)*radius,
        z+dz*t+(cos(2*PI*a)+sin(2*PI*a))*radius*.7,-1,0,tone)
    })
  }
  if (id===28) {
    net(coarse ? 10 : 22,coarse ? 10 : 24,true,(t,a) => {
      const k = sin(PI*t), x = 28-28*cos(PI*t), z = k*27*sin(2*PI*a)
      const wing = (z/27)**2
      const y = cos(2*PI*a)*k*(2.2+4.2*Math.exp(-z*z*.017)) + wing*(3+1.6*sin(t*9))
      vertex(x,y,z,x/56,z/27,'#ffffff',false,3+wing*4)
    })
    net(coarse ? 9 : 15,coarse ? 4 : 6,true,(t,s) => {
      const r = 3.7*(1-t)**2+.34
      vertex(40+60*t,r*cos(2*PI*s),r*sin(2*PI*s)+4*sin(t*8),-1,0,t<.3?'#875734':'#442e22')
    })
    for (const sign of [-1,1]) eye(14,5.6,sign*5,3,sign,true)
  } else {
    const [peduncle,h,width,nose,fan,fork,dorsal,iris,family] = profiles[id]!
    const angel = family==='angel', fancy = family==='fancy', cat = family==='benthic'
    const betta = family==='betta', plakat = betta && (v===1 || v===4)
    const meteor = formId==='14.3', ranchu = formId==='10.2'
    const neck = plakat ? 77 : peduncle
    const tailH = plakat ? 24 : meteor ? 16 : formId==='01.1' ? 14 : fan
    const dragon = family==='dragon', disc = family==='discus', gourami = family==='labyrinth'
    const long = dragon || gourami || disc || betta || family==='cichlid'
    const peak = disc || angel ? .475 : cat ? .345 : dragon ? .44 : .392
    const tailRoot = fancy ? 5.4 : dragon || id===3 ? 4.7 : family==='minnow' ? 2.75 : 3.65
    // Forehead, ventral line and flanks converge independently. Reserve
    // a narrow muscular peduncle between the body and the caudal fan.
    function section(t:number) {
      const front=t<peak
      const q = front ? t/peak : (1-t)/(1-peak)
      const shoulder = 1-(1-q)**2
      const taper = q*q*(3-2*q)
      const shape = front ? shoulder**(angel ? 1.23 : fancy || disc ? .57 : .86) :
        taper**(disc || fancy ? .7 : angel ? 1.15 : dragon ? .57 : 1)
      const keel = front ? .95 : tailRoot*(1+.15*max(0,1-q*9))
      const height = keel+(h-keel)*shape
      const radius = front ? 1.12+(width-1.12)*sqrt(shoulder) : 1.35+(width-1.35)*taper
      let y = nose*(1-t)**(cat ? 4 : dragon ? 2.1 : 3.7)
      y+=sin(PI*t)*sin(PI*(t-.4))*(cat ? 4 : dragon ? .55 : 1.9)
      if (ranchu) y-=6*t**4
      if (formId==='10.6') y+=5*Math.exp(-((t-.44)**2)*36)
      return { y, height, radius }
    }
    const plateCount = id===29 ? 11 : id===10 ? 12 : id===27 ? 32 : 18
    // Deep-bodied forms have twice as many rows of scales in the atlas.
    const plates = coarse || id===23 ? 0 : plateCount+(disc || angel || fancy ? 64 : 0)
    net(coarse ? 11 : 24,coarse ? 8 : 16,true,(a,b) => {
      const t = a-.057*sin(2*PI*a)
      const { y, height, radius } = section(t)
      const c=cos(2*PI*b), s=sin(2*PI*b)
      const lip = t===0 || t===1 ? 0 : 1
      const flatten = cat && c<0 ? 1-.23*c*c : 1
      vertex(neck*t,y+c*height*lip*flatten,radius*s*lip,t,-c,'#ffffff',false,0,plates)
    })
    const tail = section(1)
    // Paired goldfish lobes, a sword extension, tapered fork tips and
    // separate opening angles for halfmoon, delta, plakat and crowntail.
    for (const lobe of fancy ? [-1,1] : [0]) {
      const rays = betta ? 19 : fancy || id===1 ? 14 : 10
      net(coarse ? 2 : 6,coarse ? betta ? 12 : 8 : rays*2,false,(t,s)=>{
        const a = 2*s-1, start = neck-4
        const angle = a*(v===3 ? .93 : v===6 ? 1.18 : 1.59)
        const edge = .5-.5*cos(2*PI*rays*s)
        const fringe = betta && v===7 ? .32*edge : .026*edge
        const sweep = 1-(1-t)**1.46
        const scallop = max(0,(abs(a)-.8)/.2)**2
        const sword = id===4 ? max(0,(a-.68)/.32)**1.7 : 0
        let tip = 100-(fork>0 ? fork*(1-abs(a)**1.7) : -fork*a*a)
        let rise = a*(tailH-1.2*scallop)
        if (id===4) {
          tip=80-3*a*a+23*sword
          rise+=10*sword
        } else if (betta) {
          tip = neck+cos(angle)*tailH
          rise = sin(angle)*tailH
        } else if (fancy) {
          tip -= 3*a+scallop
          rise += 3*a*a
        } else if (fork<0) tip-=2.25*scallop
        const x = start+(tip-start)*t*(1-fringe)
        const y = tail.y-a*tailRoot*(1-t)-rise*(.45*t+.55*sweep)*(1-fringe)
        const z = lobe*t*8 + sin(PI*s*4+2*t)*t*(betta || fancy ? 2.7 : .95)
        membrane(x,y+lobe*t*3,z+.54*t*edge,t,s,rays)
      })
    }
    for (const sign of [1,-1]) {
      const upper = sign===1
      if (upper && (ranchu || !dorsal)) continue
      const start = dragon ? .58 : upper ? disc ? .21 : .338 : long || angel ? .38 : .56
      const end = long || !upper ? .93 : .749
      const rays = long ? 12 : 8
      net(coarse ? 2 : 5,coarse ? 6 : 2*rays,false,(t,s) => {
        const q=start+(end-start)*s
        const {y,height}=section(q)
        const sweep = sin(PI*s)
        const ridge = .5+.5*cos(2*PI*rays*s)
        const peak = angel ? max(0,1-abs(s-.61)*1.62)**2 :
          long ? sweep**.54 : (1-s)**1.32*min(1,s*7)
        let tip = upper ? dorsal : long ? dorsal*.94 : h*1.19
        if (family==='skirt') tip=32
        if (plakat) tip*=.74
        if (meteor) tip*=1.4
        const spines = upper && (id===19 || id===8 || id===25) ? 2.6 : .65
        const roof = height*.91+peak*(tip-height*.79+ridge*spines)
        const extend = angel ? 23*peak+4*s : (meteor || betta ? 21 : 12)*(.48+.72*s)
        const x = q*neck+extend*t*(.68+.32*t)
        const z = t*(sin(s*8+t*2)*1.28+ridge*.48)
        membrane(x,y+sign*(height*.76*(1-t)+roof*t),z,t,s,rays)
      })
    }
    for (const sign of [-1,1]) {
      const x = cat ? id===25?21:17 : fancy ? 11 : dragon ? 13.6 : 11.8
      const { y, radius, height } = section(x/neck)
      const bulge = formId==='10.4'
      const r = bulge ? 5.75 : iris*1.14
      if (bulge) pearl(x,y+2,sign*radius,7.1,'#212334')
      eye(x,y+height*.22,sign*(radius+(bulge ? 5 : .65)),r,sign)
      if (fancy && [1,2,6].includes(v)) for(let j=0;j<5;j++) {
        const x = 9+j*4, sectionAt = section(x/neck)
        pearl(x,sectionAt.y+sectionAt.height-1,sign*3.6,5.1+sin(j),v===6?'#9f5235':'#fc3c11')
      }
      if (cat || id===9 || id===29 || id===23)
        whisker(3,nose,sign*2,id===29?-5:id===23?31:11,id===29?8:id===23?14:-8,sign*4,.69,ivory)
      if (gourami || betta || angel || disc)
        whisker(24,-h*.69,sign*3,gourami?48:19,angel?-48:gourami?-18:-15,sign*4,.79,ivory)
      if (!coarse) {
        // The operculum projects from the cheek and curls under the throat.
        net(3,13,false,(t,s)=>{
          const w = -.85+1.68*s
          const q = .247+.045*t-.078*w*w
          const {y,radius,height} = section(q)
          const flare = sin(s*PI)*(.82*sin(PI*t)+.38*t)
          const pigment = t===1 ? '#84696a' : t>.5 ? '#fff1db' : '#ffffff'
          vertex(q*neck,y-w*height,sign*(radius*sqrt(1-w*w)+flare),q,w,pigment)
        })
        // The seam follows the local profile. A thin lower lip catches light.
        net(2,6,false,(t,s)=>{
          const q = .004+.074*s
          const {y,radius,height} = section(q)
          const w = .21+(t-.5)*.82/height-.18*s*s
          vertex(q*neck,y-w*height,sign*(radius*sqrt(1-w*w)+.17),-1,0,
            t===1 ? '#ffd6a6' : '#352330')
        })
      }
      // Cup the paired fans away from the sides. The upper edge leads
      // the stroke and the shorter trailing rays tuck underneath.
      net(coarse ? 2 : 4,coarse ? 4 : 12,false,(t,s)=>{
        const fan = sin(PI*s)
        const q = .284+.018*s+t*(.234+.046*fan-.08*s)
        const { radius, height, y } = section(q)
        const drop = height*(.151+.164*s)+t*(1.5+9*s-2.7*fan)
        const spread = t*((cat ? 12 : 5.5)+3.2*fan)+sin(PI*t)*1.48
        membrane(q*neck,y-drop,sign*(radius+spread),t,s,6,sign*2)
      })
      if (!coarse && !gourami && !angel && !disc && !betta) {
        net(3,8,false,(t,s)=>{
          const q=.438+.06*s+t*(.117+.037*sin(PI*s))
          const {y,height,radius} = section(q)
          membrane(q*neck,y-height*.79-t*(8-4*s),sign*(radius*.36+3*t),t,s,4,sign)
        })
      }
    }
    if (id===27 || id===6 || id===15)
      net(2,6,false,(t,s) => {
        const q=.754+.131*s
        const {height,y} = section(q)
        membrane(neck*q+3*t,y+height*.9+4*t*sin(PI*s),0,t,s,3)
      })
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions,3))
  geometry.setAttribute('color', new Float32BufferAttribute(pigment,3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv,2))
  geometry.setAttribute('flex', new Float32BufferAttribute(flex,2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  return geometry
}
