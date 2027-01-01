import { expect, it, vi } from 'vitest'
import { Group, Mesh, PerspectiveCamera, Vector3 } from 'three'
import { kitchen } from '../../src/render/kitchen'
import { hands } from '../../src/render/hands'
import { prepare, type MealOrder } from '../../src/farm/cooking'
import { createFarm, validFarm, type Farm, type Result } from '../../src/farm/farm'
import { meals, recipes } from '../../src/farm/homestead'
import { FarmSession } from '../../src/farm/session'
import { legacyFish as ids } from '../legacy'
import { record } from '../../src/fishing/journal'
import { trade } from '../../src/inventory/trade'
import { exportWorld, importWorld, worldVersion } from '../../src/persistence/world'
import { Interaction } from '../../src/world/interaction'
import { bodies, land } from '../../src/world/layout'
import { homePose } from '../../src/core/preview'

const snap = (data: Farm) => ({ schemaVersion:worldVersion, data, revision:4, savedAt:2 })
const reload = (data:Farm) => importWorld(exportWorld(snap(data))).data
const cook = { kind:'cook', id:'grilledFish', fish:'carp', confirmed:true } as const
function pantry() {
  const farm = createFarm()
  for (const species of ids) {
    farm.journal[species] = { count:5, kept:3, sold:1, consumed:0, cm:35, kg:1 }
    farm.inventory[species] = 2
  }
  Object.assign(farm.inventory, { egg:2, lettuce:2, tomato:2, carrot:2, potato:2, milk:2, strawberry:2, pumpkin:2 })
  return farm
}

function accepted(result:Result) {
  if (!result.ok) throw Error(result.message)
  expect(validFarm(result.farm)).toBe(true)
  return result.farm
}

it.each(recipes)('07C LIFE-03/05 %s makes one per batch, learns once and spends only one on enjoyment', id => {
  const farm = pantry()
  const before = structuredClone(farm)
  const one = accepted(prepare(farm,{...cook,id}))
  expect(farm).toEqual(before)
  const expected = { salad:['lettuce','tomato'], friedEgg:['egg'], grilledFish:['carp'], vegetableSoup:['carrot','potato'],
    bakedPotato:['potato'], pumpkinSoup:['pumpkin','potato'], strawberryMilk:['strawberry','milk'],
    strawberryJam:['strawberry'], eggRoll:['egg','carrot'], searedFish:['carp'], hotMilk:['milk'],
    fruitSalad:['strawberry','tomato'] }
  for (const key of expected[id]) expect(one.inventory[key]).toBe(1)
  expect(one.inventory[id]).toBe(1)
  expect(meals[id].seconds).toBeGreaterThanOrEqual(2)
  expect(meals[id].seconds).toBeLessThanOrEqual(5)
  const two = reload(accepted(prepare(one,{...cook,id})))
  expect(two.homestead.recipes).toEqual([id])
  expect(prepare(two,{...cook,id}).ok).toBe(false)
  const tasted = accepted(prepare(two,{kind:'enjoy',id}))
  expect(tasted).toEqual({...two, inventory:{...two.inventory,[id]:1}})
  expect(prepare(farm,{kind:'enjoy',id}).ok).toBe(false)
})

it.each(ids)('07C H10 H11 %s between stocks, pending, consumed, sale and reload', fish => {
  const farm = pantry()
  const stored = accepted(trade(farm,{kind:'deposit',id:fish,quantity:2}))
  const order = {...cook,fish}
  expect(prepare(stored,order).ok).toBe(false)
  const ready = accepted(trade(stored,{kind:'withdraw',id:fish,quantity:1}))
  const pendingCatch = { id:21, species:fish, cm:35, kg:1 }
  const blocked = reload({...ready,pendingCatch,journal:record(ready.journal,pendingCatch)})
  expect(prepare(blocked,order).ok).toBe(false)
  const cooked = reload(accepted(prepare(ready,order)))
  const sold = reload(accepted(trade(cooked,{kind:'sell',id:'grilledFish',quantity:1})))
  expect(sold.storage[fish]).toBe(1)
  expect(sold.inventory[fish]).toBe(0)
  expect(sold.inventory.grilledFish).toBe(0)
  expect(sold.money).toBe(farm.money + meals.grilledFish.sell)
  expect(sold.journal).toEqual({...farm.journal,[fish]:{...farm.journal[fish],consumed:1}})
})

it('07C H09 checks space after subtraction, missing and invalid ingredients', () => {
  const f = createFarm()
  f.inventory.egg = 2
  f.inventory.lettuce = 19*99
  const order = {kind:'cook',id:'friedEgg'} as const
  expect(validFarm(f)).toBe(true)
  expect(prepare(f,order)).toMatchObject({ok:false,message:expect.stringContaining('Túi đầy')})
  f.inventory.egg = 1
  expect(accepted(prepare(f,order)).inventory.friedEgg).toBe(1)
  expect(prepare(f,{kind:'cook',id:'salad'}).ok).toBe(false)
  expect(prepare(f,{...cook, fish:'egg'} as unknown as MealOrder).ok).toBe(false)
})

async function setup() {
  const s = new FarmSession(() => {})
  const commit = vi.fn(async (data: Farm) => snap(data))
  await s.load(async () => ({ load:async () => snap(pantry()),backup:async () => null,commit }))
  return {s,commit}
}

it('Cabin 14 H11 plates a meal while seated, cancels safely and eats once without leaving the chair', async () => {
  const {s,commit} = await setup()
  const i = new Interaction(s)
  const seat = bodies.find(b=>b.id==='woven')!
  const pose = {...homePose(),x:-.24,z:5.84}
  expect(s.fixtures.use(seat,pose,[],1)).toBe('')
  expect(s.diningSeat).toBe(seat)
  s.farm.inventory.eggRoll = 1
  const order = { kind:'enjoy',id:'eggRoll' } as const
  expect(s.startMeal(s.farm,cook)).toBe(false)
  expect(s.startMeal(s.farm,order)).toBe(true)
  i.update(pose,undefined,2)
  i.update(pose,'cancel',1)
  expect(commit).not.toHaveBeenCalled()
  expect(s.startMeal(s.farm,order)).toBe(true)
  i.update(pose,undefined,3)
  await s.flush()
  expect(commit).toHaveBeenCalledOnce()
  expect(s.farm.inventory.eggRoll).toBe(0)
  expect(s.diningSeat).toBe(seat)
})

it('07C H10 close to deadline, double input, stale preview, sold fish and recheck',async () => {
  const {s,commit} = await setup()
  const initial = s.farm
  expect(s.startMeal(initial,cook)).toBe(true)
  expect(s.startMeal(initial,cook)).toBe(false)
  s.tickMeal(meals.grilledFish.seconds - .001)
  s.cancelMeal()
  s.tickMeal(.001)
  expect(commit).not.toHaveBeenCalled()
  expect(s.farm).toBe(initial)
  expect(s.startMeal(initial,cook)).toBe(true)
  s.farm = accepted(trade(initial,{kind:'sell',id:'carp',quantity:2,confirmed:true}))
  expect(s.tickMeal(5)).toContain('thiếu')
  expect(s.startMeal(initial,cook)).toBe(false)
  expect(commit).not.toHaveBeenCalled()
})

it('07C LIFE-03 exact deadline holds the receipt until durable, no second action',async () => {
  const {s,commit} = await setup()
  const before = s.farm
  s.startMeal(before,cook)
  s.tickMeal(meals.grilledFish.seconds)
  s.tickMeal(10)
  s.cancelMeal()
  expect(s.inspection).toBe(before)
  expect(s.serving?.phase).toBe('saving')
  await s.flush()
  await Promise.resolve()
  await Promise.resolve()
  expect(s.serving?.phase).toBe('served')
  expect(commit).toHaveBeenCalledOnce()
  expect(reload(commit.mock.calls[0]![0])).toEqual(accepted(prepare(before,cook)))
})

it.each([cook,{kind:'enjoy',id:'salad'}] as const)('07C H10 H11 rollback $kind on write failure',async order => {
  const {s,commit} = await setup()
  s.farm.inventory.salad = 1
  const before = structuredClone(s.farm)
  commit.mockRejectedValueOnce(Error('quota'))
  expect(s.startMeal(s.farm,order)).toBe(true)
  s.tickMeal(6)
  await s.flush()
  await Promise.resolve()
  expect(s.status).toBe('error')
  expect(s.farm).toEqual(before)
  expect(s.inspection).toEqual(before)
})

it('07C H09 H10 ignore farm keys while cooking, cancel and look away take precedence over last tick', async () => {
  const {s,commit} = await setup()
  const i = new Interaction(s)
  const pose = {...homePose(),x:-3.36,z:5.36,yaw:Math.PI/2,pitch:-.72}
  i.update(pose,undefined,0)
  expect(i.target?.id).toBe('kitchen')
  for (const command of ['cancel',undefined] as const) {
    expect(s.startMeal(s.farm,cook)).toBe(true)
    i.update(pose,2,meals.grilledFish.seconds-.01)
    expect(i.slot).toBe(0)
    expect(s.serving).toBeDefined()
    i.update(command === undefined ? homePose() : pose,command,.02)
    expect(s.serving).toBeUndefined()
  }
  expect(commit).not.toHaveBeenCalled()
})

it('Cabin 14 H10 H11 keeps utensils in front, plates on the mat and clears the tea tray from both sides', () => {
  const stove = kitchen()
  const root = new Group()
  root.position.y = land.level
  root.add(stove.group)
  const eye = new PerspectiveCamera(65,844/390,.04,420)
  const audio = {play:vi.fn()}
  const desk = bodies.find(b=>b.id==='kitchen')!
  const dining = bodies.find(b=>b.id==='dining')!
  const world = new Vector3()
  for (const id of recipes) {
    const duration = meals[id].seconds
    const order = {kind:'cook',id} as const
    for (const t of [.25,.5,.75]) {
      eye.rotation.set(0,0,0,'YXZ')
      const grip = stove.update({order,elapsed:duration*t,duration,fromDish:false,phase:'active'},eye,false,audio)!
      eye.updateMatrixWorld()
      grip.anchor.getWorldPosition(world).project(eye)
      expect(Math.abs(world.x)).toBeLessThan(1)
      expect(Math.abs(world.z)).toBeLessThan(1)
    }
    const plate = stove.update({order,duration,elapsed:1.6,fromDish:false,phase:'served'},eye,false,audio)!
    plate.anchor.parent!.getWorldPosition(world)
    expect(world.y).toBeCloseTo(land.level+desk.h+.015)
    expect(world.z).toBeCloseTo(desk.z+.57)
  }
  for (const key of ['woven','spindle','spindle-front','spindle-back']) {
    const seat = bodies.find(b=>b.id===key)!
    const meal = stove.update({order:{kind:'enjoy',id:'eggRoll'},seat,elapsed:.6,duration:2.4,
      phase:'active',fromDish:false},eye,false,audio)!
    meal.anchor.parent!.getWorldPosition(world)
    expect(world.y).toBeCloseTo(land.level+dining.h+.003)
    expect(world.z).toBeCloseTo(seat.z)
    const offset = Math.abs(world.x-dining.x)
    expect(offset-.21*.55).toBeGreaterThan(.245)
    expect(offset+.21*.55).toBeLessThan(dining.w/2)
  }
  stove.update(undefined,eye,false,audio)
  let draws = 0
  root.traverseVisible(m=>{if (m.type==='Mesh') draws++})
  expect(draws).toBe(1)
})

it('Cabin 14 H10 rolls one omelette above the spatula before plating the slices', () => {
  const stove = kitchen(), eye = new PerspectiveCamera(), audio = {play:vi.fn()}
  const order = {kind:'cook',id:'eggRoll'} as const
  const duration = meals.eggRoll.seconds
  const blade = stove.group.getObjectByName('Spatula')!
  const roll = stove.group.getObjectByName('Omelette') as Mesh
  const slices = stove.group.getObjectByName('eggRoll')!
  const p = new Vector3()
  for (const t of [.2,.3,.4,.45,.5,.55,.6,.7,.8,.9]) {
    stove.update({order,duration,elapsed:t*duration,fromDish:false,phase:'active'},eye,false,audio)
    stove.group.updateMatrixWorld(true)
    expect(slices.visible).toBe(false)
    expect(roll.parent!.visible && blade.visible).toBe(true)
    const relative = blade.matrixWorld.clone().invert().multiply(roll.matrixWorld)
    const pos = roll.geometry.attributes.position!
    let bottom = Infinity
    for (let i=0;i<pos.count;i++) {
      p.fromBufferAttribute(pos,i).applyMatrix4(relative)
      if (p.x>-.23 && p.x<-.072 && Math.abs(p.z)<.041) bottom=Math.min(bottom,p.y)
    }
    // The metal is 8 mm thick. Check both clipping and floating.
    expect(bottom).toBeGreaterThanOrEqual(.008)
    expect(bottom).toBeLessThan(.011)
  }
  stove.update({order,duration,elapsed:1.6,fromDish:false,phase:'served'},eye,false,audio)
  expect(slices.visible).toBe(true)
  expect(roll.parent!.visible).toBe(false)
})

it('Cabin 14 H11 keeps fingers under the plate and around the bowl through the tasting tilt', () => {
  const stove = kitchen(), rig = hands(), pose = homePose(), session = new FarmSession(()=>{})
  const root = new Group(), p = new Vector3(), eye = new PerspectiveCamera(65,844/390,.04,420)
  root.position.y = land.level
  root.add(stove.group)
  rig.motion.reset(0)
  const audio = {play:vi.fn()}
  for (const [id,r,h] of [['eggRoll',.207,.045],['pumpkinSoup',.201,.134]] as const) {
    for (const key of ['woven','spindle',null]) for (const t of [.4,.58,.66,.72,.82]) {
      eye.rotation.set(0,0,0,'YXZ')
      const seat = key && bodies.find(b=>b.id===key)!
      const grip = stove.update({order:{kind:'enjoy',id},...(seat && {seat}),elapsed:2.4*t,
        duration:2.4,phase:'active',fromDish:false},eye,false,audio)!
      eye.updateMatrixWorld()
      root.updateMatrixWorld(true)
      rig.update(eye,pose,session,0,1/60,0,false,0,false,undefined,undefined,undefined,grip)
      rig.group.updateMatrixWorld(true)
      for (const {hand} of [rig.left,rig.right]) {
        const local = grip.anchor.parent!.matrixWorld.clone().invert().multiply(hand.matrixWorld)
        const pos = hand.geometry.attributes.position!
        let gap = Infinity
        for (let i=0;i<pos.count;i++) {
          p.fromBufferAttribute(pos,i).applyMatrix4(local)
          // The base is flat up to 70% of the radius, then slopes to the rim.
          const d = Math.hypot(p.x,p.z)
          const bottom = Math.max(0,(d-.7*r)/(.3*r))*h
          gap = Math.min(gap,Math.max(d-r,bottom-p.y))
        }
        expect(gap).toBeGreaterThanOrEqual(0)
        expect(gap).toBeLessThan(.004)
      }
    }
  }
})
