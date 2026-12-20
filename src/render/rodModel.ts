import {
  BufferAttribute, DynamicDrawUsage, Group, Mesh, MeshStandardMaterial, Quaternion, TorusGeometry, Vector3,
} from 'three'
import { generator } from '../world/layout'
import { Loft } from './loft'

const brass = '#efbb70', dark = '#253637', jade = '#32605b', ivory = '#e5cb9c'
type Row = [height: number, radius: number, color: string]

// Cross sections in millimetres. Share the painted surface of each joint,
// leaving only parts that really turn on separate pivots.
function turn(body: Loft, rows: Row[], z = 0, sides = 24) {
  body.strip(rows.length, sides, (i, a) => {
    const [y, r, color] = rows[i]!
    body.vertex(r*Math.cos(a), y, z-r*Math.sin(a), color)
  })
}

function finish(parent: Group, body: Loft, metalness: number, roughness: number) {
  const mesh = new Mesh(body.finish(), new MeshStandardMaterial({ vertexColors: true, metalness, roughness }))
  parent.add(mesh)
  return mesh
}

function cork(parent: Group, length: number) {
  const body = new Loft()
  const grain = generator(932)
  const count = Math.ceil(length/3.5)
  body.strip(count+1, 26, (i,a) => {
    const y = length*(i/count-.5)
    const edge = Math.min(i,count-i)
    const r = edge ? 17 - (edge < 2 ? .9 : 0) + .36*Math.sin(y*.043) : 0
    const shade = .96+.095*Math.sin(i*.56)+.12*grain()-(grain() < .063 ? .33 : 0)
    body.vertex(r*Math.cos(a),y,-r*Math.sin(a),i%9 ? '#d9a56b' : '#bf8952',shade)
  })
  finish(parent,body,.015,.78)
}

export function rodModel() {
  const grip = new Group(), reelSeat = new Group(), crank = new Group(), knob = new Group()
  grip.add(reelSeat)
  reelSeat.position.set(0,.102,0)
  reelSeat.rotation.y = .15
  reelSeat.add(crank)
  crank.position.set(0,-.022,-.098)
  crank.add(knob)
  knob.position.set(-.169,-.055,0)
  knob.rotation.z = -Math.PI/2
  cork(grip,480)
  cork(knob,90)

  const trim = new Loft()
  for (const y of [-236,-156,81,122,216]) {
    turn(trim,[[y-7,16,dark],[y-6,19,brass],[y-4,19,brass],[y-3,19,dark],
      [y+5,19,jade],[y+6,19,brass],[y+8,19,brass],[y+9,16,dark]])
  }
  turn(trim,[[226,17,jade],[234,18,dark],[237,18,brass],[239,17,brass],[247,13,dark]])
  finish(grip,trim,.48,.31)
  const housing = new Loft()
  housing.tube([[0,-8,0,10],[0,-12,-24,9],[0,-25,-45,6.5],[0,-29,-68,12]],jade)
  turn(housing,[[-50,0,dark],[-49,10,brass],[-46,12,brass],[-44,13,dark],[-43,19,jade],
    [-39,24,jade],[-31,28,jade],[-20,29,jade],[-11,28,dark],[-10,31,brass],
    [-7,31,brass],[-6,30,dark],[1,32,jade],[6,32,jade],[8,31,brass],[9,18,dark],
    [10,9,dark],[47,9,brass],[52,6,dark],[52,0,dark]],-89,32)
  for (let i=0;i<12;i++) {
    const a = i*Math.PI/6
    housing.tube([[Math.cos(a)*21,-40,-89+Math.sin(a)*21,1.1],
      [Math.cos(a)*28,-30,-89+Math.sin(a)*28,1.2]],dark,6)
  }
  finish(reelSeat,housing,.39,.34)

  // The rotor and bail use the same timing as the approved crank.
  const rotor = new Group()
  reelSeat.add(rotor)
  rotor.position.set(0,.03,-.089)
  const bail = new Mesh(new TorusGeometry(.041,.00175,7,32,Math.PI),
    new MeshStandardMaterial({ color: brass, roughness: .23, metalness: .6 }))
  rotor.add(bail)
  const bridge = new Loft()
  for (const side of [-1,1])
    bridge.tube([[29*side,-30,0,5],[39*side,-20,0,4],[41*side,0,0,2.7]],jade)
  bridge.tube([[-36,20,0,3],[-33,24,0,4],[-29,28,0,2.6]],brass)
  finish(rotor,bridge,.42,.31)

  const spool = new Loft()
  turn(spool,[[10,12,dark],[11,32,brass],[14,32,brass],[15,27,dark],
    [39,27,dark],[40,32,brass],[43,32,brass],[45,29,jade],[46,7,jade]],-89)
  for (let i=0;i<14;i++) {
    const y = 15+1.72*i
    turn(spool,[[y,27,ivory],[y+.6,28.5,i%3 ? '#e3cc9c' : '#ad9267'],[y+1.72,27,ivory]],-89)
  }
  finish(reelSeat,spool,.23,.38)
  const arm = new Loft()
  arm.tube([[14,0,0,6],[-28,0,0,10],[-36,0,0,12],[-39,0,0,12],[-42,0,0,7],[-82,0,0,6]],brass)
  arm.tube([[-76,0,0,7],[-83,0,0,10],[-87,-6,0,8],[-91,-26,0,5],
    [-98,-48,0,6],[-101,-55,0,8],[-107,-55,0,7]],jade)
  arm.tube([[-105,-55,0,5],[-120,-55,0,5],[-124,-55,0,11],[-129,-55,0,11]],brass)
  finish(crank,arm,.46,.28)
  const cap = new Loft()
  for (const y of [-43,43]) turn(cap,[[y-3,11,dark],[y-2,16,brass],[y,17,jade],[y+2,16,brass],[y+3,10,dark]])
  finish(knob,cap,.38,.38)

  const eyes = Array.from({ length: 4 }, () => {
    const eye = new Group(), rim = new Loft()
    grip.add(eye)
    rim.strip(21,7,(i,a)=>{
      const t = i*Math.PI/10
      const r = 19+2.5*Math.cos(a)
      rim.vertex(r*Math.cos(t), r*Math.sin(t),-2.5*Math.sin(a), Math.cos(a)<-.15 ? dark : brass)
    })
    for (const side of [-1,1])
      rim.tube([[0,18,0,2],[0,26,side*11,1.8],[0,33,side*20,2.6]],dark,6)
    finish(eye,rim,.46,.25)
    return eye
  })

  // One continuous tapered blank. Transport the cross sections along the
  // original 18-segment centreline, including the bound feet of the guides.
  const sections = 18, sides = 12, tube = new Loft()
  const rows: Row[] = []
  for (let i=0;i<=sections;i++) {
    const r = 14.7-11.2*i/sections
    if (i%5===3) {
      for (const dy of [-24,-21,-19,0,16,18,21])
        rows.push([118*i+dy,r+1.1,Math.abs(dy)===21 || dy===18 ? brass : jade])
    } else rows.push([118*i,r,i%5===1 ? '#324648' : '#243135'])
  }
  tube.strip(rows.length,sides,(i,a)=>{
    const [y,r,c]=rows[i]!
    tube.vertex(r*Math.cos(a),y,-r*Math.sin(a),c)
  })
  const blank = finish(grip,tube,.32,.29)
  blank.frustumCulled = false
  const geometry = blank.geometry
  const positions = geometry.getAttribute('position'), normals = geometry.getAttribute('normal')
  const local = positions.array.slice(), restNormal = normals.array.slice()
  for (const attribute of [positions, normals])
    if (attribute instanceof BufferAttribute) attribute.setUsage(DynamicDrawUsage)
  const up = new Vector3(0,1,0), tangent = new Vector3(), centre = new Vector3(), point = new Vector3()
  const rotation = new Quaternion()

  function flex(bend: number, side: number) {
    centre.set(0,.23,0)
    let row = 0
    for (let i=1;i<=sections;i++) {
      const t = i/sections, angle = t*t*bend
      tangent.set(side*t*t, Math.cos(angle), -Math.sin(angle)).normalize()
      rotation.setFromUnitVectors(up,tangent)
      centre.addScaledVector(tangent,.118)
      while (row<rows.length && (i===sections || rows[row]![0]<=118*i)) {
        for (let j=row*sides;j<(row+1)*sides;j++) {
          point.fromArray(local,3*j)
          point.y -= .118*i
          point.applyQuaternion(rotation).add(centre)
          positions.setXYZ(j,point.x,point.y,point.z)
          point.fromArray(restNormal,3*j).applyQuaternion(rotation)
          normals.setXYZ(j,point.x,point.y,point.z)
        }
        row++
      }
      if (i%5===3) {
        const eye = eyes[(i-3)/5]!
        const scale = 1.12-.55*t
        eye.position.set(0,0,-.033*scale).applyQuaternion(rotation).add(centre)
        eye.quaternion.copy(rotation)
        eye.rotateX(Math.PI/2)
        eye.scale.setScalar(scale)
      }
    }
    positions.needsUpdate = true
    normals.needsUpdate = true
  }
  return { grip, reelSeat, crank, knob, bail, rotor, eyes, flex }
}
