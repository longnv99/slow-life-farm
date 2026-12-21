import { enterFarm } from './support'
import { expect, test, type Page } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { sample } from '../performance/sample'
import { expanded } from '../fullFarm'
import { openAtPorch, snapshot, trackScene, walk, measureScene, controls } from './support'
import { act, advance, createFarm, stage, validFarm } from '../../src/farm/farm'
import { crops, seed, varieties } from '../../src/farm/config'
import { trade } from '../../src/inventory/trade'

const output = process.env.DEPTH_EVIDENCE ? 'docs/evidence/06/' : 'test-results/depth/'
const duration = Number(process.env.DEPTH_MS || 2000)
test.describe.configure({ timeout: 360000 })
test.use({ viewport: { width: 1366, height: 768 } })

// One validated seed per worker. No test mutates another test's farm.
let seedFarm: ReturnType<typeof expanded> | undefined
function peak() {
  if (seedFarm) return structuredClone(seedFarm)
  let f = expanded()
  f.money = 1500
  for (const crop of varieties) {
    const r = trade(f, { id: seed(crop), kind: 'buy', quantity: 12 })
    if (!r.ok) throw Error(r.message)
    f = r.farm
  }
  for (const [i, id] of Object.keys(f.plots).entries()) {
    const crop = varieties[i % 8]!
    for (const action of ['till', 'sow', 'water'] as const) {
      const r = act(f, id, action, crop, 0)
      if (!r.ok) throw Error(r.message)
      f = r.farm
    }
  }
  for (let n = 0; n < 450; n++) f = advance(f, 4, 'rain')
  expect(validFarm(f)).toBe(true)
  expect(Object.values(f.plots).filter((p) => stage(p) === 'mature')).toHaveLength(60)
  seedFarm = f
  return structuredClone(f)
}

async function photo(page: Page, name: string) {
  await page.keyboard.press('h')
  await expect(page.locator('footer')).toBeHidden()
  await page.screenshot({ path: output + name + '.png' })
  await page.keyboard.press('h')
  await expect(page.locator('footer')).toBeVisible()
}
async function profile(page: Page, name: string, browser: string) {
  const db = await snapshot(page)
  const farm = db!.data
  const scene = {
    outside: farm.unlocks.outside,
    ripe: Object.values(farm.plots).filter((p) => stage(p) === 'mature').length,
    animals: farm.herd.animals.length,
  }
  expect(scene).toEqual({ outside: 48, ripe: 60, animals: 16 })
  const cdp = await page.context().newCDPSession(page)
  await page.waitForTimeout(3000)
  const before = await cdp.send('Runtime.getHeapUsage')
  const route = name === 'garden' ? 'full-garden' : name
  const result = process.env.FARM_ROUTE === route
    ? await sample(page, route, browser)
    : await measureScene(page, duration)
  const after = await cdp.send('Runtime.getHeapUsage')
  await cdp.detach()
  expect(result.medianDraws).toBeGreaterThan(0)
  const record = { scene, browser, ...result, before, after }
  console.log(name, record)
  writeFileSync(output + name + '.json', JSON.stringify(record, null, 2))
}

test('full garden and greenhouse valve', { tag: '@performance' }, async ({ page, browser }) => {
  await trackScene(page)
  const errors = await openAtPorch(page, peak())
  const aim = controls(page, false)
  await page.keyboard.down('Shift')
  await walk(page, 'w', -5.6)
  await walk(page, 'd', 17.1)
  await page.keyboard.up('Shift')
  await aim(18, 0, 0.3)
  await photo(page, 'garden')
  await profile(page, 'garden', browser.version())
  await aim()
  await walk(page, 's', -3.36)
  await aim(16.7, -1.8, 0.44)
  await photo(page, 'cabbage-sunflower')
  await aim()
  await walk(page, 'a', 14.12)
  await walk(page, 's', -1.1)
  await aim(11.7, -0.27, 0.28)
  await photo(page, 'potato-pumpkin')
  await aim(15.7, -1.96, 0.27)
  await photo(page, 'berries')
  await aim()
  await walk(page, 's', 5.2)
  await aim(14, 13, 2.25)
  await photo(page, 'glasshouse')
  await aim()
  await walk(page, 's', 10.35)
  await aim(14, 14, 1.11)
  await photo(page, 'interior')
  await profile(page, 'interior', browser.version())
  await aim()
  await walk(page, 's', 15.61)
  await aim(14, 17.48, 0.83)
  await expect(page.locator('.feedback')).toContainText('Tưới toàn bộ')
  await page.keyboard.press('e')
  await expect(page.locator('.feedback')).toContainText('Đã tưới 12')
  await expect.poll(async () => (await snapshot(page))?.data.plots['glass-12']?.moisture).toBeGreaterThan(55)
  await aim(15.3, 15.9, 0.14)
  await expect(page.locator('.inspector')).toContainText('Cà chua')
  await page.keyboard.press('5')
  await page.keyboard.press('e')
  await expect(page.locator('.feedback')).toContainText('+3 cà chua vào túi')
  await page.reload()
  await enterFarm(page)
  await expect(page.locator('canvas')).toBeVisible({ timeout: 30000 })
  const saved = (await snapshot(page))!.data
  expect(saved.plots['glass-11']).toMatchObject({ cropId: 'tomato', harvestCount: 1 })
  expect(saved.inventory.tomato).toBe(3)
  expect(errors).toEqual([])
})

test('full meadow with three herds', { tag: '@performance' }, async ({ page, browser }) => {
  await trackScene(page)
  const errors = await openAtPorch(page, peak())
  const aim = controls(page, false)
  await page.keyboard.down('Shift')
  await walk(page, 'w', -4.95)
  await walk(page, 'a', -29)
  await walk(page, 's', 14.4)
  await page.keyboard.up('Shift')
  await aim(-28.6, 24, 0.86)
  await photo(page, 'meadow')
  await profile(page, 'meadow', browser.version())
  await aim()
  await walk(page, 's', 19.5)
  for (const [x, k] of [
    [-29, 'sheep'],
    [-37, 'goat'],
    [-21, 'cow'],
  ] as const) {
    if (k !== 'sheep') await walk(page, k === 'goat' ? 'a' : 'd', x)
    const animals = (await snapshot(page))!.data.herd.animals.filter((a) => a.species === k)
    const best = animals.sort((a, b) => Math.abs(a.z - 24) - Math.abs(b.z - 24))[0]!
    await aim(best.x, best.z, k === 'cow' ? 0.82 : 0.55)
    await photo(page, k)
    await aim()
  }
  expect(errors).toEqual([])
})

async function centerAisle(page: Page, x: number) {
  const position = () => page.evaluate(() => {
    const eye = new DOMMatrix((window as Window & { view?: number[] }).view!).inverse()
    return { x: eye.m41, z: eye.m43, time: performance.now() }
  })
  let at = await position()
  for (let i = 0; i < 4 && Math.abs(at.x - x) >= 0.24; i++) {
    // walk() already subtracts braking distance. Another offset can make
    // the release condition true before the first movement tick.
    const before = at
    await walk(page, at.x > x ? 'a' : 'd', x)
    at = await position()
    console.log('Gate alignment', { target: x, before, at })
  }
  expect(Math.abs(at.x - x), 'Cannot align with gate').toBeLessThan(0.24)
}

test('duck eggs and yard at capacity', async ({ page }) => {
  await trackScene(page)
  const errors = await openAtPorch(page, peak())
  const aim = controls(page, false)
  await page.keyboard.down('Shift')
  await walk(page, 'w', -4.95)
  await walk(page, 'd', 33.75)
  await page.keyboard.up('Shift')
  await walk(page, 'd', 35.87)
  await centerAisle(page, 36)
  await walk(page, 's', 3.3)
  await aim(36, 6, 0.38)
  await photo(page, 'ducks')
  await aim()
  await walk(page, 's', 11.9)
  await walk(page, 'a', 34.19)
  await aim(33.4, 13.4, 0.78)
  await expect(page.locator('.feedback')).toContainText('Nhặt trứng · 6')
  await page.keyboard.press('e')
  await page.keyboard.press('e')
  await expect.poll(async () => (await snapshot(page))!.data.inventory.duckEgg).toBe(6)
  await aim()
  await walk(page, 'd', 35.94)
  await centerAisle(page, 36)
  await walk(page, 'w', -1.35)
  await page.keyboard.down('Shift')
  await walk(page, 'a', 25.05)
  await page.keyboard.up('Shift')
  await centerAisle(page, 25)
  await walk(page, 's', 5.04)
  await aim(25, 7, 0.45)
  await photo(page, 'hens')
  expect(errors).toEqual([])
})

test('buy land, greenhouse, barn, livestock and a new seed, reload', async ({ page }) => {
  const f = createFarm()
  f.money = 650
  await trackScene(page)
  const errors = await openAtPorch(page, f)
  const aim = controls(page, false)
  await walk(page, 'w', -4.76)
  await walk(page, 'a', -9.9)
  await aim(-10, -2.35, 1)
  await page.keyboard.press('e')
  const use = (name: string) => page.getByRole('button', { name, exact: true }).click()
  await use('Hạt dâu tây')
  await use('Mua · 12 xu')
  await expect(page.locator('.receipt')).toContainText('Đã mua')
  await use('Mở rộng')
  for (const [title, price] of [
    ['+12 ô vườn', 100],
    ['Nhà kính', 200],
    ['Chuồng dê', 150],
    ['Dê · 0/3', 48],
  ] as const) {
    await page.locator('.stock-grid button').filter({ hasText: title }).click()
    if (price === 200) await page.screenshot({ path: output + 'shop.png' })
    await page.getByRole('button', { name: 'Xác nhận · ' + price + ' xu' }).dblclick()
    await expect(page.locator('.receipt')).toContainText('−' + price)
  }
  await page.reload()
  await enterFarm(page)
  await expect(page.locator('canvas')).toBeVisible({ timeout: 30000 })
  const after = (await snapshot(page))!.data
  expect(after).toMatchObject({
    money: 140,
    unlocks: { outside: 36, greenhouse: true, goat: true },
    inventory: { 'seed-strawberry': 1 },
  })
  expect(after.herd.animals[3]!.species).toBe('goat')
  expect(errors).toEqual([])
})

for (const touch of [false, true])
  test.describe(touch ? 'touch' : 'mouse', () => {
    test.use({
      viewport: touch ? { width: 844, height: 390 } : { width: 1366, height: 768 },
      hasTouch: touch,
      isMobile: touch,
    })
    test('care, interrupt and hold a basket, reload the product', async ({ page }) => {
      const k = touch ? 'sheep' : 'goat'
      const x = touch ? -29 : -37
      const id = k + '-1'
      const item = touch ? 'wool' : 'goatMilk'
      const f = expanded()
      // One occupied stall in the test pen. Keep the remaining enclosures populated.
      f.herd.animals = f.herd.animals.filter((a) => a.species !== k || a.id === id)
      const animal = f.herd.animals.find((a) => a.id === id)!
      animal.produced = 1
      animal.hunger = 55
      await trackScene(page)
      const errors = await openAtPorch(page, f)
      const aim = controls(page, touch)
      await page.keyboard.down('Shift')
      await walk(page, 'w', -4.92)
      await walk(page, 'a', -28.94)
      await walk(page, 's', 22.84)
      await page.keyboard.up('Shift')
      await walk(page, 'a', x - 2)
      await aim(x - 2.14, 24.91, 0.34)
      await expect(page.locator('.feedback')).toContainText('Thêm cỏ')
      const action = page.getByRole('button', { name: 'Tương tác', exact: true })
      if (touch) await action.tap()
      else await page.keyboard.press('e')
      await aim(x - (touch ? 2.8 : 3.43), 24.04, 0.57)
      await expect(page.locator('.inspector')).toContainText('Ăn cỏ', { timeout: 40000 })
      if (touch) await page.getByRole('button', { name: 'Giỏ tre' }).tap()
      else await page.keyboard.press('5')
      const cdp = await page.context().newCDPSession(page)
      const down = async () => {
        if (touch) {
          const b = (await action.boundingBox())!
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchStart',
            touchPoints: [{ x: b.x + 32, y: b.y + 32 }],
          })
        } else {
          await page.mouse.move(659, 363)
          await page.mouse.down()
        }
      }
      await expect(page.locator('.feedback')).toContainText(touch ? 'Xén len' : 'Vắt sữa')
      await down()
      await expect(page.getByLabel('Đang thu')).toBeVisible()
      if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
      else await page.mouse.up()
      await expect(page.getByLabel('Đang thu')).toBeHidden()
      expect((await snapshot(page))!.data.inventory[item]).toBe(0)
      await down()
      await expect(page.getByLabel('Đang thu')).toBeVisible()
      await page.screenshot({ path: output + k + '-hold.png' })
      await expect.poll(async () => (await snapshot(page))!.data.inventory[item]).toBe(1)
      if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      else await page.mouse.up()
      await cdp.detach()
      await page.reload()
      await enterFarm(page)
      await expect(page.locator('canvas')).toBeVisible({ timeout: 30000 })
      const saved = (await snapshot(page))!.data
      expect(saved.inventory[item]).toBe(1)
      expect(saved.herd.animals.find((a) => a.id === id)).toMatchObject({ collected: 1, name: animal.name })
      expect(errors).toEqual([])
    })
  })

for (const touch of [false,true]) test.describe(touch ? 'duck touch' : 'cow mouse', () => {
  test.use({ viewport: touch ? { width:844,height:390 } : { width:1366,height:768 },
    hasTouch:touch, isMobile:touch })
  test('PB-05A feed, interrupt eating, pet once and reload', async ({page}, info) => {
    const k = touch ? 'duck' : 'cow'
    const x = touch ? 36 : -21, z = touch ? 9 : 25
    const farm = expanded()
    farm.herd.animals = farm.herd.animals.filter(a => a.species !== k || a.id === k+'-1')
    const animal = farm.herd.animals.find(a => a.species === k)!
    animal.produced = 1
    animal.hunger = 55
    expect(validFarm(farm)).toBe(true)
    await trackScene(page)
    if (touch) await page.addInitScript(() => {
      Object.defineProperty(window,'AudioContext',{value:undefined})
      Object.defineProperty(navigator,'vibrate',{value:undefined})
    })
    const errors = await openAtPorch(page,farm)
    const aim = controls(page,touch)
    const action = page.getByRole('button',{ name:'Tương tác',exact:true })
    const tap = () => touch ? action.tap() : page.mouse.click(630,300)
    const feedback = page.locator('.feedback')
    await page.keyboard.down('Shift')
    await walk(page,'w',-4.92)
    await walk(page,touch ? 'd' : 'a',touch ? 36 : -28.96)
    if (!touch) {
      await walk(page,'s',14.4)
      await walk(page,'d',x)
    }
    await walk(page,'s',touch ? 6.98 : 22.84)
    await page.keyboard.up('Shift')
    await walk(page,'a',x-2,touch)
    await aim(x-2.14,z-.09,touch ? .19 : .49)
    await expect(feedback).toContainText(touch ? 'Thêm thóc' : 'Thêm cỏ')
    await tap()
    await expect(feedback).toContainText('1/1')
    await aim(x-(touch ? 3.08 : 3.43),z-(touch ? .8 : 1),touch ? .34 : .8)
    await expect(page.locator('.inspector')).toContainText(touch ? 'Ăn thóc' : 'Ăn cỏ',{timeout:40000})
    await tap()
    await expect(page.locator('.inspector')).toContainText('Gắn bó 5')
    await page.waitForTimeout(465)
    await page.screenshot({path:info.outputPath(k+'-pet.png')})
    await tap()
    await expect(feedback).toContainText('Vuốt ve lại')
    expect((await snapshot(page))!.data.herd.pens[k].food).toBe(1)
    if (!touch) {
      await page.keyboard.press('5')
      await expect(feedback).toContainText('Vắt sữa')
      await page.mouse.down()
      await expect(page.getByLabel('Đang thu')).toBeVisible()
      await expect.poll(async () => (await snapshot(page))!.data.inventory.milk).toBe(2)
      await page.mouse.up()
    }
    await page.reload()
    await enterFarm(page)
    await page.locator('footer').waitFor()
    const saved = (await snapshot(page))!
    expect(saved.data.herd.animals.find(a => a.id === animal.id)).toMatchObject({
      name:animal.name,bond:5,produced:1,collected:touch ? 0 : 1,
    })
    expect(saved.data.inventory.milk).toBe(touch ? 0 : 2)
    console.log('PB-05A',k,saved.revision,saved.data.inventory.milk)
    expect(errors).toEqual([])
  })
})

test('walk the four stages in a mixed field, select every seed on touch', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 844, height: 390 },
    hasTouch: true,
    isMobile: true,
    baseURL: test.info().project.use.baseURL!,
  })
  await trackScene(page)
  const f = peak()
  const lineup = ['strawberry', 'cabbage', 'pumpkin', 'potato', 'sunflower', 'tomato'] as const
  for (let i = 0; i < 24; i++) {
    const p = f.plots['plot-' + (i + 1)]!
    p.cropId = lineup[i % 6]!
    p.growthMinutes = [0, 0.3, 0.64, 1][Math.floor(i / 6)]! * crops[p.cropId].minutes
  }
  const errors = await openAtPorch(page, f)
  await page.keyboard.down('Shift')
  await walk(page, 'w', -4.25)
  await walk(page, 'd', 14)
  await page.keyboard.up('Shift')
  const aim = controls(page, true)
  await aim(14, 0, 0.2)
  await photo(page, 'stages')
  await page.getByRole('button', { name: 'Túi hạt' }).tap()
  for (const id of varieties) {
    const btn = page.locator('.supplies button').filter({ hasText: crops[id].name })
    await btn.tap()
    await expect(btn).toHaveAttribute('aria-pressed', 'true')
  }
  for (const [width, height] of [
    [667, 375],
    [844, 390],
  ] as const) {
    await page.setViewportSize({ width, height })
    const seeds = (await page.locator('.supplies').boundingBox())!
    const stick = (await page.locator('.stick').boundingBox())!
    const actions = (await page.locator('.actions').boundingBox())!
    expect(seeds.x).toBeGreaterThan(stick.x + stick.width)
    expect(seeds.x + seeds.width).toBeLessThan(actions.x)
    await page.screenshot({ path: output + (width === 844 ? 'touch-seeds' : 'compact-seeds') + '.png' })
  }
  expect(errors).toEqual([])
  await page.close()
})
