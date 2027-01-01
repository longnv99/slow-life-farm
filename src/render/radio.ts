import { BoxGeometry, CylinderGeometry, Group, TorusGeometry, Vector3 } from 'three'
import { picture, radioPosition, teacup, windowEye, windowTray } from '../world/cabin'
import { serving, windowTea, type Fixtures } from '../world/fixtures'
import { type chinaPattern } from './tea'
import { joint, Parts } from './parts'
import { brass, half, honey, type Workshop } from './workshop'
import type { Object3D } from 'three'

// Bend the edges of an indexed box. Only use segments on the radii,
// leaving flat wood faces large enough to show the grain.
function rounded(w:number,h:number,d:number,r:number,edge:number) {
  const box = new BoxGeometry(1,1,1,7,7,3)
  const {position:p,normal:n,uv}=box.attributes
  const v=new Vector3()
  for (let i=0;i<p!.count;i++) {
    const u=p!.getX(i), t=p!.getY(i), a=p!.getZ(i)
    v.set(Math.sign(u)*Math.max(0,Math.abs(u)*7-1),Math.sign(t)*Math.max(0,Math.abs(t)*7-1),0)
    v.normalize()
    const bevel=Math.abs(a)>.4
    const x=Math.sign(u)*(w/2-r)+v.x*(r-(bevel?edge:0))
    const y=Math.sign(t)*(h/2-r)+v.y*(r-(bevel?edge:0))
    const z=Math.sign(a)*(d/2-(bevel?0:edge))
    p!.setXYZ(i,x,y,z)
    if (Math.abs(n!.getZ(i))<.5) {
      v.z=bevel ? Math.sign(a) : 0
      v.normalize()
      n!.setXYZ(i,v.x,v.y,v.z)
    }
    uv!.setXY(i,.5+x*.8+z,.48+y*1.7+z*.65)
  }
  return box
}

// Bake all stationary details into the existing cabin batches. The lit
// glass and pilot share a single additional draw and no shadow light.
export function receiver(a:Workshop,parent:Group) {
  const {x,z,base,yaw,scale}=radioPosition
  const y=base+.226*scale
  const pieces=[a.wood,a.metal,a.paint]
  const starts=pieces.map(p=>p.pieces.length)
  const dial=new Parts()
  const panel=(p:Parts,color:string,cx:number,cy:number,depth:number,w:number,h:number,d:number,r:number)=>
    p.add(rounded(w,h,d,r,Math.min(.009,d*.28)),color,cx,cy,depth,1,1,1)
  panel(a.wood,'#864022',0,0,0,.64,.378,.254,.081)
  panel(a.metal,brass,0,0,.128,.622,.357,.009,.074)
  panel(a.wood,'#68321d',0,0,.134,.611,.346,.01,.07)
  panel(a.metal,'#f5b55d',-.158,0,.143,.266,.295,.016,.05)
  panel(a.paint,'#cf975b',-.158,0,.15,.249,.277,.012,.043)
  // Interlaced speaker cloth, cut to the rounded frame.
  for(let i=-15;i<=15;i++) {
    const end=.255-.026*(Math.abs(i)/15)**6
    a.box('#ffe3a6',-.158+i*.0078,0,.157,.0039,end,.002)
    a.box('#f1c688',-.158,i*.0085,.158,end-.027,.0032,.001)
  }
  panel(a.metal,'#eeaf49',.137,.066,.143,.257,.123,.014,.032)
  panel(dial,'#a75515',.137,.066,.151,.242,.105,.009,.025)
  for(let i=-9;i<=9;i++) {
    a.box('#ffe08c',.137+i*.0115,.065,.157,.002,i%3?.025:.057,.002)
  }
  a.box('#ffc268',.137,.061,.157,.223,.004,.002)
  a.box('#d33618',.171,.065,.16,.006,.086,.003)
  for(const s of [-1,1]) {
    const knob=.137+s*.081
    a.rod('#45221a',knob,-.078,.15,.046,.024,half)
    a.rod('#e79a39',knob,-.078,.169,.039,.032,half)
    a.ring('#ffd987',knob,-.078,.186,.033,.003,0)
    a.box('#81431e',knob,-.055,.187,.003,.014,.002)
    for(const side of [-1,1]) a.rod('#5b2b1e',s*.23,-.203,side*.074,.026,.046)
  }
  a.ring(brass,.137,-.085,.144,.016,.005,0)
  dial.oval('#ff7e18',.137,-.085,.146,.015,.015,.012)
  for (const [i,part] of pieces.entries()) {
    for (const g of part.pieces.slice(starts[i])) g.scale(scale,scale,scale).rotateY(yaw).translate(x,y,z)
  }
  const light=dial.finish(parent)
  light.name='radio-dial'
  light.position.set(x,y,z)
  light.rotation.y=yaw
  light.scale.setScalar(scale)
  light.material.emissive.set('#ff8b13')
  light.receiveShadow=false
  const tray=windowTray
  a.board(honey,tray.x,base-.032,tray.z,tray.width,.064,tray.depth)
  for(const side of [-1,1]) {
    a.board(honey,tray.x,base+.012,tray.z+side*(tray.depth-.02)/2,tray.width,.038,.02)
    a.board(honey,tray.x+side*(tray.width-.02)/2,base+.012,tray.z,.02,.038,tray.depth-.04)
  }
  a.rod('#fff1ca',teacup.x,base+.012,teacup.z,.12,.022,0,0,.081)
  a.ring('#398076',teacup.x,base+.024,teacup.z,.107,.006)
  a.ring(brass,teacup.x,base+.024,teacup.z,.117,.003)
  return {dial:light, tune(playing:boolean) {light.material.emissiveIntensity=playing?1.65:.036}}
}

export function windowCup(parent:Group, pattern:ReturnType<typeof chinaPattern>) {
  const cup=joint(parent)
  cup.add(pattern.cup.clone())
  const handle=joint(cup,.112,.071,0)
  const p=new Parts()
  p.add(new CylinderGeometry(.073,.073,.004,24),'#b95615',0,.12,0,1,1,1)
  p.add(new TorusGeometry(.072,.002,4,24),'#f5aa54',0,.122,0,1,1,1,half)
  const liquid=p.finish(cup)
  const from=new Vector3(teacup.x,teacup.base+.023,teacup.z)
  const end=new Vector3()
  for(let i=0;i<3;i++) for(let j=0;j<8;j++)
    p.oval('#fff4d9',.025*(i-1)+.009*Math.sin(i+j*.7),j*.016,0,.004+j*.001,.019,.005,0,0,.2,6)
  const mist=p.finish(cup)
  mist.material.transparent=true
  mist.material.depthWrite=false
  const ease=(v:number)=>{const n=Math.min(1,Math.max(0,v));return n*n*(3-2*n)}
  return (f:Fixtures,camera:Object3D|undefined,steady:boolean,calm:boolean)=>{
    const t=f.drink?.table===windowTea ? f.drink.elapsed : 0
    liquid.material.color.set(f.drink?.kind==='coffee' ? '#674243' : f.drink?.kind==='cocoa' ? '#be9d97' : '#ffffff')
    const lift=ease((t-serving.lift)/.82)-ease((t-3.91)/.62)
    cup.position.copy(from)
    cup.rotation.set(0,-half,0)
    if (camera && lift>0) {
      end.set(.012,-.18,-.35).applyQuaternion(camera.quaternion).add(camera.position)
      parent.worldToLocal(end)
      if (f.relaxing) {
        // Lead with the lift. Even at maximum tilt the bowl must clear
        // the glass, the knees and the near edge of the sweater.
        end.z=Math.max(end.z,picture.z+.145+.13*f.draw)
        end.x=Math.max(end.x,windowEye.x+.13-(end.y-1)*2)
        cup.position.lerp(end,lift*lift)
        cup.position.y=from.y+(end.y-from.y)*(1-(1-lift)**3)
      } else cup.position.lerp(end,lift)
      if (!steady) cup.position.y+=.062*Math.sin(Math.PI*lift)
      const turn=camera.rotation.y+half
      cup.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*lift
      cup.rotation.x=.29*(ease((t-3.42)/.35)-ease((t-3.88)/.32))
    }
    const phase=calm ? 0 : f.clock*2.6
    mist.position.set(.012*Math.sin(phase),.155+.019*Math.cos(phase),0)
    mist.rotation.z=.14*Math.cos(phase)
    mist.material.opacity=(.21+.066*Math.sin(phase))*(1-lift)
    if (!t) return
    return {anchor:handle,radius:.008,cup,cradle:ease((lift-.23)/.45),
      weight:ease((t-2.27)/.37)-ease((t-serving.down-.11)/.29),
      close:ease((t-2.6)/.12)-ease((t-serving.down)/.12)}
  }
}
