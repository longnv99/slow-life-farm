import { expect, it, vi } from 'vitest'
import { prepare, type MealOrder } from '../../src/farm/cooking'
import { createFarm, validFarm, type Farm, type Result } from '../../src/farm/farm'
import { meals, recipes } from '../../src/farm/homestead'
import { FarmSession } from '../../src/farm/session'
import { legacyFish as ids } from '../legacy'
import { record } from '../../src/fishing/journal'
import { trade } from '../../src/inventory/trade'
import { exportWorld, importWorld, worldVersion } from '../../src/persistence/world'
import { Interaction } from '../../src/world/interaction'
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
  Object.assign(farm.inventory, { egg:2, lettuce:2, tomato:2, carrot:2, potato:2 })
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
  const expected = { salad:['lettuce','tomato'], friedEgg:['egg'], grilledFish:['carp'], vegetableSoup:['carrot','potato'] }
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

it('07C H09 H10 target, look away, switch tool and cancel take precedence over last tick', async () => {
  const {s,commit} = await setup()
  const i = new Interaction(s)
  const pose = {...homePose(),x:-3.36,z:5.36,yaw:Math.PI/2,pitch:-.72}
  i.update(pose,undefined,0)
  expect(i.target?.id).toBe('kitchen')
  for (const command of ['cancel',2,undefined] as const) {
    expect(s.startMeal(s.farm,cook)).toBe(true)
    i.update(pose,undefined,meals.grilledFish.seconds-.01)
    expect(s.serving).toBeDefined()
    i.update(command === undefined ? homePose() : pose,command,.02)
    expect(s.serving).toBeUndefined()
  }
  expect(commit).not.toHaveBeenCalled()
})
