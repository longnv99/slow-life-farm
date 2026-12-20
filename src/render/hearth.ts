import { DodecahedronGeometry, CylinderGeometry, Group, Mesh, MeshBasicMaterial, PointLight, SphereGeometry } from 'three'
import { timberSection } from './timber'
import { hearth, type Fixtures } from '../world/fixtures'
import { generator } from '../world/layout'
import { joint, Parts } from './parts'

export function fireplace(parent: Group) {
  const stove = joint(parent, hearth.x, 0, hearth.z)
  stove.rotation.y = -Math.PI/2
  const p = new Parts()
  const block = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    p.add(timberSection(),color,x,y,z,w,h,d)
  const iron = '#362c2a', brass = '#e8af55', oak = '#754029'
  const random=generator(8192)
  const granite=['#92725e','#77665b','#a78972','#af8664','#88766a']
  const bricks=['#b5593e','#a04834','#c77952','#a45341']
  block('#57483e',0,2.73,-.063,1.77,2.41,.644)
  block('#443129',0,.88,-.21,1.86,1.4,.419)
  block('#4f3c32',0,.095,0,2,.167,.99)
  for(let i=-3;i<=3;i++)
    block(granite[(i+3)%5]!,i*.283,.13,.034,.275,.151,.953)
  for(const s of [-1,1]) {
    block('#4f3d33',s*.747,.87,0,.384,1.32,.676)
    for(let i=0;i<6;i++)block(bricks[(i+1)%4]!,s*.611,.297+i*.167,.179,.157,.159,.427)
    for(let i=0;i<9;i++)
      block(bricks[i%4]!,s*.843,.277+i*.146,.191,.29,.137,.321)
    block(oak,s*.741,1.508,.336,.166,.412,.248)
  }
  // Irregular courses with inset joints and worn edges.
  for (let j=0;j<10;j++) {
    const n=5+j%2
    for(let i=0;i<n;i++){
      const stone=new DodecahedronGeometry(.5,0)
      const attr=stone.getAttribute('position')
      for(let v=0;v<attr.count;v++){
        const round=(p:number)=>Math.sign(p)*Math.sqrt(Math.abs(p)*.5)
        attr.setXYZ(v,round(attr.getX(v)),round(attr.getY(v)),round(attr.getZ(v)))
      }
      stone.computeVertexNormals()
      stone.setIndex(Array.from({length:attr.count},(_,i)=>i))
      p.add(stone,granite[Math.floor(random()*5)]!,((i+.5)/n-.5)*1.808,1.87+j*.233,.227,
        1.885/n,.244,.138+.129*random(),random()*.25,random()*.246,random()*.32)
    }
  }
  block(iron,0,1.409,.196,1.522,.304,.38)
  for(let i=-6;i<=6;i++){
    const angle=i*.204
    p.add(timberSection(),bricks[(i+8)%4]!,Math.sin(angle)*.639,1.122+.313*Math.cos(angle),.265,
      .132,.213,.307,0,0,-angle*.64)
  }
  block(oak,0,1.616,.146,2,.122,.71)
  block('#d28b55',0,1.686,.146,2.048,.049,.745)
  for(let j=0;j<7;j++) for(let i=0;i<4;i++)
    block(j%2 ? '#542c1d' : '#49261d',(i-1.5)*.258,.273+j*.145,.041,.252,.136,.077)
  for (let i=0; i<5; i++) {
    p.add(new CylinderGeometry(.08,.09,.78,9),'#734331',0,.294+.064*i,.386,.98,1,.98,0,.09*i,1.48+i*.051)
    block(iron,(i-2)*.209,.327,.497,.028,.23,.036)
  }
  block(iron,0,.277,.495,1.13,.052,.062)
  block(iron,.72,.99,.47,.16,.33,.027)
  const masonry=p.finish(stove)
  masonry.name='cabin stone'
  // Weathered faces catch more light along the worn upper edges.
  const normals=masonry.geometry.getAttribute('normal')
  const colors=masonry.geometry.getAttribute('color')
  const positions=masonry.geometry.getAttribute('position')
  for(let i=0;i<positions.count;i++){
    if(positions.getY(i)<1.735)continue
    const shade=1.12+normals.getY(i)*.51-normals.getX(i)*.152+random()*.21
    colors.setXYZ(i,colors.getX(i)*shade,colors.getY(i)*shade,colors.getZ(i)*shade)
  }
  // Fine flecks across the bevels. Derivative filtering removes them
  // at distance, and the moving flame layers share no extra texture.
  masonry.material.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 stonePos;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nstonePos=position;')
    shader.fragmentShader='varying vec3 stonePos;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        vec3 pRock = stonePos*78.;
        float fadeRock = 1.-smoothstep(.25,1.4,length(fwidth(pRock)));
        vec3 cell = fract(floor(pRock)*vec3(.1031,.1077,.0973));
        cell += dot(cell,cell.yzx+33.33);
        float speck = fract((cell.x+cell.y)*cell.z);
        diffuseColor.rgb *= 1.+.45*(speck-.5)*fadeRock;
        if (stonePos.y>1.72)
          diffuseColor.rgb *= .48+.72*smoothstep(.25,.35,stonePos.z);`)
  }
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
