import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { createFarm } from '../../src/farm/farm'
import { record } from '../../src/fishing/journal'
import { importWorld, maxSaveBytes, worldVersion } from '../../src/persistence/world'
import { storage } from '../../src/config'
import { open, snapshot, trackScene, walk } from './support'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const folder = process.env.INVENTORY_EVIDENCE ? 'docs/evidence/05/' : 'test-results/inventory/'
async function shot(page: Page, name: string) {
  expect(await page.locator('dialog[open]').evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true)
  await page.screenshot({ path: folder + name + '.png' })
}
async function confirmReplacement(page: Page) {
  // Replacement reloads after the asynchronous IndexedDB transaction completes.
  const loaded = page.waitForEvent('domcontentloaded')
  await button(page, 'Xác nhận thay thế').click()
  await loaded
  await expect(page.locator('canvas')).toBeVisible({ timeout: 30000 })
}
async function saves(page: Page) {
  await button(page, 'Tạm dừng').click()
  await button(page, 'Lưu & khôi phục').click()
}
test.describe.configure({ timeout: 120000 })
test.use({ actionTimeout: 15000 })

for (const touch of [false, true])
  test.describe(touch ? '667x375' : '1366x768', () => {
    test.use({
      viewport: touch ? { width: 667, height: 375 } : { width: 1366, height: 768 },
      hasTouch: touch,
      isMobile: touch,
    })
    test('LIFE-01 sell each product, buy once, transfer, equip and reload', async ({ page, browser }) => {
      const f = createFarm()
      f.inventory.carrot = 3
      f.inventory.egg = 2
      f.inventory.carp = 1
      f.journal.carp = { count: 1, kept: 1, kg: 2, cm: 45 }
      const prefix = touch ? 'touch-' : ''
      await trackScene(page)
      const errors = await open(page, f)
      const use = (name: string) => (touch ? button(page, name).tap() : button(page, name).click())
      await walk(page, 'w', -4.8, touch)
      await walk(page, 'a', -9.85, touch)
      if (touch) {
        const cdp = await page.context().newCDPSession(page)
        for (let i = 0; i < 3; i++) {
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchStart',
            touchPoints: [{ x: 170, y: 133 }],
          })
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 519, y: 133 }] })
          await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        }
      } else {
        await page.mouse.move(110, 300)
        await page.mouse.down()
        await page.mouse.move(1157, 300, { steps: 5 })
        await page.mouse.up()
      }
      await expect(page.locator('.feedback')).toContainText('Mua bán')
      if (touch) await use('Tương tác')
      else await page.keyboard.press('e')
      await expect(page.locator('.market')).toContainText('100 xu')
      await use('Hạt cà chua')
      await page.getByLabel('Số lượng').fill('11')
      await expect(page.locator('.stock-detail')).toContainText('Chưa đủ tiền')
      await expect(button(page, 'Mua')).toBeDisabled()
      await page.getByLabel('Số lượng').fill('2')
      await shot(page, prefix + 'shop')
      if (touch) await use('Mua · 20 xu')
      else await button(page, 'Mua · 20 xu').dblclick()
      const receipt = page.locator('.receipt')
      await expect(receipt).toContainText('Đã mua 2')
      await use('Bán từ túi')
      await use('Chép')
      await shot(page, prefix + 'sell')
      for (const [item, price] of [
        ['Chép', 9],
        ['Cà rốt', 4],
        ['Trứng gà', 5],
      ] as const) {
        await use(item)
        await use('Bán · ' + price + ' xu')
        await expect(receipt).toContainText('Đã bán 1')
      }
      await expect(page.locator('.stock-title')).toContainText('98 xu')
      await use('Tiếp tục')
      if (touch) await use('Mở túi đồ')
      else await page.keyboard.press('i')
      await use('Hạt cà chua')
      await use('Tăng')
      await shot(page, prefix + 'bag')
      await use('Cất vào kho')
      await expect(receipt).toContainText('Đã cất 2')
      await use('Kho · 1/48 ô')
      await shot(page, prefix + 'storage')
      await use('Lấy ra túi')
      await expect(receipt).toContainText('Đã lấy 1')
      await use('Túi · 6/24 ô')
      await use('Hạt cà chua')
      await use('Trang bị · Ô 3')
      await expect(button(page, 'Túi hạt')).toHaveAttribute('aria-pressed', 'true')
      await expect(page.locator('.supplies button[aria-pressed=true]')).toContainText('Cà chua · 7')
      await page.reload()
      await use('Mở túi đồ')
      await expect(page.locator('.stock-title')).toContainText('98 xu')
      const after = (await snapshot(page))!.data
      expect(after.inventory).toMatchObject({ carrot: 2, egg: 1, carp: 0, 'seed-tomato': 7 })
      expect(after.storage['seed-tomato']).toBe(1)
      expect(after.journal.carp).toMatchObject({ count: 1, kept: 1, sold: 1 })
      console.log(
        browser.version(),
        after.money,
        after.storage['seed-tomato'],
        after.inventory['seed-tomato'],
      )
      expect(errors).toEqual([])
    })
  })

test('LIFE-02 zero coins, claim once and reject full storage', async ({ page }) => {
  const f = createFarm()
  for (const id in f.inventory) if (id.startsWith('seed-')) f.inventory[id] = 0
  f.money = 0
  f.storage.egg = 48 * 99
  const errors = await open(page, f)
  await page.keyboard.press('i')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.inventory')).toContainText('Kho đầy')
  await shot(page, 'relief')
  await button(page, 'Nhận 3 hạt xà lách miễn phí').dblclick()
  await expect(page.locator('.receipt')).toContainText('Tặng 3')
  await page.reload()
  await button(page, 'Mở túi đồ').click()
  await expect(button(page, 'Hạt xà lách')).toContainText('×3')
  await expect(button(page, 'Nhận 3 hạt xà lách miễn phí')).toHaveCount(0)
  expect((await snapshot(page))!.data).toMatchObject({ storage: f.storage, money: 0 })
  expect(errors).toEqual([])
})

test('SAVE-01 deposit while pending, reload and keep one fish', async ({ page }) => {
  const f = createFarm()
  f.pendingCatch = { id: 1, species: 'carp', kg: 2, cm: 40 }
  f.journal = record({}, f.pendingCatch)
  f.inventory.lettuce = 1980
  const errors = await open(page, f)
  await expect(button(page, 'Giữ cá')).toBeDisabled()
  await button(page, 'Cất đồ vào kho').click()
  await button(page, 'Hạt cà rốt').click()
  await button(page, 'Tất cả').click()
  await button(page, 'Cất vào kho').click()
  await expect(page.locator('.receipt')).toContainText('Đã cất 6')
  await page.reload()
  await expect(button(page, 'Giữ cá')).toBeEnabled()
  await button(page, 'Giữ cá').dblclick()
  await expect.poll(async () => (await snapshot(page))?.data.pendingCatch).toBeNull()
  const data = (await snapshot(page))!.data
  expect(data.inventory.carp).toBe(1)
  expect(data.storage['seed-carrot']).toBe(6)
  expect(data.journal.carp).toMatchObject({ count: 1, kept: 1 })
  expect(errors).toEqual([])
})

test('SAVE-02 corrupted current preserved, exported and explicitly repaired from previous', async ({
  page,
}) => {
  const f = createFarm()
  f.storage.tomato = -1
  const errors = await open(page, f)
  const good = createFarm()
  good.money = 45
  good.storage.egg = 12
  await snapshot(page, good, 'previous')
  await button(page, 'Lưu & khôi phục').click()
  await shot(page, 'recovery')
  const down = page.waitForEvent('download')
  await button(page, 'Xuất dữ liệu lỗi').click()
  expect(JSON.parse(await readFile(await (await down).path(), 'utf8')).data).toEqual(f)
  await button(page, 'Bản lưu liền trước').click()
  await button(page, 'Hủy').click()
  expect((await snapshot(page))!.data).toEqual(f)
  await button(page, 'Bản lưu liền trước').click()
  await confirmReplacement(page)
  await expect(page.locator('.save-error')).toHaveCount(0)
  await button(page, 'Mở túi đồ').click()
  await expect(page.locator('.stock-title')).toContainText('45 xu')
  expect((await snapshot(page))!.data.storage.egg).toBe(12)
  expect(errors).toEqual([])
})

test('SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport', async ({
  page,
}) => {
  const f = createFarm()
  f.money = 37
  f.storage.tomato = 24
  const errors = await open(page, f)
  await button(page, 'Tạm dừng').click()
  await button(page, 'Hỗ trợ câu tắt').click()
  await button(page, 'Lưu & khôi phục').click()
  await button(page, 'Lưu ngay').click()
  await expect(page.getByRole('dialog')).toContainText('Đã lưu nông trại')
  const saved = (await snapshot(page))!
  expect(saved.revision).toBeGreaterThan(1)
  const down = page.waitForEvent('download')
  await button(page, 'Xuất bản lưu').click()
  const path = await (await down).path()
  const exported = await readFile(path, 'utf8')
  expect(importWorld(exported).data).toEqual(saved.data)
  const file = page.locator('input[type=file]')
  for (const bad of [
    '{',
    exported.replace('slow-life-farm', 'foreign'),
    exported.replace('"money": 37', '"money": -1'),
    ' '.repeat(maxSaveBytes + 1),
  ]) {
    await file.setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from(bad) })
    await expect(page.locator('.saves [role=status]')).toContainText(
      bad.length > maxSaveBytes ? 'vượt' : 'Không đọc được',
    )
    expect(await snapshot(page)).toEqual(saved)
  }
  await button(page, 'Tạo nông trại mới').click()
  await button(page, 'Hủy').click()
  expect(await snapshot(page)).toEqual(saved)
  await button(page, 'Tạo nông trại mới').click()
  await shot(page, 'reset')
  await confirmReplacement(page)
  await expect.poll(async () => (await snapshot(page))?.data.money).toBe(100)
  await button(page, 'Tạm dừng').click()
  await expect(button(page, 'Hỗ trợ câu bật')).toBeVisible()
  expect((await snapshot(page, undefined, 'beforeReplace'))!.data).toEqual(saved.data)
  await button(page, 'Lưu & khôi phục').click()
  await file.setInputFiles(path)
  await expect(page.getByRole('dialog')).toContainText('37 xu')
  await confirmReplacement(page)
  await expect.poll(async () => (await snapshot(page))?.data.money).toBe(37)
  await saves(page)
  const restored = (await snapshot(page))!
  expect(restored.schemaVersion).toBe(worldVersion)
  expect(restored.revision).toBeGreaterThan(saved.revision)
  expect(restored.data.storage.tomato).toBe(24)
  expect(errors).toEqual([])
})

test('SAVE-05 Web Locks blocks a second writer until the first closes', async ({ page, context }) => {
  const f = createFarm()
  f.money = 61
  const errors = await open(page, f)
  await saves(page)
  await button(page, 'Lưu ngay').click()
  await expect(page.getByRole('dialog')).toContainText('Đã lưu nông trại')
  const saved = await snapshot(page)
  const other = await context.newPage()
  await other.goto('/')
  await expect(other.getByRole('alert')).toContainText('Thẻ khác')
  await expect(other.locator('canvas')).toBeVisible()
  await other.screenshot({ path: folder + 'locked.png' })
  await other.keyboard.press('i')
  await expect(button(other, 'Cất vào kho')).toBeDisabled()
  await expect(other.locator('.stock-title')).toContainText('61 xu')
  expect(await snapshot(other)).toEqual(saved)
  await page.close()
  await other.reload()
  await saves(other)
  await button(other, 'Lưu ngay').click()
  await expect(other.getByRole('dialog')).toContainText('Đã lưu nông trại')
  expect((await snapshot(other))!.data.money).toBe(61)
  expect(errors).toEqual([])
})

test('SAVE-05 no Web Locks, stale revision cannot overwrite another client', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'locks', { value: undefined }))
  const errors = await open(page, createFarm())
  await saves(page)
  await button(page, 'Lưu ngay').click()
  await expect(page.getByRole('dialog')).toContainText('Đã lưu nông trại')
  await page.evaluate(async (name) => {
    const db = await new Promise<IDBDatabase>((resolve) => {
      const request = indexedDB.open(name)
      request.onsuccess = () => resolve(request.result)
    })
    const tx = db.transaction('snapshots', 'readwrite')
    const store = tx.objectStore('snapshots')
    const read = store.get('current')
    read.onsuccess = () =>
      store.put(
        { ...read.result, revision: read.result.revision + 1, data: { ...read.result.data, money: 75 } },
        'current',
      )
    await new Promise<void>((resolve) => {
      tx.oncomplete = () => resolve()
    })
    db.close()
  }, storage.world)
  await button(page, 'Lưu ngay').click()
  await expect(page.getByRole('dialog')).toContainText('Không thể lưu')
  expect((await snapshot(page))!.data.money).toBe(75)
  expect(errors).toEqual([])
})
