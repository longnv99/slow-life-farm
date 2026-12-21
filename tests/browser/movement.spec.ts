import { utilities } from './support'
import { expect, test, type Page } from '@playwright/test'
import { openAtPorch, trackScene, traceOpening, walk } from './support'
import { land, player } from '../../src/world/layout'

type Scene = typeof window & { draws: number; view: number[] }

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
      if (!touch) await traceOpening(page)
      await trackScene(page)
      // Measured 100 s to the rendered P07 pose on software. Keep walk at 12 s.
      if (!touch) test.setTimeout(180_000)
      const errors = await test.step('H17 standing pose and rendered P07 reset', () => openAtPorch(page))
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
      await utilities(page)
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
      const beforePause = await page.evaluate(() => {
        const draws = (window as Scene).draws
        window.dispatchEvent(new Event('blur'))
        return draws
      })
      await expect(page.getByRole('dialog')).toBeVisible()
      if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      else {
        await page.keyboard.up('w')
        await page.keyboard.up('Shift')
      }
      await cdp.detach()
      await page.waitForFunction(n => (window as Scene).draws > n, beforePause)
      // The dialog can appear before the paused draw. Anchor at the actual click.
      const resume = button('Tiếp tục')
      const watch = await resume.evaluateHandle(button => {
        const scene = window as Scene
        const state = { paused: [] as number[], changed: null as number[] | null, done: false }
        function observe() {
          if (scene.view.some((value, i) => value !== state.paused[i])) state.changed = scene.view
          if (!state.done && !state.changed) requestAnimationFrame(observe)
        }
        button.addEventListener('click', () => {
          state.paused = scene.view
          requestAnimationFrame(observe)
        }, { capture: true, once: true })
        return state
      })
      await resume.click()
      await expect(page.getByRole('dialog')).toBeHidden()
      await expect(page.locator('footer')).toBeVisible()
      // Three caches unchanged uniforms. Observe completed draws, not a new matrix upload.
      const beforeResume = await page.evaluate(() => (window as Scene).draws)
      await page.waitForFunction(n => (window as Scene).draws > n, beforeResume)
      const resumed = await eye(page)
      const startIdle = await page.evaluate(() => ({ time: performance.now(), draws: (window as Scene).draws }))
      await page.waitForFunction(({ time, draws }) =>
        performance.now() - time >= 500 && (window as Scene).draws > draws, startIdle)
      const { paused, changed } = await watch.evaluate(state => {
        state.done = true
        return { paused: state.paused, changed: state.changed ?? (window as Scene).view }
      })
      expect(changed).toEqual(paused)
      expect(await eye(page)).toEqual(resumed)
      await walk(page, 's', resumed.z + 0.6, touch)
      expect((await eye(page)).z).toBeGreaterThan(resumed.z)
      expect(errors).toEqual([])
    })
  })
}
