import { enterFarm, settingsGroup } from './support'
import { expect, test, type Page } from '@playwright/test'
import { openAtPorch, porch, trackScene } from './support'

async function camera(page: Page) {
  return page.evaluate(() => {
    const { view, fov } = window as Window & { view?: number[]; fov?: number }
    if (!view || !fov) throw new Error('Missing main camera matrices')
    const world = new DOMMatrix(view).inverse()
    return { view, fov, height: world.m42, z: world.m43 }
  })
}

for (const touch of [false, true]) {
  test.describe(touch ? 'touch' : 'desktop', () => {
    test.use({ viewport: touch ? { width: 667, height: 375 } : { width: 1366, height: 768 },
      isMobile: touch, hasTouch: touch })
    test('PA-02 camera rest, projection, motion controls and reload', async ({ page }) => {
      await trackScene(page)
      await page.addInitScript(() => {
        const gl = WebGL2RenderingContext.prototype
        const projections = new WeakSet<WebGLUniformLocation>()
        const get = gl.getUniformLocation, set = gl.uniformMatrix4fv
        gl.getUniformLocation = function (program, name) {
          const loc = get.call(this, program, name)
          if (loc && name === 'projectionMatrix') projections.add(loc)
          return loc
        }
        gl.uniformMatrix4fv = function (...args) {
          if (args[0] && projections.has(args[0])) {
            const m = Array.from(args[2])
            if (m[11] === -1) Object.assign(window, { fov: Math.atan(1 / m[5]!) * 360 / Math.PI })
          }
          return set.apply(this, args)
        }
      })
      const errors = await openAtPorch(page)
      const prefix = 'test-results/camera/' + (touch ? 'touch-' : '')
      const button = (name: string | RegExp) => page.getByRole('button', { name, exact: true })
      const press = (name: string | RegExp) => touch ? button(name).tap() : button(name).click()
      const fov = page.getByRole('slider', { name: /Góc nhìn dọc/ })
      const expectFov = (value: number) =>
        expect.poll(async () => (await camera(page)).fov).toBeCloseTo(value, 3)
      const initial = await camera(page)
      expect(initial.fov).toBeCloseTo(70, 3)
      expect(initial.height).toBeCloseTo(2.13, 5)
      await page.waitForTimeout(500)
      expect(await camera(page)).toEqual(initial)
      await press('Tạm dừng')
      await settingsGroup(page, 'Đồ họa')
      await fov.press('Home')
      await press(/Mở rộng góc khi chạy/)
      await page.screenshot({ path: prefix + 'settings.png' })
      await page.keyboard.press('Escape')
      await press('Tiếp tục')
      await expectFov(65)
      expect((await camera(page)).view).toEqual(initial.view)
      await page.screenshot({ path: prefix + '65.png' })
      if (!touch) {
        await page.keyboard.down('Shift')
        await page.keyboard.down('w')
        await expect.poll(async () => (await camera(page)).fov).toBeGreaterThan(66.8)
        await page.keyboard.up('w')
        await page.keyboard.up('Shift')
        await expectFov(65)
        await press('Đặt lại góc nhìn')
        await expect.poll(async () => (await camera(page)).view).toEqual(initial.view)
      }
      await press('Tạm dừng')
      await settingsGroup(page, 'Chuyển động')
      await press('Giảm rung camera')
      await settingsGroup(page, 'Đồ họa')
      await expect(button(/Mở rộng góc khi chạy/)).toBeEnabled()
      await settingsGroup(page, 'Chuyển động')
      await page.getByLabel('Giảm chuyển động toàn cục').selectOption('on')
      await settingsGroup(page, 'Đồ họa')
      await expect(button(/Mở rộng góc khi chạy/)).toBeDisabled()
      await settingsGroup(page, 'Chung')
      await expect(button('Hỗ trợ câu')).toHaveAttribute('aria-pressed','false')
      await page.keyboard.press('Escape')
      await press('Tiếp tục')
      await page.reload()
      await enterFarm(page)
      await page.waitForFunction(() => 'view' in window && 'fov' in window)
      await expect(page.locator('footer')).toBeVisible()
      await porch(page)
      await expectFov(65)
      if (!touch) {
        await page.keyboard.down('Shift')
        await page.keyboard.down('w')
        await expect.poll(async () => (await camera(page)).z).toBeLessThan(-1)
        for (let i = 0; i < 10; i++) {
          await page.evaluate(() => new Promise(requestAnimationFrame))
          const eye = await camera(page)
          expect(eye.fov).toBeCloseTo(65, 3)
          expect(eye.height).toBeCloseTo(2.13, 5)
        }
        await page.keyboard.up('w')
        await page.keyboard.up('Shift')
        await press('Đặt lại góc nhìn')
      }
      await press('Tạm dừng')
      await settingsGroup(page, 'Chuyển động')
      await expect(button('Giảm rung camera')).toHaveAttribute('aria-pressed','true')
      await settingsGroup(page, 'Đồ họa')
      await expect(button(/Mở rộng góc khi chạy/)).toHaveAttribute('aria-pressed', 'true')
      await fov.press('End')
      await page.keyboard.press('Escape')
      await press('Tiếp tục')
      await expectFov(90)
      await expect.poll(async () => (await camera(page)).view).toEqual(initial.view)
      await page.screenshot({ path: prefix + '90.png' })
      expect(errors).toEqual([])
    })
  })
}
