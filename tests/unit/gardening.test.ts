import { worldVersion } from '../../src/persistence/world'
import { expect, it } from 'vitest'
import { Mesh, MeshStandardMaterial, PerspectiveCamera, Vector3 } from 'three'
import { homePose } from '../../src/core/preview'
import { crops, varieties } from '../../src/farm/config'
import { FarmSession } from '../../src/farm/session'
import { Interaction } from '../../src/world/interaction'
import { bodies, land } from '../../src/world/layout'
import { hands } from '../../src/render/hands'
import { presentContacts } from '../../src/render/contact'
import { valveTurn } from '../../src/render/gardenRig'
import { expanded } from '../fullFarm'

function setup() {
  const s = new FarmSession(() => {})
  s.status = 'ready'
  for (const p of Object.values(s.farm.plots)) p.tilled = true
  return s
}
const pose = (n: number) => {
  const p = bodies.find(b => b.id === 'plot-'+n)!
  // Stand on the south edge. The north approach to 01 is behind the sign.
  return { ...homePose(), x: p.x, z: p.z+1.5, yaw: 0, pitch: -.8 }
}

for (const touch of [false,true]) {
  it('F05 locks seed, skips occupied and locked, stops on depletion, release or switch / touch='+touch, () => {
    const s = setup(), i = new Interaction(s)
    const f = s.farm
    f.inventory['seed-carrot'] = 2
    f.plots['plot-2']!.cropId = 'lettuce'
    i.update(pose(1),{supply:'carrot'},0)
    i.update(pose(1),'act',1/60,true,false,touch,false,'plot-1',42)
    for (const n of [2,25,1,3,4]) i.update(pose(n),undefined,1/60,true,false,touch)
    expect(s.farm.inventory['seed-carrot']).toBe(0)
    expect([1,2,3,4].map(n=>s.farm.plots['plot-'+n]!.cropId)).toEqual(['carrot','lettuce','carrot',null])
    expect(s.contacts.snapshot().map(c=>[c.intent.press,c.intent.id])).toEqual([[42,'plot-1'],[42,'plot-3']])
    expect(i.hud(pose(4)).usingTool).toBe(false)
    i.update(pose(4),{supply:'tomato'},0)
    i.update(pose(4),'act',1/60,true,false,touch)
    i.update(pose(5),undefined,1/60,false,false,touch)
    i.update(pose(5),undefined,1/60,true,false,touch)
    expect(s.farm.plots['plot-5']!.cropId).toBeNull()
    i.update(pose(5),'act',1/60,true,false,touch)
    i.update(pose(6),{supply:'lettuce'},1/60,true,false,touch)
    i.update(pose(6),undefined,1/60,true,false,touch)
    expect(s.farm.plots['plot-6']!.cropId).toBeNull()
  })

  it('F09 ignores revisited ripe IDs, stops before partial yield / touch='+touch, () => {
    const s = setup(), i = new Interaction(s)
    s.farm.inventory.tomato = 20*99-6
    for (const n of [1,2,3,4]) Object.assign(s.farm.plots['plot-'+n]!,
      {cropId:'tomato',growthMinutes:n === 2 ? 15 : 18, fertilized:true})
    i.update(pose(1),4,0)
    i.update(pose(1),'act',1/60,true,false,touch)
    s.farm.plots['plot-1']!.growthMinutes = 18
    for (const n of [2,25,1,3]) i.update(pose(n),undefined,1/60,true,false,touch)
    expect(i.hud(pose(3)).message).toContain('+6')
    i.update(pose(4),undefined,1/60,true,false,touch)
    expect(i.hud(pose(4)).usingTool).toBe(false)
    expect(i.hud(pose(4)).message).toContain('Túi đầy')
    expect(s.farm.inventory.tomato).toBe(1980)
    expect([1,2,3,4].map(n=>s.farm.plots['plot-'+n]!.harvestCount)).toEqual([1,0,1,0])
    expect(s.farm.plots['plot-1']!.fertilized).toBe(true)
  })
}

it('F05 releasing seed hold still stops with toggle watering enabled', () => {
  const s = setup(), i = new Interaction(s)
  i.update(pose(1),2,0)
  i.update(pose(1),'act',1/60,true,true)
  i.update(pose(2),undefined,1/60,false,true)
  expect(i.hud(pose(2)).usingTool).toBe(false)
  expect(s.farm.plots['plot-1']!.cropId).toBe('lettuce')
  expect(s.farm.plots['plot-2']!.cropId).toBeNull()
})

it('F08 leaf sound and pulse on detachment only, even when multiple ticks share a frame', () => {
  const s = setup(), events: (number|string)[] = []
  const emit = (value:string|number) => { events.push(value) }
  Object.assign(s.farm.plots['plot-2']!,{cropId:'lettuce',growthMinutes:8})
  s.perform('plot-2','pick','lettuce')
  presentContacts(s.contacts,.239,{play:emit,care:emit},emit)
  expect(events).toEqual([])
  for (const time of [.24,.31,.42]) presentContacts(s.contacts,time,{play:emit,care:emit},emit)
  expect(events).toEqual(['pick',9])
})

it('F06/F12 one shared cooldown, skips full and bare soil, outside unchanged', () => {
  const s = setup()
  s.farm = expanded()
  const plots = s.farm.plots
  for (const p of Object.values(plots)) p.tilled = true
  plots['glass-3']!.moisture = 100
  plots['glass-4']!.tilled = false
  s.perform('glass-2','water','lettuce')
  s.time = .999
  s.irrigate()
  expect(s.farm.plots['glass-1']!.moisture).toBe(40)
  expect(s.farm.plots['glass-2']!.moisture).toBe(40)
  for (const id of ['glass-3','glass-4','plot-1']) expect(s.farm.plots[id]).toBe(plots[id])
  s.time = 1
  s.perform('glass-1','water','lettuce')
  expect(s.farm.plots['glass-1']!.moisture).toBe(40)
  s.irrigate()
  expect(s.farm.plots['glass-2']!.moisture).toBe(80)
  expect(valveTurn(.21)).toBe(0)
  expect(valveTurn(.56)).toBeGreaterThan(1)
  expect(valveTurn(1.4)).toBe(0)
})

it('F08 every variety travels on the saved mesh to the moving basket, with no replay or simulation writes', async () => {
  const rig = hands(), camera = new PerspectiveCamera(70,16/9,.04,420)
  const p = pose(2)
  camera.position.set(p.x,land.level+1.65,p.z)
  camera.rotation.set(p.pitch,p.yaw,0,'YXZ')
  const point = new Vector3(), palm = new Vector3()
  const s = setup()
  await s.load(async () => ({
    load: async () => null, backup: async () => null,
    commit: async (data,rev) => ({data,revision:(rev ?? 0)+1,savedAt:1,schemaVersion: worldVersion}),
  }))
  rig.motion.reset(4)
  for (const [i,crop] of varieties.entries()) {
    const hz = [30,60,90,144][i%4]!
    Object.assign(s.farm.plots['plot-2']!,{cropId:crop,growthMinutes:crops[crop].minutes,harvestCount:0})
    const start = s.time
    s.perform('plot-2','pick',crop)
    const snapshot = JSON.stringify(s.farm)
    await s.flush()
    expect(s.effect!.intent).toMatchObject({state:'saved',revision:i+1})
    let grabbed = false
    for (let j=0;j<=hz;j++) {
      const age = j/hz
      s.time = start+age
      rig.update(camera,p,s,4,1/hz,0,i%2===0,0)
      const items = rig.basket.group.children.filter(m=>m.visible && m.name===crop) as Mesh[]
      expect(items.length).toBe(crops[crop].yield)
      const first = items[0]!
      if (age < .23) expect((first.material as MeshStandardMaterial).opacity).toBe(0)
      if (age >= .49 && age < .63) {
        grabbed = true
        expect(first.getWorldPosition(point).distanceTo(rig.right.socket.getWorldPosition(palm))).toBeLessThan(.025)
      }
      if (age > .85) expect(first.position.z).toBeLessThan(-.09)
    }
    expect(grabbed).toBe(true)
    expect(JSON.stringify(s.farm)).toBe(snapshot)
  }
})
