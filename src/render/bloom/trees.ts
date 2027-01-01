import { CanvasTexture, Color, SRGBColorSpace, Vector3 } from 'three'
import { generator } from '../../world/layout'
import { Patch, type Plant } from './patch'

const turn = 2*Math.PI
const reach = (a:number, r:number, y = 0) => new Vector3(Math.sin(a)*r,y,Math.cos(a)*r)

// Each cutout is just a tuft at the end of a fork. Two 224 × 256 leaf
// tiles, their flowers below, and a 64 px strip for the woody branches.
function paintCanopy(canvas: HTMLCanvasElement) {
  const c = canvas.getContext('2d')!
  const random = generator(331)
  function stroke(x:number,y:number,u:number,v:number,w:number,hue:string) {
    c.strokeStyle = hue
    c.lineWidth = w
    c.beginPath()
    c.moveTo(x,y)
    c.lineTo(u,v)
    c.stroke()
  }
  function oval(x:number,y:number,w:number,h:number,a:number,hue:string) {
    c.fillStyle = hue
    c.beginPath()
    c.ellipse(x,y,w,h,a,0,turn)
    c.fill()
  }
  for (const cherry of [true,false]) for (const petals of [false,true]) {
    c.save()
    c.translate(cherry ? 0 : 224,petals ? 256 : 0)
    c.beginPath()
    c.rect(3,4,218,251)
    c.clip()
    stroke(112,255,109,64,4,'#71472d')
    for (let i=0;i<13;i++) {
      const side = i%2 ? -1 : 1
      const y = 232-i*14, dx = side*(32+random()*45)*(1-i*.039)
      const dy = 34+random()*Math.min(36,y-55)
      stroke(110,y,110+dx,y-dy,2.2,'#82623c')
      const count = petals ? 4+Math.floor(random()*4) : 8
      for (let j=0;j<count;j++) {
        const f = .21+.79*j/(count-1)
        const x = 110+dx*f, v = y-dy*f
        const a = side*(.32+1.15*random())
        if (petals) {
          c.save()
          c.translate(x+(random()-.5)*34,v-12+random()*29)
          c.rotate(a+random()*1.3)
          const scale = .69+.49*random()
          c.scale(scale,scale)
          if (!cherry) {
            // Violet trumpet, darker neck and an interrupted flared rim.
            stroke(0,9,0,-9,4,'#654292')
            oval(0,-7,5,10,0,'#bfa5ff')
            for (let k=-1;k<=1;k++) oval(k*4,-14,4.2,3.8,k*.6,k ? '#dac4ff':'#f5e9ff')
            oval(0,-13,4,2,0,'#7853b9')
          } else {
            for (let k=0;k<5;k++) {
              c.rotate(turn/5)
              oval(0,6,5.6,7,.09,random()<.45 ? '#fff2f6':'#ffc7da')
            }
            oval(0,0,4,3.5,0,'#cb4668')
            oval(1,0,1.5,1.5,0,'#ffe9a5')
          }
          c.restore()
        } else if (cherry) {
          const r = 10+9*random()
          const angle = j%2 ? a : -a
          oval(x,v,r*.43,r,angle,j%3 ? '#91af68':'#578047')
          stroke(x,v,x+r*Math.sin(angle),v-r*Math.cos(angle),1.4,'#c7c681')
        } else {
          // Opposite rows of small pinnules, lifted toward the tip.
          for (const s of [-1,1]) oval(x+s*5,v-4,3.9,11,s*.79+side*.36,
            j%3 ? '#7aab4d':'#a1c854')
        }
      }
    }
    c.restore()
  }
  c.fillStyle = '#917362'
  c.fillRect(448,0,64,512)
  for (let i=0;i<930;i++) {
    const x = 451+58*random(), y = 510*random()
    stroke(x,y,x+(random()-.5)*4,y+random()*48,1+random()*2,i%3 ? '#55383177':'#eac2995a')
    if (i%3===0) stroke(x,y,x+random()*7,y-1,1,'#ffdda888')
  }
  c.fillStyle = '#fff'
  c.fillRect(448,480,64,32)
}

// Tight buds, side sprays, open trusses and trailing, fading petals.
// The oldest twigs flower last as the canopy comes into season.
const trusses = [
  { cherry:'#ff6394', jacaranda:'#735bff', lift:1.4, width:.26, length:.62 },
  { cherry:'#ff95b8', jacaranda:'#a2a4ff', lift:.32, width:.43, length:1 },
  { cherry:'#ffd2e8', jacaranda:'#ddc6ff', lift:.63, width:.57, length:1.15 },
  { cherry:'#fff2ff', jacaranda:'#f7efff', lift:-.39, width:.48, length:.87 },
] as const

function tree(cherry:boolean, low:boolean) {
  const p = new Patch()
  const random = generator(cherry ? 718 : 321)
  const season = cherry ? 'cherry' : 'jacaranda'
  // Root in the cleft between rocks 6 and 46, and in the old pine footprint.
  // Both proxies already exclude the trunk from walking and casting.
  const root = cherry ? new Vector3(2.6,0,-63.12) : new Vector3(-6,0,-7)
  const size = cherry ? .84 : 1
  const point = (x:number,y:number,z:number) => root.clone().addScaledVector(new Vector3(x,y,z),size)
  const wood = new Color(cherry ? '#c19892' : '#cabba4')
  function limb(path:Vector3[], widths:number[], sides:number) {
    const span = path.length-1
    const axis = path[span]!.clone().sub(path[0]!).normalize()
    const base = Math.abs(axis.y)>.85 ? new Vector3(1,0,0) : new Vector3(0,1,0)
    for (const [i,center] of path.entries()) {
      const slope = path[Math.min(i+1,span)]!.clone().sub(path[Math.max(0,i-1)]!).normalize()
      const side = slope.clone().cross(base).normalize()
      const front = slope.clone().cross(side)
      for (let j=0;j<=sides;j++) {
        const a = turn*j/sides
        const r = widths[i]!*size*(1+.10*Math.sin(5*a+.7*i))
        const q = center.clone().addScaledVector(side,r*Math.sin(a)).addScaledVector(front,r*Math.cos(a))
        const tone = .55+.39*Math.min(1,center.y)+.12*Math.sin(a*5)
        const k = p.vertex(q,wood.clone().multiplyScalar(tone),0,(454+52*j/sides)/512,.09+.9*i/span)
        if (i && j) p.quad(k-sides-2,k-sides-1,k,k-1)
      }
    }
  }
  function spray(origin:Vector3, a:number, stage:number, growth:number, petals:boolean) {
    const roll = (random()-.5)*2.5
    const shape = trusses[stage]!
    const direction = reach(a,1,random()+(petals ? shape.lift-.5 : -.57)).normalize()
    const length = size*(.71+random()*.53)*(petals ? shape.length : .95)
    const end = origin.clone().addScaledVector(direction,length)
    const wing = reach(a+Math.PI/2,(petals ? shape.width : .45)*length).applyAxisAngle(direction,roll)
    const colour = petals ? new Color(shape[season]).multiplyScalar(1.22+.35*random()) :
      new Color('#afc3b0').lerp(new Color('#ffffff'),growth).multiplyScalar(.9+.2*random())
    const shade = colour.clone().multiplyScalar(.59)
    const u = cherry ? 0 : 224, v = petals ? 0 : .5
    if (petals) p.bloom(season,origin,growth)
    const edge = (tip:boolean, sign:number) => {
      const q = (tip ? end : origin).clone().addScaledVector(wing,sign)
      return p.vertex(q,tip ? colour : shade,tip ? .16 : 0,(u+(sign>0 ? 221 : 3))/512,v+(tip ? .492 : .004))
    }
    p.quad(edge(false,-1),edge(false,1),edge(true,1),edge(true,-1))
    if (petals) p.green()
  }

  const trunk = [point(0,-.12,0),point(0,.13,0),point(.03,.65,-.02),
    point(-.04,1.53,.03),point(-.1,2.31,-.07),point(-.44,3.08,-.22),
    cherry ? point(-.37,4.22,-.83) : point(-.52,3.78,.19)]
  limb(trunk,[.47,.33,.27,.24,.23,.17,.10],low ? 12 : 18)
  for (let i=0;i<6;i++) {
    const a = i*2.4
    limb([trunk[2]!,root.clone().add(reach(a,.3,.1)),root.clone().add(reach(a,.55+random()*.4,-.045))],
      [.14,.13,.045],5)
  }
  const tips: Vector3[] = []
  // Low outward scaffold branches, then narrower, more upright leaders.
  for (let i=0;i<9;i++) {
    const start = trunk[4+Math.floor(i/3)]!
    const a = (cherry ? Math.PI : 0)+2.4*i+random()*.74
    const radius = size*((cherry ? 2.38 : 3.21)-.21*i+random()*.69)
    const elbow = start.clone().add(reach(a-.34,radius*.41,.64+random()*.48))
    const bend = elbow.clone().add(reach(a+.28,radius*.4,random()*.68+(cherry ? .11 : -.18)))
    const end = bend.clone().add(reach(a,radius*.19,(cherry ? .44 : .19)+random()*.53))
    limb([start,elbow,bend,end],[.144-.008*i,.085,.05,.023],low ? 6 : 9)
    for (let j=0;j<4;j++) {
      const origin = j===0 ? elbow : j===3 ? end : bend
      const angle = a+(j===3 ? 0 : 1.21)*(j%2 ? 1 : -1)+random()-.5
      const fork = origin.clone().add(reach(angle,.36+random()*.36,.32+random()*.47))
      limb([origin,fork],[.041,.016],5)
      for (let k=0;k<3;k++) {
        const az = angle+2.4*k+random()*.7
        const tip = fork.clone().add(reach(az,.22+random()*.43,.12+random()*.51))
        limb([fork,tip],[.018,.007],3)
        const stage = (i+j)%4
        const growth = (stage+.9*random())/4
        for (let s=0;s<7;s++) spray(tip,az+2.4*s,stage,growth,s>=3)
        if (!cherry || tip.z<root.z+.4) tips.push(tip)
      }
    }
  }
  // Petals start at real forks. Drop cherry petals on the inland side.
  const count = low ? 18 : 38
  for (let i=0;i<count;i++) {
    const q = tips[Math.floor(random()*tips.length)]!
    p.bloom(season,q,random())
    p.fall((i+random())/count)
    const a = i*2.4
    const colour = cherry ? '#ffbaca' : '#b9a0ff'
    const center = p.vertex(q,colour,0,.94,.03)
    for (let j=0;j<5;j++) {
      const pos = q.clone().add(reach(a+j*turn/5,.023,.009+.014*Math.cos(j*turn/5)))
      const k = p.vertex(pos,colour,0,.94,.03)
      p.tri(center,k,j===4 ? center+1 : k+1)
    }
    p.green()
  }
  return p
}

export const trees: Plant = (add, low, pending) => {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 512
  const map = new CanvasTexture(canvas)
  map.colorSpace = SRGBColorSpace
  const paint = () => {
    paintCanopy(canvas)
    map.needsUpdate = true
  }
  if (pending) pending.push(paint)
  else paint()
  add('cherry',tree(true,low),95,map)
  add('jacaranda',tree(false,low),95,map)
}
