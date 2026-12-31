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
  const ivory = '#fff3ba', dark = '#0b1422', copper = '#f8ad47'
  function vertex(x:number, y:number, z:number, u = -1, w = 0, tone = '#ffffff', fin = false) {
    positions.push((x-50)*.01, y*.01, z*.01)
    colour.set(tone)
    pigment.push(colour.r, colour.g, colour.b)
    uv.push(u < 0 ? -1 : (188*(tile%10)+5+178*u)/1880,
      1 - (112*Math.floor(tile/10)+(fin ? 94+13*w : 38+33*w))/1008)
  }
  function net(rows: number, sides: number, closed: boolean, sample:(t:number,s:number)=>void) {
    const n = positions.length/3, count = closed ? sides : sides+1
    for (let i=0;i<=rows;i++) for (let j=0;j<count;j++) {
      sample(i/rows,j/sides)
      if (!i || j===sides) continue
      const a=n+i*count+j, b=n+i*count+(j+1)%count
      index.push(a-count,b-count,a, a,b-count,b)
    }
  }
  function pearl(x:number,y:number,z:number,r:number,col:string) {
    net(coarse ? 3 : 6,coarse ? 5 : 10,true,(t,a) => {
      const k = sin(t*PI)*r
      vertex(x-r*cos(t*PI),y+k*cos(2*PI*a),z+k*sin(2*PI*a),-1,0,col)
    })
  }
  function eye(x:number,y:number,z:number,r:number,side:number,ray=false) {
    // A convex cornea, limbal ring, iris and pupil on each side.
    const rings = coarse ? [1,.76,.65,0] : [1,.93,.88,.73,.67,.38,0]
    const pupil = formId==='06.2' || formId==='16.2' || formId==='26.3' ? '#9f2226' : dark
    net(rings.length-1,coarse ? 7 : 15,true,(t,s) => {
      const k = rings[Math.round(t*(rings.length-1))]!
      const rho = k*r, bulge = (.45-k*k*.46)*r
      const tint = k>.91 ? dark : k>.69 ? (id===7 ? '#51eaff' : copper) : pupil
      const dy = sin(2*PI*s)*rho
      vertex(x + cos(2*PI*s)*rho, y+(ray ? bulge : dy), z+(ray ? dy : bulge*side),-1,0,tint)
    })
    if (!coarse) pearl(x-r*.29,y+r*.39,z+(ray ? r*.29 : r*.39*side),r*.235,'#ffffff')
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
      const y = cos(2*PI*a)*k*(2.2+4.2*Math.exp(-z*z*.017)) + .005*z*z
      vertex(x,y,z,x/56,z/27)
    })
    net(15,6,true,(t,s) => {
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
    const fat = family==='discus' || fancy
    const peak = id===30 || id===24 || angel ? .5 : cat ? .49 : .385
    function section(t:number) {
      const q = t<peak ? t/peak : (1-t)/(1-peak)
      const shape = fat ? sqrt(max(0,1-(1-q)**2)) : sin(PI*q/2)**(angel ? 1.3 : .78)
      const height = h*shape + (t<peak ? 1.8 : 4.1)*(1-shape)
      const radius = width*(t<peak ? sqrt(max(0,1-(1-q)**2)) : shape)+1.55*(1-shape)
      let y = nose*(1-t)**4
      if (ranchu) y-=6*t**4
      if (formId==='10.6') y+=5*Math.exp(-((t-.44)**2)*36)
      return { y, height, radius }
    }
    net(coarse ? 10 : 22,coarse ? 8 : 18,true,(t,a) => {
      const { y, height, radius } = section(t)
      const c=cos(2*PI*a), s=sin(2*PI*a)
      const lip = t===0 || t===1 ? 0 : 1
      vertex(neck*t, y+c*height*lip, radius*s*lip,t,-c)
    })
    // Twin lobes on fancy goldfish. Betta halfmoon, delta and crowntail
    // forms each have a different opening angle and edge profile.
    for (const lobe of fancy ? [-1,1] : [0]) {
      net(coarse ? 2 : 5,coarse ? 8 : betta ? 44 : 22,false,(t,s)=>{
        const a = 2*s-1, start = neck-5
        const angle = a*(v===3 ? .93 : v===6 ? 1.18 : 1.59)
        const fringe = betta && v===7 ? .19*(1-cos(44*PI*s)) : .022*sin(PI*13*s)
        const tip = betta ? neck+cos(angle)*tailH*(1-fringe) :
          id===4 ? 76+24*max(0,(a-.69)/.31) :
          100-(fork>0 ? (1-abs(a))*fork : -fork*a*a)-fringe*10
        const rise = betta ? sin(angle)*tailH*(1-fringe) :
          a*tailH+(id===4 ? 9*max(0,(a-.69)/.31) : 0)
        vertex(start+(tip-start)*t, -a*3.9*(1-t)-rise*t+(ranchu ? -5 : 0)+lobe*t*3,
          lobe*t*7+t*sin(PI*13*s)*1.1,t,a,'#ffffff',true)
      })
    }
    const dragon = family==='dragon', disc = family==='discus', gourami = family==='labyrinth'
    const long = dragon || gourami || disc || betta || family==='cichlid'
    for (const sign of [1,-1]) {
      const upper = sign===1
      if (upper && (ranchu || !dorsal)) continue
      const start = dragon ? .53 : upper ? .32 : long || angel ? .34 : .54
      const end = long || !upper ? .94 : .77
      net(coarse ? 2 : 5,coarse ? 6 : 19,false,(t,s) => {
        const q=start+(end-start)*s
        const {y,height}=section(q)
        const sweep = sin(PI*s)
        const peak = angel ? 1-abs(s-.61)*1.5 : long ? sweep**.43 : (1-s)**1.65*min(1,s*9)
        let tip = upper ? dorsal : long ? dorsal*.95 : h*1.42
        if (family==='skirt') tip=32
        if (plakat) tip*=.63
        if (meteor) tip*=1.4
        if (upper && (id===19 || id===8)) tip+=sin(PI*s*19*.5)*3
        const roof = height*.79+max(0,peak)*(tip-height*.79)
        const extend = angel ? 31 : meteor ? 24 : 12
        vertex(q*neck+t*extend*(.5+sweep*.5), y+sign*(height*.73*(1-t)+roof*t),
          sin(s*18*PI)*t*.84,t,s*2-1,'#ffffff',true)
      })
    }
    for (const sign of [-1,1]) {
      const x = cat ? id===25?21:17 : fancy ? 11 : 10.9
      const { y, radius, height } = section(x/neck)
      const bulge = formId==='10.4'
      const r = bulge ? 5.75 : iris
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
      // Flared pectoral fins with real lateral separation.
      net(coarse ? 2 : 4,coarse ? 4 : 10,false,(t,s)=>{
        const q = .288+.32*t
        const { radius: z, height:b } = section(q)
        vertex(q*neck, -b*.24-t*(5+7*s)-2*s, sign*(z+.7+(cat?13:5)*t*sin(s*PI)),t,s*2-1,'#ffedd4',true)
      })
    }
    if (id===27 || id===6 || id===15)
      net(2,4,false,(t,s) => vertex(neck*(.79+.13*s)+3*t,3+6*t*sin(PI*s),0,t,s*2-1,'#ffffff',true))
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(positions,3))
  geometry.setAttribute('color', new Float32BufferAttribute(pigment,3))
  geometry.setAttribute('uv', new Float32BufferAttribute(uv,2))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  geometry.computeBoundingBox()
  return geometry
}
