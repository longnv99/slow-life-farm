import { enterFarm } from './support'
import { expect, test } from '@playwright/test'
import { createFarm } from '../../src/farm/farm'
import { openAtPorch, controls, snapshot, trackScene, walk } from './support'

if (process.env.PB02_VIDEO) test.use({ video: { mode: 'on', size: { width: 1024, height: 576 } } })

for (const touch of [false, true]) test.describe(touch ? 'touch' : 'mouse', () => {
  const viewport = touch ? { width: 844, height: 390 } : { width: 1366, height: 768 }
  test.use({ viewport, hasTouch: touch, isMobile: touch })

  test('PB-02 harvest without audio or vibration, transaction outcome and reload', async ({ page }) => {
    const data = createFarm()
    Object.assign(data.plots['plot-2']!, { tilled: true, cropId: 'lettuce', growthMinutes: 8 })
    await trackScene(page)
    await page.addInitScript(abort => {
      Object.defineProperty(window, 'AudioContext', { value: undefined })
      Object.defineProperty(navigator, 'vibrate', { value: undefined })
      // Reject only the harvest write, leaving the fixture and autosaves intact.
      if (abort) {
        const put = IDBObjectStore.prototype.put
        IDBObjectStore.prototype.put = function (value, key) {
          const request = put.call(this, value, key)
          if (key === 'current' && value.data?.inventory?.lettuce === 2) this.transaction.abort()
          return request
        }
      }
    }, !touch)
    // Measured 100 s to the rendered P07 pose on software. Keep walk at 12 s.
    if (!touch) test.setTimeout(180_000)
    const errors = await test.step('H17 standing pose and rendered P07 reset', () => openAtPorch(page, data))
    await walk(page, 'w', -4.83, touch)
    await walk(page, 'd', 10.96, touch)
    await walk(page, 's', -3.53, touch)
    await controls(page, touch)(11.09, -2, .1)
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    const inspector = page.locator('.inspector')
    await expect(inspector).toContainText('Có thể hái')
    if (touch) await button('Giỏ tre').tap()
    else await page.keyboard.press('5')
    await expect(page.locator('.feedback')).toContainText('Thu hoạch · Ô đất 02')
    await expect(button('Giỏ tre')).toHaveAttribute('aria-pressed', 'true')
    if (touch) await button('Tương tác').tap()
    else await page.mouse.click(500, 300)
    if (touch) {
      await expect(page.locator('.feedback')).toContainText('vào túi')
      await expect(inspector).toContainText('Đã xới')
    } else {
      await expect(page.locator('.save-error')).toContainText('Đã dừng ghi')
      await expect(page.locator('.feedback')).toContainText('Chưa lưu được túi đồ')
      await expect(page.locator('.feedback')).not.toContainText('vào túi')
      await expect(page.locator('.feedback')).not.toContainText('Chưa có cây')
      await expect(inspector).toContainText('Sản lượng · 2')
      await expect(inspector).not.toContainText('vào túi')
      await expect(inspector).toContainText('Có thể hái')
    }
    await page.screenshot({ path: 'test-results/contact/' + (touch ? 'saved' : 'failed') + '.png' })
    const saved = (await snapshot(page))!
    await page.reload()
    await enterFarm(page)
    await page.locator('footer').waitFor()
    const next = (await snapshot(page))!
    console.log('PB-02', { touch, revision: saved.revision, reload: next.revision, count: next.data.inventory.lettuce })
    expect(next.data.inventory.lettuce).toBe(touch ? 2 : 0)
    expect(next.data.plots['plot-2']!.cropId).toBe(touch ? null : 'lettuce')
    await expect(page.getByRole('alert')).toBeHidden()
    expect(errors).toEqual([])
  })
})
