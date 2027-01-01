import { CanvasTexture, Color, Vector3 } from 'three'
import { generator } from '../../world/layout'
import { pond } from '../../world/ground'
import { Patch, type Plant } from './patch'

const liliesByPad=new Map([[0,'#774dc5'],[4,'#9162ba'],[7,'#7b74cb'],[10,'#9457cc']])
const radial=(a:number,r:number,h=0)=>new Vector3(Math.sin(a)*r,h,Math.cos(a)*r)

function lilies() {
  const p=new Patch(), random=generator(117)
  // Overlapping, split pads in the quiet corner, leaving the centre for ducks.
  for(let i=0;i<12;i++) {
    const a=i*2.4, d=Math.sqrt(i)*.199
    const root=new Vector3(pond.x+1.09+Math.sin(a)*d,pond.height+.009+i*.0009,pond.z-.43+Math.cos(a)*d*.69)
    const r=.115+random()*.121
    const centre=p.vertex(root,'#365741')
    for(let j=0;j<=20;j++) {
      const t=j*.298+a, l=r*(.96+.047*Math.sin(t*6))
      const edge=root.clone().add(radial(t,l,.004+.005*Math.sin(t*3)))
      const k=p.vertex(edge,j%2 ? '#608a49' : '#749553',.008)
      if(j) p.tri(centre,k-1,k)
    }
    const colour=liliesByPad.get(i)
    if(!colour) continue
    const tip=root.clone().add(radial(a,.046,.076+.087*random()))
    p.stem(root,tip,.009,'#734745',0,.017)
    p.bloom('always',tip)
    const hue=new Color(colour)
    for(let j=0;j<25;j++) {
      const b=a+j*2.4, layer=Math.floor(j/10)
      const l=(.14-.038*layer)*(.85+.23*random())
      const h=.071+.016*layer+.028*random()
      const point=(t:number,w:number,y:number,c:Color|string)=>p.vertex(tip.clone()
        .add(radial(b,t*l,y)).add(radial(b+Math.PI/2,w)),c,.017+.012*t)
      const base=point(0,0,0,'#fff5d1')
      const left=point(.59,-.03,h*.47,'#c9b9fe'), right=point(.59,.032,h*.52,'#b39de9')
      const fold=point(.55,0,h*.29,'#e8cffa'), end=point(1,0,h,hue)
      p.tri(base,left,fold)
      p.tri(base,fold,right)
      p.quad(fold,left,end,right)
    }
    for(let j=0;j<25;j++) {
      const d=.009+.026*random()
      const base=tip.clone().add(radial(j*2.4,d*.4))
      const k=p.vertex(base,'#f09014',.017)
      p.vertex(base.clone().add(radial(j*2.4+1.57,.012)),'#fe9f1f',.017)
      p.vertex(tip.clone().add(radial(j*2.4,d,.052+random()*.026)),'#fff582',.018)
      p.tri(k,k+1,k+2)
    }
    p.green()
  }
  return p
}

function fern(p:Patch, root:Vector3, size:number, low:boolean) {
  const random=generator(Math.round(root.x*351))
  for(let i=0;i<(low ? 10 : 14);i++) {
    const a=i*2.4+root.x, length=size*(.72+.51*random())
    const side=radial(a+Math.PI/2,1)
    const curve=(t:number)=>root.clone().add(radial(a+.15*t,t*length,
      length*(.33*Math.sin(t*2.93)+(.18+.49*randomRise)*t)))
    const randomRise=random()
    const steps=low ? 9 : 13
    let last=0
    for(let j=0;j<=steps;j++) {
      const t=j/steps, mid=curve(t), flex=t*.045
      const c=new Color('#224b37').lerp(new Color('#91ad42'),t*.89)
      const k=p.vertex(mid,c,flex)
      p.vertex(mid.clone().addScaledVector(side,.007),c,flex)
      if(j) p.quad(last,last+1,k+1,k)
      last=k
      if(j<2 || j===steps) continue
      for(const s of [-1,1]) {
        const w=.19*length*Math.sin(Math.PI*t**.79)
        const tip=curve(t+.09).addScaledVector(side,w*s)
        const l=p.vertex(tip,c.clone().multiplyScalar(1.24),flex+.014)
        p.vertex(curve(t+.91/steps),c,flex)
        p.tri(k,l,l+1)
      }
    }
  }
}

// Four different seed heads share a small monochrome cutout. Reuse the
// solid corner for the tapered green blades that stay after the pink fades.
function paintPlumes(c:HTMLCanvasElement) {
  const ctx=c.getContext('2d')!, random=generator(29)
  ctx.fillStyle=ctx.strokeStyle='#fff'
  ctx.fillRect(0,250,6,6)
  for(let i=0;i<4;i++) {
    const x=i*128+64
    for(let j=0;j<42;j++) {
      const y=54+random()*190, r=(random()-.5)*(75+9*i)*Math.sin(y*.012)
      const end=y*(.24+.54*random())
      ctx.lineWidth=.48+random()*.56
      ctx.beginPath()
      ctx.moveTo(x+(random()-.5)*14,255)
      ctx.quadraticCurveTo(x+r*.41,y,x+r,end)
      ctx.stroke()
      for(let k=0;k<10;k++) ctx.fillRect(x+r+(random()-.5)*14,end+(random()-.65)*36,1.55,3.6)
    }
  }
}

function pinkGrass(low:boolean) {
  const p=new Patch()
  for(const [x,z] of [[6.18,-9.26],[7.89,-8.67],[8.64,-9.37],[9.57,-8.91],[10.05,-9.57]] as const) {
    const random=generator(Math.round(x*543))
    for(let i=0;i<(low ? 39 : 64);i++) {
      const a=i*2.4+x, length=.25+.53*random()
      const root=new Vector3(x+.97*random()-.49,-.02,z+.78*random()-.39)
      for(let j=0;j<5;j++) {
        const side=radial(a+j,1)
        const k=p.vertex(root,'#526235',0,.005,.01)
        p.vertex(root.clone().addScaledVector(side,.026),'#63783b',0,.005,.01)
        p.vertex(root.clone().add(radial(a+j+1.57,.21+random()*.2,length*.67)),'#b4b353',.06,.005,.01)
        p.tri(k,k+1,k+2)
      }
      const base=root.clone().add(radial(a,.074,length*.28))
      const tip=root.clone().add(radial(a,.14+random()*.21,length))
      const side=radial(a+1.57,.182)
      const v=i%4
      p.bloom('autumn',base,random())
      const hue=['#e39aad','#cd8298','#edbcc0','#c67791'][v]!
      for(const t of [-1,1]) {
        const u=(v+(t<0 ? .012 : .988))*.25
        const k=p.vertex(base.clone().addScaledVector(side,t),'#96704c',.025,u,.027)
        p.vertex(tip.clone().addScaledVector(side,t),hue,.123,u,.992)
        if(t===1) p.quad(k-2,k,k+1,k-1)
      }
      p.green()
    }
  }
  return p
}

export const understory:Plant=(add,low,pending)=>{
  add('lilies',lilies(),16)
  const ferns=new Patch()
  for(const [x,z,size] of [[2.78,-9.75,.65],[3.07,-9.28,.46],[4.11,-9.59,.72],
    [-3.73,-13.18,.85],[-4.93,-12.97,.6],[-5.52,-14.36,.81]] as const)
    fern(ferns,new Vector3(x,0,z),size,low)
  add('ferns',ferns,15)
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=256
  const map=new CanvasTexture(canvas)
  const paint=()=>{
    paintPlumes(canvas)
    map.needsUpdate=true
  }
  if(pending) pending.push(paint)
  else paint()
  add('plumes',pinkGrass(low),20,map)
}
