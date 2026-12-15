import { legacy } from '../legacy'
import { expect, test } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { advance, createFarm } from '../../src/farm/farm'
import { open, snapshot, walk, controls, trackScene, measureScene } from './support'

import { ids } from '../../src/fishing/config'
import { worldVersion } from '../../src/persistence/world'

const folder = 'test-results/coop/'
test.describe('coop', () => {
  test.use({ hasTouch: true, isMobile: true, viewport: { width: 844, height: 390 } })
  test('garden migration, joystick, gate, nap and waking up', async ({ page }) => {
    test.setTimeout(125000)
    const { herd, activeSeconds, farmClock, speed } = createFarm()
    const old = legacy(createFarm())
    const garden = { plots: old.plots!, inventory: old.inventory!, activeSeconds, farmClock, speed }
    for (const id of ids) delete garden.inventory[id]
    delete garden.inventory.egg
    garden.plots['plot-2']!.tilled = true
    garden.inventory.carrot = 12
    garden.farmClock = 240
    garden.activeSeconds = 120
    await trackScene(page)
    const errors = await open(page, garden)
    await expect.poll(async () => (await snapshot(page))?.schemaVersion).toBe(worldVersion)
    const first = (await snapshot(page))!
    expect(first.data.plots['plot-2']!.tilled).toBe(true)
    expect(first.data.herd.animals.map((a) => a.id)).toEqual(herd.animals.map((a) => a.id))
    expect(first.data.inventory).toMatchObject({ carrot: 12, egg: 0 })
    expect(first.data.farmClock).toBe(242)
    expect((await snapshot(page, undefined, 'previous'))?.data).toEqual(garden)
    await walk(page, 'w', -4.85, true)
    await walk(page, 'd', 24.9, true)
    await walk(page, 's', 3.25, true)
    const aim = controls(page, true)
    const action = page.locator('.action')
    const prompt = page.locator('.feedback')
    await aim(23.64, 4.5, 0.84)
    await expect(prompt).toContainText('Đóng cổng')
    await expect(async () => {
      await action.tap()
      await expect(prompt).toContainText('Đã khép cổng', { timeout: 550 })
    }).toPass({ timeout: 18000 })
    await aim(25, 4.5, 0.82)
    await expect(prompt).toContainText('Mở cổng')
    await page.waitForTimeout(400)
    await page.screenshot({ path: folder + 'touch-gate.png' })
    await action.tap()
    await expect(prompt).toContainText('Đã mở lối')
    await aim()
    await walk(page, 's', 11.38, true)
    await aim(23.35, 10.95, 0.24)
    await expect(prompt).toContainText('Để Bơ ngủ', { timeout: 65000 })
    await action.tap()
    await expect(prompt).toContainText('Khẽ thôi')
    await page.waitForTimeout(680)
    await page.screenshot({ path: folder + 'touch-nap.png' })
    await expect(prompt).toContainText('Vuốt ve · Bơ', { timeout: 15000 })
    expect((await snapshot(page))!.data.herd.animals[0]!.bond).toBe(0)
    expect(errors).toEqual([])
  })
})

for (const touch of [false, true]) {
  test.describe(touch ? 'mobile' : 'desktop', () => {
    test.use({
      hasTouch: touch,
      viewport: touch ? { width: 844, height: 390 } : { width: 1366, height: 768 },
    })
    test('chicken care, feed, water, pet and collect across reload', async ({ page, browser }) => {
      test.setTimeout(130000)
      const prefix = touch ? 'touch-' : ''
      const shot = (name: string) => page.screenshot({ path: folder + prefix + name + '.png' })
      const fire = () =>
        touch ? page.getByRole('button', { name: 'Tương tác', exact: true }).tap() : page.keyboard.press('e')
      const feedback = page.locator('.feedback')
      const act = async (label: string) => {
        await expect(feedback).toContainText(label)
        await fire()
      }
      let f = createFarm()
      const aim = controls(page, touch)
      // Transparent contact shadows can be the last draw and have no viewMatrix.
      await trackScene(page)
      for (let i = 0; i < 120; i++) f = advance(f, 4, 'normal')
      const errors = await open(page, f)
      await page.keyboard.down('Shift')
      await walk(page, 'w', -4.85)
      await walk(page, 'd', 24.93)
      await page.keyboard.up('Shift')
      await walk(page, 's', 5.2)
      await walk(page, 'a', 23.8)
      await aim(22.55, 6.84, 0.19)
      await shot('trough')
      await act('Thêm thóc')
      await expect(feedback).toContainText('Đã đổ thóc')
      await aim(22.77, 6.21, 0.34)
      await expect(page.locator('.inspector')).toContainText('Ăn thóc', { timeout: 27000 })
      await shot('meal')
      await act('Vuốt ve')
      await expect(page.locator('.inspector')).toContainText('Gắn bó 5')
      await page.waitForTimeout(760)
      await shot('pet')
      await fire()
      await expect(feedback).toContainText('Vuốt ve lại')
      await aim()
      await walk(page, 'd', 26.38)
      await aim(27.48, 6.9, 0.18)
      await act('Châm nước')
      await aim(27.23, 6.21, 0.34)
      await expect(page.locator('.inspector')).toContainText('Uống nước', { timeout: 35000 })
      await shot('drink')
      await aim(28, 6.42, 0.48)
      await shot('yard')
      const metrics = await measureScene(page)
      console.log(browser.version(), metrics)
      expect(metrics.oscillators).toBeGreaterThan(0)
      expect(metrics.medianDraws).toBeGreaterThan(0)
      await expect.poll(async () => (await snapshot(page))!.data.herd.water, { timeout: 20000 }).toBe(0)
      const fed = (await snapshot(page))!.data.herd
      expect(fed.animals.every((a) => a.hunger > 98 && a.thirst > 98)).toBe(true)
      await aim()
      await walk(page, 'a', 25.05)
      await walk(page, 's', 11.72)
      await aim(23.1, 13, 1.16)
      await shot('eggs')
      await act('Nhặt trứng · 2')
      await fire()
      await expect.poll(async () => (await snapshot(page))!.data.inventory.egg).toBe(2)
      await aim(25, 14.12, 0.98)
      await act('Dọn chuồng')
      await expect(feedback).toContainText('Rơm mới')
      await expect.poll(async () => (await snapshot(page))!.data.herd.animals[2]!.comfort).toBeGreaterThan(99)
      await page.getByRole('button', { name: 'Tạm dừng' }).click()
      await expect(page.locator('.bag')).toContainText('2 quả')
      await page.waitForTimeout(400)
      const saved = (await snapshot(page))!
      await page.waitForTimeout(1350)
      expect(await snapshot(page)).toEqual(saved)
      await page.reload()
      await expect(page.locator('canvas')).toBeVisible({ timeout: 30000 })
      await expect.poll(async () => (await snapshot(page))!.revision).toBeGreaterThan(saved.revision)
      const loaded = (await snapshot(page))!.data
      expect(loaded.inventory.egg).toBe(2)
      expect(loaded.herd.animals.map((a) => a.name)).toEqual(['Bơ', 'Mơ', 'Mè'])
      expect(loaded.herd.animals[2]).toMatchObject({ bond: 5, collected: 1, produced: 1 })
      expect(loaded.herd.animals[2]!.hunger).toBeGreaterThan(98)
      expect(errors).toEqual([])
      writeFileSync(
        folder + prefix + 'metrics.json',
        JSON.stringify(
          { browser: browser.version(), metrics, fed, before: saved.data.herd, after: loaded.herd },
          null,
          2,
        ) + '\n',
      )
    })
  })
}
