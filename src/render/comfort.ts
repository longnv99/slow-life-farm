import { AdditiveBlending, BoxGeometry, BufferGeometry, Color, Float32BufferAttribute, Points, ShaderMaterial, type Group } from 'three'
import type { Fixtures } from '../world/fixtures'
import { generator } from '../world/layout'
import { Parts } from './parts'
import { Upholstery, type linen } from './upholstery'
import { brass, dark } from './workshop'
import { picture, windowEye } from '../world/cabin'
import { packCabin } from './cabinBuffers'

// Four dye baths, in linear light. Multiply, preserving the weave and piping.
export const dyes = [new Color(1,1,1),new Color(.32,.82,.86),new Color(1,.49,.46),new Color(.47,.6,1.23)]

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
  let previous=-1

  fabric.sheet('#b8a07b',24,20,1.04,.84,(u,v)=>{
    const x=u*2-1
    return [x*.52,.68+.085*Math.cos(6*x)-.19*x**4+.13*v+.016*Math.sin(23*x+v*4),-.57+.69*v]
  })
  for(const z of [-.49,-.465,-.033,0]) fabric.sheet('#fff1d5',24,1,1.04,.014,(u,v)=>{
    const x=u*2-1, at=z+v*.014, t=(at+.57)/.69
    return [x*.52,.684+.085*Math.cos(6*x)-.19*x**4+.13*t+.016*Math.sin(23*x+t*4),at]
  })
  const blanket=fabric.sew(group,textile)
  packCabin(blanket.geometry,true)
  return (f:Fixtures,steady:boolean) => {
    const open=steady ? +f.glassOpen : f.slide
    frame.position.x=open*1.26
    const amount=steady ? +f.curtains : f.draw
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
    const cover=steady ? +f.blanket : f.cover
    blanket.visible=!!r && r.body.id==='sofa' && cover>.01
    if (blanket.visible && r) {
      const x=r.body.x+(r.entry.x<r.body.x ? -.375 : .375)
      blanket.position.set(x,-.39*(1-cover),r.body.z-.08)
      blanket.material.color.copy(dyes[f.style.quilt]!)
    }
    curtains.material.roughness=1-.07*f.style.fabric
  }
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
