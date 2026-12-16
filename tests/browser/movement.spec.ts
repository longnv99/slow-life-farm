import { expect, test, type Page } from '@playwright/test'
import { open, trackScene, walk } from './support'
import { land, player } from '../../src/world/layout'

async function eye(page: Page) {
  return page.evaluate(() => {
    const matrix = (window as Window & { view?: number[] }).view
    if (!matrix) throw Error('No view matrix')
    const view = new DOMMatrix(matrix).inverse()
    return { x: view.m41, y: view.m42, z: view.m43 }
  })
}

for (const touch of [false, true]) {
  test.describe(touch ? 'stick' : 'keyboard', () => {
    test.use({
      hasTouch: touch, isMobile: touch,
      viewport: touch ? { width: 844, height: 390 } : { width: 1366, height: 768 },
    })
    test('PA-01 stop, jump at dock, reset and interrupt movement', async ({ page }) => {
      await trackScene(page)
      const errors = await open(page)
      const start = await eye(page)
      const button = (name: string) => page.getByRole('button', { name, exact: true })
      await walk(page, 'w', -18.2, touch)
      const dock = await eye(page)
      expect(dock.z).toBeLessThan(-18)
      expect(dock.z).toBeGreaterThanOrEqual(land.dockEnd + player.radius - 1e-5)
      await page.waitForTimeout(400)
      expect(await eye(page)).toEqual(dock)
      if (touch) await button('Nhảy').tap()
      else await page.keyboard.press('Space')
      await expect.poll(async () => (await eye(page)).y, { intervals: [16] }).toBeGreaterThan(dock.y + 0.2)
      await expect.poll(() => eye(page)).toEqual(dock)
      const reset = button('Đặt lại góc nhìn')
      if (touch) await reset.tap()
      else await reset.click()
      await expect.poll(() => eye(page)).toEqual(start)

      // Pause while the input is still held, then verify that resume has no coast.
      const cdp = await page.context().newCDPSession(page)
      if (touch) {
        const stick = (await page.locator('.stick').boundingBox())!
        await cdp.send('Input.dispatchTouchEvent', {
          type: 'touchStart', touchPoints: [{ x: stick.x + stick.width / 2, y: stick.y + 12 }],
        })
      } else {
        await page.keyboard.down('Shift')
        await page.keyboard.down('w')
      }
      await expect.poll(async () => (await eye(page)).z).toBeLessThan(-1)
      await page.evaluate(() => window.dispatchEvent(new Event('blur')))
      await expect(page.getByRole('dialog')).toBeVisible()
      if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      else {
        await page.keyboard.up('w')
        await page.keyboard.up('Shift')
      }
      await cdp.detach()
      await button('Tiếp tục').click()
      await expect(page.getByRole('dialog')).toBeHidden()
      await expect(page.locator('footer')).toBeVisible()
      const resumed = await eye(page)
      await page.waitForTimeout(500)
      expect(await eye(page)).toEqual(resumed)
      expect(errors).toEqual([])
    })
  })
}
