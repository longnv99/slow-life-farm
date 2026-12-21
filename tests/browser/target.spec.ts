import { settingsGroup } from './support'
import { expect, test } from '@playwright/test'
import { openAtPorch, controls, snapshot, trackScene, walk } from './support'

if (process.env.PB01_VIDEO) test.use({ video: { mode: 'on', size: { width: 1024, height: 576 } } })

for (const touch of [false, true]) test.describe(touch ? 'touch' : 'mouse', () => {
  const viewport = touch ? { width: 844, height: 390 } : { width: 1366, height: 768 }
  test.use({ viewport, hasTouch: touch, isMobile: touch })

  test('PB-01 P09 P10 P12 preview, cancel, equip, use once and stop on capture loss', async ({ page }) => {
    await trackScene(page)
    const errors = await openAtPorch(page)
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    const press = (name: string) => touch ? button(name).tap() : button(name).click()
    const act = () => touch ? press('Tương tác') : page.keyboard.press('e')
    const feedback = page.locator('.feedback')
    const prefix = 'test-results/target/' + (touch ? 'touch-' : 'mouse-')
    await press('Tạm dừng')
    await settingsGroup(page, 'Chung')
    await press('Gợi ý dụng cụ')
    await expect(button('Gợi ý dụng cụ')).toHaveAttribute('aria-pressed', 'true')
    await page.keyboard.press('Escape')
    await press('Tiếp tục')
    await walk(page, 'w', -4.83, touch)
    await walk(page, 'd', 10.96, touch)
    await walk(page, 's', -3.53, touch)
    await controls(page, touch)(11.09, -2, .1)
    await expect(feedback).toContainText('Cầm cuốc · Ô đất 02')
    await page.screenshot({ path: prefix + 'preview.png' })
    await act()
    await expect(button('Cuốc')).toHaveAttribute('aria-pressed', 'true')
    await expect(feedback).toContainText('Xới đất · Ô đất 02')
    if (touch) await press('Bỏ dụng cụ')
    else await page.keyboard.press('x')
    await expect(feedback).toContainText('Cầm cuốc · Ô đất 02')
    await expect(page.locator('.inspector')).toContainText('Đất trống')
    await act()
    await expect(button('Cuốc')).toHaveAttribute('aria-pressed', 'true')
    await act()
    await expect(page.locator('.inspector')).toContainText('Đã xới')
    await expect.poll(async () => (await snapshot(page))?.data.plots['plot-2']?.tilled).toBe(true)
    await press('Bình tưới')
    await expect(button('Bình tưới')).toHaveAttribute('aria-pressed', 'true')
    const cdp = await page.context().newCDPSession(page)
    if (touch) {
      const hand = await button('Tương tác').boundingBox()
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart',
        touchPoints: [{ x: hand!.x + 30, y: hand!.y + 30 }] })
    } else {
      await page.mouse.move(550, 300)
      await page.mouse.down()
    }
    await expect(page.locator('.inspector')).toContainText('Ẩm 40%')
    if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
    else {
      await page.evaluate(() => {
        const scene = document.querySelector('.scene')!
        if (!scene.hasPointerCapture(1)) throw Error('Mouse capture missing')
        scene.releasePointerCapture(1)
      })
      await page.mouse.move(560, 300)
    }
    await page.waitForTimeout(1350)
    if (!touch) await page.mouse.up()
    await cdp.detach()
    const result = (await snapshot(page))!
    const p = result.data.plots['plot-2']!
    console.log('PB-01', { touch, id: p.id, moisture: p.moisture, revision: result.revision })
    expect(p.moisture).toBeGreaterThan(39)
    expect(p.moisture).toBeLessThanOrEqual(40)
    expect(result.data.plots['plot-1']!.tilled).toBe(false)
    expect(result.data.plots['plot-3']!.tilled).toBe(false)
    expect(result.data.money).toBe(100)
    expect(errors).toEqual([])
  })

  test('PB-01 P09 P11 near miss at the porch, read the lake sign and turn away', async ({ page }) => {
    await trackScene(page)
    const errors = await openAtPorch(page)
    const feedback = page.locator('.feedback')
    const aim = controls(page, touch)
    // Three degrees outside the left edge of the porch lamp.
    await aim(Math.tan(Math.atan2(1.07, 1.99) - Math.PI / 60) * 2, -2, 1.42)
    if (touch) await expect(feedback).toContainText('Thắp · Đèn hiên')
    else await expect(feedback).not.toContainText('Đèn hiên')
    await aim()
    await walk(page, 'w', -8.9, touch)
    await walk(page, 'a', -2, touch)
    await aim(-2, -10.5, 1.41)
    await expect(feedback).toContainText('Đọc · Bến câu')
    if (touch) await page.getByRole('button', { name: 'Tương tác', exact: true }).tap()
    else await page.mouse.click(500, 300)
    await expect(feedback).toContainText('Từ đầu bến có hơn 25 m')
    await page.screenshot({ path: 'test-results/target/' + (touch ? 'touch' : 'mouse') + '-sign.png' })
    await aim(0, -9, 1.41)
    await expect(feedback).not.toContainText('Từ đầu bến')
    await expect(page.locator('dialog')).toBeHidden()
    expect(errors).toEqual([])
  })
})
