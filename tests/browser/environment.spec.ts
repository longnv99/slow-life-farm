import { expect, test } from '@playwright/test'
import { expanded } from '../fullFarm'
import { open, snapshot } from './support'

test('08A ENV-01–03 mock rain, pause, hidden tab and an old save at a different hour', async ({ page }) => {
  const farm = expanded()
  farm.speed = 4
  for (const id of ['plot-1', 'glass-1'])
    Object.assign(farm.plots[id]!, { tilled: true, moisture: 40, cropId: 'lettuce' })
  await page.addInitScript(() => {
    if (location.pathname === '/' && !location.search) history.replaceState(null, '', '?env=V5')
  })
  const errors = await open(page, farm)
  const saved = async () => (await snapshot(page))!.data
  const dialog = page.getByRole('dialog')
  await expect.poll(async () => (await saved()).activeSeconds).toBeGreaterThan(0)
  await page.screenshot({ path: 'test-results/08A/' + test.info().project.name + '-rain.png' })
  await page.keyboard.press('Escape')
  await expect(dialog).toBeVisible()
  await page.waitForTimeout(300)
  const paused = await saved()
  expect(paused.farmClock).toBe(4 * paused.activeSeconds)
  expect(paused.plots['plot-1']!.moisture).toBeCloseTo(40 + 8 * paused.farmClock / 60)
  expect(paused.plots['glass-1']!.moisture).toBeCloseTo(40 - .7 * paused.farmClock / 60)
  expect(Object.keys(paused).sort()).toEqual(Object.keys(farm).sort())
  await page.waitForTimeout(2200)
  expect(await saved()).toEqual(paused)
  await page.context().setOffline(true)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect.poll(async () => (await saved()).activeSeconds).toBeGreaterThan(paused.activeSeconds)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(dialog).toBeVisible()
  await page.waitForTimeout(300)
  const hidden = await saved()
  expect(hidden.farmClock - paused.farmClock).toBe(4 * (hidden.activeSeconds - paused.activeSeconds))
  expect(hidden.farmClock).toBeGreaterThan(paused.farmClock)
  await page.waitForTimeout(2200)
  expect(await saved()).toEqual(hidden)
  await page.context().setOffline(false)
  // Reopen a day later in the dry night fixture. Only new active pulses may dry the soil.
  await page.clock.setFixedTime(new Date(Date.now() + 86400000))
  await page.goto('/?env=V6')
  await expect.poll(async () => (await saved()).activeSeconds, { timeout: 30000 })
    .toBeGreaterThan(hidden.activeSeconds)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeVisible()
  const reopened = await saved()
  const delta = reopened.farmClock - hidden.farmClock
  expect(delta).toBe(4 * (reopened.activeSeconds - hidden.activeSeconds))
  expect(delta).toBeLessThan(120)
  expect(reopened.plots['plot-1']!.moisture).toBeCloseTo(hidden.plots['plot-1']!.moisture - delta / 60)
  expect(errors).toEqual([])
})
