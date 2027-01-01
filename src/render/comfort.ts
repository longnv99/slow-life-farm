import { AdditiveBlending, BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, Points, ShaderMaterial, type Group } from 'three'
import type { Fixtures } from '../world/fixtures'
import { generator } from '../world/layout'
import { Parts } from './parts'
import { Upholstery, weave, type linen } from './upholstery'
import { brass, dark } from './workshop'
import { picture, windowEye } from '../world/cabin'
import { packCabin } from './cabinBuffers'

// Four dye baths, in linear light. Multiply, preserving the weave and piping.
export const dyes = [new Color(1,1,1),new Color(.32,.82,.86),new Color(1,.49,.46),new Color(.47,.6,1.23)]

// The origin sits just in front of the knees. The cloth can unfurl
// towards the waist without passing through the seat. Closely spaced
// rows carry the woven borders on the same surface as the folds.
function lapRug(fabric:Upholstery) {
  const rows=[0,.04,.085,.13,.18,.224,.23,.243,.25,.274,.28,.306,.313,
    .37,.46,.55,.63,.69,.698,.727,.735,.756,.762,.772,.78,.84,.91,.97,1]
  const cols=36
  fabric.sheet('#c69464',cols,rows.length-1,.72,.79,(u,row)=>{
    const v=rows[Math.round(row*(rows.length-1))]!
    const x=2*u-1, side=x*x, edge=side**3
    const knee=Math.exp(-(((side-.138)/.203)**2))
    const tuck=Math.max(0,1-v/.26)
    const ripple=.008*Math.cos(12*x+v*3)+.006*Math.sin(8*v+5*x)
    const y=.677+.067*knee*(1-.38*v)+.096*v*v-.246*tuck*tuck
      -.135*side-.096*edge*v*v+ripple
    return [
      (.353-.019*side-.014*v)*x,
      y,
      .588*v+.122*tuck*tuck-.054*edge*(2*v-1)+.012*Math.sin(5*x+2*v),
    ]
  })
  const piece=fabric.pieces[0]!, uv=piece.getAttribute('uv'), color=piece.getAttribute('color')
  const thread=new Color('#ffeac1')
  for(let i=0;i<uv.count;i++) {
    const row=rows.length-1-Math.floor(i/(cols+1)), v=rows[row]!
    const edge=Math.abs(2*(i%(cols+1))/cols-1)
    const shade=1-.34*edge**4-.16*Math.max(0,1-v/.2)
    if (row===6 || row===7 || row===10 || row===11 || row===18 || row===19 || row===22 || row===23)
      color.setXYZ(i,thread.r,thread.g,thread.b)
    color.setXYZ(i,color.getX(i)*shade,color.getY(i)*shade,color.getZ(i)*shade)
    uv.setY(i,v*.79*4)
  }
}

export function softGoods(group:Group, textile:ReturnType<typeof linen>) {
  const center=(picture.left+picture.right)/2
  const fabric=new Upholstery()
  const hardware=new Parts()
  const box=(x:number,y:number,w:number,h:number,c=dark)=>
    hardware.add(new BoxGeometry(),c,x,y,2.07,w,h,.035)
  // The sliding light overlaps the fixed one behind the receiver.
  for (const s of [-1,1]) {
    box(-2.26+s*.61,1.635,.036,2.13)
    box(-2.26,1.635+s*1.04,1.22,.05)
    box(-2.81,1.31+s*.057,.046,.015,brass)
  }
  box(-2.791,1.31,.019,.126,brass)
  const frame=hardware.finish(group)
  for (const s of [-1,1]) {
    // Fold about the fixed outer selvage. Leave clearance for knees and radio.
    fabric.sheet('#ffe1bb',56,14,2.28,2.52,(u,v)=>{
      const wave=Math.sin(u*49+v*.36)
      return [center+s*(2.245-u*2.26),.652+v*2.49+.012*wave*(1-v),
        2.136+.035*wave+.17*v*v]
    })
  }
  // Bake self-shadow in the pleats once, including the deep return
  // under the rail. Both faces share the same thread colours.
  for(const g of fabric.pieces){
    const colors=g.getAttribute('color'), uv=g.getAttribute('uv')
    for(let i=0;i<colors.count;i++){
      const light=(.81+.19*Math.sin(uv.getX(i)*49/9.12+uv.getY(i)*.36/10.08))*
        (1-.32*Math.pow(uv.getY(i)/10.08,12))
      colors.setXYZ(i,colors.getX(i)*light,colors.getY(i)*light,colors.getZ(i)*light)
    }
  }
  const curtains=fabric.sew(group,textile)
  curtains.name='picture curtains'
  const pos=curtains.geometry.getAttribute('position')
  const original=pos.array.slice()
  // Include the full open and gathered widths in the bounds.
  curtains.geometry.computeBoundingSphere()
  const normals=curtains.geometry.getAttribute('normal')
  packCabin(curtains.geometry,true)
  curtains.geometry.setAttribute('normal',normals)
  let previous=-1, finish=0
  lapRug(fabric)
  const blanket=fabric.sew(group,textile)
  blanket.name='sofa blanket'
  blanket.visible=false
  packCabin(blanket.geometry,true)
  function update(f:Fixtures,steady:boolean) {
    if(finish!==f.style.fabric) {
      finish=f.style.fabric
      weave(textile,finish)
    }
    frame.position.x=f.slide*1.26
    const amount=f.draw
    if (Math.abs(previous-amount)>.0005) {
      previous=amount
      for(let i=0;i<pos.count;i++){
        const x=original[i*3]!-center, y=original[i*3+1]!
        const gather=.292-.155*Math.exp(-((y-1.25)**2)*3.5)
        // The inner hems overlap at centre. Keep each on its own rail.
        const side=i<pos.count/2 ? -1 : 1
        pos.setX(i,center+side*(2.245-(2.245-x*side)*(gather+(1-gather)*amount)))
      }
      pos.needsUpdate=true
      curtains.geometry.computeVertexNormals()
    }
    curtains.material.color.copy(dyes[f.style.curtain]!)
    const r=f.rest
    const cover=steady ? +f.blanket : Math.min(1,f.cover*1.04)**2
    blanket.visible=!!r && r.body.id==='sofa' && cover>.003
    if (blanket.visible && r) {
      const x=r.body.x+(r.entry.x<r.body.x ? -.375 : .375)
      const lean=steady ? +f.reclined : f.lean
      blanket.scale.z=(1+.062*lean)*cover
      // Keep the folded edge clear of the low table throughout the pull.
      blanket.position.set(x,.043*Math.sin(cover*Math.PI)-.31*(1-cover)**9,r.body.z-.504-.095*cover)
      blanket.material.color.copy(dyes[f.style.quilt]!)
    }
  }
  return { update,blanket,curtains }
}

// A single depth-tested point batch. No alpha-sorted planes or extra light pass.
export function sunDust(group:Group) {
  const random=generator(402), geometry=new BufferGeometry()
  const points=[]
  for(let i=0;i<96;i++) points.push(windowEye.x-1.15+3.87*random(),.75+2.13*random(),2.4+random()*2.27)
  geometry.setAttribute('position',new Float32BufferAttribute(points,3))
  const time={value:0}, strength={value:0}
  const dust=new Points(geometry,new ShaderMaterial({
    transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{time,strength},
    vertexShader:`
      uniform float time,strength;
      varying float light;
      void main(){
        vec3 p=position;
        float phase=time*.23+p.x*35.;
        p.xy+=vec2(.12*sin(phase),.18*cos(phase*.7+p.z));
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(5./max(.5,-eye.z),1.4,4.);
        light=strength*smoothstep(.15,.68,-eye.z)*(.26+.2*sin(phase*2.))
          *(1.-smoothstep(2.9,4.8,p.y+(p.z-2.)*.87));
      }`,
    fragmentShader:`
      varying float light;
      void main(){gl_FragColor=vec4(1.,.83,.54,light*(1.-smoothstep(.03,.5,length(gl_PointCoord-.5))));}`,
  }))
  group.add(dust)
  return (clock:number,level:number,low:boolean)=>{
    dust.visible=level>.05
    geometry.setDrawRange(0,low ? 32 : 96)
    time.value=clock
    strength.value=level
  }
}
