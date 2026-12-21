import { BoxGeometry, CylinderGeometry, Group, LatheGeometry, TorusGeometry, Vector2, Vector3, type Camera } from 'three'
import type { FarmAudio } from '../audio/farm'
import type { Serving } from '../farm/cooking'
import { bodies, land } from '../world/layout'
import { joint, Parts } from './parts'

const ease = (t: number, a: number, b: number) => {
  const u = Math.max(0, Math.min(1, (t-a)/(b-a)))
  return u*u*(3-2*u)
}
const ivory = '#fff2cd', jade = '#417c73', iron = '#40393a', copper = '#c77d40'
const turn = Math.PI * 2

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
  const support = joint(plate,-.185,.04,0)
  const right = joint(plate,.185,.04,0)

  const serving = joint(scene)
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
  p.oval('#ffa821',0,.014,0,.064,.038,.062)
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

  const utensil = joint(scene)
  const shaft = joint(utensil)
  p.add(new CylinderGeometry(.016,.012,.31,12),'#995527',0,.18,0,1,1,1)
  p.add(new CylinderGeometry(.017,.017,.025,12),copper,0,.283,0,1,1,1)
  p.finish(shaft)
  const grip = joint(shaft,0,.257,0)
  p.oval('#a86131',0,.006,0,.04,.052,.012)
  const spoon = p.finish(utensil)
  p.add(new BoxGeometry(),'#979997',-.084,.004,0,.18,.008,.082)
  p.add(new BoxGeometry(),'#979997',0,.026,0,.019,.047,.021)
  const blade = p.finish(utensil)
  const steam = [0,1,2,3].map(i => {
    for (let j=0;j<7;j++)
      p.oval('#fff9ea',.013*Math.sin(i+j*.85),j*.018,0,.009+j*.0018,.019,.009)
    const m = p.finish(scene)
    m.material.transparent = true
    m.material.depthWrite = false
    return m
  })
  const focus = new Vector3(group.position.x+.64,land.level+table.h+.77,group.position.z)
  let previous: Serving | undefined
  let beat = -1
  function update(current: Serving | undefined, camera: Camera, steady: boolean, audio: FarmAudio, calmFire=steady) {
    scene.visible = !!current
    if (!current) {
      previous = undefined
      return
    }
    const {order, phase, elapsed, duration} = current
    const t = phase === 'active' ? elapsed/duration : 1
    const done = phase === 'served'
    const eating = order.kind === 'enjoy'
    const cold = order.id === 'salad', liquid = order.id === 'vegetableSoup'
    const mixing = cold || liquid
    const flipping = order.id === 'grilledFish'
    const enter = current.fromDish ? 1 : ease(t,0,.17)
    const leave = done ? ease(elapsed,2.28,2.8) : 0
    const weight = steady ? (leave === 1 ? 0 : 1) : enter*(1-leave)
    // Move the eye only. The original pose and occlusion test remain authoritative.
    camera.position.lerp(focus,weight)
    const yaw = Math.PI/2-camera.rotation.y
    camera.rotation.y += weight*Math.atan2(Math.sin(yaw),Math.cos(yaw))
    camera.rotation.x += weight*(-.69-camera.rotation.x)

    const ready = eating || done
    // Position both palms at the rim before the dish leaves the board.
    const take = eating ? (current.fromDish ? 1 : ease(t,0,.17))-ease(t,.9,1)
      : done ? ease(elapsed,0,.16)*(1-ease(elapsed,2.58,2.8)) : 0
    const lift = eating ? (current.fromDish ? 1 : ease(t,.17,.48))-ease(t,.65,.9)
      : done ? ease(elapsed,.16,.51)*(1-ease(elapsed,2.28,2.58)) : 0
    const taste = eating ? ease(t,.14,.58)-ease(t,.66,.88) : 0
    const hot = !cold && !ready
    const heat = ease(t,.13,.23)-ease(t,.8,.94)
    fire.visible = hot && heat > 0
    fire.scale.y = heat*(calmFire ? 1 : 1+.09*Math.sin(elapsed*26))
    vessel.visible = !ready || mixing
    pan.visible = !mixing
    pot.visible = mixing
    plate.visible = ready && !mixing
    const dish = mixing ? vessel : plate
    const base = .168+.12*(1-enter)
    plate.position.set(0,base+.194*lift+.104*taste,.19*lift+.132*taste)
    vessel.position.copy(plate.position)
    dish.rotation.x = taste*.18
    if (right.parent !== dish) dish.add(right,support)
    right.position.set(mixing ? .24 : .212,mixing ? .096 : .036,0)
    support.position.set(-right.position.x,right.position.y,0)
    const cycle = turn*(t-.17)*3.2
    const stir = Math.max(0,ease(t,.14,.26)-ease(t,.76,.88))
    const flip = ease(t,.38,.68)
    const arc = Math.sin(flip*Math.PI)
    const scoop = Math.sin(Math.PI*ease(t,.24,.79))
    const level = mixing ? .111 : flipping ? .054 : .036
    serving.position.copy(dish.position)
    serving.position.y += level+(ready || mixing ? 0 : flipping ? .15*arc : .041*scoop)
    serving.rotation.x = dish.rotation.x
    serving.visible = !eating || t < .65
    serving.scale.setScalar(eating ? 1-ease(t,.5,.65) : 1)
    salad.visible = cold
    egg.visible = order.id === 'friedEgg'
    fish.visible = flipping
    soup.visible = pieces.visible = liquid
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
    const shift = mixing ? .082*stir*Math.sin(cycle) : .227-.066*scoop
    const depth = mixing ? .016 : flipping ? .037+.05*arc : .015
    utensil.position.set(shift+off*.22,serving.position.y-depth+off*.136,
      mixing ? .082*stir*Math.cos(cycle) : 0)
    shaft.rotation.set(mixing ? .32 : .49,0,mixing ? -.54 : -.35,'YXZ')
    for (let i=0;i<steam.length;i++) {
      const cloud = steam[i]!
      cloud.visible = !cold && serving.visible && (ready || t>.23)
      if (!cloud.visible) continue
      const u = calmFire ? .5 : (elapsed*.93+i/4)%1
      cloud.position.set((i-1.5)*.057+.019*Math.sin(u*5),serving.position.y+.045+u*.201,serving.position.z-.035)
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
