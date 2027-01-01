import type { ServingGrip } from './hands'
import { windowCup } from './radio'
import { interior } from './interior'
import { joinery } from './joinery'
import { storeDoors } from './storeDoor'
import { arrangement } from './flowers'
import { BoxGeometry, PlaneGeometry, PointLight, Group, Mesh, MeshBasicMaterial, type Texture, type Object3D } from 'three'
import { roomSwitchRise, windowEye } from '../world/cabin'
import { slots, teaTables, type Fixtures } from '../world/fixtures'
import { fireplace } from './hearth'
import { chinaPattern, teaSet } from './tea'
import type { Body } from '../world/layout'
import { Parts, joint } from './parts'

const pine = '#ad7046', dark = '#57372c', trim = '#eac993', brass = '#f6b84b', green = '#416758'

export function furniture(map: Texture | null = null) {
  const group = new Group(), p = new Parts()
  const box = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    p.add(new BoxGeometry(), color, x, y, z, w, h, d)

  const { door, pane, shutter, drawer } = joinery(group,map)
  const store = storeDoors(group)
  const room = interior(group,map)
  // The bedroom lamp is evaluated on room surfaces, without a new scene light.
  const pendant = new PointLight('#ffca86',0,3.98,2)
  const dining = teaTables.find(t=>t.id==='dining')!
  pendant.position.set(dining.x,2.47,dining.z)
  group.add(pendant)
  let last = -1
  const fire = fireplace(group)
  const china = joint(group)
  const pattern=chinaPattern()
  const sip = windowCup(china,pattern)
  const trays = teaTables.map(table => teaSet(china,table,pattern))
  for (const panel of [door, shutter, ...store]) panel.castShadow = true
  // Fixed plates share a batch. The warm rocker sits above the green porch switch.
  for (const y of [.185, .185 + roomSwitchRise]) {
    box(dark, 0, y, 0, .25, .37, .07)
    box(trim, 0, y, .037, .2, .32, .025)
  }
  const plate = p.finish(group)
  function rocker(color: string, mark: string) {
    box(color, 0, 0, 0, .13, .205, .06)
    box(mark, 0, .065, .035, .064, .024, .01)
    return p.finish(group)
  }
  const porchLever = rocker(green, brass)
  const roomLever = rocker('#dd822e', '#fff1ce')

  // Ground the planter at its socket. Leave the top open around the stems.
  // Only the exposed faces of the upper boards and straps need triangles.
  box('#543522', 0, .134, 0, .70, .268, .31)
  for (const y of [.054, .156]) box(pine, 0, y, 0, .76, .094, .37)
  const half = Math.PI / 2
  for (let side = 0; side < 4; side++) {
    const yaw = side * half, dx = Math.sin(yaw), dz = Math.cos(yaw)
    const width = side % 2 ? .37 : .76, depth = side % 2 ? .38 : .185
    p.add(new PlaneGeometry(), pine, dx*depth, .258, dz*depth, width, .11, 1, 0, yaw)
    p.add(new PlaneGeometry(), dark, dx*(depth-.03), .29, dz*(depth-.03), width-.06, .046, 1, 0, yaw+Math.PI)
    p.add(new PlaneGeometry(), '#d89b65', dx*(depth-.015), .313, dz*(depth-.015),
      side % 2 ? .03 : .76, side % 2 ? .31 : .03, 1, -half)
  }
  for (const s of [-1,1]) for (const x of [-.28,.28]) {
    p.add(new PlaneGeometry(), green, x, .15, s*.186, .052, .3, 1, 0, s < 0 ? Math.PI : 0)
  }
  p.pieces.push(arrangement('tray'))
  const flowers = p.finish(group)
  const ghost = new Mesh(flowers.geometry, new MeshBasicMaterial({ transparent: true, opacity: .57, depthWrite: false }))
  const origin = new Mesh(flowers.geometry, new MeshBasicMaterial({ color: '#ffe4ac', transparent: true, opacity: .12, depthWrite: false }))
  const markers = joint(group)
  markers.add(ghost, origin)
  for (const { x, z } of slots) {
    for (const s of [-1,1]) {
      box(trim, x, .033, z+s*.42, .85, .012, .027)
      box(trim, x+s*.42, .033, z, .027, .012, .85)
    }
  }
  p.finish(markers)

  function align(node: Object3D, b: Body) {
    node.position.set(b.x, b.base ?? 0, b.z)
    node.rotation.y = b.yaw ?? 0
  }
  function setLever(node: Object3D, f: Fixtures, b: Body) {
    node.position.set(b.x, b.base! + b.h/2, b.z + .064)
    node.rotation.x = f.rockerAngle(b)
  }
  function update(f: Fixtures, camera?: Object3D, steady = false, day=1, calmFire=steady, playing=false, calm=steady, sit=0, low=false, sky?:Parameters<typeof room.illuminate>[7]) {
    align(door, f.door.body)
    store.forEach((leaf,i) => align(leaf,f.store[i]!.body))
    const fade = last < 0 || f.clock < last ? 1 : 1-Math.exp(-9*(f.clock-last))
    last = f.clock
    const target = f.brightness('room-light')
    pendant.intensity += (target*24-pendant.intensity)*fade
    const range=camera ? Math.hypot(camera.position.x,camera.position.z-6) : 0
    // The side and rear walls hide the dense interior from the farm.
    const behind=camera && range>9 && camera.position.z>2.6
    fire.update(f,calmFire,!behind && range<29)
    if (calm) f.alignWindow(true)
    room.illuminate(f,pendant.intensity/24, behind ? Infinity : range, day, sit, calm, low, sky)
    // Keep the lap under the moving eye while the hips are on the pad.
    // Draw the knees back below the cushion before crossing its front edge.
    const legs=room.legs
    legs.visible=sit>.65
    if (legs.visible) {
      const shift=(1-sit)/.35
      const tuck=shift*shift*(3-2*shift)
      const dx=camera ? camera.position.x-windowEye.x : 0
      const dz=camera ? camera.position.z-windowEye.z : 0
      legs.position.set(Math.min(.035,dx)-.31*tuck,-.56*tuck,dz)
    }
    room.tune(playing)
    china.visible=!behind && range<16
    align(shutter, f.window.body)
    align(drawer, f.drawer.body)
    drawer.position.z -= f.drawer.body.d/2 - .06
    align(plate, f.switch)
    setLever(porchLever, f, f.switch)
    setLever(roomLever, f, f.roomSwitch)
    align(flowers, f.flowers)
    markers.visible = !!f.preview
    flowers.visible = !f.preview
    if (f.preview) {
      align(origin, f.flowers)
      align(ghost, f.preview)
      ghost.position.y += .035
      ghost.material.color.set(f.reason ? '#ff775b' : '#a4ffd1')
    }
    let grip:ServingGrip|undefined = china.visible ? sip(f,camera,steady,calm) : undefined
    if (china.visible) for (const tray of trays) grip = tray.update(f,camera,steady) ?? grip
    return grip
  }
  const windowTurn = [room.dial, room.rug, fire.masonry, pane]
  return { group, legs:room.legs, windowTurn, drape: room.drape, update, pendant, flowers, door, drawer, shutter, trays, store }
}
