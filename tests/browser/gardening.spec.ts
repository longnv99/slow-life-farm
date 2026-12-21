import { defaultControls } from '../../src/input/controls'
import { storage } from '../../src/config'
import { enterFarm } from './support'
import { test, expect } from '@playwright/test'
import { createFarm, validFarm } from '../../src/farm/farm'
import { openAtPorch, controls, snapshot, trackScene, walk } from './support'
import { expanded } from '../fullFarm'

for (const touch of [false,true]) test.describe(touch ? 'touch' : 'mouse', () => {
  test.use({hasTouch:touch,isMobile:touch,viewport:touch ? {width:844,height:390} : {width:1366,height:768}})
  for (const sow of [true,false]) test('PB-04 '+(sow?'F05 last seeds':'F09 full mid-row')+' drag, revisit, release and reload', async ({page}) => {
    const f = createFarm()
    for (const n of [1,2,3]) {
      const p = f.plots['plot-'+n]!
      p.tilled = true
      if (!sow || n === 3) Object.assign(p,{cropId:'lettuce',growthMinutes:8})
    }
    if (sow) f.inventory['seed-lettuce'] = 2
    else f.inventory.lettuce = 20*99-4
    expect(validFarm(f)).toBe(true)
    await trackScene(page)
    const errors = await openAtPorch(page,f)
    await walk(page,'w',-4.83,touch)
    await walk(page,'d',11.09,touch)
    await walk(page,'s',-3.36,touch)
    await controls(page,touch)(11.09,-2,.13)
    const feedback = page.locator('.feedback')
    const button = page.getByRole('button',{name:sow?'Túi hạt':'Giỏ tre',exact:true})
    if (touch) await button.tap()
    else await page.keyboard.press(sow?'3':'5')
    await expect(button).toHaveAttribute('aria-pressed','true')
    await expect(feedback).toContainText('Ô đất 02')
    const cdp = await page.context().newCDPSession(page)
    const box = touch ? await page.locator('.action').boundingBox() : null
    const fingers = box ? [{id:1,x:box.x+box.width/2,y:box.y+box.height/2}] : []
    const eye = {id:2,x:415,y:188}
    if (touch) {
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers})
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[...fingers,eye]})
    } else {
      await page.mouse.move(eye.x,eye.y)
      await page.mouse.down()
    }
    const read = async () => (await snapshot(page))!.data
    await expect.poll(async()=> (await read()).plots['plot-2']!.cropId).toBe(sow?'lettuce':null)
    async function drag(n:number) {
      const to = {id:2,x:eye.x+(2-n)*270,y:eye.y-(n===2?0:63)}
      if (touch) await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[...fingers,to]})
      else await page.mouse.move(to.x,to.y,{steps:5})
      await expect(feedback).toContainText('Ô đất 0'+n)
    }
    await drag(1)
    await expect.poll(async()=> (await read()).plots['plot-1']!.cropId).toBe(sow?'lettuce':null)
    await expect(feedback).toContainText(sow?'Hết hạt':'+4 nông sản')
    await drag(2)
    await drag(3)
    if (!sow) await expect(feedback).toContainText('Túi đầy')
    await page.screenshot({path:test.info().outputPath('end.png')})
    if (touch) await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await page.mouse.up()
    await cdp.detach()
    await page.reload()
    await enterFarm(page)
    await page.locator('footer').waitFor()
    const after = await read()
    expect(after.inventory['seed-lettuce']).toBe(sow?0:6)
    expect(after.inventory.lettuce).toBe(sow?0:1980)
    expect(after.plots['plot-3']).toMatchObject({cropId:'lettuce',harvestCount:0})
    expect(errors).toEqual([])
  })

  test('PB-04 F01 F09 locked extension to ripe bed and back without a second reward', async ({page}) => {
    const f = createFarm()
    Object.assign(f.plots['plot-6']!,{tilled:true,cropId:'tomato',growthMinutes:18})
    expect(validFarm(f)).toBe(true)
    await trackScene(page)
    const errors = await openAtPorch(page,f)
    await walk(page,'w',-4.83,touch)
    await walk(page,'d',19.45,touch)
    await walk(page,'s',-3.82,touch)
    await controls(page,touch)(20.56,-2.92,.12)
    const feedback = page.locator('.feedback')
    if (touch) await page.getByRole('button',{name:'Giỏ tre'}).tap()
    else await page.keyboard.press('5')
    await expect(feedback).toContainText('Ô đất 27')
    const cdp = await page.context().newCDPSession(page)
    const box = touch ? await page.locator('.action').boundingBox() : null
    const fingers = box ? [{id:1,x:box.x+box.width/2,y:box.y+box.height/2}] : []
    const eye = {id:2,x:162,y:194}
    if (touch) {
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:fingers})
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[...fingers,eye]})
    } else await page.keyboard.down('e')
    await expect(feedback).toContainText('Mở thêm đất')
    if (!touch) {
      await page.mouse.move(eye.x,eye.y)
      await page.mouse.down()
    }
    for (const n of [6,27,6]) {
      const to = n===6 ? {id:2,x:631,y:136} : eye
      if (touch) await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[...fingers,to]})
      else await page.mouse.move(to.x,to.y,{steps:6})
      await expect(feedback).toContainText(n===6?'Ô đất 06':'Ô đất 27')
    }
    if (touch) await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
    else {
      await page.mouse.up()
      await page.keyboard.up('e')
    }
    await cdp.detach()
    await expect.poll(async()=> (await snapshot(page))?.data.inventory.tomato).toBe(3)
    const data = (await snapshot(page))!.data
    expect(data.plots['plot-6']!.harvestCount).toBe(1)
    expect(data.plots['plot-27']).toBeUndefined()
    expect(errors).toEqual([])
  })

  test('PB-04 F12 only sprays eligible greenhouse beds', async ({page}) => {
    const f = expanded()
    f.plots['glass-1']!.tilled = f.plots['plot-1']!.tilled = true
    expect(validFarm(f)).toBe(true)
    await trackScene(page)
    const errors = await openAtPorch(page,f)
    await walk(page,'w',-4.83,touch)
    await walk(page,'d',14,touch)
    await walk(page,'s',15.95,touch)
    await controls(page,touch)(14,17.48,1)
    await expect(page.locator('.feedback')).toContainText('Tưới toàn bộ')
    if (touch) await page.getByRole('button',{name:'Tương tác'}).tap()
    else await page.keyboard.press('e')
    await expect(page.locator('.feedback')).toContainText('Đã tưới 1 ô')
    await expect.poll(async()=> (await snapshot(page))?.data.plots['glass-1']?.moisture).toBeGreaterThan(39)
    const data = (await snapshot(page))!.data
    for (const id of ['glass-2','plot-1']) expect(data.plots[id]!.moisture).toBe(0)
    await page.screenshot({path:test.info().outputPath('valve.png')})
    expect(errors).toEqual([])
  })
})

for (const toolHelp of [false, true]) {
  test('P10 inspecting soil and crops is read-only with toolHelp=' + toolHelp, async ({ page }) => {
    const farm = createFarm()
    // Plot 4 grows alongside plot 2 but is never targeted. Both receive the
    // same 1 Hz pulses while walking, inspecting and waiting for commits.
    for (const id of ['plot-2', 'plot-4']) {
      Object.assign(farm.plots[id]!, { tilled: true, cropId: 'lettuce', moisture: 10 })
    }
    await page.addInitScript(({ controls, key }) => {
      localStorage.setItem(key, JSON.stringify({
        schemaVersion: 1, savedAt: 1, revision: 1, data: { sensitivity: 1, controls },
      }))
    }, { controls: { ...defaultControls, toolHelp }, key: storage.settings })
    await trackScene(page)
    // Measured 100 s to the rendered P07 pose on software. Keep walk at 12 s.
    test.setTimeout(180_000)
    expect(validFarm(farm)).toBe(true)
    const errors = await test.step('H17 standing pose and rendered P07 reset', () => openAtPorch(page, farm))
    await walk(page, 'w', -4.83)
    await walk(page, 'd', 11.09)
    await walk(page, 's', -3.36)
    const aim = controls(page, false)
    const menu = page.getByRole('complementary', { name: 'Thao tác trên luống' })
    const hand = page.getByRole('button', { name: 'Bàn tay', exact: true })
    for (const [x, label, expected] of [[11.09, 'Xem cây', 'Xà lách'], [9.63, 'Xem đất', 'Đất trống']] as const) {
      await aim(x, -2, .13)
      await expect(hand).toHaveAttribute('aria-pressed', 'true')
      await menu.getByRole('button', { name: label }).click()
      await expect(menu.locator('.plot-facts')).toContainText(expected)
      await expect(hand).toHaveAttribute('aria-pressed', 'true')
      await menu.getByRole('button', { name: 'Quay lại thao tác' }).click()
      await expect(menu.locator('.plot-facts')).toHaveCount(0)
      await expect(menu.getByRole('button', { name: label })).toBeVisible()
      await expect(hand).toHaveAttribute('aria-pressed', 'true')
    }
    // A change of target must dismiss the previous plot's inspection.
    await menu.getByRole('button', { name: 'Xem đất' }).click()
    await expect(menu.locator('.plot-facts')).toContainText('Đất trống')
    await aim(11.09, -2, .13)
    await expect(menu.getByRole('button', { name: 'Xem cây' })).toBeVisible()
    await expect(menu.locator('.plot-facts')).toHaveCount(0)
    await expect(hand).toHaveAttribute('aria-pressed', 'true')
    // Wait for a post-inspection autosave, not a snapshot from the walk.
    const revision = (await snapshot(page))!.revision
    await expect.poll(async () => (await snapshot(page))!.revision).toBeGreaterThan(revision)
    const data = (await snapshot(page))!.data
    expect(data.inventory).toEqual(farm.inventory)
    expect(data.plots['plot-1']).toEqual(farm.plots['plot-1'])
    const control = data.plots['plot-4']!
    expect(control.revision).toBe(farm.plots['plot-4']!.revision + data.activeSeconds)
    expect(data.plots['plot-2']!.revision).toBe(control.revision)
    expect(data.plots['plot-2']).toEqual({ ...control, id: 'plot-2' })
    expect(errors).toEqual([])
  })
}
