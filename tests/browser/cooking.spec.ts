import { enterFarm } from './support'
import { expect, test, type Page } from '@playwright/test'
import { createFarm } from '../../src/farm/farm'
import { meals, recipes } from '../../src/farm/homestead'
import { openAtPorch, porch, controls, measureScene, snapshot, trackScene, walk } from './support'

function pantry() {
  const f = createFarm()
  Object.assign(f.inventory, {lettuce:2,tomato:2,egg:3,carp:1,tilapia:1,carrot:2,potato:3,pumpkin:1,milk:2,strawberry:3})
  for (const id of ['carp','tilapia'] as const)
    f.journal[id] = { count:2, kept:2, consumed:0, sold:1, cm:35,kg:1 }
  return f
}

async function visit(page:Page, touch=false) {
  const aim = controls(page,touch)
  const hud = page.locator('.feedback')
  const act = () => touch ? page.locator('.action').tap() : page.keyboard.press('e')
  await walk(page,'d',2.18,touch)
  await aim(2.18,2.15,1.25)
  await expect(hud).toContainText('Mở · Cửa nhà')
  await act()
  await page.waitForTimeout(850)
  await aim()
  await walk(page,'s',4.04,touch)
  await walk(page,'a',-3.36,touch)
  await walk(page,'s',5.36,touch)
  await aim(-4.25,5.36,.89)
  await expect(hud).toContainText('Chọn món · Bàn bếp')
  return act
}
const button = (page:Page,name:string) => page.getByRole('button',{name,exact:true})
const meal = (page:Page) => page.locator('.meal-hud')

for (const touch of [false,true]) test.describe(touch ? 'touch' : 'desktop', () => {
  test.use({hasTouch:touch,isMobile:touch,viewport:touch ? {width:844,height:390} : {width:1366,height:768}})
  test('07C LIFE-03 LIFE-05 H09 H10 H11 twelve dishes, cancel, taste and reload',async ({page},info) => {
    test.setTimeout(190000)
    await trackScene(page)
    const errors = await openAtPorch(page,pantry())
    const pick = (name:string) => touch ? button(page,name).tap() : button(page,name).click()
    const shot = (key:string) => page.screenshot({path:info.outputPath(key+'.png')})
    const act = await visit(page,touch)
    await shot('counter')
    await act()
    await expect(page.getByRole('dialog')).toContainText('Bếp nhà')
    await expect(page.getByText('3 giây · Bán tại quầy 12 xu')).toBeVisible()
    const before = (await snapshot(page))!.data
    await shot('menu')
    await page.waitForTimeout(1150)
    expect((await snapshot(page))!.data.activeSeconds).toBe(before.activeSeconds)
    await pick('Nấu món này')
    await expect(meal(page)).toContainText('Trộn salad')
    await page.waitForTimeout(600)
    if (touch) await pick('Hủy')
    else await page.mouse.click(420,310,{button:'right'})
    await expect(meal(page)).toHaveCount(0)
    expect((await snapshot(page))!.data.inventory).toEqual(before.inventory)
    for (const id of recipes) {
      await act()
      await pick(meals[id].name)
      if (id === 'grilledFish') {
        await page.getByLabel('Loài cá').selectOption('carp')
        await shot('fish-menu')
      }
      await pick('Nấu món này')
      if (id==='grilledFish' || id==='searedFish') await pick('Xác nhận')
      await expect(meal(page)).toContainText(meals[id].verb)
      await page.waitForTimeout(meals[id].seconds*510)
      await shot(id)
      await expect(meal(page)).toContainText('+1 vào túi')
      await page.waitForTimeout(550)
      await shot(id+'-served')
      expect((await snapshot(page))!.data.inventory[id]).toBe(1)
      if (id === 'friedEgg') {
        await pick('Thưởng thức')
        await page.waitForTimeout(1190)
        await shot('taste')
        await expect(meal(page)).toContainText('Đã thưởng thức')
      }
      await expect(meal(page)).toHaveCount(0)
    }
    await page.reload()
    await enterFarm(page)
    await expect(button(page,'Mở túi đồ')).toBeVisible()
    await porch(page)
    const after = (await snapshot(page))!.data
    expect(after.inventory).toMatchObject({salad:1,grilledFish:1,friedEgg:0,vegetableSoup:1,egg:1,carp:0,tilapia:0,searedFish:1})
    expect(after.homestead.recipes).toEqual(recipes)
    expect(after.journal.carp).toEqual({...before.journal.carp,consumed:1})
    expect(after.journal.tilapia).toEqual({...before.journal.tilapia,consumed:1})
    await walk(page,'w',-4.8,touch)
    await walk(page,'a',-9.85,touch)
    await controls(page,touch)(-10,-2.3,1.2)
    await expect(page.locator('.feedback')).toContainText('Mua bán')
    await act()
    await pick('Bán từ túi')
    await pick('Cá nướng')
    await shot('sale')
    await pick('Bán · 18 xu')
    await expect(page.locator('.receipt')).toContainText('Đã bán')
    await page.reload()
    await enterFarm(page)
    await expect(button(page,'Mở túi đồ')).toBeVisible()
    const sold = (await snapshot(page))!.data
    expect(sold.journal).toEqual(after.journal)
    expect(sold.inventory.grilledFish).toBe(0)
    expect(sold.money).toBe(118)
    expect(errors).toEqual([])
  })
})

test('07C H09 H10 missing ingredients, pause, reload mid-action and aborted save',async ({page},info) => {
  test.setTimeout(90000)
  await trackScene(page)
  const f = pantry()
  f.inventory.tomato = 0
  const errors = await openAtPorch(page,f)
  const act = await visit(page)
  await act()
  await expect(button(page,'Nấu món này')).toBeDisabled()
  await expect(page.locator('dialog.cook')).toContainText('Thiếu 1')
  await page.screenshot({path:info.outputPath('missing.png')})
  for (const [width,height] of [[390,844],[667,375],[1024,768],[1920,1080]] as const) {
    await page.setViewportSize({width,height})
    await button(page,'Cá nướng').click()
    const menu = page.getByRole('dialog')
    expect(await menu.evaluate(d => d.scrollWidth <= d.clientWidth && d.scrollHeight <= d.clientHeight)).toBe(true)
    await page.screenshot({path:info.outputPath('menu-'+width+'.png')})
  }
  await page.setViewportSize({width:1280,height:720})
  const start = async () => {
    await expect(page.getByRole('dialog')).toContainText('Bếp nhà')
    await button(page,'Cá nướng').click()
    await page.getByLabel('Loài cá').selectOption('carp')
    await button(page,'Nấu món này').click()
    await button(page,'Xác nhận').click()
    await expect(meal(page)).toContainText('Nướng cá')
  }
  await start()
  await page.waitForTimeout(550)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toContainText('Tạm dừng')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(meal(page)).toHaveCount(0)
  // Pause hides the overlay before the live picker has drawn a new target.
  // Require an actual game frame after the dialog closes, then send E once.
  await page.evaluate(async () => {
    const scene = window as Window & { draws?: number }
    const previous = scene.draws
    while (scene.draws === previous) await new Promise(requestAnimationFrame)
  })
  await expect(page.locator('.feedback')).toContainText('Chọn món · Bàn bếp')
  expect((await snapshot(page))!.data.inventory).toEqual(f.inventory)
  await act()
  await start()
  await page.waitForTimeout(1230)
  await page.reload()
  await enterFarm(page)
  await expect(button(page,'Mở túi đồ')).toBeVisible()
  await porch(page)
  expect((await snapshot(page))!.data.inventory).toEqual(f.inventory)
  await (await visit(page))()
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function(value,key) {
      const request = put.call(this,value,key)
      if (key === 'current' && value.data.inventory.grilledFish) this.transaction.abort()
      return request
    }
  })
  await start()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.screenshot({path:info.outputPath('rollback.png')})
  await page.reload()
  await enterFarm(page)
  await expect(button(page,'Mở túi đồ')).toBeVisible()
  const data = (await snapshot(page))!.data
  expect(data.inventory).toEqual(f.inventory)
  expect(data.journal).toEqual(f.journal)
  expect(data.homestead.recipes).toEqual([])
  expect(errors).toEqual([])
})

test('07C H10 first and repeated cooking @performance',async ({page},info) => {
  await trackScene(page)
  const errors = await openAtPorch(page,pantry())
  const act = await visit(page)
  for (const pass of ['first','repeat']) {
    await act()
    await button(page,'Súp rau').click()
    const samples = measureScene(page,5100)
    await button(page,'Nấu món này').click()
    await expect(meal(page)).toContainText('+1 vào túi')
    const stats = await samples
    console.log(pass,stats)
    await info.attach(pass,{body:JSON.stringify(stats),contentType:'application/json'})
    await expect(meal(page)).toHaveCount(0)
  }
  expect(errors).toEqual([])
})
