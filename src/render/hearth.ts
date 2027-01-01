import { BufferGeometry, CylinderGeometry, Float32BufferAttribute, Group, Mesh, PlaneGeometry, PointLight, ShaderMaterial } from 'three'
import { packCabin } from './cabinBuffers'
import { timberSection } from './timber'
import { hearth, type Fixtures } from '../world/fixtures'
import { generator } from '../world/layout'
import { joint, Parts } from './parts'

// A cut stone has an uneven octagonal rim, a worn bevel and a shallow
// convex face. The mortar closes the back so it needs no hidden cap.
function fieldstone(random:()=>number) {
  const rock=new BufferGeometry(), pos:number[]=[], index:number[]=[]
  const outline=[[-.72,-1],[.7,-1],[1,-.51],[1,.7],[.67,1],[-.73,1],[-1,.56],[-1,-.64]]
  for (const [i,[x=0,y=0]] of outline.entries()) {
    const a=x*(.465+random()*.046), b=y*(.468+random()*.046)
    pos.push(a,b,-.5, a,b,.19+random()*.14, a*(.73+.18*random()),b*.72,.41+.11*random())
    const k=i*3, next=(k+3)%24
    for(let j=0;j<2;j++)index.push(k+j,next+j,k+j+1,next+j,next+j+1,k+j+1)
    index.push(k+2,next+2,24)
  }
  pos.push(.037,-.048,.57)
  rock.setAttribute('position',new Float32BufferAttribute(pos,3))
  rock.setAttribute('uv',new Float32BufferAttribute(new Float32Array(50),2))
  rock.setIndex(index)
  rock.computeVertexNormals()
  return rock
}

// One shallow curved surface inside the grate. Independent streams rise
// through a band of coals. The fragment work is confined to the firebox.
function firelight() {
  const g=new PlaneGeometry(1.056,1.036,12,1)
  const p=g.getAttribute('position')
  for (let i=0;i<p.count;i++) p.setZ(i,.476-.68*p.getX(i)**2)
  const fire=new Mesh(g,new ShaderMaterial({
    transparent:true,depthWrite:false,
    uniforms:{time:{value:0},heat:{value:0},coals:{value:0}},
    vertexShader:`
      varying vec2 st;
      void main(){
        st=uv;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform float time, heat, coals;
      float hash(vec2 p) {
        vec3 n=fract(p.xyx*vec3(.1031,.103,.0973));
        n+=dot(n,n.yzx+33.33);
        return fract((n.x+n.y)*n.z);
      }
      float noise(vec2 p){
        vec2 i=floor(p), u=fract(p);
        u=u*u*(3.-2.*u);
        return mix(mix(hash(i),hash(i+vec2(1.,0.)),u.x),
          mix(hash(i+vec2(0.,1.)),hash(i+1.),u.x),u.y);
      }
      void main(){
        float t=time, x=st.x-.5, y=st.y;
        float h=max(0.,y-.16)/(.5+.55*heat);
        float flow=noise(vec2(6.*x,4.*y-t*1.78))-.5;
        float bend=x+flow*(.07+.29*h)+.028*sin(15.*y-t*3.);
        float tip=noise(vec2(bend*13.,y*5.-t*3.35));
        float strands=sin(42.*bend+8.*flow+3.*tip+1.5*sin(2.4*t+9.*x));
        float curl=noise(vec2(24.*bend,9.*y-4.*t));
        float gas=.54+.36*flow+.37*tip+.12*strands+.18*curl-h*1.21-1.35*x*x;
        float live=smoothstep(.076,.265,y)*(1.-smoothstep(.36,.52,abs(x)))*(1.-smoothstep(.85,1.,y));
        float core=smoothstep(.36,.94,gas);
        vec3 rgb=mix(vec3(1.,.061,.003),vec3(1.55,.62,.046),core);
        rgb+=vec3(.66,.74,.47)*smoothstep(.68,1.08,gas);
        float alpha=smoothstep(.04,.59,gas)*live;
        float grain=noise(st*vec2(40.,28.));
        float coal=(1.-smoothstep(.015,.138,abs(y-.116)))*(1.-smoothstep(.29,.50,abs(x)));
        float ember=smoothstep(.33,.85,grain+.22*flow)*coal;
        rgb=mix(rgb,vec3(1.27,.017+.27*ember,.001),1.-smoothstep(.106,.234,y));
        gl_FragColor=vec4(rgb,max(heat*alpha,coals*ember));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }))
  fire.name='cabin flame'
  fire.position.y=.763
  return fire
}

export function fireplace(parent: Group) {
  const stove = joint(parent, hearth.x, 0, hearth.z)
  stove.rotation.y = -Math.PI/2
  const p = new Parts()
  const block = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    p.add(timberSection(),color,x,y,z,w,h,d)
  const iron = '#362c2a', brass = '#e8af55', oak = '#754029'
  const random=generator(8192)
  const granite=['#a9907b','#7d7168','#b8a797','#ac8062','#807d78','#8f604a','#beb09c']
  const bricks=['#b5593e','#a04834','#c77952','#a45341']
  block('#493931',0,2.835,-.063,1.78,2.41,.644)
  block('#443129',0,.88,-.21,1.86,1.4,.419)
  block('#4f3c32',0,.095,0,2,.167,.99)
  for(let i=-3;i<=3;i++)
    block(granite[(i+3)%5]!,i*.283,.13,.034,.275,.151,.953)
  for(const s of [-1,1]) {
    block('#4f3d33',s*.747,.87,0,.384,1.32,.676)
    for(let i=0;i<6;i++)block(bricks[(i+1)%4]!,s*.611,.297+i*.167,.179,.157,.159,.427)
    for(let i=0;i<7;i++)
      p.add(fieldstone(random),granite[Math.floor(random()*granite.length)]!,s*.794,.294+i*.186,.324,
        .367,.182,.148+.049*random(),0,0,.106*(random()-.5))
    block(oak,s*.741,1.508,.336,.166,.412,.248)
  }
  for(let j=0;j<10;j++) {
    const n=4+j%3
    let left=-.903
    for(let i=1;i<=n;i++){
      const right=.903*(i*2/n-1)+(i===n ? 0 : .114*(random()-.5))
      p.add(fieldstone(random),granite[Math.floor(random()*granite.length)]!,(left+right)/2,1.818+j*.233,.24,
        right-left-.006,.229,.142+.091*random(),.08*random(),.16*(random()-.5),.083*(random()-.5))
      left=right
    }
  }
  // Return the stonework around both visible sides of the flue.
  for(const side of [-1,1])for(let j=0;j<18;j++){
    const start=j<6 ? .209 : .159
    for(const z of [-.205,.084])
      p.add(fieldstone(random),granite[Math.floor(random()*granite.length)]!,side*.897,
        start+.22*j+.11,z,.283,.212,.1,0,side*Math.PI/2,0)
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
    p.add(new CylinderGeometry(.065,.074,.78,10),i%2 ? '#352321' : '#4a3027',0,.301+.044*i,.311+.046*(i%2),.98,1,.98,0,.103*i,1.41+i*.083)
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
  packCabin(masonry.geometry,false)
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
        if (stonePos.y>1.72 && abs(stonePos.x)<.892)
          diffuseColor.rgb *= .54+.72*smoothstep(.245,.32,stonePos.z);`)
  }
  const lever = joint(stove,.72,.99,.49)
  block(brass,0,.063,0,.03,.14,.03)
  p.oval(brass,0,.129,.013,.056,.056,.048)
  p.finish(lever)

  const fuel=joint(stove)
  for(let i=0;i<3;i++){
    p.add(new CylinderGeometry(.046,.054,.63,9),'#6f3726',0,.49+.054*i,.382,1,1,1,0,.17*i,1.46+.11*i)
  }
  const logs=p.finish(fuel)
  const flame=firelight()
  const light = new PointLight('#ff984f',0,1.63,2)
  light.position.set(0,.86,.93)
  stove.add(light,flame)
  function update(f: Fixtures, steady: boolean, visible: boolean) {
    // Keep the light in the scene so the global shader variant stays stable.
    masonry.visible = lever.visible = visible
    const t = f.clock, heat = f.warmth
    lever.rotation.z = heat*1.48-.74
    const flicker = steady ? 0 : .052*Math.sin(5*t)+.036*Math.sin(8.1*t)+.024*Math.sin(13*t)
    light.intensity = 3.52*heat*(1+flicker)
    fuel.visible=visible && f.logs>0
    if (fuel.visible) logs.geometry.setDrawRange(0,logs.geometry.index!.count*f.logs/3)
    flame.visible = visible && Math.max(f.embers,heat) > .01
    flame.material.uniforms.coals!.value=f.embers
    flame.material.uniforms.time!.value = steady ? 1 : t
    flame.material.uniforms.heat!.value = heat
  }
  return { masonry, update }
}
