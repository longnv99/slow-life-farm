import { joinery } from './joinery'
import { storeDoors } from './storeDoor'
import { arrangement } from './flowers'
import { BoxGeometry, PointLight, Group, Mesh, MeshBasicMaterial, type Texture, type Object3D } from 'three'
import { slots, teaTables, type Fixtures } from '../world/fixtures'
import { fireplace } from './hearth'
import { teaSet } from './tea'
import type { Body } from '../world/layout'
import { Parts, joint } from './parts'

const pine = '#ad7046', dark = '#57372c', trim = '#eac993', brass = '#f6b84b', green = '#416758'

export function furniture(map: Texture | null = null) {
  const group = new Group(), p = new Parts()
  const box = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    p.add(new BoxGeometry(), color, x, y, z, w, h, d)

  const { door, shutter, drawer } = joinery(group,map)
  const store = storeDoors(group)
  // The porch switch also controls a warm pendant inside the cabin.
  const pendant = new PointLight('#ffca86',0,3.98,2)
  pendant.position.set(0,2.72,6)
  group.add(pendant)
  box(dark,0,4.66,6,.025,3.08,.025)
  p.oval(brass,0,3.13,6,.31,.085,.31)
  p.oval(dark,0,2.82,6,.18,.042,.18)
  // Sewn pillows share the opaque, stationary furnishing draw.
  for (const s of [-1,1]) {
    p.oval('#ffeaca',3.35+s*.46,.812,9.166,.454,.16,.393,.1,s*.06,0,16)
    p.oval('#eed7aa',3.35+s*.46,.81,9.166,.467,.032,.402,.1,s*.06,0,16)
  }
  p.finish(group)
  p.oval('#ebce9a',0,2.97,6,.178,.17,.178)
  const globe = p.finish(group)
  globe.material.emissive.set('#ffcf85')
  let last = -1
  const fire = fireplace(group)
  const trays = teaTables.map(table => teaSet(group,table))
  for (const panel of [door, shutter, ...store]) panel.castShadow = true
  box(dark, 0, .185, 0, .25, .37, .07)
  box(trim, 0, .185, .037, .2, .32, .025)
  const plate = p.finish(group)
  box(green, 0, 0, 0, .13, .205, .06)
  box(brass, 0, .065, .035, .064, .024, .01)
  const lever = p.finish(group)

  box(dark, 0, .16, 0, .72, .26, .35)
  for (let i = 0; i < 3; i++) box(pine, 0, .08+i*.095, 0, .76, .086, .37)
  for (const s of [-1,1]) box(green, s*.28, .16, 0, .052, .29, .38)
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
  function update(f: Fixtures, camera?: Object3D, steady = false) {
    align(door, f.door.body)
    store.forEach((leaf,i) => align(leaf,f.store[i]!.body))
    fire(f,steady)
    const fade = last < 0 || f.clock < last ? 1 : 1-Math.exp(-9*(f.clock-last))
    last = f.clock
    const target = f.brightness('porch-light')
    pendant.intensity += (target*24-pendant.intensity)*fade
    globe.material.emissiveIntensity = Math.sqrt(pendant.intensity/24)*.84
    align(shutter, f.window.body)
    align(drawer, f.drawer.body)
    drawer.position.z -= f.drawer.body.d/2 - .06
    align(plate, f.switch)
    lever.position.copy(plate.position)
    lever.position.y += .185
    lever.position.z += .064
    lever.rotation.x = f.light === 'auto' ? 0 : f.light === 'on' ? -.41 : .41
    align(flowers, f.flowers)
    markers.visible = !!f.preview
    flowers.visible = !f.preview
    if (f.preview) {
      align(origin, f.flowers)
      align(ghost, f.preview)
      ghost.position.y += .035
      ghost.material.color.set(f.reason ? '#ff775b' : '#a4ffd1')
    }
    let grip
    for (const tray of trays) grip = tray.update(f,camera,steady) ?? grip
    return grip
  }
  return { group, update, pendant, flowers, door, drawer, shutter, trays, store }
}
