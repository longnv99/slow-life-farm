import { expect, test } from '@playwright/test'
import { controls, open, porch, trackScene, walk } from '../browser/support'
import { sample } from './sample'

test.use({ viewport: { width: 1366, height: 768 }, video: 'off' })
test('local production scene', { tag: '@performance' }, async ({ page, browser }) => {
  const route = process.env.FARM_ROUTE
  await trackScene(page)
  const errors = await open(page)
  if (route !== 'inventory') await porch(page)
  const aim = controls(page, false)
  switch (route) {
    case 'garden':
      await walk(page, 'w', -4.83)
      await walk(page, 'd', 10.96)
      await walk(page, 's', -3.53)
      await aim(11.09, -2, .1)
      await expect(page.locator('.feedback')).toContainText('Ô đất 02')
      break
    case 'cabin':
      await walk(page, 'd', 2.18)
      await aim(2.18, 2.15, 1.25)
      await expect(page.locator('.feedback')).toContainText('Cửa nhà')
      break
    case 'dock':
      await walk(page, 'w', -18.2)
      break
    case 'inventory':
      await page.keyboard.press('i')
      await expect(page.getByRole('dialog')).toBeVisible()
      break
    case 'porch': break
    default: throw Error('Unknown local scene')
  }
  await page.waitForTimeout(3000) // required warm-up
  const action = async () => {
    if (route === 'garden') {
      for (const key of ['2', 'e', '3', 'e', '4', 'e']) await page.keyboard.press(key)
      await expect(page.locator('.inspector')).toContainText('Ẩm 40%')
    } else if (route === 'cabin') {
      await page.keyboard.press('e')
      await expect(page.locator('.feedback')).not.toContainText('Mở · Cửa nhà')
    } else if (route === 'dock') {
      await page.keyboard.press('6')
      await expect(page.locator('.line-hud')).toHaveAttribute('data-phase', 'Idle')
    } else if (route === 'porch') {
      await page.mouse.move(520, 320)
      await page.mouse.down()
      await page.mouse.move(820, 320, { steps: 14 })
      await page.mouse.move(520, 320, { steps: 14 })
      await page.mouse.up()
    }
  }
  const measurement = sample(page, route, browser.version())
  await page.waitForFunction(() => (window as Window & { measuring?: boolean }).measuring)
  await Promise.all([measurement, action()])
  expect(errors).toEqual([])
})
