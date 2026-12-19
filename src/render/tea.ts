import { BoxGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, MeshBasicMaterial, TorusGeometry, Vector2, Vector3, type Object3D } from 'three'
import { serving, type Fixtures } from '../world/fixtures'
import type { Body } from '../world/layout'
import { joint, Parts } from './parts'

const ease = (t: number, start: number, end: number) => {
  const x = Math.max(0, Math.min(1,(t-start)/(end-start)))
  return x*x*(3-2*x)
}

export function teaSet(parent: Group, table: Body) {
  const base = joint(parent,table.x,table.h,table.z)
  base.rotation.y = Math.PI/2
  const p = new Parts()
  const ivory = '#fff0ca', jade = '#487468', gold = '#e3a659', brown = '#642f20'
  const disk = (c:string,x:number,y:number,r:number,h:number,foot=r) =>
    p.add(new CylinderGeometry(r,foot,h,24),c,x,y,0,1,1,1)
  const ring = (c:string,x:number,y:number,r:number,w:number,flat=false) =>
    p.add(new TorusGeometry(r,w,7,24),c,x,y,0,1,1,1,flat ? Math.PI/2 : 0)
  p.add(new BoxGeometry(),'#894830',0,.013,0,.76,.026,.49)
  for (const s of [-1,1]) {
    p.add(new BoxGeometry(),gold,0,.028,s*.217,.73,.007,.008)
    p.add(new BoxGeometry(),gold,s*.347,.028,0,.008,.007,.43)
  }
  disk(ivory,-.142,.036,.118,.019,.085)
  ring(jade,-.142,.047,.104,.004,true)
  p.finish(base)

  const pot = joint(base)
  p.oval(jade,0,.128,0,.129,.115,.121)
  disk(jade,0,.037,.078,.052)
  disk(gold,0,.218,.082,.015)
  disk(jade,0,.234,.047,.025,.087)
  p.oval(gold,0,.266,0,.023,.023,.023)
  ring('#834f2f',.123,.13,.083,.017)
  ring(gold,0,.128,.124,.004,true)
  p.add(new CylinderGeometry(.022,.049,.212,14),jade,-.161,.132,0,1,1,1,0,0,1.06)
  p.add(new CylinderGeometry(.027,.025,.052,14),gold,-.253,.192,0,1,1,1,0,0,.64)
  p.finish(pot)
  const grip = joint(pot,.204,.129,0)
  const cup = joint(base)
  p.add(new LatheGeometry([
    new Vector2(0,0), new Vector2(.057,0), new Vector2(.082,.134),
    new Vector2(.075,.134), new Vector2(.05,.012), new Vector2(0,.012),
  ],32),ivory,0,0,0,1,1,1)
  // The two ends meet the tapered wall without crossing the inside of the bowl.
  p.add(new TorusGeometry(.041,.008,8,16,Math.PI),ivory,.071,.071,0,1,1,1,0,0,-Math.PI/2-.17)
  ring(jade,0,.118,.08,.006,true)
  ring(gold,0,.135,.081,.004,true)
  p.finish(cup)
  const handle = joint(cup,.112,.071,0)
  const liquid = new Mesh(new CylinderGeometry(.075,.075,.003,24),new MeshBasicMaterial())
  cup.add(liquid)
  const spoon = joint(base)
  p.add(new CylinderGeometry(.006,.005,.2,8),gold,0,.096,0,1,1,1)
  p.oval(gold,0,0,0,.017,.026,.008)
  p.finish(spoon)
  const stem = joint(spoon,0,.168,0)
  const stream = new Mesh(new CylinderGeometry(.009,.006,1,8),liquid.material)
  base.add(stream)
  const spout = joint(pot,-.268,.214,0)
  const start = new Vector3(), end = new Vector3(), up = new Vector3(0,1,0)
  const mist = [0,1,2].map(i => {
    for (let j=0; j<6; j++) p.oval(ivory,.012*Math.sin(i+j),j*.014,0,.005+j*.001,.013,.005)
    const wisp = p.finish(cup)
    wisp.material.transparent = true
    wisp.material.depthWrite = false
    return wisp
  })

  function update(f: Fixtures, camera: Object3D | undefined, steady: boolean) {
    const drink = f.drink?.table === table ? f.drink : undefined
    const t = drink?.elapsed ?? 0
    const pour = ease(t,.24,serving.pour)-ease(t,serving.filled,serving.stir)
    pot.position.set(.164+.014*pour,.026+.348*pour,0)
    pot.rotation.z = pour*.91
    const lift = ease(t,serving.lift,serving.sip)-ease(t,3.91,serving.down)
    cup.position.set(-.142,.046,0)
    cup.rotation.set(0,0,0)
    if (camera && lift>0) {
      end.set(.012,-.158,-.35).applyQuaternion(camera.quaternion).add(camera.position)
      cup.position.lerp(base.worldToLocal(end),lift)
      cup.position.y += .077*Math.sin(lift*Math.PI)
      const yaw = camera.rotation.y-base.rotation.y
      cup.rotation.y = Math.atan2(Math.sin(yaw),Math.cos(yaw))*lift
      cup.rotation.x = .29*(ease(t,3.42,3.77)-ease(t,3.88,4.2))
    }
    const stir = ease(t,1.94,2.18)-ease(t,2.51,2.73)
    spoon.position.set(-.15+stir*(.008+.039*Math.sin(24*t)),.045+stir*.152+.105*Math.sin(stir*Math.PI),
      .17*(1-stir)+stir*.039*Math.cos(24*t))
    spoon.rotation.z = 1.57-stir*1.98
    liquid.material.color.set(drink?.kind === 'coffee' ? brown : '#c88427')
    liquid.visible = t > serving.pour && t < 3.96
    const fill = ease(t,serving.pour,serving.filled)*(1-ease(t,3.61,3.96))
    liquid.position.y = .016+.097*fill
    liquid.scale.setScalar(.69+.26*fill)
    stream.visible = t > serving.pour && t < serving.filled
    if (stream.visible) {
      base.worldToLocal(spout.getWorldPosition(start))
      end.set(-.142,.046+liquid.position.y,0)
      stream.position.lerpVectors(start,end,.5)
      stream.scale.y = start.distanceTo(end)
      stream.quaternion.setFromUnitVectors(up,start.sub(end).normalize())
    }
    for (let i=0; i<mist.length; i++) {
      const m = mist[i]!
      m.visible = liquid.visible && lift < .89
      if (!m.visible) continue
      const u = steady ? .45 : (t*1.08+i/3)%1
      m.position.set((i-1)*.032+.012*Math.sin(u*5),.145+u*.132,.01*i)
      m.material.opacity = .43*Math.sin(u*Math.PI)*fill*(1-lift)
    }
    if (!drink?.kind) return
    if (t<1.98) return { anchor:grip, radius:.017, weight:ease(t,0,.24)-ease(t,1.77,1.98) }
    if (t<2.73) return { anchor:stem, shaft:true, radius:.006, weight:ease(t,1.98,2.14)-ease(t,2.58,2.73) }
    return { anchor:handle, radius:.008, cup, weight:ease(t,2.73,2.98)-ease(t,serving.down,serving.end) }
  }
  return { update, cup, pot, stream, liquid }
}
