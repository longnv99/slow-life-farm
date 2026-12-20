import { BoxGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, PointLight, SphereGeometry } from 'three'
import { hearth, type Fixtures } from '../world/fixtures'
import { joint, Parts } from './parts'

export function fireplace(parent: Group) {
  const stove = joint(parent, hearth.x, 0, hearth.z)
  const p = new Parts()
  const block = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    p.add(new BoxGeometry(),color,x,y,z,w,h,d)
  const iron = '#362c2a', brass = '#e8af55', oak = '#754029'
  block(iron,0,.79,0,1.73,1.48,.65)
  block('#977866',0,.1,.04,1.9,.18,.95)
  const bricks = ['#b5593e','#a04834','#c77952','#a45341']
  for (let i=0; i<10; i++) {
    for (const side of [-1,1]) {
      if (i<6) block(bricks[(i+side+2)%4]!,side*.72,.282+i*.193,.04,.33,.179,.85)
      else if (i>=7) block(bricks[(i+side+2)%4]!,side*.264,1.78+(i-7)*.205,0,.51,.19,.71)
    }
    if (i<6) block('#4b3530',0,.282+i*.193,-.08,1.13,.18,.3)
  }
  for (let i=0; i<7; i++) block(bricks[i%4]!, (i-3)*.255,1.433,.04,.242,.175,.85)
  block(oak,0,1.59,.03,1.92,.14,.94)
  block('#c98d56',0,1.644,.036,1.94,.038,.955)
  block('#774636',0,2.96,0,1.05,1.28,.71)
  block('#221b1b',0,.74,.329,1.15,1.1,.05)
  for (let i=0; i<5; i++) {
    p.add(new CylinderGeometry(.08,.09,.78,9),'#734331',0,.294+.064*i,.386,.98,1,.98,0,.09*i,1.48+i*.051)
    block(iron,(i-2)*.209,.327,.497,.028,.23,.036)
  }
  block(iron,0,.277,.495,1.13,.052,.062)
  block(iron,.72,.99,.47,.16,.33,.027)
  p.finish(stove)
  const lever = joint(stove,.72,.99,.49)
  block(brass,0,.063,0,.03,.14,.03)
  p.oval(brass,0,.129,.013,.056,.056,.048)
  p.finish(lever)

  // Bake the nested amber and yellow tongues into two independently breathing layers.
  const flames = [0,1].map(layer => {
    const node = joint(stove,0,.4,.437+layer*.037)
    for (let i=0; i<7; i++) {
      const h = (.48+.18*Math.sin(i*4.4))*(layer ? .65 : 1)
      const g = new SphereGeometry(1,8,8)
      const pos = g.getAttribute('position')
      for (let j=0;j<pos.count;j++) {
        const t = (pos.getY(j)+1)/2
        pos.setX(j,pos.getX(j)*(1.3-t)+Math.sin(i*7+t*6)*.41*t)
      }
      p.add(g,layer ? '#ffe476' : i%2 ? '#ff651a' : '#fa4011',(i-3)*.138,h*.43,0,.098,h*.6,.048)
    }
    const m = p.finish(node)
    m.material.emissive.set(layer ? '#ffd14f' : '#ff4808')
    return node
  })
  const glow = new Mesh(new SphereGeometry(1,12,8),new MeshBasicMaterial({
    color:'#ff932f',transparent:true,depthWrite:false,
  }))
  glow.position.set(0,.66,.46)
  glow.scale.set(.54,.41,.16)
  // Keep a single fixed light count across toggles to avoid recompiling the scene.
  // Stop before the nearest outside wall. Timber carries the softer bounce.
  const light = new PointLight('#ff994f',0,1.52,2)
  light.position.set(0,.86,.93)
  stove.add(light,glow)
  return (f: Fixtures, steady: boolean) => {
    const t = f.clock, heat = f.warmth
    lever.rotation.z = heat*1.48-.74
    const flicker = steady ? 0 : .08*Math.sin(13*t)+.06*Math.sin(19.1*t)+.04*Math.sin(7*t)
    light.intensity = 4.3*heat*(1+flicker)
    glow.visible = heat > .01
    glow.material.opacity = heat*(.12+flicker*.24)
    flames.forEach((node,i) => {
      node.visible = heat > .01
      node.scale.y = heat*(1+(i ? -1 : 1)*flicker)
      node.rotation.z = steady ? 0 : .076*Math.sin(t*(i ? 6 : 8))
    })
  }
}
