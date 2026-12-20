import {
  Color,
  CylinderGeometry,
  Group,
  MathUtils,
  MeshBasicMaterial,
  RingGeometry,
  Mesh,
  SphereGeometry,
} from 'three'
import { Coat } from './animalCoat'
import { legs, lowerHead, pulse } from './animalMotion'
import { progress } from '../animals/gesture'
import { Parts, joint } from './parts'
import { species, type Resident } from '../animals/config'
import type { Agent } from '../animals/ai'
import type { FarmAudio } from '../audio/farm'
import type { Response } from './response'

type Animate = (a: Agent, time: number, dt: number, sound: FarmAudio, volume: number, pan: number) => void
const tau = 2 * Math.PI
const sides = [-1, 1]
const dark = '#30221e'

function eyes(p: Parts, head: Group, width: number, y: number, z: number, r: number) {
  const g = joint(head, 0, y, z)
  for (const s of sides) {
    p.oval('#4b2b1b', s * width, 0, 0, r * 0.63, r, r)
    p.oval('#150e0c', s * (width + 0.005), 0, r * 0.22, r * 0.6, r * 0.76, r * 0.82)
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
  const p = new Parts()
  const cream = r.slot === 1 ? '#fff4d9' : '#cec3ab',
    cap = ['#235847', '#fff7e0', '#694332'][r.slot]!
  p.oval(cream, 0, 0, 0, 0.174, 0.157, 0.319, 0.13, 0, 0, 24)
  p.oval(r.slot === 1 ? cream : '#87412b', 0, 0.012, 0.148, 0.156, 0.157, 0.183, 0, 0, 0, 20)
  p.oval(cap, 0, 0.072, -0.275, 0.103, 0.056, 0.168, 0.32)
  for (const s of sides) {
    p.oval(cream, s * 0.142, 0.032, -0.061, 0.054, 0.109, 0.22, 0.15)
    for (let i = 0; i < 10; i++)
      p.oval(
        i < 3 ? '#325986' : i === 3 ? '#fff6e0' : r.slot === 1 ? '#edd3af' : '#8d806a',
        s * 0.179,
        i * 0.014 - 0.033,
        -0.093 - i * 0.006,
        0.021,
        0.022,
        0.144,
        0.26,
      )
  }
  p.finish(torso)
  p.oval(cap, 0, 0.117, 0.044, 0.071, 0.162, 0.077, 0.3, 0, 0, 18)
  p.oval('#fff9df', 0, 0.093, 0.04, 0.074, 0.023, 0.08, 0.33)
  p.finish(neck)
  p.oval(cap, 0, 0, 0, 0.094, 0.102, 0.113, 0, 0, 0, 20)
  p.oval('#f6ab29', 0, -0.03, 0.14, 0.062, 0.023, 0.09, 0.12, 0, 0, 18)
  p.oval('#be6012', 0, -0.046, 0.147, 0.056, 0.014, 0.079, 0.12)
  for (const s of sides) p.oval(dark, s * 0.022, -0.008, 0.129, 0.005, 0.003, 0.009)
  p.finish(head)
  const gaze = eyes(p, head, 0.087, 0.014, 0.036, 0.016)
  const feet = sides.map((s) => {
    const g = joint(root, s * 0.077, 0.017, 0)
    p.oval('#d36a1e', 0, 0.078, 0, 0.018, 0.097, 0.016)
    p.oval('#ed8d20', 0, 0, 0.05, 0.065, 0.016, 0.077)
    for (const j of [-1, 0, 1]) p.oval('#f59520', j * 0.028, 0.009, 0.061, 0.012, 0.011, 0.079, 0, j * 0.44)
    p.finish(g)
    return g
  })
  const ripple = new Mesh(
    new RingGeometry(0.29, 0.305, 48),
    new MeshBasicMaterial({ color: '#ddfff5', transparent: true, depthWrite: false }),
  )
  ripple.rotation.x = -Math.PI / 2
  ripple.position.y = 0.056
  root.add(ripple)
  let down = 0,
    dip = 0,
    walk = 0,
    tuck = 0,
    lastBite = -1,
    next = r.slot * 1.6
  return (a, time, dt, sound, volume, pan) => {
    const t = time + r.slot * 1.7,
      phase = a.walked / species.duck.stride
    root.position.set(a.x, 0, a.z)
    root.rotation.y = a.yaw
    const puddle = ((a.x - 36) / 2.2) ** 2 + ((a.z - 5.25) / 1.41) ** 2 < 1
    const wave = (t % 1.3) / 1.3
    ripple.visible = puddle && Math.hypot((a.x - 36) / 2.2, (a.z - 5.25) / 1.41) < 0.67
    ripple.material.opacity = (1 - wave) * 0.58
    ripple.scale.setScalar(1 + 0.7 * wave)
    walk = MathUtils.damp(walk, +!!a.speed, 12, dt)
    down = MathUtils.damp(down, +(puddle || a.mode === 'sleep' || a.mode === 'rest'), 5, dt)
    dip = MathUtils.damp(
      dip,
      a.mode === 'dabble' || a.mode === 'forage' ? 1.64 : a.mode === 'eat' || a.mode === 'drink' ? 0.96 : 0,
      6,
      dt,
    )
    tuck = MathUtils.damp(tuck, +(a.mode === 'sleep'), 4, dt)
    const pet = response.lean
    const beat = Math.sin(phase * tau) * walk
    torso.position.y = 0.278 - 0.105 * down + 0.013 * beat * beat + 0.006 * Math.sin(t * 4)
    torso.rotation.z = beat * 0.158 + pet * 0.079 * Math.sin(t * 7)
    torso.rotation.x = dip * 0.22
    const nibble = t * 6
    neck.rotation.x = dip * (0.79 + 0.27 * Math.sin(nibble)) + beat * 0.117 + pet * 0.22 - response.lift
    neck.rotation.y = tuck * 2.55 + (1-tuck)*(.16 * Math.sin(t * 2) + response.yaw)
    head.rotation.x = dip * 0.18 - beat * 0.141
    head.rotation.z = pet * 0.44 + response.look*.17
    gaze.scale.y = Math.max(.04, 1 - Math.max(response.closed, Math.sin(t * 1.3) ** 120))
    feet.forEach((g, j) => {
      const u = (phase + j * 0.5) % 1
      g.position.z = (u < 0.5 ? 0.25 - u : u - 0.75) * species.duck.stride * walk
      g.position.y = 0.017 + Math.max(0, -Math.sin(u * tau)) * 0.061 * walk
    })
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
  if (r.species==='cow') return dairy(group,r,shadow,response)
  const cow = r.species === 'cow',
    wool = r.species === 'sheep',
    goat = r.species === 'goat'
  const p = new Parts(),
    root = joint(group)
  shadow.scale.set(2.05, 2.1, 1)
  shadow.position.y = 0.034
  root.add(shadow)
  root.scale.setScalar(cow ? 1.49 : wool ? 0.95 : 1)
  const torso = joint(root)
  const coat = cow ? '#fff2dc' : wool ? '#eadbc2' : ['#c8884b', '#eee1c8', '#77523e'][r.slot]!
  const shade = cow
    ? ['#392f29', '#924528', '#54413a'][r.slot]!
    : wool
      ? r.slot
        ? '#bba081'
        : '#514039'
      : '#553625'
  const belly = wool ? 0.3 : cow ? 0.287 : 0.223
  const back = new SphereGeometry(1, 48, 26)
  p.add(back, coat, 0, 0, -0.041, belly, belly, 0.48, 0, 0, 0)
  if (cow) {
    const pos = back.attributes.position!,
      c = back.attributes.color!
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i)
      if (
        Math.sin(15 * z + r.slot + 2 * x) + Math.cos(13 * y + 4 * x) + 0.38 * Math.sin(34 * z - 21 * y) >
        0.37
      )
        c.setXYZ(i, 0.052 + r.slot * 0.041, 0.028, 0.021)
    }
    p.oval('#e8ac91', 0, -0.226, -0.251, 0.14, 0.103, 0.145)
  }
  if (wool) {
    for (let i = 0; i < 220; i++) {
      const a = i * 2.39996,
        y = i / 110 - 1,
        v = Math.sqrt(1 - y * y)
      p.oval(
        i % 5 ? '#f5e8ce' : '#e2cfb3',
        Math.sin(a) * v * 0.276,
        y * 0.26,
        -0.04 + Math.cos(a) * v * 0.477,
        0.071,
        0.081,
        0.088,
        0,
        0,
        0,
        7,
      )
    }
  }
  for (const s of sides) {
    p.oval(coat, 0, 0.014, 0.271 * s, belly * 0.91, belly * 0.93, 0.226, 0, 0, 0, 20)
    if (!wool) p.oval(shade, s * belly * 0.49, 0.036, -0.303, belly * 0.46, 0.182, 0.158)
  }
  p.finish(torso)
  const tail = joint(torso, 0, 0.131, -0.455)
  p.oval(coat, 0, cow ? -0.18 : 0.039, -0.079, 0.036, cow ? 0.211 : 0.091, 0.039, cow ? 0.24 : -0.95)
  if (cow) p.oval(shade, 0, -0.385, -0.132, 0.048, 0.11, 0.043, 0.17)
  p.finish(tail)
  const neck = joint(torso, 0, 0.052, 0.273)
  p.oval(coat, 0, 0.121, 0.094, 0.149, 0.282, 0.171, 0.62, 0, 0, 22)
  p.oval(wool ? '#c39440' : '#995632', 0, 0.188, 0.137, 0.158, 0.035, 0.182, 0.62, 0, 0, 20)
  p.finish(neck)
  const head = joint(neck, 0, 0.26, 0.205)
  response.head = head
  response.torso = torso
  p.oval(shade, 0, 0, 0.022, 0.156, 0.159, 0.176, 0, 0, 0, 24)
  p.oval(wool ? shade : coat, 0, -0.06, 0.116, 0.123, 0.128, 0.156, 0.49, 0, 0, 18)
  p.oval(cow ? '#d99481' : dark, 0, -0.116, 0.228, cow ? 0.133 : 0.089, 0.078, 0.072, 0.19, 0, 0, 22)
  if (goat) {
    for (let j = -3; j <= 3; j++)
      p.oval('#f5e4c6', j * 0.01, -0.226, 0.167, 0.016, 0.1 - Math.abs(j) * 0.013, 0.019, 0.23)
  }
  if (wool)
    for (let j = -3; j <= 3; j++) p.oval(coat, j * 0.039, 0.122 - 0.004 * j * j, 0.068, 0.069, 0.078, 0.085)
  for (const s of sides) {
    p.oval(dark, s * 0.052, -0.109, 0.285, 0.019, 0.013, 0.012)
    p.oval(shade, s * 0.19, 0.054, -0.016, 0.127, 0.058, 0.047, 0, 0, s * (wool ? -0.31 : 0.28))
    p.oval('#d69780', s * 0.207, 0.055, 0.018, 0.081, 0.035, 0.018, 0, 0, s * (wool ? -0.31 : 0.28))
    if (!wool) {
      p.add(
        new CylinderGeometry(0.007, 0.042, 1, 12),
        '#ddc298',
        s * 0.123,
        0.159,
        -0.066,
        1,
        goat ? 0.263 : 0.131,
        1,
        goat ? -0.54 : -0.13,
        0,
        -s * (cow ? 0.75 : 0.27),
      )
    }
  }
  p.finish(head)
  const gaze = eyes(p, head, 0.115, 0.027, 0.135, 0.029)
  const jaw = joint(head, 0, -0.154, 0.147)
  p.oval(wool ? shade : coat, 0, 0, 0, 0.091, 0.042, 0.098)
  p.finish(jaw)
  const legs = sides.flatMap((s) =>
    sides.map((end) => {
      const leg = joint(root, s * 0.139, 0.478, end * 0.291)
      p.oval(end < 0 ? shade : coat, 0, -0.074, 0, 0.088, 0.183, 0.103, end * 0.06, 0, 0, 16)
      p.add(new CylinderGeometry(0.052, 0.034, 1, 12), coat, 0, -0.295, 0, 1, 0.294, 1)
      p.oval(dark, 0, -0.438, 0.013, 0.051, 0.043, 0.065)
      p.finish(leg)
      return leg
    }),
  )
  let down = 0,
    walk = 0,
    feeding = 0,
    calm = 0,
    turn = 0,
    pivot = 0,
    lastBite = -1,
    graze = 0,
    next = r.slot * 2
  return (a, time, dt, sound, volume, pan) => {
    const t = time + 2.15 * r.slot,
      phase = a.walked / species[r.species].stride
    const sleep = a.mode === 'sleep',
      chew = a.mode === 'chew'
    const damp = (v: number, on: boolean, k = 6) => MathUtils.damp(v, +on, k, dt)
    walk = damp(walk, a.speed > 0, 14)
    feeding = damp(feeding, a.mode === 'eat' || a.mode === 'drink')
    graze = damp(graze, a.mode === 'graze' || a.mode === 'browse')
    calm = damp(calm, a.mode === 'collect', 4)
    const pet = response.lean
    const turning = a.facing-a.yaw
    const angle = Math.atan2(Math.sin(turning),Math.cos(turning))
    const stepping = (a.mode === 'collect' || a.mode === 'pet' || a.mode === 'look') && Math.abs(angle) > .04
    turn = damp(turn,stepping,14)
    if (stepping) pivot += dt*13
    down = damp(down, sleep || a.mode === 'rest', 3)
    root.position.set(a.x, 0, a.z)
    root.rotation.y = a.yaw
    const beat = Math.sin(phase * tau)
    torso.position.y = 0.583 + 0.007 * Math.sin(t * 2.8) + 0.022 * beat * beat * walk - down * (0.57 - belly)
    torso.rotation.z = 0.027 * beat * walk + pet * (wool ? .064 : .029)
    tail.rotation.z = (cow ? 0.41 : 0.24) * Math.sin(t * (cow ? 2.6 : 8)) * (1 - down)
    neck.rotation.x =
      0.031 * Math.sin(t * 3.4) +
      feeding * (1.22 + 0.09 * Math.sin(t * 6)) +
      graze * (goat ? 0.87 + 0.89 * Math.sin(t * 2.2) : 1.82 + 0.05 * Math.sin(t * 5)) +
      down * 0.8 -
      pet * (goat ? .18 : wool ? -.12 : -.21) - response.lift + calm*.12
    neck.rotation.y = down * 1.56 + 0.18 * Math.sin(t * 1.36) * (1 - walk) + response.yaw
    head.rotation.x = 0.111 * walk * beat - graze * 0.46 - feeding * 0.2 + 0.04 * Math.sin(t * 4) -
      pet * (goat ? .16 : .05)
    head.rotation.z = pet * (cow ? .15 : wool ? .29 : .38) + (goat ? 0.12 : 0.044) * Math.sin(t * 2)
    const bite = t * (cow ? 5 : wool ? 7 : 9)
    jaw.rotation.x = (chew ? 1 : graze + feeding + calm*.5) * 0.16 * Math.sin(bite)
    jaw.position.x = (chew ? 1 : cow ? calm : 0) * .018 * Math.cos(t * 5)
    gaze.scale.y = Math.max(.035, 1 - Math.max(response.closed, .9 * Math.sin(t * 1.23) ** 160))
    legs.forEach((leg, i) => {
      const u = (phase + [0, 0.41, 0.5, 0.91][i]!) % 1
      const lift = Math.max(0, -Math.sin(u * tau)) * walk +
        Math.max(0, Math.sin(pivot+i*Math.PI/2))*turn*.69
      leg.rotation.x = (u < 0.5 ? u - 0.25 : 0.75 - u) * 1.22 * walk
      leg.scale.y = 1 - down * 0.89 - lift * 0.138
      leg.position.y = 0.478 * (1 - down * 0.89) - 0.008 * walk
    })
    const cycle = Math.floor(bite/tau)
    if (volume && feeding > .8 && (a.mode === 'drink' || a.mode === 'eat') && Math.sin(bite) > .85 && cycle !== lastBite) {
      sound.hen(a.mode === 'drink' ? 'sip' : 'peck', volume*.45, pan, r.slot)
      lastBite = cycle
    }
    if (volume && time >= next && !sleep && feeding < .1 && a.mode !== 'pet' && a.mode !== 'collect') {
      sound.voice(r.species, volume, pan)
      next = time + 8 + 3.24 * r.slot + (cow ? 5 : 0)
    }
  }
}
function dairy(group: Group, r: Resident, shadow: Group, response: Response): Animate {
  const p=new Coat(), root=joint(group), torso=joint(root)
  const coat='#f6e7cd', shade=['#40302b','#934728','#5b4033'][r.slot]!
  const patch=new Color(shade)
  root.add(shadow)
  root.scale.setScalar(1.49)
  shadow.scale.set(1.64,1.82,1)
  shadow.position.y=.028
  const hide=joint(torso)
  p.sweep(coat,[[-.547,.062,0,0],[-.511,.036,.153,.165],[-.404,.014,.228,.24],
    [-.287,.008,.247,.257],[-.115,-.027,.266,.282],[.06,-.023,.263,.266],
    [.214,.012,.235,.254],[.341,.029,.211,.245],[.437,.046,.136,.158],
    [.468,.066,0,0]],false,44,5,(c,x,y,z)=>{
      // Broad asymmetric islands with softer, irregular edges on the flank.
      const spot=Math.sin(11*z+2*y+3*x+r.slot*2.4)+.73*Math.sin(12*y-6*x+4*z)+
        .25*Math.cos(25*z-17*y+13*x)+.14*Math.cos(46*y+32*z)
      c.lerp(patch,MathUtils.smoothstep(spot,-.35,.17)).multiplyScalar(.94+.05*Math.cos(61*z+23*y))
      return 1
    })
  p.finish(hide)
  p.roughness=.61
  p.oval('#daa389',0,-.222,-.214,.151,.101,.153,.14,0,0,16)
  for(const side of sides) for(const z of [-.265,-.171])
    p.oval('#bf826e',side*.087,-.308,z,.019,.054,.019,.14,0,side*.13)
  p.finish(torso)
  const tail=joint(torso,0,.169,-.463)
  p.roughness=.87
  p.sweep(coat,[[-.48,-.138,0,0],[-.418,-.128,.018,.016],[-.135,-.098,.021,.024],
    [-.012,-.042,.032,.046],[.043,0,0,0]],true,12)
  p.oval(shade,0,-.466,-.145,.039,.102,.036,.19)
  p.finish(tail)
  const neck=joint(torso,0,.037,.282)
  p.sweep(coat,[[-.164,-.033,0,0],[-.06,.026,.185,.194],[.038,.066,.192,.189],
    [.139,.128,.152,.172],[.226,.207,.121,.135],[.309,.241,.083,.092],[.337,.252,0,0]],
    true,24,3,(c,_x,_y,_z,t)=>{c.lerp(patch,progress((t-.27)*2.1));return 1})
  p.oval('#905332',0,.157,.141,.16,.028,.169,.63,0,0,20)
  p.finish(neck)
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
  p.roughness=.44
  p.oval('#cc8d7a',0,-.114,.234,.121,.069,.069,.17,0,0,20)
  for(const s of sides){
    p.oval('#562f29',s*.062,-.101,.289,.023,.014,.009,-.15,s*.32,s*.31)
    p.roughness=.62
    p.add(new CylinderGeometry(.009,.036,1,10),'#d7bc92',s*.112,.143,-.04,1,.129,1,-.18,0,-s*.8)
  }
  p.finish(head)
  const ears=sides.map(s=>{
    const ear=joint(head,s*.106,.075,-.039)
    p.roughness=.86
    p.oval(shade,s*.077,0,0,.107,.05,.036)
    p.detail=1
    p.oval('#bd806f',s*.087,0,.019,.078,.033,.02)
    p.detail=0
    p.finish(ear)
    return ear
  })
  p.roughness=.25
  const gaze=eyes(p,head,.13,.026,.082,.025)
  const jaw=joint(head,0,-.149,.129)
  p.roughness=.79
  p.oval('#d4bc9e',0,-.016,.035,.092,.036,.113,.046)
  p.finish(jaw)
  const gait=legs(p,root,r.species,coat,shade)
  let down=0, feed=0, graze=0, chew=0, next=r.slot*2, lastBite=-1
  return (a,time,dt,sound,volume,pan)=>{
    const k=a.mode, t=time+2.157*r.slot+1.51
    const eating=k==='eat'||k==='drink'
    const pet=response.lean, extra=response.extra
    down=MathUtils.damp(down,+(k==='sleep'||k==='rest'),3,dt)
    feed=MathUtils.damp(feed,+(eating && Math.cos(a.yaw-a.facing)>.97),5,dt)
    graze=MathUtils.damp(graze,+(k==='graze'),4,dt)
    chew=MathUtils.damp(chew,+(k==='chew'||eating||k==='graze'),5,dt)
    gait.step(a,dt,down,.542-.343*down)
    const beat=gait.beat, breath=Math.sin(t*2.43)*extra
    torso.position.y=.585-.26*down+.013*beat*beat+.003*breath
    torso.rotation.z=.026*beat+pet*.029+.014*Math.sin(t*.77)*extra
    torso.rotation.x=.021*Math.cos(gait.phase*tau)*gait.walk
    hide.scale.set(1+breath*.014,1+breath*.009,1)
    tail.rotation.z=(.11*Math.sin(t*1.62)+.78*pulse(t,5.8+r.slot,1.21)*Math.sin(t*9))*(1-down)*extra
    tail.rotation.x=.77*down
    neck.rotation.set(.08+down*.74+pet*.23-response.lift+.041*beat,
      down*1.78+.082*Math.sin(t*1.32)*extra+response.yaw,0,'YXZ')
    head.rotation.x=.09-.074*beat+.025*breath-pet*.06
    head.rotation.z=pet*.16+.041*Math.sin(t*1.6)*extra
    const bite=t*5, pause=pulse(t,3.52,.93)
    lowerHead(neck,head,.012+.023*(1-Math.sin(bite)),.88,-.154,.269,graze)
    lowerHead(neck,head,response.surface+.013*(1-Math.sin(bite))+.094*pause,.76,-.171,.269,feed)
    jaw.rotation.x=chew*.117*(1-Math.sin(bite))*(1-pause)
    jaw.position.x=chew*.014*Math.cos(bite)
    gaze.scale.y=Math.max(.035,1-Math.max(response.closed,pulse(t,4.25+r.slot*.35,.22)))
    for(let i=0;i<2;i++) ears[i]!.rotation.z=(2*i-1)*(.09-down*.36+response.look*.26+
      extra*(.29*pulse(t+i*2.4,5.2+r.slot,.37)+.05*Math.sin(t*2.43+i)))
    const cycle=Math.floor(bite/tau)
    if(volume && eating && feed>.8 && Math.sin(bite)>.85 && cycle!==lastBite){
      sound.hen(k==='drink'?'sip':'peck',volume*.45,pan,r.slot)
      lastBite=cycle
    }
    if(volume && time>=next && k!=='sleep' && feed<.1 && k!=='pet' && k!=='collect'){
      sound.voice(r.species,volume,pan)
      next=time+13+3.24*r.slot
    }
  }
}
