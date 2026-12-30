import { useEffect, useMemo } from 'react'
import {
  BufferAttribute, BufferGeometry, CatmullRomCurve3, DataTexture, LinearFilter, LinearMipmapLinearFilter,
  QuadraticBezierCurve3, RepeatWrapping, TorusGeometry, TubeGeometry, Vector3,
} from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import type { Batch } from './batch'

const sides = [-1.35, 1.35]
const rows = [-18.55, -15.45, -12.35]
const pine = ['#c39267', '#d3a177', '#ca996d', '#dfae82', '#bd895f']

export function deck(b: Batch) {
  b.finishWood('rough')
  for (let i = 0; i < 25; i++) {
    const z = -18.83 + i * .34
    b.board(pine[i % pine.length]!, 0, -.051, z, 2.6, .14, .324)
    // Dark forged heads sit just proud of the plank, staggered across the grain.
    for (const side of [-1, 1])
      b.put('box', i % 4 ? '#49382d' : '#665340', side*1.104, .017, z + side*.046,
        .029, .011, .029, 0, side*(.57 + i%3*.12))
  }
  for (const x of sides) {
    b.put('plank', '#925732', x*.82, -.186, -14.75, .164, .143, 8.5)
    for (const [j, z] of rows.entries()) {
      const lamp = x < 0 && j === 0
      // The lantern has its own post above the shoe. Keep the grain continuous through the waterline.
      const top = lamp ? .019 : .977
      b.put('plank', '#c58049', x, (top-1)/2, z, .34, 1+top, .34)
      b.put('box', '#45403a', x, -.039, z, .36, .122, .36)
      if (lamp) continue
      // Chamfer the last 36 mm, preserving the bird perch at 1.013 m.
      b.put('cap', '#da995a', x, .995, z, .34, .036, .34)
      b.put('box', '#3b3836', x, .886, z, .351, .069, .351)
      b.put('box', '#746356', x, .918, z, .354, .007, .354)
      // Turn the narrow end of the shared tapered cylinder out as a rivet.
      const side = Math.sign(x)
      b.put('pot', '#cbb299', x-side*.181, .886, z, .042, .014, .042, 0, 0, -side*Math.PI/2)
      b.put('pot', '#cbb299', x, .886, z+.181, .042, .014, .042, -Math.PI/2)
    }
  }
  b.finishWood('plain')
}

// Metre UVs keep the three strands at the same pitch along the spans and hitches.
const pitch = .042
function hemp(path: QuadraticBezierCurve3 | CatmullRomCurve3, steps: number, radius: number, facets: number) {
  const tube = new TubeGeometry(path, steps, radius, facets)
  const uv = tube.getAttribute('uv'), repeats = path.getLength()/pitch
  for (let i=0; i<uv.count; i++) uv.setX(i, uv.getX(i)*repeats)
  return tube
}

export function dockRopes(low = false) {
  // The centre of each shallow parabola hangs .40 m above the deck. Ends
  // terminate inside the wood so the rope meets the bindings at the faces.
  return mergeGeometries(sides.flatMap(x => rows.slice(0, 2).map(z =>
    hemp(new QuadraticBezierCurve3(
      new Vector3(x, .823, z),
      new Vector3(x, -.023, z + 1.55),
      new Vector3(x, .823, z + 3.1),
    ), low ? 14 : 22, .032, low ? 5 : 7),
  )))
}

// Move the eight centreline samples of a torus out to the four bevels,
// retaining the round cross-section and a whole number of twists per turn.
function binding(r: number, low: boolean) {
  const ring = new TorusGeometry(r, .031, low ? 5 : 6, 8).rotateZ(Math.PI/8)
  const pos = ring.getAttribute('position'), uv = ring.getAttribute('uv')
  const q = r-.038, corner = Math.SQRT2*(r-q)
  const repeats = Math.round(4*(2*q+corner)/pitch)
  const offset = (v: number) => Math.sign(v)*(Math.abs(v) > .7 ? r : q)-r*v
  for (let i=0; i<pos.count; i++) {
    const u = uv.getX(i)
    const angle = 2*Math.PI*u+Math.PI/8
    pos.setXY(i, pos.getX(i)+offset(Math.cos(angle)), pos.getY(i)+offset(Math.sin(angle)))
    const side = Math.floor(u*4)
    const fraction = u*4 === side ? 0 : corner/(2*q+corner)
    uv.setX(i, (side+fraction)*repeats/4)
  }
  return ring.rotateX(Math.PI/2)
}

export function dockHemp(low: boolean) {
  const pieces = [dockRopes(low)]
  const post = binding(.194, low), lamp = binding(.119, low)
  for (const x of sides) for (const [j,z] of rows.entries()) {
    const underLamp = x < 0 && j === 0
    const ring = underLamp ? lamp : post
    for (const layer of [-1, 1])
      pieces.push(new BufferGeometry().copy(ring).rotateX(.046*Math.sign(x)).translate(x, .735 + layer*.028, z))
    // Tuck the ends underneath the turns and cross over the inward face.
    const point = (out: number, up: number, along: number) =>
      new Vector3(x-Math.sign(x)*((underLamp ? .095 : .17)+out), .735+up*.82, z+along)
    pieces.push(hemp(new CatmullRomCurve3([
      point(0, .051, -.064), point(.045, .086, -.035), point(.079, .047, -.01),
      point(.081, -.056, .044), point(.033, -.086, .029), point(.002, 0, .011),
      point(.032, .082, .049), point(.077, .082, .033), point(.114, .005, -.003),
      point(.077, -.064, -.049), point(0, -.05, -.055),
    ]), low ? 14 : 22, .025, low ? 5 : 6))
  }
  const geometry = mergeGeometries(pieces)
  const p = geometry.getAttribute('position'), tint = new Uint8Array(3*p.count)
  // Preserve the darker hemp beneath the lamp without a second material.
  for (let i=0; i<p.count; i++) {
    const distance = Math.abs(p.getX(i)+1.35) + Math.abs(p.getZ(i)+18.55)
    tint.fill(255*Math.min(1, .24+distance*.68), 3*i, 3*i+3)
  }
  geometry.setAttribute('color', new BufferAttribute(tint, 3, true))
  return geometry
}

// Bake helical grooves and fine fibres once. Mips filter them at a distance.
function hempMap() {
  const size = 64, texels = new Uint8Array(4*size*size)
  for (let i=0; i<size*size; i++) {
    const u = i%size/size, v = Math.floor(i/size)/size
    const phase = Math.PI*2*(u+3*v)
    const strand = .5+.5*Math.cos(phase)
    const fibre = Math.sin(phase*7-2*Math.PI*v) + .6*Math.sin(phase*9+4*Math.PI*v)
    const value = 56+180*strand**.33+20*fibre
    texels.fill(Math.min(255,value), i*4, i*4+3)
    texels[i*4+3] = 255
  }
  const map = new DataTexture(texels, size, size)
  map.wrapS = map.wrapT = RepeatWrapping
  map.magFilter = LinearFilter
  map.minFilter = LinearMipmapLinearFilter
  map.generateMipmaps = true
  map.needsUpdate = true
  return map
}

export function Deck({ low }: { low: boolean }) {
  const rope = useMemo(() => dockHemp(low), [low])
  const map = useMemo(hempMap, [])
  useEffect(() => () => rope.dispose(), [rope])
  useEffect(() => () => map.dispose(), [map])
  return (
    <mesh castShadow geometry={rope}>
      <meshStandardMaterial vertexColors map={map} color="#f8c985" roughness={.94} />
    </mesh>
  )
}
