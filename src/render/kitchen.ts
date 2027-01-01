import {
  BoxGeometry, CatmullRomCurve3, CylinderGeometry, Group, LatheGeometry,
  Mesh, TorusGeometry, TubeGeometry, Vector2, Vector3, type Camera,
} from 'three'
import type { FarmAudio } from '../audio/farm'
import { packCabin } from './cabinBuffers'
import type { RecipeId } from '../farm/homestead'
import type { Serving } from '../farm/cooking'
import { bodies, land } from '../world/layout'
import { joint, Parts } from './parts'

const ease = (t: number, a: number, b: number) => {
  const u = Math.max(0, Math.min(1, (t-a)/(b-a)))
  return u*u*(3-2*u)
}
const ivory = '#fff2cd', jade = '#417c73', iron = '#40393a', copper = '#c77d40'
const turn = Math.PI * 2

// One draw per recipe, including all garnishes. Only the current plate is visible.
function specials(parent:Group) {
  const p = new Parts()
  const dishes = new Map<RecipeId,ReturnType<Parts['finish']>>()
  function finish(id: RecipeId) {
    const dish = p.finish(parent)
    dish.name = id
    dishes.set(id,dish)
  }
  const surface = (color:string) =>
    p.add(new CylinderGeometry(.184,.167,.043,28),color,0,-.022,0,1,1,1)
  function berry(x:number,y:number,z:number,a:number) {
    p.add(new CylinderGeometry(.034,.013,.05,9),'#d9343a',x,y,z,1,1,1,.63,a)
    p.oval('#ff6a51',x,y+.016,z,.034,.019,.034,.63,a,0,8)
    for (let j=0;j<3;j++) p.oval('#ffd783',x+.023*Math.sin(a+j*2),y-.003,
      z+.023*Math.cos(a+j*2),.003,.005,.003,.5,a+j*2,0,5)
  }
  function chives(x:number,y:number,z:number) {
    for (let i=0;i<6;i++) p.add(new BoxGeometry(),i%2 ? '#548430' : '#95ae42',
      x+.026*Math.cos(i*2.4),y,z+.018*Math.sin(i*2.4),.018,.006,.007,0,i)
  }

  for (const side of [-1,1]) {
    p.oval('#a45b2e',0,.028,side*.034,.135,.044,.044,-side*.42)
    p.oval('#ffe3a2',0,.058,side*.023,.112,.017,.027,-side*.46)
  }
  p.add(new BoxGeometry(),'#ffcc44',-.014,.083,.002,.055,.015,.042,0,.33)
  chives(.015,.092,0)
  finish('bakedPotato')

  surface('#ed831d')
  // A continuous ribbon of cream.
  const swirl = Array.from({length:22},(_,i) =>
    new Vector3(.006*i*Math.sin(i*.48),.002,.006*i*Math.cos(i*.48)))
  p.add(new TubeGeometry(new CatmullRomCurve3(swirl),32,.006,5),ivory,0,0,0,1,1,1)
  chives(-.015,.009,.025)
  finish('pumpkinSoup')

  for (const pink of [true,false]) {
    surface(pink ? '#fa989e' : '#ffedca')
    for (let i=0;i<15;i++) {
      const a = i*.38, r = .132+.027*Math.cos(i*2.4)
      p.oval('#fff8eb',r*Math.sin(a),.001,r*Math.cos(a),.013,.006,.012,0,0,0,6)
    }
    if (pink) berry(-.057,-.005,.027,1.2)
    finish(pink ? 'strawberryMilk' : 'hotMilk')
  }

  surface('#ad213c')
  for (let i=0;i<12;i++) {
    const a = i*2.4, r = .041*Math.sqrt(i)
    p.oval(i%2 ? '#d83c47' : '#8b1534',r*Math.sin(a),-.002,r*Math.cos(a),.037,.013,.03,0,a,0,8)
    p.oval('#ffb48e',r*Math.sin(a),.01,r*Math.cos(a),.012,.002,.004,0,a,0,6)
  }
  finish('strawberryJam')

  for (let i=-1;i<=1;i++) {
    const x = i*.086, z = i*-.031
    p.add(new CylinderGeometry(.041,.041,.115,14),'#ed9e20',x,.026,z,1,.99,.82,Math.PI/2)
    for (let j=0;j<4;j++) p.add(new CylinderGeometry(.039-j*.009,.039-j*.009,.002,14),
      j%2 ? '#ee9926' : '#ffe590',x,.027,z+.057+j*.001,1,1,.8,Math.PI/2)
    chives(x,.06,z)
  }
  finish('eggRoll')

  p.oval('#ba5b30',0,.006,0,.144,.034,.081)
  p.oval('#f28a55',0,.023,0,.136,.026,.072)
  for (let i=-2;i<=2;i++) {
    p.oval('#ffd596',i*.041,.047-i*i*.0015,0,.004,.003,.052,0,-.48)
    p.oval('#a5451e',i*.041+.009,.047-i*i*.0015,0,.004,.003,.052,0,-.48)
  }
  for (const r of [.043,.036]) p.add(new CylinderGeometry(r,r,r*.32,14),
    r>.04 ? '#ffcf46' : '#fff2a8',.038,.016+(.043-r),.092,1,1,1,.14)
  chives(-.056,.05,0)
  finish('searedFish')

  for (let i=0;i<15;i++) {
    const a = i*2.4, r = .036*Math.sqrt(i)
    const x = r*Math.sin(a), z = r*Math.cos(a)
    if (i%2) berry(x,.052-r*.27,z,a)
    else {
      p.oval('#f35d28',x,.029-r*.23,z,.042,.029,.04,.2,a,0,8)
      p.oval('#ffa542',x,.043-r*.23,z,.035,.019,.035,.2,a,0,8)
    }
  }
  finish('fruitSalad')
  return dishes
}

export function kitchen() {
  const table = bodies.find(b => b.id === 'kitchen')!
  const group = new Group()
  group.position.set(table.x+.108,table.h,table.z)
  group.rotation.y = Math.PI/2
  const p = new Parts()
  const disk = (color:string, y:number, r:number, h:number, bottom=r) =>
    p.add(new CylinderGeometry(r,bottom,h,32),color,0,y,0,1,1,1)
  const ring = (color:string,y:number,r:number,w:number) =>
    p.add(new TorusGeometry(r,w,6,32),color,0,y,0,1,1,1,Math.PI/2)
  const bowl = (color:string, h:number, r:number) => {
    p.add(new LatheGeometry([[0,0],[r*.7,0],[r,h],[r-.012,h],[r*.66,.014],[0,.014]]
      .map(([x,y]) => new Vector2(x,y)),36),color,0,0,0,1,1,1)
    ring(copper,h,r-.005,.006)
  }
  // Enamel hob, brass trim and a small linen mat at the serving side.
  p.add(new BoxGeometry(),jade,0,.047,0,.52,.094,.5)
  p.add(new BoxGeometry(),iron,0,.096,0,.53,.018,.51)
  disk(iron,.116,.164,.03)
  ring(copper,.13,.159,.008)
  for (const s of [-1,1]) {
    p.add(new CylinderGeometry(.024,.024,.028,16),copper,s*.158,.052,.259,1,1,1,Math.PI/2)
    p.add(new BoxGeometry(),ivory,s*.158,.062,.274,.004,.015,.004)
  }
  p.add(new BoxGeometry(),'#cc6245',-.57,.005,0,.516,.01,.56)
  for (let i=-4;i<=4;i++) {
    p.add(new BoxGeometry(),'#f8cb90',-.57+i*.056,.011,0,.006,.002,.558)
    p.add(new BoxGeometry(),'#f8cb90',-.57,.011,i*.061,.512,.002,.006)
  }
  // A rail at the back of the counter, two spice jars and a sprig of herbs.
  p.add(new BoxGeometry(),'#7a4126',0,.046,-.49,2.8,.092,.18)
  for (const s of [-1,1]) {
    p.add(new BoxGeometry(),iron,s*.128,.15,0,.034,.036,.33)
    p.add(new BoxGeometry(),iron,0,.15,s*.128,.33,.036,.034)
  }
  for (const [i,color] of [ivory,jade,'#b85c37'].entries()) {
    const x = i === 2 ? .46 : -.55+i*.21
    const h = .16+i*.04
    p.add(new CylinderGeometry(.084,.082,h,18),color,x,.092+h/2,-.49,1,1,1)
    p.add(new CylinderGeometry(.088,.088,.025,18),copper,x,.092+h-.01,-.49,1,1,1)
    if (i<2) {
      p.add(new CylinderGeometry(.072,.083,.039,18),'#965832',x,.105+h,-.49,1,1,1)
      p.add(new BoxGeometry(),'#f4d598',x,.09+h/2,-.407,.083,.053,.006)
    } else for (let j=0;j<12;j++) {
      const a = j*2.4
      p.oval(j%2 ? '#81a444' : '#437b39',x+.059*Math.sin(a),.35+.012*j,-.49+.065*Math.cos(a),
        .039,.118,.025,.72,a,.22)
    }
  }
  p.finish(group)

  const scene = joint(group)
  const fire = joint(scene,0,.127,0)
  for (let i=0;i<18;i++) {
    const a = turn*i/18
    p.oval(i%2 ? '#fa872f' : '#ffcd47',.156*Math.cos(a),.021,.156*Math.sin(a),.022,.036,.022,0,0,.24)
  }
  const flames = p.finish(fire)
  flames.material.emissive.set('#e65512')
  const vessel = joint(scene)
  const pan = joint(vessel)
  bowl(iron,.05,.213)
  p.add(new BoxGeometry(),'#86482a',-.321,.038,0,.25,.034,.052,0,0,-.08)
  p.finish(pan)
  const pot = joint(vessel)
  bowl(jade,.135,.205)
  for (const s of [-1,1])
    p.add(new TorusGeometry(.048,.012,7,18,Math.PI),copper,s*.184,.096,0,1,1,1,Math.PI/2,0,-s*Math.PI/2)
  p.finish(pot)
  const plate = joint(scene)
  bowl(ivory,.045,.207)
  ring(jade,.046,.2,.006)
  p.finish(plate)
  const servingBowl = joint(scene)
  bowl(ivory,.134,.201)
  ring(jade,.114,.192,.006)
  p.finish(servingBowl)
  const mug = joint(scene)
  bowl(jade,.203,.129)
  p.add(new TorusGeometry(.056,.014,7,16,Math.PI),jade,.109,.11,0,1,1,1,0,0,-Math.PI/2-.22)
  p.finish(mug)
  const support = joint(plate,-.185,.04,0)
  const right = joint(plate,.185,.04,0)

  const serving = joint(scene)
  const recipes = specials(serving)
  const salad = joint(serving)
  const soup = joint(serving)
  disk('#ed9938',-.029,.186,.055,.17)
  p.finish(soup)
  const pieces = joint(serving)
  for (let i=0;i<16;i++) {
    const a = i*2.4, r = .036*Math.sqrt(i)
    p.add(new BoxGeometry(),i%2 ? '#ff7128' : '#ffe7a3',r*Math.sin(a),.002,r*Math.cos(a),
      .041,.026,.038,.26,a,.16)
    p.oval('#609336',r*Math.cos(a),.007,r*Math.sin(a),.013,.007,.01)
  }
  p.finish(pieces)
  for (let i=0;i<23;i++) {
    const a = i*2.4, r = .024*Math.sqrt(i)
    p.oval(['#659630','#9dbf44','#538236'][i%3]!,Math.sin(a)*r,.037-r*.22,Math.cos(a)*r,
      .051,.022,.064,.42,a,.2)
    if (i%4 === 1) {
      p.oval('#e64926',Math.sin(a)*r,.058-r*.13,Math.cos(a)*r,.035,.029,.034)
      p.oval('#ff9c63',Math.sin(a)*r-.009,.081-r*.13,Math.cos(a)*r,.011,.006,.011)
    }
  }
  p.finish(salad)
  const egg = joint(serving)
  for (let i=0;i<7;i++)
    p.oval(ivory,.058*Math.cos(i),0,.047*Math.sin(i),.096,.015,.08)
  const white = p.finish(egg)
  white.material.emissive.set('#493d2b')
  p.oval('#ffa821',0,.026,0,.064,.026,.062)
  p.oval('#ffde70',-.018,.045,.014,.018,.007,.013)
  p.finish(egg)
  const fish = joint(serving)
  p.oval('#df9042',-.014,0,0,.146,.037,.068)
  for (const s of [-1,1]) {
    p.oval('#b5632f',.136,0,s*.026,.046,.009,.024,0,-s*.54)
    p.oval('#402722',-.119,s*.023,0,.009,.007,.009)
  }
  const fillet = p.finish(fish)
  for (let i=-1;i<3;i++) {
    const x = i*.036-.009
    p.oval('#874023',x,.033-x*x,.002,.008,.006,.049,0,.34)
  }
  const sear = p.finish(fish)

  // Roll the omelette on its long axis before slicing it for the plate.
  // Scaling the outer joint thickens each fold without tilting the pan.
  const omelette = joint(serving)
  p.add(new CylinderGeometry(.049,.049,.215,24),'#f7b332',0,0,0,1,1,1,0,0,Math.PI/2)
  for (const side of [-1,1]) for (let i=0;i<4;i++) {
    const r=.046-i*.011
    p.add(new CylinderGeometry(r,r,.002,18),i%2 ? '#e9901a' : '#ffe696',
      side*(.108+.001*i),0,0,1,1,1,0,0,Math.PI/2)
  }
  for (let i=0;i<18;i++) {
    const a=i*2.4
    p.oval(i%3 ? '#ffd95e' : '#df8220',.086*Math.sin(13*i),.048*Math.cos(a),.048*Math.sin(a),
      .021,.002,.005,a,0,0,6)
  }
  const roll = p.finish(omelette)
  roll.name = 'Omelette'
  const utensil = joint(scene)
  const shaft = joint(utensil)
  p.add(new CylinderGeometry(.016,.012,.31,12),'#995527',0,.18,0,1,1,1)
  p.add(new CylinderGeometry(.017,.017,.025,12),copper,0,.283,0,1,1,1)
  p.finish(shaft)
  const grip = joint(shaft,0,.257,0)
  p.oval('#a86131',0,.006,0,.04,.052,.012)
  const spoon = p.finish(utensil)
  // A flat blade fits on the pan floor. Bend the neck up over the rim.
  p.add(new BoxGeometry(),'#aeb8b8',-.151,.004,0,.158,.008,.082)
  p.add(new BoxGeometry(),'#979997',-.036,.026,0,.088,.008,.031,0,0,.55)
  const blade = p.finish(utensil)
  blade.name = 'Spatula'
  const steam = [0,1,2,3].map(i => {
    for (let j=0;j<7;j++)
      p.oval('#fff9ea',.013*Math.sin(i+j*.85),j*.018,0,.009+j*.0018,.019,.009)
    const m = p.finish(scene)
    m.material.transparent = true
    m.material.depthWrite = false
    return m
  })
  group.traverse(mesh => { if (mesh instanceof Mesh) packCabin(mesh.geometry,false) })
  const dining = bodies.find(b=>b.id==='dining')!
  const focus = new Vector3(group.position.x+.64,land.level+table.h+.77,group.position.z)
  let previous: Serving | undefined
  let beat = -1
  function update(current: Serving | undefined, camera: Camera, steady: boolean, audio: Pick<FarmAudio,'play'>, calmFire=steady) {
    scene.visible = !!current
    if (!current) {
      previous = undefined
      return
    }
    const {order, phase, elapsed, duration} = current
    const t = phase === 'active' ? elapsed/duration : 1
    const done = phase === 'served'
    const eating = order.kind === 'enjoy'
    const {id} = order
    const milk = id === 'hotMilk' || id === 'strawberryMilk'
    const cold = id === 'salad' || id === 'fruitSalad' || id === 'strawberryMilk'
    const liquid = milk || id === 'vegetableSoup' || id === 'pumpkinSoup' || id === 'strawberryJam'
    const mixing = cold || liquid
    const flipping = id === 'grilledFish' || id === 'searedFish'
    const enter = current.fromDish ? 1 : ease(t,0,.24)
    const leave = done ? ease(elapsed,2.08,2.8) : 0
    const weight = steady ? (leave === 1 ? 0 : 1) : enter*(1-leave)
    const ready = eating || done
    const {seat} = current
    const side = seat && seat.x<dining.x ? -1 : 1
    const slide = seat ? 0 : eating ? 1 : done ? ease(elapsed,.29,.94) : 0
    const setDown = seat || eating ? 1 : done ? ease(elapsed,.94,1.26) : 0
    // The place setting fits in the strip between the tea tray and the table edge.
    // Keep the physical player and the stored exit pose untouched throughout.
    if (seat) {
      focus.set(seat.x+side*.035,land.level+1.235,seat.z)
      scene.position.set(table.z-seat.z,dining.h-table.h,dining.x+side*.37-group.position.x)
      scene.scale.setScalar(.55)
      scene.rotation.y = side<0 ? Math.PI : 0
    } else {
      focus.set(group.position.x+.64,land.level+table.h+.77-.1*slide,group.position.z+.57*slide)
      scene.position.set(0,0,0)
      scene.scale.setScalar(1)
      scene.rotation.y = 0
    }
    camera.position.lerp(focus,weight)
    const yaw = side*Math.PI/2-camera.rotation.y
    camera.rotation.y += weight*Math.atan2(Math.sin(yaw),Math.cos(yaw))
    camera.rotation.x += weight*((seat ? -.77 : -.69)-camera.rotation.x)

    const take = eating ? ease(t,.13,.26)-ease(t,.91,1)
      : done ? ease(elapsed,0,.14)-ease(elapsed,1.27,1.48) : 0
    const lift = eating ? ease(t,.26,.5)-ease(t,.72,.91)
      : done ? ease(elapsed,.14,.31)-ease(elapsed,.94,1.26) : 0
    const taste = eating ? ease(t,.4,.63)-ease(t,.71,.86) : 0
    const heat = ease(t,.13,.23)-ease(t,.8,.94)
    fire.visible = !cold && !ready && heat > 0
    fire.scale.y = heat*(calmFire ? 1 : 1+.09*Math.sin(elapsed*26))
    vessel.visible = !ready
    pan.visible = !mixing
    pot.visible = mixing
    plate.visible = ready && !mixing
    mug.visible = ready && milk
    servingBowl.visible = ready && mixing && !milk
    const dish = !ready ? vessel : milk ? mug : mixing ? servingBowl : plate
    const base = seat ? .003 : .168-.153*setDown+.12*(1-enter)
    dish.position.set(-.57*slide,base+(seat ? .29 : .183)*lift+(seat ? .15 : .104)*taste,
      (seat ? .211 : .171)*lift+.107*taste)
    dish.rotation.x = taste*.18
    if (right.parent !== dish) dish.add(right,support)
    // The smaller place setting still has to fit adult hands. A flat
    // plate rests on both palms, while thumbs brace the taller vessels.
    const rim = seat ? .212 : .196
    const gripHeight = milk ? .095 : mixing ? .066 : .021
    const reach = mixing ? rim : .21
    right.position.set(milk ? (seat ? .17 : .182) : reach,gripHeight,0)
    support.position.set(milk ? (seat ? -.156 : -.139) : -reach,gripHeight,0)
    if (mixing) right.rotation.set(-.12,.10,-.50,'YXZ')
    else right.rotation.set(-.51,.72,-1.03,'YXZ')
    const cycle = turn*(t-.17)*3.2
    const stir = Math.max(0,ease(t,.14,.26)-ease(t,.76,.88))
    const flip = ease(t,.38,.68)
    const arc = Math.sin(flip*Math.PI)
    const scoop = Math.sin(Math.PI*ease(t,.24,.79))
    const rolling = id==='eggRoll' && !ready
    const fold = ease(t,.2,.76)
    const thickness = .24+.76*fold
    const rise = flipping ? .046*arc : .041*scoop
    const fishHeight = id==='searedFish' ? .052-.023*flip : .037
    const bottom = flipping ? fishHeight : rolling ? .05*thickness : id==='eggRoll' ? .008 : .016
    const level = mixing ? (milk && ready ? .179 : .111) : bottom + (ready ? .015 : .024 + rise)
    const eaten = eating ? ease(t,.56,.71) : 0
    serving.position.copy(dish.position)
    serving.rotation.x = dish.rotation.x
    // Keep the contents concentric with an inclined cup or bowl.
    serving.translateY(level-(liquid ? (milk ? .11 : .045) : level-.015)*eaten)
    if (!ready && !mixing) {
      serving.position.x -= .019
      if (rolling) serving.position.z += .071*(fold-.5)
      if (flipping) serving.position.y += .115*arc
    }
    serving.visible = !eating || t < .71
    serving.scale.setScalar((1-eaten*(liquid ? .19 : 1))*(milk && ready ? .625 : 1))
    omelette.visible = rolling
    omelette.scale.y = thickness
    roll.rotation.x = Math.PI*fold
    roll.material.color.setScalar(.82+.18*fold)
    salad.visible = id === 'salad'
    egg.visible = id === 'friedEgg'
    fish.visible = id === 'grilledFish'
    soup.visible = pieces.visible = id === 'vegetableSoup'
    for (const [key,mesh] of recipes) mesh.visible = key === id && !rolling
    const special = recipes.get(id)
    if (special) {
      special.rotation.y = mixing && !ready ? -cycle*.72 : 0
      special.rotation.x = !ready && flipping ? Math.PI*(1-flip) : 0
      special.position.y = !ready && id==='fruitSalad' ? stir*.024*Math.abs(Math.sin(cycle)) : 0
      if (!mixing) special.material.color.setScalar(ready ? 1 : .68+.32*ease(t,.21,.71))
    }
    pieces.rotation.y = salad.rotation.y = ready ? 0 : -cycle*.72
    salad.position.y = ready ? 0 : stir*.021*Math.abs(Math.sin(cycle))
    fish.rotation.x = ready ? 0 : Math.PI*(1-flip)
    sear.visible = ready || flip > .5
    fillet.material.color.setScalar(ready ? 1 : .62+.38*ease(t,.21,.71))
    white.material.color.setRGB(1,.76+.24*ease(t,.14,.7),.58+.42*ease(t,.14,.7))
    egg.scale.setScalar(ready ? 1 : .64+.36*ease(t,.15,.5))
    utensil.visible = !ready && t < .96
    spoon.visible = mixing
    blade.visible = !mixing
    const off = 1-(ease(t,.06,.21)-ease(t,.78,.92))
    if (mixing) utensil.position.set(.082*stir*Math.sin(cycle)+off*.22,
      serving.position.y-.016+off*.136,.082*stir*Math.cos(cycle))
    else utensil.position.set(.191+.011*scoop,base+.015+rise,serving.position.z)
    shaft.position.y = mixing ? 0 : .028
    shaft.rotation.set(mixing ? .32 : .49,0,mixing ? -.54 : -.35,'YXZ')
    for (let i=0;i<steam.length;i++) {
      const cloud = steam[i]!
      cloud.visible = !cold && serving.visible && (ready || t>.23)
      if (!cloud.visible) continue
      const u = calmFire ? .5 : (elapsed*.93+i/4)%1
      cloud.position.set(serving.position.x+(i-1.5)*.057+.019*Math.sin(u*5),serving.position.y+.045+u*.201,serving.position.z-.035)
      cloud.material.opacity = .27*Math.sin(u*Math.PI)*(ready ? .7 : ease(t,.2,.43))
    }
    if (previous !== current) { beat = -1; previous = current }
    const pulse = done ? 20 : eating ? (t < .6 ? 0 : 1) : Math.min(9,Math.floor(t*10))
    if (beat !== pulse) {
      beat = pulse
      if (done || pulse === 1 && !eating) audio.play('china')
      else if (eating && pulse === 1) audio.play('sip')
      else if (!eating && pulse >= 2 && pulse <= 8)
        audio.play(cold ? 'toss' : liquid ? 'simmer' : flipping && pulse === 6 ? 'turn' : 'sizzle')
    }
    if (ready) return { anchor:right, support, weight:take }
    return { anchor:grip, shaft:true, weight:ease(t,0,.06)*(1-ease(t,.92,.96)) }
  }
  return { group, update }
}
