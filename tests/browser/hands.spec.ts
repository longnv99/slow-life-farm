import { settingsGroup, utilities } from './support'
import { expect, test } from '@playwright/test'
import { createFarm } from '../../src/farm/farm'
import { openAtPorch, snapshot, trackScene, walk } from './support'
import { tools } from '../../src/world/layout'
import { handModels } from '../../src/render/handModel'

if (process.env.PA04_VIDEO) test.use({ video: { mode: 'on', size: { width: 1280, height: 720 } } })

for (const touch of [false, true]) {
  test.describe(touch ? 'touch' : 'keyboard', () => {
    const viewport = touch ? { width: 844, height: 390 } : { width: 1366, height: 768 }
    test.use({
      viewport,
      hasTouch: touch,
      isMobile: touch,
    })
    test('PA-04 two arms, six slots, FOV, look, jump and reset', async ({ page }) => {
      await trackScene(page)
      // Count real indexed hand draws on the main framebuffer, excluding the mirror.
      await page.addInitScript((indexCount) => {
        const state = Object.assign(window, { handDraws: 0 })
        const proto = WebGL2RenderingContext.prototype,
          draw = proto.drawElements
        proto.drawElements = function (...args) {
          if (args[1] === indexCount && !this.getParameter(this.FRAMEBUFFER_BINDING)) state.handDraws++
          return draw.apply(this, args)
        }
      }, handModels().right.hand.geometry.index!.count)
      const errors = await openAtPorch(page)
      const button = (name: string) => page.getByRole('button', { name, exact: true })
      const press = async (name: string) => (touch ? button(name).tap() : button(name).click())
      const slot = async (i: number) => (touch ? press(tools[i]!) : page.keyboard.press(String(i + 1)))
      const cdp = await page.context().newCDPSession(page)
      async function look(dy: number) {
        const y = dy > 0 ? 98 : 265
        if (touch) {
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 435, y }] })
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchMove',
            touchPoints: [{ x: 435, y: y + dy }],
          })
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        } else {
          await page.mouse.move(600, y)
          await page.mouse.down()
          await page.mouse.move(600, y + dy, { steps: 7 })
          await page.mouse.up()
        }
      }
      const eye = () =>
        page.evaluate(() => {
          const w = window as Window & { view?: number[]; handDraws?: number }
          const v = new DOMMatrix(w.view).inverse()
          return { pitch: Math.asin(-v.m32), y: v.m42, draws: w.handDraws }
        })
      for (const fov of [70, 65, 90]) {
        if (fov !== 70) {
          await press('Tạm dừng')
          await settingsGroup(page, 'Đồ họa')
          await page.getByRole('slider', { name: /Góc nhìn dọc/ }).press(fov === 65 ? 'Home' : 'End')
          if (fov === 90) { await settingsGroup(page, 'Chuyển động'); await press('Giảm rung camera') }
          await page.keyboard.press('Escape')
          await press('Tiếp tục')
        }
        if (fov === 70) {
          await look(149)
          await look(149)
        }
        await expect.poll(async () => (await eye()).pitch).toBeLessThan(-0.96)
        for (let i = 0; i < 6; i++) {
          await slot(i)
          await expect(button(tools[i]!)).toHaveAttribute('aria-pressed', 'true')
          await page.waitForTimeout(580)
          const before = await eye()
          await expect.poll(async () => (await eye()).draws).toBeGreaterThan(before.draws! + 1)
          if (!process.env.PA04_VIDEO)
            await page.screenshot({
              path: 'test-results/hands/' + (touch ? 'touch-' : '') + fov + '-' + (i + 1) + '.jpg',
              quality: 91,
            })
        }
        if (fov === 70) {
          if (touch) await press('Nhảy')
          else await page.keyboard.press('Space')
          await expect.poll(async () => (await eye()).y, { intervals: [16] }).toBeGreaterThan(2.24)
          for (const i of [1, 4, 5, 2, 3]) await slot(i)
          await expect(button('Bình tưới')).toHaveAttribute('aria-pressed', 'true')
          await expect.poll(async () => (await eye()).y).toBeCloseTo(2.13, 3)
          if (!touch) {
            await page.keyboard.down('Shift')
            await page.keyboard.down('w')
            await page.waitForTimeout(780)
            await slot(4)
            await page.keyboard.up('Shift')
            await page.waitForTimeout(1200)
            await page.keyboard.up('w')
          } else await walk(page, 'w', -2.8, true)
        }
      }
      await utilities(page)
      await press('Đặt lại góc nhìn')
      await expect(button(tools[0])).toHaveAttribute('aria-pressed', 'true')
      await expect.poll(async () => (await eye()).pitch).toBeCloseTo(-0.105, 4)
      expect(errors).toEqual([])
    })
  })
}

test.describe('harvest basket', () => {
  test.use({ viewport: { width: 1366, height: 768 } })
  test('PA-04 a harvest survives a tool swap and leaves only inventory in the save', async ({ page }) => {
    const capture = process.env.PA04_HARVEST
    if (capture) test.setTimeout(180_000)
    const farm = createFarm()
    Object.assign(farm.plots['plot-2']!, { tilled: true, cropId: 'tomato', growthMinutes: 18, moisture: 70 })
    Object.assign(farm.plots['plot-3']!, { tilled: true, cropId: 'lettuce', growthMinutes: 8, moisture: 70 })
    const errors = await openAtPorch(page, farm)
    await walk(page, 'w', -4.83)
    await walk(page, 'd', 10.96)
    await walk(page, 's', -3.53)
    async function drag(x: number, y: number, dx: number, dy: number) {
      await page.mouse.move(x, y)
      await page.mouse.down()
      await page.mouse.move(x + dx, y + dy, { steps: 6 })
      await page.mouse.up()
    }
    async function shot(name: string) {
      if (capture) await page.screenshot({ path: 'test-results/harvest/' + name + '.jpg', quality: 94 })
    }
    await drag(110, 270, 1047, 243)
    await page.keyboard.press('5')
    await expect(page.locator('.feedback')).toContainText('Ô đất 02')
    await page.waitForTimeout(850)
    await shot('empty')
    await page.keyboard.press('e')
    await expect.poll(async () => (await snapshot(page))?.data.inventory.tomato).toBe(3)
    await page.waitForTimeout(1100)
    await shot('tomatoes')
    await drag(700, 330, -260, -30)
    await expect(page.locator('.feedback')).toContainText('Ô đất 03')
    await page.keyboard.press('e')
    const start = Date.now()
    await expect.poll(async () => (await snapshot(page))?.data.inventory.lettuce).toBe(2)
    await page.keyboard.press('2')
    await page.waitForTimeout(700)
    await page.keyboard.press('5')
    await drag(520, 165, 260, 82)
    await page.waitForTimeout(1150)
    await shot('returned')
    if (capture) {
      for (const sec of [59, 62, 66, 70, 74, 78, 83]) {
        await page.waitForTimeout(Math.max(0, start + sec * 1000 - Date.now()))
        await shot(String(sec))
      }
    }
    const saved = (await snapshot(page))!.data
    expect(saved.inventory).toMatchObject({ tomato: 3, lettuce: 2 })
    expect(Object.keys(saved).sort()).toEqual(Object.keys(farm).sort())
    expect(errors).toEqual([])
  })
})
