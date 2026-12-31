import { expect, it, vi } from 'vitest'
import { homePose } from '../../src/core/preview'
import { crops, varieties } from '../../src/farm/config'
import { act, createFarm, type Farm } from '../../src/farm/farm'
import { decorations, slots, type Placement } from '../../src/farm/homestead'
import { FarmSession } from '../../src/farm/session'
import { exportWorld, importWorld, worldVersion } from '../../src/persistence/world'
import { displayCase } from '../../src/render/decor'
import { anchors, fits, proxy } from '../../src/world/decor'
import { targetAt, travel, walkable } from '../../src/world/navigation'

const snap = (data: Farm) => ({ schemaVersion:worldVersion, data, revision:4, savedAt:2 })
const aim = (i:number) => {
  const {x,z} = anchors[i]!
  return { ...homePose(), x:i<2?3.9:x, z:i<2?z:8.43, yaw:i<2?-Math.PI/2:Math.PI,
    pitch:Math.atan2(-.6,i<2?.68:.97) }
}
async function setup(f=createFarm()) {
  const s = new FarmSession(()=>{})
  const commit = vi.fn(async (data: Farm) => snap(data))
  await s.load(async()=>({load:async()=>snap(f),backup:async()=>null,commit}))
  return {s,commit}
}

it.each(decorations)('07D H12–14 LIFE-04 %s never fits the door, fits every slot, rotates and cancels',async id=>{
  const {s,commit} = await setup()
  const door = {...homePose(),x:2.18,z:3.6,pitch:-.42}
  expect(s.lift(id)).toBe(true)
  expect(s.place(door)).toBe('')
  expect(s.decor.reason).toBe('Chừa lối cửa')
  for (let i=0;i<slots.length;i++) for (const rotation of [90,180,270,0]) {
    const b = s.decor.aim(aim(i),s.layout,s.obstacles,true)!
    expect(s.decor.reason).toBe('')
    expect(s.decor.held).toEqual({id,slot:slots[i],rotation})
    expect(fits(b,anchors[i]!.shelf)).toBe(true)
    expect(fits({...b,x:2.18,z:2.15},anchors[i]!.shelf)).toBe(false)
  }
  s.decor.cancel()
  expect(s.layout).toEqual([])
  expect(commit).not.toHaveBeenCalled()
})

it('07D LIFE-04 filled world survives v7, can pick every object, keeps paths and door arc clear',async()=>{
  const {s,commit} = await setup()
  const model = displayCase()
  for (const [i,id] of decorations.slice(0, slots.length).entries()) {
    expect(s.lift(id)).toBe(true)
    s.decor.aim(aim(i),s.layout,s.obstacles,true)
    const piece = model.update(s)!
    piece.geometry.computeBoundingBox()
    const {min,max} = piece.geometry.boundingBox!
    expect(Math.max(-min.x,max.x,-min.z,max.z)).toBeLessThanOrEqual(.2)
    expect(max.y).toBeLessThanOrEqual(proxy(s.decor.held!).h+.002)
    expect(s.place(aim(i))).toBeTruthy()
    expect(s.place(aim(i))).toBe('')
    await s.flush()
  }
  expect(commit).toHaveBeenCalledTimes(slots.length)
  const {s:loaded} = await setup(importWorld(exportWorld(snap(s.farm))).data)
  expect(loaded.layout).toEqual(decorations.slice(0, slots.length).map((id,i)=>({id,slot:slots[i],rotation:90})))
  expect(loaded.fixtures.door.toggle(homePose(),[])).toBe(true)
  loaded.fixtures.door.reset(true)
  for (const [i,id] of decorations.slice(0, slots.length).entries())
    {
      const pose = aim(i)
      const b = proxy(loaded.layout[i]!)
      pose.pitch = Math.atan2(b.base!+b.h/2-1.65,Math.hypot(pose.x-b.x,pose.z-b.z))
      expect(targetAt(pose,loaded.targets())?.id).toBe('decor-'+id)
    }
  loaded.fixtures.drawer.reset(true)
  for (const turn of [3.96, 4.04, 4.12]) {
    let point = { x: 0, z: 0 }
    const route = [[2.18,0],[2.18,turn],[-3.36,turn],[-3.36,5.36],[-3.36,turn],
      [0,turn],[0,7.11],[1.36,7.11],[1.36,8.51],[1.36,7.11],[3.94,7.11],
      [3.94,8.51],[3.94,5.66],[3.94,7.11],[0,7.11],[0,7.72],[-2.51,7.72],[-2.51,8.4]] as const
    for (const [x,z] of [...route,...[...route].reverse(),[0,0] as const]) {
      expect(walkable(x,z,loaded.obstacles)).toBe(true)
      point = travel(point, x-point.x, z-point.z, loaded.obstacles)
      expect(point.x).toBeCloseTo(x, 5)
      expect(point.z).toBeCloseTo(z, 5)
    }
  }
  expect(loaded.fixtures.door.toggle(homePose(),[])).toBe(true)
  expect(loaded.lift('books')).toBe(true)
  expect(loaded.place(aim(0))).toBe('')
  expect(loaded.decor.reason).toContain('đã có')
  expect(loaded.place(aim(7),true)).toBeTruthy()
  await loaded.flush()
  expect(loaded.layout).toHaveLength(slots.length - 1)
})

it('07D H14 rechecks range, occlusion and original after write failure', async()=>{
  const f=createFarm()
  const original:Placement = {id:'clock',slot:'snap-01',rotation:180}
  f.homestead.decorations=[original]
  const {s,commit} = await setup(f)
  expect(s.lift('clock')).toBe(true)
  s.decor.aim(aim(1),s.layout,s.obstacles)
  expect(s.place({...aim(1),grounded:false})).toBe('')
  expect(s.decor.reason).toContain('gần')
  expect(s.decor.confirm(aim(1),s.layout,[{...proxy(original),x:4.21,z:anchors[1]!.z,h:1.5}])).toBeUndefined()
  expect(s.decor.reason).toContain('che')
  commit.mockRejectedValueOnce(Error('quota'))
  s.place(aim(1))
  expect(s.lift('lantern')).toBe(false)
  await s.flush()
  expect(s.status).toBe('error')
  expect(s.layout).toEqual([original])
})

it('07D H16 LIFE-05 creative suspends time, inventory, trades and writes until discarded',async()=>{
  const farm = createFarm()
  farm.inventory.carp = 1
  farm.journal.carp = { count: 3, kept: 3, sold: 1, consumed: 1, cm: 35, kg: 1 }
  farm.homestead.recipes = ['grilledFish']
  const {s,commit}=await setup(importWorld(exportWorld(snap(farm))).data)
  const before=structuredClone(s.farm)
  s.tryLayout()
  s.lift('vase')
  expect(s.place(aim(0))).toBeTruthy()
  s.step(2,true,'rain',aim(0))
  s.changeSpeed(4)
  s.perform('plot-1','till','lettuce')
  expect(s.startMeal(s.farm, {kind:'cook', id:'grilledFish', fish:'carp'})).toBe(false)
  await s.exchange(s.farm,{kind:'buy',id:'egg',quantity:1})
  expect(await s.manualSave()).toBe(false)
  expect(s.layout).toHaveLength(1)
  expect(s.farm).toEqual(before)
  expect(s.journalFarm).toEqual(before)
  expect(importWorld(exportWorld(snap((await s.snapshot()).data))).data).toEqual(before)
  s.discardLayout()
  expect(s.layout).toEqual([])
  expect(s.time).toBe(0)
  expect(commit).not.toHaveBeenCalled()
})

it('07D H15 marks a new page only on the first saved encounter',async()=>{
  const f=createFarm()
  const a=f.herd.animals[0]!
  const {s}=await setup(f)
  expect(s.newEntry).toBe(false)
  s.care(a.id,homePose())
  await s.flush()
  expect(s.newEntry).toBe(true)
  s.newEntry=false
  s.time+=60
  s.care(a.id,homePose())
  await s.flush()
  expect(s.newEntry).toBe(false)
})

it.each(varieties)('07D H15 LIFE-06 %s unlock once, only on successful harvest',id=>{
  let f=createFarm()
  for (let i=0;i<2;i++) {
    Object.assign(f.plots['plot-1']!,{tilled:true,cropId:id,growthMinutes:crops[id].minutes})
    const full = {...f,inventory:{...f.inventory,egg:24*99}}
    expect(act(full,'plot-1','pick',id,0).ok).toBe(false)
    expect(f.homestead.crops).toEqual(i?[id]:[])
    const result=act(f,'plot-1','pick',id,0)
    if (!result.ok) throw Error(result.message)
    f=importWorld(exportWorld(snap(result.farm))).data
    expect(f.homestead.crops).toEqual([id])
  }
})

it('VA-08A legacy v6 with all shelves full stays readable in each orientation',async()=>{
  for(const rotation of [0,90,180,270] as const) {
    const farm=createFarm()
    const layout=decorations.map((id,i)=>({id,slot:slots[i]!,rotation}))
    farm.homestead.decorations=layout
    const saved=exportWorld(snap(farm))
    const {s,commit}=await setup(importWorld(saved).data)
    expect(s.layout).toEqual(layout)
    for(const [i,p] of layout.entries()){
      const pose=aim(i), b=proxy(p)
      pose.pitch=Math.atan2(b.base!+b.h/2-1.65,Math.hypot(pose.x-b.x,pose.z-b.z))
      expect(walkable(pose.x,pose.z,s.obstacles)).toBe(true)
      for(const touch of [false,true])expect(targetAt(pose,s.targets(),touch)?.id).toBe(b.id)
    }
    expect(commit).not.toHaveBeenCalled()
  }
})

it('Aquarium C leaves both original end caps and an 84.5 cm aisle with separate interaction targets', async()=>{
  const {s} = await setup()
  const {bodies} = await import('../../src/world/layout')
  const {Interaction} = await import('../../src/world/interaction')
  const tank = bodies.find(b=>b.id==='aquarium')!
  const sofa = bodies.find(b=>b.id==='sofa')!
  expect(tank.x-tank.w/2-sofa.x-sofa.w/2).toBeCloseTo(.845)
  expect(anchors[0]).toMatchObject({slot:'snap-01',x:4.64,z:5.66})
  expect(anchors[1]).toMatchObject({slot:'snap-05',x:4.64,z:7.7})
  expect(anchors[2]).toMatchObject({slot:'snap-06',z:9.4})
  expect(anchors[2]!.x).toBeCloseTo(-4.52, 12)
  for (const touch of [false,true]) {
    const pose = {...homePose(), x:3.9,z:6.65,yaw:-Math.PI/2,pitch:-.75}
    const hand = new Interaction(s)
    const open = vi.spyOn(s,'visit')
    hand.update(pose,undefined,1/60,false,false,touch)
    expect(hand.target?.id).toBe('aquarium')
    hand.update(pose,'act',1/60,true,false,touch)
    expect(open).toHaveBeenCalledWith('aquarium')
    open.mockRestore()
  }
})
