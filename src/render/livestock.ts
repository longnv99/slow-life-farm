import {
  Color,
  CylinderGeometry,
  Group,
  MathUtils,
  MeshBasicMaterial,
  RingGeometry,
  Mesh,

} from 'three'
import { Coat } from './animalCoat'
import { legs, lowerHead, pulse } from './animalMotion'
import { progress } from '../animals/gesture'
import { joint } from './parts'
import { type Resident } from '../animals/config'
import type { Agent } from '../animals/ai'
import type { FarmAudio } from '../audio/farm'
import type { Response } from './response'

type Animate = (a: Agent, time: number, dt: number, sound: FarmAudio, volume: number, pan: number) => void
const tau = 2 * Math.PI
const sides = [-1, 1]
const dark = '#30221e'

function eyes(p: Coat, head: Group, width: number, y: number, z: number, r: number, goat=false) {
  const g = joint(head, 0, y, z)
  for (const s of sides) {
    p.oval('#4b2b1b', s * width, 0, 0, r * 0.63, r, r)
    p.oval('#150e0c', s * (width + 0.005), 0, r * 0.22, r * 0.6, r * (goat ? .42 : .76), r * .84)
    p.oval('#fffae3', s * (width + r * 0.71), r * 0.34, r * 0.34, r * 0.19, r * 0.22, r * 0.22)
  }
  p.finish(g)
  return g
}

export function duck(group: Group, r: Resident, shadow: Group, response: Response): Animate {
  const root = joint(group),
    torso = joint(root),
    neck = joint(torso, 0, 0.038, 0.146),
    head = joint(neck, 0, 0.211, 0.074)
  response.head = head
  response.torso = torso
  root.add(shadow)
  const p=new Coat(), cap=['#21594b','#f6f0da','#674335'][r.slot]!
  const cream=r.slot===1?'#fff4dd':'#c7bba4'
  const chest=new Color(r.slot===1?'#ead2a4':'#874530')
  p.sweep(cream,[[-.392,.097,0,0],[-.319,.059,.093,.047],[-.219,.019,.135,.096],
    [-.063,0,.17,.143],[.097,.006,.166,.159],[.221,.026,.143,.14],[.316,.046,.081,.08],
    [.341,.046,0,0]],false,28,4,(c,x,y,z)=>{
      c.lerp(chest,progress((z+.6*y-.014)*6)).multiplyScalar(.965+.066*Math.sin(y*87+33*x))
      return 1
    })
  p.finish(torso)
  const wings=sides.map(s=>{
    const wing=joint(torso,s*.131,.018,.01)
    const blue=new Color(r.slot===1?'#decaa9':'#3a5771')
    const border=new Color('#fff4df'), mantle=new Color(r.slot===1?'#ffebce':'#958470')
    p.sweep(cream,[[-.349,.055,0,0],[-.234,.017,.021,.054],[-.127,.006,.047,.093],
      [.014,0,.057,.11],[.123,.01,.033,.074],[.141,.012,0,0]],false,32,6,(c,x,y,z)=>{
        const seam=y+z*.24+.055
        const band=progress((-z-.037)*13)
        c.lerp(mantle,.76).lerp(blue,band*progress(-seam*70))
          .lerp(border,band*progress(1-Math.abs(seam)*100))
        const vane=Math.sin((y+.18*z+.06*x)*175)
        c.multiplyScalar(.96+.067*vane)
        return 1+.025*vane
      })
    p.finish(wing)
    return wing
  })
  const ivory=new Color('#fff5db')
  p.sweep(cap,[[-.094,.015,0,0],[-.024,.016,.115,.127],[.043,.029,.089,.105],
    [.102,.023,.068,.071],[.171,.034,.067,.074],[.218,.062,.072,.074],[.262,.079,0,0]],
    true,24,4,(c,_x,y)=>{c.lerp(chest,progress((.092-y)*31)).lerp(ivory,progress(2-Math.abs(y-.088)*96));return 1})
  p.finish(neck)
  p.oval(cap,0,0,0,.094,.101,.111,0,0,0,20)
  p.roughness=.47
  p.sweep('#e79c31',[[.058,-.023,0,0],[.09,-.022,.052,.027],[.146,-.034,.052,.014],
    [.203,-.039,.061,.014],[.233,-.043,0,0]],false,16)
  p.oval('#b96220',0,-.05,.15,.055,.012,.078,.051)
  for(const s of sides)p.oval(dark,s*.021,-.011,.119,.006,.004,.011)
  p.finish(head)
  p.roughness=.29
  const gaze=eyes(p,head,.087,.014,.036,.016)
  const gait=legs(p,root,'duck',cream,cream)
  response.feet=gait.feet.map(f=>f.foot)
  const ripple = new Mesh(
    new RingGeometry(0.29, 0.305, 48),
    new MeshBasicMaterial({ color: '#ddfff5', transparent: true, depthWrite: false }),
  )
  ripple.rotation.x = -Math.PI / 2
  ripple.position.y = 0.056
  root.add(ripple)
  let down = 0,
    dip = 0,
    forage = 0,
    tuck = 0,
    lastBite = -1,
    next = r.slot * 1.6
  return (a, time, dt, sound, volume, pan) => {
    const t = time + r.slot*1.7+2.18, extra=response.extra
    const puddle = ((a.x - 36) / 2.2) ** 2 + ((a.z - 5.25) / 1.41) ** 2 < 1
    const wave = (t % 1.3) / 1.3
    ripple.visible = puddle && Math.hypot((a.x - 36) / 2.2, (a.z - 5.25) / 1.41) < 0.67
    ripple.material.opacity = (1 - wave) * 0.58
    ripple.scale.setScalar(1 + 0.7 * wave)
    down=MathUtils.damp(down,+(puddle||a.mode==='sleep'||a.mode==='rest'),5,dt)
    dip=MathUtils.damp(dip,+((a.mode==='eat'||a.mode==='drink')&&Math.cos(a.yaw-a.facing)>.96),7,dt)
    forage=MathUtils.damp(forage,+(a.mode==='dabble'||a.mode==='forage'),6,dt)
    tuck=MathUtils.damp(tuck,+(a.mode==='sleep'),4,dt)
    gait.step(a,dt,down,.207-.096*down)
    const beat=gait.beat, pet=response.lean, nibble=t*6
    const preen=pulse(t,10+r.slot,.99)*(1-tuck)*(1-gait.walk)*(1-dip)*(1-forage)*(1-response.look)*extra
    torso.position.set(.016*beat,.275-.106*down+.009*beat*beat+.004*Math.sin(t*4)*extra,.026*dip)
    torso.rotation.z=beat*.099+pet*.062*Math.sin(t*7)*extra
    torso.scale.x=1+.011*Math.sin(t*3.7)*extra
    neck.rotation.set(.085*beat+pet*.23-response.lift+.78*tuck+preen*.8,
      tuck*2.48+(1-tuck)*(.118*Math.sin(t*1.7)*extra+response.yaw)+preen*2.21,0,'YXZ')
    head.rotation.x=-beat*.097+preen*.56
    head.rotation.z=pet*.34+response.look*.15
    lowerHead(neck,head,.047+.055*(1-Math.sin(nibble)),.73,-.05,.225,forage)
    lowerHead(neck,head,response.surface+.051*(1-Math.sin(nibble)),.69,-.05,.225,dip)
    gaze.scale.y=Math.max(.04,1-Math.max(response.closed,pulse(t,4.7+r.slot*.3,.2)))
    for(let j=0;j<2;j++) wings[j]!.rotation.z=(j*2-1)*(.18*preen+pet*.07)
    const cycle = Math.floor(nibble/tau)
    if (volume && (a.mode === 'drink' || a.mode === 'eat') && dip > .65 && Math.sin(nibble) > .85 && lastBite !== cycle) {
      sound.hen(a.mode === 'drink' ? 'sip' : 'peck', volume*.7, pan, r.slot)
      lastBite = cycle
    }
    if (volume && time >= next && down < .1 && dip < .1 && a.mode !== 'pet') {
      sound.voice('duck', volume, pan)
      next = time + 5 + r.slot * 2.13
    }
  }
}

export function livestock(group: Group, r: Resident, shadow: Group, response: Response): Animate {
  const p=new Coat(), root=joint(group), torso=joint(root)
  const wool=r.species==='sheep', cow=r.species==='cow', goat=r.species==='goat'
  const coat=cow?'#f6e7cd':wool?(r.slot?'#e6d3b3':'#f4e6d0'):['#c6864a','#ecdebf','#905e40'][r.slot]!
  const shade=cow?['#40302b','#934728','#5b4033'][r.slot]!:wool?(r.slot?'#936f54':'#503c33'):'#533527'
  const patch=new Color(shade)
  root.add(shadow)
  root.scale.setScalar(cow?1.49:wool?.95:1)
  shadow.scale.set(1.64,1.82,1)
  shadow.position.y=.028
  const hide=joint(torso)
  if (cow) p.sweep(coat,[[-.547,.062,0,0],[-.511,.036,.153,.165],[-.404,.014,.228,.24],
    [-.287,.008,.247,.257],[-.115,-.027,.266,.282],[.06,-.023,.263,.266],
    [.214,.012,.235,.254],[.341,.029,.211,.245],[.437,.046,.136,.158],
    [.468,.066,0,0]],false,44,5,(c,x,y,z)=>{
      // Broad asymmetric islands with softer, irregular edges on the flank.
      const spot=Math.sin(11*z+2*y+3*x+r.slot*2.4)+.73*Math.sin(12*y-6*x+4*z)+
        .25*Math.cos(25*z-17*y+13*x)+.14*Math.cos(46*y+32*z)
      c.lerp(patch,MathUtils.smoothstep(spot,-.35,.17)).multiplyScalar(.94+.05*Math.cos(61*z+23*y))
      return 1
    })
  else if (goat) {
    p.sweep(coat,[[-.502,.037,0,0],[-.426,.029,.147,.146],[-.315,.027,.185,.199],
      [-.17,-.002,.193,.215],[.047,0,.201,.208],[.25,.027,.175,.216],[.381,.044,.143,.184],
      [.433,.057,0,0]],false,30,4,(c,x,y,z)=>{
        c.lerp(patch,MathUtils.smoothstep(y-.21*Math.abs(x)+.032*Math.sin(z*12),.122,.214))
        return 1
      })
  } else {
    // A single fleece envelope with rounded ridges and shadowed valleys.
    p.sweep(coat,[[-.551,.032,0,0],[-.491,.018,.204,.19],[-.34,.02,.297,.27],
      [-.108,.009,.323,.307],[.121,.006,.323,.302],[.316,.028,.288,.285],
      [.443,.043,.211,.216],[.503,.064,0,0]],false,56,7,(c,x,y,z)=>{
        const curl=Math.sin(54*z+Math.cos(29*y+6*x))*Math.sin(49*y+Math.sin(21*x-17*z))+
          Math.cos(58*x+Math.cos(15*z))*Math.sin(54*z+22*y)
        const pile=Math.sqrt(.5+.25*curl)
        c.multiplyScalar(.61+.56*pile)
        return .917+.141*pile
      })
  }
  p.finish(hide)
  if (!wool) {
  p.roughness=.61
  p.oval('#daa389',0,cow?-.222:-.201,-.214,cow?.151:.113,cow?.101:.092,cow?.153:.115,.14,0,0,16)
  for(const side of sides) for(const z of [-.265,-.171])
    p.oval('#bf826e',side*(cow?.087:.063),cow?-.308:-.281,z,.019,.054,.019,.14,0,side*.13)
  p.finish(torso)
  }
  const tail=joint(torso,0,.169,goat?-.397:-.463)
  p.roughness=.87
  if(cow) {
  p.sweep(coat,[[-.48,-.138,0,0],[-.418,-.128,.018,.016],[-.135,-.098,.021,.024],
    [-.012,-.042,.032,.046],[.043,0,0,0]],true,12)
  p.oval(shade,0,-.466,-.145,.039,.102,.036,.19)
  } else p.oval(wool?coat:shade,0,wool?-.083:.037,-.058,.043,.114,.045,wool?.48:-.83)
  p.finish(tail)
  const neck=joint(torso,0,.037,.282)
  p.sweep(coat,[[-.164,-.033,0,0],[-.06,.026,.185,.194],[.038,.066,.192,.189],
    [.139,.128,.152,.172],[.226,.207,.121,.135],[.309,.241,.083,.092],[.337,.252,0,0]],
    true,24,3,(c,_x,_y,_z,t)=>{c.lerp(patch,progress((t-.27)*2.1));return 1})
  p.oval('#905332',0,.157,.141,.16,.028,.169,.63,0,0,20)
  const ruff=p.finish(neck)
  if(goat) ruff.geometry.scale(.79,1,.93)
  const head=joint(neck,0,.242,.247)

  response.head=head
  response.torso=torso
  const cream=new Color(coat)
  p.sweep(shade,[[-.146,.019,0,0],[-.081,.01,.126,.13],[.009,0,.146,.159],
    [.092,-.019,.135,.149],[.151,-.05,.114,.127],[.22,-.087,.094,.089],
    [.262,-.1,0,0]],false,28,4,(c,x,y,z)=>{
      c.lerp(cream,progress((.056+.014*Math.sin(25*z+r.slot)-Math.abs(x)+y*.17)*32))
      return 1
    })
  if(wool) {
    p.sweep(coat,[[-.133,.084,0,0],[-.066,.108,.132,.066],[.041,.127,.162,.079],
      [.134,.119,.122,.06],[.181,.083,0,0]],false,28,4,(c,x,_y,z)=>{
        const curl=Math.sin(75*x)*Math.cos(67*z)
        c.multiplyScalar(.93+.13*curl)
        return 1+.09*curl
      })
  }
  if(goat) p.oval(shade,0,-.183,.156,.046,.06,.043)
  if(goat) for(let i=-2;i<=2;i++){
    p.feather(i%2?coat:shade,i*.011,-.213,.155,.022,.106-.012*Math.abs(i),Math.PI+.18,0,i*.053)
  }
  p.roughness=.44
  p.oval(cow?'#cc8d7a':'#49352e',0,-.114,.234,cow?.121:.084,cow?.069:.055,.069,.17,0,0,20)
  for(const s of sides){
    p.oval(cow?'#562f29':'#241917',s*(cow?.062:.044),-.101,.289,cow?.023:.014,.011,.009,-.15,s*.32,s*.31)
    p.roughness=.62
    if(goat) {
      const horn=new CylinderGeometry(.005,.039,.25,12,9)
      const pos=horn.getAttribute('position')
      for(let i=0;i<pos.count;i++) pos.setZ(i,pos.getZ(i)-2.21*(pos.getY(i)+.125)**2)
      horn.computeVertexNormals()
      p.add(horn,'#ba9971',s*.096,.217,-.046,1,1,1,-.16,0,-s*.146)
    } else if(cow) p.add(new CylinderGeometry(.009,.036,1,10),'#d7bc92',s*.112,.143,-.04,1,.129,1,-.18,0,-s*.8)
  }
  p.finish(head)
  const ears=sides.map(s=>{
    const ear=joint(head,s*.106,.075,-.039)
    ear.rotation.y=-s*.32
    p.roughness=.86
    p.oval(shade,s*.091,0,0,.119,.052,.036)
    p.detail=1
    p.oval('#bd806f',s*.099,0,.019,.086,.033,.02)
    p.detail=0
    p.finish(ear)
    return ear
  })
  p.roughness=.25
  const gaze=eyes(p,head,.13,.026,.082,.025,goat)
  const jaw=joint(head,0,-.149,.129)
  p.roughness=.79
  p.oval('#d4bc9e',0,-.016,.035,.092,.036,.113,.046)
  p.finish(jaw)
  if(!cow) jaw.scale.x=.83
  const gait=legs(p,root,r.species,coat,shade)
  response.feet=gait.feet.map(f=>f.foot)
  let down=0, feed=0, graze=0, chew=0, next=r.slot*2, lastBite=-1
  return (a,time,dt,sound,volume,pan)=>{
    const k=a.mode, t=time+2.157*r.slot+(cow?1.51:wool?3.72:5.11)
    const eating=k==='eat'||k==='drink'
    const pet=response.lean, extra=response.extra
    down=MathUtils.damp(down,+(k==='sleep'||k==='rest'),3,dt)
    feed=MathUtils.damp(feed,+(eating && Math.cos(a.yaw-a.facing)>.97),5,dt)
    graze=MathUtils.damp(graze,+(k==='graze'||k==='browse'),4,dt)
    chew=MathUtils.damp(chew,+(k==='chew'||eating||k==='graze'||k==='browse'),5,dt)
    gait.step(a,dt,down,.542-.343*down)
    const beat=wool?Math.sin(gait.phase*tau-.3)*gait.walk:gait.beat, breath=Math.sin(t*2.43)*extra
    torso.position.y=.585-(goat?.361:.26)*down+.013*beat*beat+.003*breath
    torso.rotation.z=.026*beat+pet*.029+.014*Math.sin(t*.77)*extra
    torso.rotation.x=.021*Math.cos(gait.phase*tau)*gait.walk
    const fleece=wool ? response.fleece : 1
    hide.scale.set(fleece+breath*.014,fleece+breath*.009,.6+.4*fleece)
    if(wool) torso.position.y-=(1-fleece)*down*.24
    tail.rotation.z=(.11*Math.sin(t*1.62)+(cow?.78:.36)*pulse(t,5.8+r.slot,1.21)*Math.sin(t*9))*(1-down)*extra
    tail.rotation.x=.77*down
    neck.rotation.set(.08+down*.74+pet*(goat?-.21:wool?.12:.23)-response.lift+.041*beat,
      down*1.78+.082*Math.sin(t*1.32)*extra+response.yaw,0,'YXZ')
    head.rotation.x=.09-.074*beat+.025*breath-pet*.06
    head.rotation.z=pet*(cow?.16:.31)+.041*Math.sin(t*1.6)*extra
    const bite=t*(cow?5:wool?7:9), pause=pulse(t,3.52,.93)
    lowerHead(neck,head,.012+.023*(1-Math.sin(bite)),.88,-.154,.269,graze*(goat?.14+.86*pulse(t,3,2.5):1))
    lowerHead(neck,head,response.surface+.013*(1-Math.sin(bite))+.094*pause,.76,-.171,.269,feed)
    jaw.rotation.x=chew*.117*(1-Math.sin(bite))*(1-pause)
    jaw.position.x=chew*.014*Math.cos(bite)
    gaze.scale.y=Math.max(.035,1-Math.max(response.closed,pulse(t,4.25+r.slot*.35,.22)))
    for(let i=0;i<2;i++) ears[i]!.rotation.z=(2*i-1)*((wool?-.34:goat?.29:.09)-down*.23+response.look*.26+
      extra*(.29*pulse(t+i*2.4,5.2+r.slot,goat?.22:.37)+.05*Math.sin(t*2.43+i)))
    const cycle=Math.floor(bite/tau)
    if(volume && eating && feed>.8 && Math.sin(bite)>.85 && cycle!==lastBite){
      sound.hen(k==='drink'?'sip':'peck',volume*.45,pan,r.slot)
      lastBite=cycle
    }
    if(volume && time>=next && k!=='sleep' && feed<.1 && k!=='pet' && k!=='collect'){
      sound.voice(r.species,volume,pan)
      next=time+(cow?13:8)+3.24*r.slot
    }
  }
}
