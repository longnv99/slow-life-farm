import {
  BoxGeometry, BufferAttribute, type BufferGeometry, CatmullRomCurve3, Color, CylinderGeometry,
  LatheGeometry, PlaneGeometry, TubeGeometry, Vector2, Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { rusticArmX } from '../world/layout'
import { timberSection } from './timber'

type Point = [number, number, number]
type Profile = [number, number][] // radius, height
const iron = '#413f3c', bronze = '#825334', brass = '#cc8b43', edge = '#e6af66'
const enamel = '#416053', bottle = '#263f36', soot = '#241e19', glass = '#e2f1e9'
const quarter = Math.PI / 2

// Bake all fittings once. detail = surface class, suspended part, effect weight
// (-1 marks the porch stand on the shared vintage model).
// All dimensions are metres from the bottom of the post, front along -Z.
class Hardware {
  private solid: BufferGeometry[] = []
  private panes: BufferGeometry[] = []
  hanging = false
  porchOnly = false
  constructor(readonly low: boolean, readonly arm = 0) {}

  add(g: BufferGeometry, tint: string, surface = 0, weight = 0) {
    const paint = new Color(tint)
    if (this.hanging) g.translate(this.arm, 0, 0)
    const p = g.getAttribute('position')
    const colors = new Float32Array(p.count*3), details = new Float32Array(colors.length)
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i)
      const foot = .54 + .46*Math.min(1,y*5)
      const shade = surface === 1 ? foot*(.9+.1*Math.cos(32*p.getZ(i)+12*p.getX(i))) : foot
      colors[3*i] = paint.r*shade
      colors[3*i+1] = paint.g*shade
      colors[3*i+2] = paint.b*shade
      details[3*i] = surface
      details[3*i+1] = Number(this.hanging)
      details[3*i+2] = this.porchOnly ? -1 : surface === 4 ? Math.max(0,Math.min(1,(y-.95)/.09)) : weight
    }
    g.setAttribute('color',new BufferAttribute(colors,3))
    g.setAttribute('detail',new BufferAttribute(details,3))
    // Blend the inner bulb before the outer clear glass in this single draw.
    if (surface === 5 && weight) this.panes.unshift(g)
    else if (surface === 5) this.panes.push(g)
    else this.solid.push(g)
  }

  // Chamfered stock with the existing grain running along the long axis.
  timber(tint: string, x: number, y: number, length: number, width: number, depth: number, angle = quarter) {
    const g = timberSection().scale(length,width,depth)
    const uv = g.getAttribute('uv'), pos = g.getAttribute('position')
    for (let i=0; i<pos.count; i++) {
      const a = pos.getY(i), b = pos.getZ(i)
      uv.setXY(i,(i < 32 ? pos.getX(i) : a)*.61 + .43, (i < 32 ? a+b : b)*1.25 + .34)
    }
    this.add(g.rotateZ(angle).translate(x,y,0),tint,1)
  }

  // Four flat faces keep the folded metal ridges sharp.
  block(tint: string, x: number, y: number, z: number, w: number, h: number, d: number, taper = 1, surface = 0, angle = 0) {
    const g = new BoxGeometry(w,h,d)
    if (taper !== 1) {
      const p = g.getAttribute('position')
      for (let i=0; i<p.count; i++) if (p.getY(i)>0)
        p.setXYZ(i,p.getX(i)*taper,p.getY(i),p.getZ(i)*taper)
      g.computeVertexNormals()
    }
    if (surface === 1) {
      const p = g.getAttribute('position'), uv = g.getAttribute('uv')
      for (let i=0; i<p.count; i++) uv.setXY(i,.46+p.getY(i),.34+p.getX(i)+p.getZ(i))
    }
    this.add(g.rotateZ(angle).translate(x,y,z),tint,surface)
  }

  lathe(tint: string, profile: Profile, surface = 0, weight = 0) {
    const shape = new LatheGeometry(profile.map(([r,y])=>new Vector2(r,y)),this.low ? 10 : 18)
    this.add(shape,tint,surface,weight)
  }

  wire(tint: string, radius: number, points: Point[], steps: number, surface = 0) {
    const curve = new CatmullRomCurve3(points.map(p=>new Vector3(...p)))
    this.add(new TubeGeometry(curve,this.low ? Math.ceil(steps*.64) : steps,radius,this.low ? 4 : 5),tint,surface)
  }

  bolt(x: number, y: number, z: number, radius: number, tint = brass) {
    const cap = new CylinderGeometry(radius*.76,radius,.009,6)
    this.add(cap.rotateX(Math.sign(z)*quarter).translate(x,y,z),tint)
  }

  opaque() { return mergeGeometries(this.solid) }

  finish(pivot: Vector3, glow: Vector3) {
    return { solid:this.opaque(), glass:mergeGeometries(this.panes), pivot, glow }
  }
}

function vintage(low: boolean) {
  const m = new Hardware(low)
  m.porchOnly = true
  // Riveted shoe with a cast lip. The square skirt flares out over the flange.
  m.block(iron,0,.019,0,.313,.038,.313,.94)
  m.block(bronze,0,.044,0,.274,.022,.274,.83)
  m.block(iron,0,.103,0,.226,.104,.226,.97)
  m.block(bronze,0,.157,0,.235,.022,.235)
  m.timber('#c1824f',0,.607,1.008,.19,.19)
  for (const side of [-1,1]) for (const end of [-1,1]) {
    m.bolt(side*.069,.101,end*.114,.014)
    if (!low) m.add(new CylinderGeometry(.012,.014,.012,6).translate(side*.134,.04,end*.134),brass)
  }
  m.block(iron,0,1.052,0,.215,.055,.215,1.06)
  m.block(brass,0,1.081,0,.233,.012,.233)
  // The bronze skirt seats directly on the 1.013 m chamfered dock post.
  m.porchOnly = false
  m.block(bronze,0,1.109,0,.225,.046,.225,1.42)
  m.block(iron,0,1.142,0,.341,.025,.341,.96)
  m.block(brass,0,1.156,0,.308,.009,.308)
  m.block(bronze,0,1.166,0,.286,.013,.286)
  // Glazing stops leave the edges of all four clear panes tucked into the posts.
  for (let i=0; i<4; i++) {
    const yaw = i*quarter
    m.add(new PlaneGeometry(.249,.278).translate(0,1.309,.125).rotateY(yaw),glass,5)
    m.add(new BoxGeometry(.023,.287,.023).translate(.126,1.31,.126).rotateY(yaw),iron)
    m.add(new BoxGeometry(.009,.283,.009).translate(.136,1.31,.136).rotateY(yaw),brass)
    if (!low) {
      for (const y of [1.186,1.432])
        m.add(new BoxGeometry(.03,.023,.03).translate(.126,y,.126).rotateY(yaw),bronze)
      for (const x of [-.072,-.036,0,.036,.072])
        m.add(new BoxGeometry(.024,.013,.004).translate(x,1.469,.142).rotateY(yaw),soot,6)
    }
  }
  // Ceramic socket, brass threads, pear-shaped bulb and a folded tungsten filament.
  m.lathe(soot,[[.066,1.171],[.061,1.185],[.041,1.194],[.038,1.22],[0,1.22]],6)
  m.lathe(brass,[[.041,1.202],[.042,1.214],[.034,1.22],[.035,1.239],[0,1.239]])
  if (!low) for (const y of [1.221,1.23]) m.lathe(edge,[[.036,y],[.036,y+.004]])
  m.lathe('#ffe4ad',[[.031,1.237],[.035,1.26],[.055,1.304],[.066,1.34],
    [.064,1.366],[.05,1.387],[.028,1.399],[0,1.404]],5,1)
  m.lathe('#bd8757',[[.013,1.238],[.005,1.275],[0,1.279]])
  const filament: Point[] = []
  for (let i=0; i<=8; i++) {
    const a = i*2*Math.PI/9, r = i%2 ? .039 : .019
    filament.push([Math.cos(a)*r, i%2 ? 1.358 : 1.272, Math.sin(a)*r])
  }
  m.wire('#ffaf43',.0036,filament,24,3)
  for (const pt of [filament[0]!,filament[8]!]) m.wire(bronze,.0021,[[0,1.237,0],pt],2)
  // Overhanging copper roof with rolled edges and a swing bail above the finial.
  m.block(bronze,0,1.462,0,.283,.039,.283)
  m.block(iron,0,1.485,0,.371,.019,.371)
  m.block(brass,0,1.497,0,.374,.009,.374,.975)
  m.block(bronze,0,1.548,0,.361,.094,.361,.26)
  m.block(iron,0,1.601,0,.102,.016,.102)
  m.lathe(brass,[[.037,1.607],[.027,1.621],[.029,1.631],[.019,1.645],[0,1.649]])
  for (const s of [-1,1]) {
    m.block(iron,s*.118,1.552,0,.028,.061,.024)
    m.bolt(s*.118,1.568,-.014,.012)
  }
  m.wire(iron,.008,[[-.118,1.516,0],[-.116,1.625,0],[-.074,1.684,0],[0,1.712,0],
    [.074,1.684,0],[.116,1.625,0],[.118,1.516,0]],24)
  return m.finish(new Vector3(),new Vector3(0,1.314,0))
}

function rustic(low: boolean) {
  const arm = rusticArmX
  const m = new Hardware(low,arm)
  m.block(iron,0,.012,0,.257,.024,.257,.97)
  m.block(iron,0,.069,0,.174,.094,.174)
  for (const x of [-.103,.103]) for (const z of [-.103,.103])
    m.add(new CylinderGeometry(.011,.014,.011,6).translate(x,.028,z),bronze)
  m.timber('#a56336',0,.839,1.618,.156,.156)
  m.block('#b17c4d',0,1.684,0,.156,.072,.156,.31,1)
  m.timber('#b17848',-.219,1.54,.674,.121,.137,0)
  m.block('#b17848',-.576,1.54,0,.121,.041,.137,.45,1,quarter)
  m.timber('#9a5e36',-.18,1.36,.394,.084,.106,-Math.PI/4)
  m.block(iron,arm,1.54,0,.048,.133,.15)
  for (const s of [-1,1]) {
    m.bolt(0,1.539,s*.08,.029,iron)
    m.bolt(-.033,1.21,s*.08,.022,iron)
    m.bolt(arm,1.54,s*.078,.011)
    if (!low) {
      m.bolt(0,1.539,s*.087,.018,bronze)
      m.bolt(-.033,1.21,s*.087,.012,bronze)
    }
  }
  // The hook curves in the YZ plane, through the handle rather than along it.
  m.wire(iron,.009,[[arm,1.48,0],[arm,1.443,.022],[arm,1.415,-.018],
    [arm,1.37,-.032],[arm,1.34,0],[arm,1.357,.034],[arm,1.38,.033]],24)
  m.hanging = true
  m.wire(iron,.005,[[-.122,1.113,0],[-.119,1.234,0],[-.074,1.309,0],[0,1.35,0],
    [.074,1.309,0],[.119,1.234,0],[.122,1.113,0]],22)
  // Pressed green fuel tank, rolled seam, filler cap and brass wick wheel.
  m.lathe(enamel,[[0,.82],[.102,.82],[.113,.828],[.113,.844],[.105,.85],
    [.102,.893],[.089,.909],[.055,.919],[0,.919]])
  m.lathe(bottle,[[.114,.829],[.115,.839],[.111,.846]])
  if (!low) m.lathe(brass,[[.106,.852],[.106,.856]])
  m.add(new CylinderGeometry(.019,.022,.023,low?8:12).rotateX(-.59).translate(0,.907,-.081),bronze)
  m.lathe(brass,[[.054,.917],[.052,.93],[.03,.942],[.02,.95],[0,.95]])
  m.lathe(soot,[[.011,.949],[.011,.959],[0,.959]],6)
  m.add(new CylinderGeometry(.004,.004,.077,6).rotateZ(quarter).translate(.079,.901,-.05),bronze)
  m.add(new CylinderGeometry(.018,.018,.014,low?8:14).rotateZ(quarter).translate(.117,.901,-.05),brass)
  // The glass chimney bulges above the burner, then narrows at the vent.
  m.lathe(glass,[[.046,.919],[.078,.935],[.096,.961],[.099,.988],[.093,1.022],
    [.077,1.074],[.071,1.12],[.072,1.132]],5)
  m.lathe('#ffaf45',[[.004,.951],[.017,.963],[.021,.984],[.014,1.006],[0,1.04]],4)
  for (const s of [-1,1]) {
    m.wire(bottle,.012,[[s*.081,.889,0],[s*.118,.935,0],[s*.124,1.01,0],
      [s*.12,1.117,0],[s*.084,1.158,0],[s*.059,1.162,0]],16)
    m.bolt(s*.121,1.116,-.013,.012)
    // Two crossed wires on each face, with a small clearance around the globe.
    for (const side of [-1,1]) m.wire(iron,.0028,[
      [s*.097,.899,side*.008],[s*.075,.943,side*.065],[s*.032,.985,side*.101],
      [0,1.016,side*.101],[-s*.054,1.074,side*.069],[-s*.115,1.114,side*.007],
    ],14)
  }
  m.lathe(enamel,[[.066,1.109],[.1,1.114],[.103,1.124],[.093,1.131],[.065,1.143],
    [.06,1.18],[.043,1.196],[0,1.2]])
  m.lathe(bottle,[[.068,1.171],[.08,1.183],[.079,1.188],[.041,1.202],[0,1.202]])
  for (let i=0; i<(low?6:10); i++) {
    const a = i*2*Math.PI/(low?6:10)
    m.add(new BoxGeometry(.015,.018,.006).translate(0,1.158,.062).rotateY(a),soot,6)
  }
  m.lathe(brass,[[.02,1.199],[.025,1.21],[.017,1.224],[0,1.227]])
  return m.finish(new Vector3(arm,1.35,0),new Vector3(arm,.99,0))
}

export function lanternModels(low: boolean) {
  return { vintage:vintage(low), rustic:rustic(low) }
}

// Below a few pixels the individual wires alias. Keep the hanging outline,
// flame, shoulder and cap in one opaque draw, with no second layer of glass.
export function distantRustic() {
  const m = new Hardware(true,rusticArmX)
  m.block('#9c623c',0,.86,0,.154,1.72,.154,1,1)
  m.block('#ad7548',-.22,1.54,0,.69,.122,.14,1,1)
  m.block('#895236',-.18,1.36,0,.38,.08,.097,1,1,-Math.PI/4)
  m.block(iron,rusticArmX,1.33,0,.032,.332,.032)
  m.hanging = true
  m.block(enamel,0,.87,0,.215,.1,.215,.78)
  m.block(enamel,0,1.15,0,.2,.1,.2,.53)
  m.block('#c8b387',0,1.01,0,.154,.18,.154,.78,2)
  return m.opaque()
}
