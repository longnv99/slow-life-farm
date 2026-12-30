import { generator } from '../world/layout'
import { chimney, entry } from '../world/cabin'
import { facade, shell } from './shell'
import { awning, barnRoof, gable } from '../world/shelter'
import { landing, pond, treads } from '../world/ground'
import { paddocks, bodies, buildings, type Body } from '../world/layout'
import { Batch, type Maps } from './batch'
import { yard, regions, pens, species } from '../animals/config'

const trim = '#f3d6a0',
  beam = '#814929',
  dark = '#533b2e',
  iron = '#48524d',
  copper = '#cb8e52'

// Additions use put rather than board to preserve the scenery RNG stream.
function strap(b: Batch, x: number, y: number, z: number, width: number, depth: number) {
  b.put('box', iron, x,y,z,width+.012,.086,depth+.012)
  for (const s of [-1,1])
    b.put('pot', copper, x,y,z+s*(depth/2+.01),.031,.013,.031,Math.PI/2)
}

function windowFrame(b: Batch, x: number, z: number, y: number) {
  b.put('box', '#365054', x, y, z, 1.66, 1.29, 0.12)
  for (const s of [-1, 1]) {
    b.board(trim, x + s * 0.87, y, z, 0.11, 1.5, 0.2)
    b.board(trim, x, y + s * 0.7, z, 1.9, 0.12, 0.23)
    const sx = x + s*1.18
    for (const t of [-1,1]) {
      b.put('plank','#75927a',sx+t*.205,y,z-.091,.067,1.365,.055)
      b.put('box',iron,sx,y+t*.476,z-.125,.463,.063,.019)
      for (const u of [-1,1]) b.put('pot',copper,sx+u*.178,y+t*.476,z-.14,.025,.012,.025,Math.PI/2)
    }
    for (let i = 0; i < 4; i++) b.board('#557d69', x + s * 1.18, y - 0.51 + i * 0.34, z, 0.49, 0.34, 0.16)
  }
  b.board(trim, x, y, z, 0.055, 1.32, 0.16)
  b.board(trim, x, y, z, 1.68, 0.055, 0.17)
  b.put('plank',trim,x,y-.723,z-.103,1.98,.058,.274)
  for (const s of [-1,1]) b.put('plank',beam,x+s*.71,y-.886,z-.076,.095,.26,.098,.72)
  b.board(beam, x, y - 0.78, z, 2.04, 0.1, 0.38)
}

function roof(b: Batch, house: (typeof buildings)[number]) {
  const { x, z, w, d, h, roof, id } = house
  const slope = gable.slope,
    span = w / 2 + gable.eave
  const ridge = h + (w / 2) * slope
  const pitch = Math.atan(slope)
  const glass = id === 'glass'
  for (const s of [-1, 1]) {
    const a = -s * pitch,
      sx = x + (s * span) / 2,
      sy = ridge - (span * slope) / 2
    const width = span / Math.cos(pitch)
    b.put(glass ? 'pane' : 'box', roof, sx, sy, z, width, 0.13, d + 2 * gable.overhang, 0, 0, a)
    for (let i = 0; i <= Math.ceil(d + 1.46) * 2; i++) {
      const at = z - (d + 1.46) / 2 + (i * (d + 1.46)) / (Math.ceil(d + 1.46) * 2)
      b.put('box', glass ? '#42605a' : roof, sx, sy + 0.075, at, width, 0.065, 0.06, 0, 0, a, 0.69)
    }
    b.board(beam, x + s * span, ridge - span * slope - 0.05, z, 0.16, 0.26, d + 1.5)
    for (const end of [-1, 1]) {
      const face = z + end * (d / 2 + 0.77)
      b.put('plank',glass ? '#539481' : beam,sx,sy-.068,face+.08*end,width+.085,.069,.052,0,0,a)
      b.board(trim, sx, sy, face, width + 0.12, 0.22, 0.16, a)
      b.finishWood('rough',s,end)
      b.board(beam, x + (s * w) / 2, h / 2, z + (end * d) / 2, 0.27, h, 0.28)
      b.finishWood('smooth')
    }
  }
  for (const end of [-1, 1]) {
    const face = z + (end * d) / 2
    b.finishWood('rough',0,end)
    const steps = Math.ceil((ridge - h) / 0.16)
    const rise = (ridge-h)/steps
    for (let i = 0; i < steps; i++) {
      b.put(
        glass ? 'pane' : 'plank',
        house.color,
        x,
        h + (i+.5)*rise,
        face,
        w * (1 - i / steps),
        rise,
        glass ? .035 : .19,
      )
    }
    b.finishWood('smooth',0,end)
    b.board(beam, x, h, face, w, 0.23, 0.32)
    b.board(trim, x, (ridge + h) / 2, face, 0.14, ridge - h, 0.25)
    for (const s of [-1, 1])
      b.board(beam, x + s * w * 0.155, h + w * 0.067, face, 0.32 * w, 0.13, 0.3, s * 0.46)
  }
  b.put('box', '#4c4038', x, ridge + 0.06, z, 0.25, 0.18, d + 1.66)
}

function building(b: Batch, house: (typeof buildings)[number]) {
  const { x, z, w, d, h, id, color, door } = house
  const front = z - d / 2,
    glass = id === 'glass'
  if (id === 'cabin') shell(b, h)
  else {
    for (const wall of bodies.filter((item) => item.kind === 'wall' && item.id.startsWith(id + '-'))) {
      const { h, base = 0 } = wall
      const horizontal = wall.w > wall.d
      // On shared walls only the outward face gets weathered pine.
      b.finishWood(glass ? 'smooth' : 'rough',
        horizontal ? 0 : Math.sign(wall.x-x), horizontal ? Math.sign(wall.z-z) : 0)
      const count = glass ? 1 : Math.ceil(h / 0.24)
      for (let i = 0; i < count; i++)
        b.put(
          glass ? 'pane' : 'plank',
          glass ? '#b2e8e1' : color,
          wall.x,
          base + ((i + 0.5) * h) / count,
          wall.z,
          glass && !horizontal ? .032 : wall.w,
          h / count,
          glass && horizontal ? .032 : wall.d,
          0,
          0,
          0,
          0.84 + b.random() * 0.26,
        )
      if (!base) {
        b.put('plank',glass ? '#436158' : '#79472c',wall.x,.106,wall.z,
          horizontal ? wall.w : .225,.18,horizontal ? .225 : wall.d)
        if (glass) b.put('box','#89a594',wall.x,.223,wall.z,
          horizontal ? wall.w : .105,.051,horizontal ? .105 : wall.d)
      }
      const n = Math.ceil(Math.max(wall.w, wall.d) / 1.5)
      for (let i = 0; i <= n; i++)
        b.board(
          glass ? '#436158' : beam,
          wall.x + (horizontal ? wall.w * (i / n - 0.5) : 0),
          base + h / 2,
          wall.z + (horizontal ? 0 : wall.d * (i / n - 0.5)),
          0.25,
          h,
          .25,
        )
    }
    b.finishWood('smooth',0,-1)
    for (const s of [-1, 1]) {
      b.board(trim, x + (s * (door + 0.12)) / 2, h / 2, front, .16, h, .34)
      if (id !== 'store') {
        b.put('plank',beam,x+s*(door/2+.12),.168,front,.244,.324,.388)
        b.put('plank',trim,x+s*(door/2+.12),.342,front,.258,.04,.405)
      }
      if (!glass && id !== 'coop') windowFrame(b, x + (s * (w + door)) / 4, front - 0.19, 1.6)
    }
    const clearance = Math.min(2.58, h - 0.04)
    b.board(beam, x, (clearance + h) / 2, front, door + 0.3, h - clearance + 0.06, 0.24)
    if (id !== 'store') {
      b.put('plank',trim,x,clearance-.012,front-.103,door+.6,.142,.204)
      b.put('plank',beam,x,clearance+.084,front-.12,door+.7,.058,.23)
    }
  }
  b.finishWood('plain')
  if (!glass) {
    const count = Math.ceil(d / 0.32)
    for (let i = 0; i < count; i++)
      b.board('#b98459', x, -0.045, z - d / 2 + ((i + 0.5) * d) / count, w, 0.12, d / count)
  }
  const name = { cabin: 'Nhà gỗ', store: 'Nhà kho', coop: 'Chuồng gà', glass: 'Nhà kính' }[id]!
  if (id !== 'cabin')
    b.signs.push({ text:name, x, y:h+.22, z:front-.18, w:2.1, h:.525, d:.12 })
  b.finishWood('smooth')
  roof(b, house)
  if (id === 'cabin') {
    b.finishWood('smooth')
    facade(b,h)
    b.finishWood('plain')
    verandah(b)
    for (let i=0;i<16;i++) {
      const cut=1.45*((i*3)%5-2)
      for (const side of [-1,1]) {
        const span=5.1-side*cut
        b.board(i%3 ? '#bb7d48' : '#b3774d',cut+side*span/2,-.056,-1.875+i*.25,span-.005,.12,.246)
      }
    }
    // Narrow runner, clear of the moving leaf and the tea tray.
    b.put('plank','#ac8252',entry.x,.011,1.314,1.59,.014,.779)
    b.put('plank',dark,0,-.073,-1.996,10.18,.145,.059)
    b.finishWood('smooth')
    b.put('box', '#365354', awning.x, awning.height, awning.z, awning.width, 0.16, awning.depth, awning.pitch)
    // Keep the high edge at the wall. The wood lining masks the underside of the metal skin.
    b.put('plank','#daab73',0,awning.height-.088,awning.z,10.48,.034,4.67,awning.pitch)
    for (let i=-5;i<=5;i++) b.put('plank',beam,i*.988,awning.height-.167,awning.z,.092,.14,4.64,awning.pitch)
    b.put('plank','#b5713d',0,3.191,-2.22,10.48,.177,.142)
    b.put('plank','#d29a61',0,3.11,-2.236,10.52,.052,.165)
    b.put('plank',dark,0,3.255,-2.291,10.56,.065,.074)
    // Projecting rafter tails, drip lip and folded metal seams.
    for (let i=-5;i<=5;i++) {
      const x=i*.988
      b.put('plank',dark,x,3.053,-2.093,.14,.135,.53,awning.pitch)
      b.put('plank','#ab6d39',x,3.031,-2.359,.154,.129,.059,awning.pitch)
      b.put('box','#414848',x,awning.height+.094,awning.z,.031,.044,4.694,awning.pitch)
    }
    for(let i=-17;i<=17;i++)
      b.put('box',i%3 ? '#444949' : '#55565a',i*.302,3.305,-2.163,.296,.055,.36,awning.pitch)
    for (const s of [-1,1])
      b.put('plank',beam,4.446*s,2.731,-1.45,.98,.156,.17,0,0,.79*s)
    b.board(beam, 0, 3.048, -1.45, 10.19, .196, .225)
    for (const s of [-1, 1]) b.board('#975932', 2.48 * s, 2.757, -1.45, 1.04, 0.15, 0.16, 0.74 * s)
  }
  b.finishWood('plain')
}

function fence(b: Batch, body: Body) {
  const { x, z, w, d, h } = body
  const porch = body.id.startsWith('porch-')
  const entrance = /^(yardEntry|pondFront)/.test(body.id)
  const front = w > d, length = Math.max(w,d), width = Math.min(w,d)
  // Rebate the widest stock so ironwork fits within the old 20 cm envelope.
  const stock = Math.min(.188,width)
  const count = Math.ceil(length / 2.5)
  const rails = [h * .37, h * .8]
  b.finishWood(porch ? 'smooth' : 'rough')
  for (let i = 0; i <= count; i++) {
    const px = x + (front ? w * (i / count - .5) : 0)
    const pz = z + (front ? 0 : d * (i / count - .5))
    const end = i === 0 || i === count
    // Share posts at corners. The full-height column or taller run takes
    // precedence, then the horizontal run. Keep the scenery RNG in step.
    if (end && bodies.some(p =>
      (p.kind === 'post' || (p.kind === 'fence' && (p.h > h || (p.h === h && !front && p.w > p.d)))) &&
      Math.abs(px-p.x) <= p.w/2+.01 && Math.abs(pz-p.z) <= p.d/2+.01)) {
      b.random()
      continue
    }
    if (porch) {
      b.board('#ad6639',px,h/2,pz,.18,h+.08,.18)
      b.put('box','#914c28',px,.025,pz,.2,.05,.2)
      b.put('box','#49382b',px,h+.018,pz,.196,.049,.196)
      b.put('box','#c98948',px,h+.05,pz,.2,.019,.2)
      b.put('cap','#eeb16a',px,h+.0695,pz,.2,.021,.2)
    } else {
      // Four sloping rain cuts on a continuous, rough-sawn post.
      b.board(i%3 ? '#aa6e41' : '#9d603b',px,h/2+.004,pz,.18,h+.088,.18)
      b.put('cap','#c18750',px,h+.064,pz,.18,.032,.18)
      for (const y of rails) {
        b.put('box','#493d34',px,y,pz,.194,.078,.194)
        // Turned heads on the poultry gates. Square shanks on the long
        // paddock runs cost a quarter as many triangles per through-bolt.
        if (entrance) {
          b.put('pot','#aa9a83',px,y,pz,.035,.2,.035,-Math.PI/2)
          if (end) for (const dy of [-.028,.028])
            b.put('box','#554333',px+(i ? -.132 : .132),y+dy,pz,.024,.024,stock+.009)
        } else if (end) {
          b.put('box','#aa9a83',px,y,pz,front ? .027 : .2,.027,front ? .2 : .027)
        }
      }
    }
  }
  if (porch) {
    // Rolled edges in the existing round-stock batch. Keep the top at the
    // original perch height and the outer silhouette within the same span.
    b.put('plank','#f4b971',x,.808,z,front ? length+.056 : width+.009,.057,front ? width+.009 : length+.056)
    for (const s of [-1,1]) {
      b.put('log','#eaa55f',x+(front ? 0 : s*width/2),.808,z+(front ? s*width/2 : 0),
        .056,length+.056,.056,front ? 0 : Math.PI/2,0,front ? Math.PI/2 : 0)
      const at = s*(length/2-.201)
      const px = front ? x+at : x, pz = front ? z : z+at
      const rx = front ? -Math.PI/2 : 0, rz = front ? 0 : -Math.sign(x)*Math.PI/2
      for (const y of rails) {
        if (front) b.put('pot','#774322',px,y,pz,.049,width+.006,.049,rx,0,rz)
        b.put('pot','#ffca71',px,y,pz,.035,width+.016,.035,rx,0,rz)
      }
    }
  }
  for (const y of rails)
    b.board(porch ? '#e89c55' : '#bd8350',x,y,z,front ? length : stock,.13,front ? stock : length)
  b.finishWood('plain')
}

function furnishing(b: Batch, body: Body) {
  const { x, z, w, d, h, kind, id } = body
  if (['window-seat','fireside','sofa','coffee-table','kitchen','dining','spindle-front','spindle','spindle-back','woven'].includes(id)) return
  if (kind === 'broom') {
    for (const bed of id === 'broom' ? yard.beds : [])
      for (let i = 0; i < 75; i++) {
        const angle = i * 2.4,
          r = 0.42 * Math.sqrt(b.random())
        b.put(
          'box',
          i % 2 ? '#c88b38' : '#e4b971',
          bed.x + r * Math.cos(angle),
          0.02 + b.random() * 0.01,
          bed.z + r * Math.sin(angle),
          0.12 + b.random() * 0.14,
          0.009,
          0.016,
          0,
          angle,
          0,
        )
      }
    // The handle and bristles move together in the flock pass.
  }
  if (kind === 'planter') {
    b.put('pot', '#b76642', x, h/2, z, w, h, d)
    b.put('pot','#733f2a',x,h-.045,z,w+.042,.074,d+.042)
    b.put('pot','#e8a776',x,h-.113,z,w,.038,d)
    b.put('pot','#3d3223',x,h,z,w-.069,.012,d-.069)
  }
  if (kind === 'post') {
    b.finishWood('smooth')
    b.board(beam, x, h / 2, z, .22, h, .22)
    masonry(b,x,z,.302,.302,.018,3,.111)
    for (const y of [.375,2.878]) {
      b.put('plank',trim,x,y,z,w+.105,.054,d+.105)
      strap(b,x,y+(y<1?.074:-.074),z,w,d)
    }
    b.put('plank',beam,x,2.941,z,w+.24,.104,d+.09)
    b.finishWood('plain')
  }
  if (kind === 'fence') fence(b, body)
  if (kind === 'sign') {
    b.finishWood('rough')
    b.board(beam, x, 0.81, z, 0.17, 1.62, 0.17)
    b.finishWood('plain')
    b.random() // Preserve the tint draw of the replaced backing board.
    b.signs.push({ text:body.label!, x, y:1.41, z, w, h:.5, d:.212, both:true })
  }
  if (kind === 'plot') {
    b.put('soil', '#ffffff', x, 0.057, z, w, 0.118, d)
    for (let i = 0; i < 42; i++) {
      const size = 0.018 + b.random() ** 3 * 0.063
      b.put(
        'rock',
        i % 6 ? '#4e2e1c' : '#ac8053',
        x + (b.random() - 0.5) * (w - 0.14),
        0.113,
        z + (b.random() - 0.5) * (d - 0.14),
        size,
        size * 0.7,
        size * 0.83,
        0,
        b.random() * 4,
      )
    }
    for (const s of [-1, 1]) {
      b.board('#aa7951', x, 0.063, z + (s * d) / 2, w, 0.15, 0.045)
      b.board('#aa7951', x + (s * w) / 2, 0.063, z, 0.045, 0.15, d)
    }
  }
  if (id === 'valve') {
    b.put('log', '#347268', x, 0.48, z, 0.55, 0.96, 0.55)
    for (const y of [0.12, 0.87]) b.put('log', trim, x, y, z, 0.58, 0.062, 0.58)
    b.put('log', '#bb6832', x, 1.03, z, 0.11, 0.22, 0.11)
    b.put('log', '#92613b', x, 1.26, z + 0.28, 0.07, 2.52, 0.07)
    b.put('box', '#92613b', x, 2.49, z + 0.28, 5.85, 0.067, 0.067)
    b.signs.push({ text:'Tưới', x, y:.61, z:z-.26, w:.61, h:.1525, d:.06 })
    for (const p of bodies.filter((p) => p.kind === 'plot' && p.id.startsWith('glass-'))) {
      b.put('log', '#995729', p.x, 2.39, p.z, 0.066, 0.18, 0.066)
      b.put('pot', '#d7954d', p.x, 2.32, p.z, 0.17, 0.055, 0.17)
      if (p.z < 12) b.put('box', '#785634', p.x, 2.49, 14.55, 0.056, 0.061, 6.45)
    }
    return
  }
  if (kind === 'crate' || kind === 'nest' || kind === 'trough') {
    for (const s of [-1,1]) {
      b.put('plank','#d6a46d',x,h,z+s*d/2,w-.093,.052,.097)
      for (const t of [-1,1]) strap(b,x+t*w/2,h-.058,z+s*d/2,.13,.13)
    }
    if (id === 'grain' || id === 'pond') {
      b.board(beam, x, 0.34, z + d / 2, 0.074, 0.68, 0.064)
      b.random() // Former backing board.
      b.signs.push({ text:id === 'grain' ? 'Thóc' : 'Nước', x, y:.65, z:z+d/2, w:.86, h:.24, d:.076 })
    }
    const drink = id === 'pond' || id.endsWith('-water')
    if (drink) {
      for (let i=0;i<4;i++)
        b.put('plank',i%2 ? '#895735' : '#764933',x,.042,z+(i-1.5)*(d-.07)/4,w-.07,.021,(d-.07)/4-.004)
      for (const side of [-1,1]) {
        b.put('plank','#65412b',x,h*.44,z+side*(d/2-.036),w-.07,h*.85,.006)
        b.put('plank','#65412b',x+side*(w/2-.036),h*.44,z,.006,h*.85,d-.07)
      }
    }
    const count = Math.ceil(h / 0.22)
    for (let i = 0; i < count; i++)
      for (const s of [-1, 1]) {
        b.board('#b37b48', x, ((i + 0.5) * h) / count, z + (s * d) / 2, w, h / count - 0.023, 0.07)
        b.board('#b37b48', x + (s * w) / 2, ((i + 0.5) * h) / count, z, 0.07, h / count - 0.023, d)
      }
    b.put(
      'box',
      kind === 'nest' ? '#b88139' : dark,
      x,
      kind === 'trough' ? 0.025 : h * 0.44,
      z,
      w,
      kind === 'trough' ? 0.05 : 0.86 * h,
      d,
    )
    if (kind === 'nest') {
      for (let i = 0; i < 155; i++) {
        const angle = i * 2.4,
          r = 0.23 + 0.37 * b.random()
        b.put(
          'box',
          i % 2 ? '#ebba61' : '#d49738',
          x + r * Math.cos(angle),
          h * 0.88 + r * 0.2,
          z + r * Math.sin(angle),
          0.35,
          0.025,
          0.036,
          0,
          -angle + 1.45 + b.random() * 0.4,
          b.random() * 0.5 - 0.25,
        )
      }
    }
    for (const s of [-1, 1])
      for (const t of [-1, 1]) b.board(beam, x + (s * w) / 2, h / 2, z + (t * d) / 2, 0.13, h + 0.06, 0.13)
  }
  if (kind === 'table' || kind === 'bench' || kind === 'counter' || kind === 'stall') {
    const top = kind === 'bench' ? 0.51 : kind === 'stall' ? 1 : kind === 'counter' ? 1.1 : h
    if (id !== 'cabinet') {
      for (const s of [-1,1]) {
        b.put('plank','#96603c',x,top-.166,z+s*(d/2-.094),w-.3,.138,.069)
        b.put('plank',beam,x+s*(w/2-.1),top-.166,z,.082,.137,d-.3)
        for (const t of [-1,1])
          b.put('pot','#bd8756',x+t*(w/2-.1),top-.161,z+s*(d/2-.035),.031,.022,.031,Math.PI/2)
      }
    }
    for (const s of [-1, 1])
      for (const t of [-1, 1]) {
        const height = kind === 'stall' || (kind === 'bench' && t === (id === 'porch-seat' ? 1 : -1)) ? h : top
        const leg = height === top ? top-.107 : height
        b.board(beam, x + s * (w / 2 - (id === 'cabinet' ? .064 : .1)), leg/2, z + t * (d / 2 - .1), .12,leg,.12)
      }
    for (let i = 0; i < 5; i++)
      b.board('#b97c4b', x, top - 0.055, z + ((i - 2) * d) / 5, w, 0.11, d / 5 - 0.009)
    if (kind === 'bench')
      for (let i = 0; i < 2; i++) b.board('#a76132', x, 0.83 + 0.18 * i, z + (id === 'porch-seat' ? d : -d) / 2, w, 0.16, 0.1)
    if (id==='tea') {
      for (const side of [-1,1]) {
        b.put('plank','#633820',x,top-.117,z+side*.36,1.452,.048,.062)
        b.put('plank','#bb8851',x+side*.663,.236,z,.076,.103,.66)
      }
    }
    if (id==='porch-seat') {
      for (const s of [-1,1]) {
        b.put('plank','#c48350',x+s*.788,.762,z,.139,.073,.703)
        b.put('plank',beam,x+s*.788,.61,z-.25,.083,.229,.082)
        b.put('plank','#718263',x+s*.351,.557,z-.019,.696,.089,.541)
        b.put('plank','#ded1a2',x+s*.351,.554,z-.289,.684,.012,.014)
        b.put('plank',s<0 ? '#ce9456':'#9baf85',x+s*.418,.817,z+.215,.509,.432,.147,-.19,s*.094,s*.066)
        for (let j=-1;j<=1;j++)
          b.put('plank','#ebd9ad',x+s*.418,.816+j*.061,z+.138-j*.012,.493,.019,.011,-.19,s*.094,s*.066)
      }
    }
    if (kind === 'stall') {
      for (let i = 0; i < 11; i++) {
        const color = i % 2 ? '#a94731' : '#ffe5af'
        b.put('box', color, x + (i - 5) * 0.32, h, z, 0.32, 0.09, 2.3, -0.13)
        b.put('box', color, x + (i - 5) * 0.32, h - 0.27, z - 1.12, 0.32, 0.25, 0.06)
      }
      for (let i = 0; i < 4; i++) b.board(beam, x, 0.15 + 0.23 * i, z - d / 2, w, 0.21, 0.08)
      b.signs.push({ text:'Nông sản', x, y:.62, z:z-d/2-.034, w:2.32, h:.58, d:.032 })
    }
    if (kind === 'counter') {
      for (const s of [-1,1]) {
        b.put('plank',dark,x+s*(w/2-.114),1.625,z+.454,.141,1.33,.087)
        b.put('plank',beam,x,1.34+(s+1)*.629,z+.388,w,.078,.165)
      }
      for (let i = 0; i < 7; i++) b.board('#94613e', x, 1.43 + i * 0.2, z + 0.39, w, 0.182, 0.073)
      for (let i = 0; i < 5; i++) {
        const px = x - 1.52 + i * 0.74
        // Socket, ferrule and leather grip. The rack bears on the rear ledge.
        b.put('box',iron,px,2.302,z+.327,.128,.084,.094)
        b.put('pot',copper,px,2.297,z+.263,.1,.101,.1)
        b.put('pot','#784737',px,1.49,z+.27,.098,.27,.098)
        for (const y of [1.381,1.61]) b.put('pot',copper,px,y,z+.27,.098,.026,.098)
        for (const s of [-1,1]) b.put('pot',copper,px+s*.156,2.37,z+.134,.031,.019,.031,Math.PI/2)
        b.put('log', '#daaa69', px, 1.91, z + 0.27, 0.069, 1.13, 0.069)
        b.put('box', '#48575a', px, 2.37, z + 0.22, 0.49, 0.12, 0.16)
        if (i % 2) {
          b.put('box','#c0c6b8',px,2.115,z+.166,.392,.032,.064,-.25)
          b.put('box', '#708288', px, 2.24, z + 0.14, 0.4, 0.25, 0.055, -0.25)
        } else
          for (let j = 0; j < 5; j++) {
            const tx = px-.19+j*.095
            b.put('box','#59696b',tx,2.23,z+.15,.026,.27,.029,-.087)
            b.put('box','#adb9b0',tx,2.093,z+.15,.024,.067,.022,.39)
          }
      }
    }
    if (id === 'cabinet') {
      // Clear the full drawer sweep from y=.62 to .94.
      b.board(dark, x, .306, z, w-.08, .585, d-.04)
      b.put('plank',dark,x,.772,z+.336,w-.102,.359,.052)
      b.put('plank',trim,x,.609,z-.346,w-.13,.021,.069)
      for (const side of [-1, 1]) {
        b.put('plank',beam,x+side*.752,.766,z,.09,.363,d-.05)
        for (const y of [.124,.495]) b.put('plank','#d39865',x+side*.37,y,z-.407,.601,.033,.031)
        b.board('#a16740', x + side * .37, .31, z - .38, .71, .55, .04)
        b.put('pot', '#edb854', x + side * .14, .44, z - .42, .07, .08, .07)
      }
    }
  }
}

export function structures(b: Batch) {
  // Keep the 09.8 scenery seed outside the cabin. The previous shell
  // consumed 287 draws, and the four replaced furniture groups 71+9+2+9.
  const scenery = b.random
  b.random = generator(981)
  for (const house of buildings) {
    building(b,house)
    if (house.id === 'cabin') {
      b.random = scenery
      for (let i=0;i<287;i++) scenery()
    }
  }
  bodies.forEach((body) => {
    if (body.kind === 'plot' && body.x > 19) return
    if (body.id === 'fireside') for (let i=0;i<91;i++) scenery()
    furnishing(b, body)
  })
  for (const s of [-1, 1]) {
    for (let j = 0; j < 9; j++) b.board('#bd9463', 14 + s * 3.83, 0.13 + j * 0.27, 14, 0.09, 0.037, 7.9)
    for (let j = 0; j < 6; j++) {
      const z = 10.64 + j * 1.33
      // Keep the base (2.25 m) above the head at jump apex (2.223 m).
      // The lower end of each bracket points inwards to the pot wall.
      const potY = 2.36
      b.board('#6d836f', 14 + s * 3.82, potY+.16, z, 0.07, 0.51, 0.06, -0.76 * s)
      b.put('pot', '#ac542e', 14 + s * 3.54, potY, z, 0.29, 0.22, 0.29)
      for (let n = 0; n < 9; n++) {
        const a = n*2.4+j*1.7, r = .038*Math.sqrt(n)
        const w = 1.44+.23*Math.cos(a)
        b.put('bloom', j%2 ? '#ffaf7a' : '#ef7278',14+s*3.54+Math.sin(a)*r,potY+.08,
          z+Math.cos(a)*r,w,.79-.041*n+.05*Math.sin(a),w,n*.104,a)
      }
    }
  }
  for (let j = 0; j < 21; j++) b.board('#b79062', 14, 0.01, 10.2 + j * 0.37, 1.18, 0.026, 0.358)
  const stone = generator(116)
  const colors = ['#716354','#9c866e','#635f57','#998676','#7f7964','#544e4a','#887361']
  for (let i = 0; i < 48; i++) {
    // Preserve the scenery stream formerly used for surface streaks.
    b.random()
    b.random()
    b.random()
    const a = (i + stone()*.26)*Math.PI/24
    const radius = .938 + stone()*.068
    // Follow the longer spacing on the broad sides of the ellipse.
    const span = Math.hypot(pond.rx*Math.sin(a),pond.rz*Math.cos(a))*Math.PI/24
    const width = .205 + stone()*.165
    const height = .119 + stone()*.148
    b.put('riverStone',colors[Math.floor(stone()*colors.length)]!,
      pond.x+pond.rx*radius*Math.cos(a),.006+.05*stone(),pond.z+pond.rz*radius*Math.sin(a),
      width,height,span*(1.04+.40*stone()),(stone()-.5)*.92,-a+(stone()-.5)*.94,(stone()-.5)*.68)
    for (let j=0;j<5;j++) {
      const r = .67+.24*stone(), angle = a+stone()*.14
      const width = .042+.112*stone()
      b.put('rock',j%2 ? '#706043' : '#9c825d',
        pond.x+pond.rx*r*Math.cos(angle),.009,pond.z+pond.rz*r*Math.sin(angle),
        width,.033+.035*stone(),width*.72,0,angle)
    }
  }
}

export function extensions(maps: Maps, damp?: { value:number }) {
  const wheel = new Batch(maps)
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    wheel.put('box', '#d26028', Math.cos(a) * .22, 0, Math.sin(a) * .22, .06, .04, .191, 0, -a)
    if (i < 2) wheel.put('box', '#a7441d', 0, 0, 0, .43, .027, .041, 0, i * Math.PI / 2)
  }
  wheel.put('log', '#efaf59', 0, .036, -.22, .052, .08, .052)
  const valve = wheel.finish()
  const tap = bodies.find(b => b.id === 'valve')!
  valve.position.set(tap.x, 1.15, tap.z)
  const parts = [25, 37].map((first) => {
    const b = new Batch(maps)
    for (const body of bodies) {
      const n = Number(body.id.slice(5))
      if (body.id.startsWith('plot-') && n >= first && n < first + 12) furnishing(b, body)
    }
    return b.finish(damp)
  })
  const door = new Batch(maps)
  door.finishWood('smooth',0,-1)
  for (const s of [-1, 1]) {
    door.board(beam, s * 0.89, 1.25, 0, 0.108, 2.5, 0.14)
    door.board('#487167', 0, 1.25 + s * 1.17, 0, 1.8, 0.15, 0.14)
    door.put('pane','#a8cccc',s*.45,1.25,0,.88,2.31,.035)
    for (const y of [.227,2.27]) {
      door.put('plank','#5a8273',s*.443,y,0,.824,.062,.078)
      door.put('plank',trim,s*.676,y+(y<1?.153:-.153),0,.489,.056,.092,0,0,(y<1?-s:s)*.79)
    }
  }
  door.board(beam, 0, 1.25, 0, 0.085, 2.5, 0.1)
  door.signs.push({ text:'Mở tại quầy', x:0, y:1.46, z:-.0045, w:1.7, h:.43, d:.249 })
  const entry = door.finish()
  entry.position.set(14, 0, 10)
  const barns = pens.map((k) => {
    const b = new Batch(maps),
      x = paddocks[k],
      duck = k === 'duck',
      { z, h, pitch } = barnRoof(duck)
    b.finishWood('rough')
    const roof = duck ? '#844431' : k === 'goat' ? '#9f5834' : k === 'cow' ? '#52655b' : '#8c5947'
    for (const s of [-1, 1]) {
      for (const t of [-1, 1]) b.board(beam, x + s * 3.8, h / 2, z + t * 2, 0.17, h, 0.17)
      b.board(beam, x, h, z + s * 2, 7.76, 0.19, 0.21)
      b.board(trim, x + s * 3.35, h - 0.41, z - 2, 1.15, 0.113, 0.18, -s * 0.79)
      for (let i = 0; i < 17; i++)
        b.put('plank', roof, x + s * 2, h + 0.51, z - 2.56 + i * 0.32, 4.17, 0.117, 0.32, 0, 0, -s * pitch)
      b.board(trim, x + s * 2, h + 0.51, z - 2.76, 4.18, 0.186, 0.14, -s * 0.232)
    }
    b.finishWood('rough',0,1)
    for (let j = 0; j < 8; j++) b.board('#ba7748', x, 0.16 + j * 0.254, z + 2, 7.46, 0.254, 0.15)
    b.finishWood('plain')
    b.random() // Former backing board. Keep the straw seed.
    b.signs.push({ text:'Chuồng '+species[k].name.toLowerCase(), x, y:h+.14, z:z-2.0875, w:2.28, h:.58, d:.245 })
    for (const bed of regions[k].beds) {
      const size = duck ? 0.56 : 1
      for (let i = 0; i < 170; i++) {
        const a = i * 2.4,
          r = size * Math.sqrt(b.random())
        b.put(
          'box',
          i % 2 ? '#c89243' : '#efbf65',
          bed.x + r * Math.cos(a),
          0.018 + 0.02 * b.random(),
          bed.z + r * Math.sin(a),
          size * 0.26,
          0.023,
          0.063,
          0,
          a * 4,
        )
      }
    }
    return b.finish()
  })
  return { parts, entry, barns, valve }
}

// Recessed mortar with alternating joints. The same weathered stone
// and timber batches serve the chimney, pier feet and porch furniture.
function masonry(b:Batch,x:number,z:number,w:number,d:number,y:number,rows:number,rise:number) {
  const palette=['#886d5a','#a08a72','#706259','#b39173','#72665b','#948777']
  const random=generator(Math.round(1853+x*139+z*177))
  b.put('box','#4b4137',x,y+rows*rise/2,z,w*.95,rows*rise,d*.95)
  let bottom=y
  for(let i=0;i<rows;i++) {
    const top=y+(i+1+(i===rows-1 ? 0 : (random()-.5)*.31))*rise
    for(const s of [-1,1]) for (const side of [true,false]) {
      const n=rows>3 ? 2+(i+Number(side))%2 : 1+(i+Number(side))%2
      let start=-.5
      for(let j=1;j<=n;j++){
        const end=j===n ? .5 : j/n-.5+(random()-.5)*.52/n
        const at=(start+end)/2
        const tint=palette[Math.floor(random()*palette.length)]!
        const len=(end-start)*(side ? d:w)*1.115
        const depth=rise*(.77+random()*.27)
        b.put('rock',tint,x+w*(side ? s*.465 : at),(top+bottom)/2,z+d*(side ? at : s*.465),
          len,(top-bottom)*(1.06+random()*.084),depth,random()*.32,
          (side ? Math.PI/2:0)+.12*(random()-.5),.21*(random()-.5),i ? 1 : .71)
        start=end
      }
    }
    bottom=top
  }
}

function verandah(b:Batch) {
  const {x,z,outlet}=chimney
  masonry(b,x,z,.877,1.058,3.87,10,.242)
  b.put('box','#483e36',x,6.218,z,1.064,.086,1.229)
  b.put('box','#715747',x,6.318,z,1.127,.154,1.292)
  b.put('box','#3f3833',x,6.467,z,.612,.171,.699)
  for(const s of [-1,1]) b.put('box',iron,x+s*.327,6.592,z,.036,.275,.49)
  b.put('box','#403739',x,outlet-.04,z,.926,.08,.98)
  const {width,run,rise,tread}=landing
  for(const step of treads) {
    b.board('#603d28',landing.x,step.height/2-.017,step.z,width-.022,step.height-.034,tread)
    for(const s of [-1,1]) {
      b.board(s<0 ? '#ad653b' : '#bd794e',landing.x,step.height-.019,step.z+s*tread*.25,width,.038,tread*.5-.004)
      for(const x of [-1.13,1.13])
        b.put('pot','#463832',landing.x+x,step.height,step.z+s*tread*.25,.027,.003,.027)
    }
    b.board('#d69257',landing.x,step.height-.019,step.z-tread/2,width,.038,.036)
  }
  const pitch=Math.atan2(2*rise,run)
  for(let j=0;j<5;j++) {
    const f=(j+.5)/5
    b.put('plank',j%2 ? '#ae6e40' : '#bc7c4a',landing.x,2*rise*(1-f)-.05*Math.cos(pitch),
      -2+run*f-.05*Math.sin(pitch),width,.1,Math.hypot(run,2*rise)/5-.004,pitch)
  }
  // Hanging lantern above the bench. Its diffuser and the reflected
  // light on the boards share the H04 pendant envelope.
  const lx=3.58, lz=1.51
  b.put('box',iron,lx,3.082,lz,.021,.601,.021)
  b.put('plank','#ffdb91',lx,2.57,lz,.234,.313,.234)
  for(const side of [-1,1]){
    b.put('box',iron,lx,2.57+side*.171,lz,.319,.036,.319)
    for(const t of [-1,1]) b.put('box',iron,lx+side*.121,2.57,lz+.121*t,.023,.343,.023)
  }
  b.put('pot',iron,lx,2.807,lz,.12,.109,.441,Math.PI)
  // The stack is tucked under the tea planks, inside the table proxy.
  for(let j=0;j<3;j++) for(let i=0;i<5-j;i++) {
    const u=-3.35+(i-2+j*.5)*.216, v=.122+j*.181
    b.put('log',i%2 ? '#60432b':'#744926',u,v,.32,.216,.61,.216,Math.PI/2)
    b.put('pot','#e4ab6b',u,v,.011,.176,.013,.176,-Math.PI/2)
    b.put('pot','#b57a46',u+.012,v,.003,.092,.01,.092,-Math.PI/2)
  }
  for(const side of [-1,1]){
    const u=side*3.23
    for(const s of [-1,1]) b.put('box',iron,u+s*.138,2.673,-1.45,.015,.65,.015,0,0,s*.414)
    b.put('pot','#70452d',u,2.346,-1.45,.521,.222,.521)
    for(let j=0;j<4;j++) b.put('pot','#c68754',u,2.269+j*.051,-1.45,.431+j*.033,.025,.431+j*.033)
    for (let i=-2;i<=2;i++) {
      const a=i*.51, r=.24
      b.put('bloom',i%2 ? '#fbd3c4':'#fff2dc',u+r*Math.sin(a),2.401,-1.45-r*Math.cos(a),.92,.56,.92,-.57,a)
    }
    for(let i=0;i<5;i++) {
      const a=i*2.4
      b.put('bush',i%3 ? '#ea85aa':'#fff3cd',u+.084*Math.sin(a),2.322,-1.45+.084*Math.cos(a),
        .57,.351+.066*Math.cos(a*3),.57,0,a)
    }
  }
}
