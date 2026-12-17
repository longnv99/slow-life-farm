import { BoxGeometry, PointLight, Group, Mesh, MeshBasicMaterial, type Object3D } from 'three'
import { slots, teaTables, type Fixtures } from '../world/fixtures'
import { fireplace } from './hearth'
import { teaSet } from './tea'
import type { Body } from '../world/layout'
import { Parts, joint } from './parts'

const pine = '#ad7046', dark = '#57372c', trim = '#eac993', brass = '#f6b84b', green = '#416758'

export function furniture() {
  const group = new Group(), p = new Parts()
  const box = (color: string, x: number, y: number, z: number, w: number, h: number, d: number) =>
    p.add(new BoxGeometry(), color, x, y, z, w, h, d)

  for (let i = 0; i < 9; i++) box(i%2 ? '#476e60' : green, (i-4)*.204, 1.26, 0, .201, 2.48, .075)
  for (const side of [-1,1]) {
    box(dark, side*.86, 1.26, 0, .12, 2.48, .13)
    for (const y of [.15, 1, 2.35]) box(pine, 0, y, side*.05, 1.61, .14, .04)
    for (const y of [.36, 2.08]) box(dark, -.73, y, side*.065, .37, .075, .036)
    box(dark, .68, 1.16, side*.05, .13, .29, .057)
    p.oval(brass, .68, 1.17, side*.102, .063, .063, .055)
    for (const x of [-.37, 0, .37]) {
      box(trim, x, 1.8, side*.043, .32, .6, .028)
      box('#719591', x, 1.8, side*.057, .26, .54, .015)
    }
  }
  const door = p.finish(group)
  const store = [-1,1].map(side => {
    for (let i=0; i<10; i++) box(i%2 ? '#ae593f' : '#984930', (i-4.5)*.193,1.25,0,.19,2.48,.075)
    for (const s of [-1,1]) {
      for (const y of [.14,1.19,2.36]) box(trim,0,y,s*.056,1.92,.12,.034)
      for (const y of [.67,1.78])
        p.add(new BoxGeometry(),pine,0,y,s*.056,1.98,.096,.033,0,0,side*.48)
      box(dark,-side*.79,1.17,s*.085,.12,.33,.037)
      p.oval(brass,-side*.79,1.17,s*.14,.057,.068,.053)
    }
    return p.finish(group)
  })
  // The porch switch also controls a warm pendant inside the cabin.
  const pendant = new PointLight('#ffbd77',0,4,2)
  pendant.position.set(0,2.72,6)
  group.add(pendant)
  box(dark,0,4.66,6,.025,3.08,.025)
  p.oval(brass,0,3.13,6,.31,.085,.31)
  p.oval(dark,0,2.82,6,.18,.042,.18)
  p.finish(group)
  p.oval('#ebce9a',0,2.97,6,.178,.17,.178)
  const globe = p.finish(group)
  globe.material.emissive.set('#ffcf85')
  let last = -1
  const fire = fireplace(group)
  const trays = teaTables.map(table => teaSet(group,table))
  for (let i = 0; i < 7; i++) box(i%2 ? green : '#58816e', 0, .1+i*.183, 0, 1.6, .18, .065)
  for (const s of [-1,1]) {
    box(pine, s*.74, .65, 0, .13, 1.3, .112)
    box(trim, 0, .65+s*.585, 0, 1.6, .13, .115)
    box(brass, -.67, .6, s*.075, .045, .26, .045)
  }
  const shutter = p.finish(group)
  for (const panel of [door, shutter, ...store]) panel.castShadow = true
  box(pine, 0, .16, 0, 1.38, .31, .067)
  box(dark, 0, .025, .3, 1.37, .05, .58)
  for (const s of [-1,1]) {
    box(pine, s*.665, .14, .31, .05, .26, .55)
    box(brass, s*.095, .16, -.06, .035, .05, .07)
  }
  box(brass, 0, .16, -.094, .23, .04, .04)
  box(pine, 0, .15, .575, 1.37, .27, .05)
  const drawer = p.finish(group)
  box(dark, 0, .185, 0, .25, .37, .07)
  box(trim, 0, .185, .037, .2, .32, .025)
  const plate = p.finish(group)
  box(green, 0, 0, 0, .13, .205, .06)
  box(brass, 0, .065, .035, .064, .024, .01)
  const lever = p.finish(group)

  box(dark, 0, .16, 0, .72, .26, .35)
  for (let i = 0; i < 3; i++) box(pine, 0, .08+i*.095, 0, .76, .086, .37)
  for (const s of [-1,1]) box(green, s*.28, .16, 0, .052, .29, .38)
  for (let i = 0; i < 7; i++) {
    const x = (i-3)*.096, z = .074*Math.cos(i*3), y = .435 + .07*Math.sin(i*4)
    box(green, x, .35, z, .014, .22, .014)
    p.oval('#649052', x+.03, y-.068, z, .085, .036, .041, 0, i, .55)
    for (let j = 0; j < 5; j++) {
      const a = j*Math.PI*.4
      p.oval(i%2 ? '#f39269' : '#ffe9ad', x+.045*Math.cos(a), y, z+.045*Math.sin(a), .037, .029, .034)
    }
    p.oval(brass, x, y+.018, z, .035, .031, .035)
  }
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
    pendant.intensity += (target*19-pendant.intensity)*fade
    globe.material.emissiveIntensity = pendant.intensity*.09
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
  return { group, update, flowers, door, drawer, shutter, trays, store }
}
