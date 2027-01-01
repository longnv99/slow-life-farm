import { boot, controls, enterFarm, hitButton, settingsGroup } from './support'
import { expect, test, type Page } from '@playwright/test'
import { readFile } from 'node:fs/promises'
import { createFarm } from '../../src/farm/farm'
import type { PlayRequest } from '../../src/ui/play'
import { ids } from '../../src/fishing/config'
import { record } from '../../src/fishing/journal'
import { importWorld, maxSaveBytes, worldVersion } from '../../src/persistence/world'
import { defaultControls } from '../../src/input/controls'
import { storage } from '../../src/config'
import { openAtPorch, open, traceOpening, waitForCatch, saveReader, snapshot, trackScene, walk } from './support'
import { worldV5 } from '../worldV5'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const folder = process.env.INVENTORY_EVIDENCE ? 'docs/evidence/05/' : 'test-results/inventory/'
async function shot(page: Page, name: string) {
  expect(await page.locator('dialog[open]').evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true)
  await page.screenshot({ path: folder + name + '.png' })
}
async function waitForPlay(page: Page) {
  // Shader compilation and H17 are startup, not a single HUD action. Watch
  // the actual handoff within the test deadline, without polling slow rAFs.
  const started = await page.evaluate(() => new Promise<boolean>(resolve => {
    const observer = new MutationObserver(check)
    function check() {
      if (!document.querySelector('footer, .save-error, .missing')) return
      observer.disconnect()
      const canvas = document.querySelector('canvas')
      const gl = canvas?.getContext('webgl2')
      const visible = (el: Element | null) => !!el?.checkVisibility({visibilityProperty:true}) &&
        el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0
      const ready = (label:string) => {
        const buttons = document.querySelectorAll('button[aria-label="' + label + '"]')
        return buttons.length === 1 && buttons[0]!.matches(':enabled:not([aria-disabled=true])')
      }
      resolve(!!gl && !gl.isContextLost() && !!gl.getParameter(gl.CURRENT_PROGRAM) &&
        performance.getEntriesByName('H17:complete').length === 1 &&
        visible(canvas) && visible(document.querySelector('footer')) && ready('Mở túi đồ') && ready('Tạm dừng'))
    }
    observer.observe(document.body, { childList: true, subtree: true })
    check()
  }))
  expect(started).toBe(true)
}

async function enterPlay(page: Page) {
  // Subscribe before activating the menu so no extra frame slips between
  // H17 handoff and the first real keyboard or touchscreen input.
  await Promise.all([waitForPlay(page), enterFarm(page)])
}

async function playFromSave(page: Page, farm: ReturnType<typeof createFarm>) {
  const errors = await boot(page, farm, 'V2', true)
  await enterPlay(page)
  return errors
}

async function confirmReplacement(page: Page, destination: 'play' | 'catch' = 'play') {
  // Replacement reloads after the asynchronous IndexedDB transaction completes.
  const loaded = page.waitForEvent('domcontentloaded')
  await button(page, 'Xác nhận thay thế').click()
  await loaded
  if (destination === 'catch') {
    // A recovered reward is resolved before the main menu or the renderer.
    await waitForCatch(page)
    await expect(page.locator('canvas')).toHaveCount(0)
    await expect(page.locator('.landing')).toHaveCount(0)
    return
  }
  await enterPlay(page)
}
// Keep the launcher check, then use the keyboard shortcuts so slow world
// frames cannot consume the click stability budget before the dialog opens.
async function pauseForSave(page: Page) {
  await expect(button(page, 'Tạm dừng')).toBeEnabled()
  await page.keyboard.press('Escape')
  await expect(button(page, 'Tiếp tục')).toBeFocused()
}

async function saves(page: Page) {
  await pauseForSave(page)
  await button(page, 'Lưu & khôi phục').click()
}
test.describe.configure({ timeout: 120000 })
test.use({ actionTimeout: 15000 })

// Save round trips rebuild WebGL and finish H17 on each new world entry.
// On SwiftShader, three entries alone reached the 120 s journey limit.
// Budget a minute per additional entry without extending individual actions.
function repeatedWorldEntry(entries: number) {
  test.setTimeout(120_000 + (entries - 1) * 60_000)
}

async function seedV5(page: Page, key: 'current' | 'previous' | 'beforeReplace') {
  await page.route('/v5', route => route.fulfill({ contentType: 'text/html', body: '<!doctype html>' }))
  await page.goto('/v5')
  await page.evaluate(async ({ game, snapshot, key }) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(game, 1)
      request.onupgradeneeded = () => request.result.createObjectStore('snapshots')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    const tx = db.transaction('snapshots', 'readwrite')
    tx.objectStore('snapshots').put(snapshot, key)
    await new Promise<void>((resolve, reject) => {
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error)
    })
    db.close()
  }, { ...worldV5, key })
}

test('07B SAVE-01 aborted v5 Keep leaves original intact, reload credits exactly once', async ({ page }) => {
  const reader = await saveReader(page)
  await seedV5(page, 'current')
  const errors = await boot(page, undefined, 'V2', true)
  await waitForCatch(page)
  await expect(button(page, 'Giữ cá')).toBeEnabled()
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function (value, key) {
      const request = put.call(this, value, key)
      if (key === 'current' && value.data.inventory.carp === 2) this.transaction.abort()
      return request
    }
  })
  await button(page, 'Giữ cá').click()
  await expect(page.getByRole('alert')).toContainText('Không lưu được')
  for (const key of ['Tab','Shift+Tab','i','Escape'])
    await page.keyboard.press(key)
  await expect(button(page,'Lưu & khôi phục')).toBeFocused()
  expect(await snapshot(page)).toEqual(worldV5.snapshot)
  expect(await snapshot(page, undefined, 'previous')).toBeUndefined()
  await page.reload()
  await enterFarm(page)
  await waitForCatch(page)
  expect(await snapshot(reader)).toEqual(worldV5.snapshot)
  await expect(page.getByRole('dialog')).toContainText('60 cm · 4 kg')
  await button(page, 'Giữ cá').dblclick()
  await expect.poll(async () => (await snapshot(reader))?.data.pendingCatch).toBeNull()
  expect(await snapshot(reader, undefined, 'previous')).toEqual(worldV5.snapshot)
  await page.reload()
  await enterPlay(page)
  const saved = (await snapshot(reader))!
  expect(saved.schemaVersion).toBe(worldVersion)
  expect(saved.data.inventory.carp).toBe(2)
  expect(saved.data.storage.carp).toBe(1)
  expect(saved.data.journal.carp).toEqual({ ...worldV5.snapshot.data.journal.carp, kept: 4, consumed: 0 })
  await page.keyboard.press('i')
  await expect(button(page, 'Chép')).toContainText('×2')
  expect(errors).toEqual([])
})

for (const key of ['previous', 'beforeReplace'] as const)
  test('07B SAVE-02 recover missing current from v5 ' + key, async ({ page }) => {
    await seedV5(page, key)
    const errors = await open(page)
    await button(page, 'Lưu & khôi phục').click()
    await button(page, key === 'previous' ? 'Bản lưu liền trước' : 'Bản trước khi thay thế').click()
    await confirmReplacement(page, 'catch')
    await expect(button(page, 'Thả cá')).toBeEnabled()
    const saved = (await snapshot(page))!
    expect(saved.revision).toBeGreaterThan(worldV5.snapshot.revision)
    expect(saved.data).toEqual(importWorld(JSON.stringify(worldV5)).data)
    expect(await snapshot(page, undefined, 'beforeReplace')).toEqual(worldV5.snapshot)
    await button(page, 'Thả cá').click()
    await expect.poll(async () => (await snapshot(page))?.data.pendingCatch).toBeNull()
    expect((await snapshot(page))!.data.journal).toEqual(saved.data.journal)
    expect(errors).toEqual([])
  })

test('07B SAVE-04 validates consumed, exports meals and placements, imports v5 with a checkpoint', async ({ page }, info) => {
  repeatedWorldEntry(3)
  const f = importWorld(JSON.stringify(worldV5)).data
  f.pendingCatch = null
  f.journal.carp!.consumed = 1
  f.inventory.carp = 0
  f.inventory.grilledFish = 1
  f.homestead = { crops: ['tomato'], recipes: ['grilledFish'], decorations: [{ id: 'vase', slot: 'snap-01', rotation: 90 }] }
  const errors = await playFromSave(page, f)
  for (let i = 0; i < 2; i++) {
    await page.keyboard.press('i')
    await button(page, 'Cá nướng').click()
    await expect(button(page, 'Cá nướng')).toContainText('×1')
    if (!i) await page.screenshot({ path: info.outputPath('stock-v6.png') })
    await page.reload()
    await enterPlay(page)
  }
  await saves(page)
  await button(page, 'Lưu ngay').click()
  await expect(page.getByRole('dialog')).toContainText('Đã lưu nông trại')
  const saved = (await snapshot(page))!
  const download = page.waitForEvent('download')
  await button(page, 'Xuất bản lưu').click()
  const exported = await readFile(await (await download).path(), 'utf8')
  const copy = importWorld(exported)
  expect(copy.data.homestead).toEqual(f.homestead)
  expect(copy.data.journal).toEqual(f.journal)
  expect(copy.data.inventory).toEqual(f.inventory)
  const upload = (raw: unknown) => page.locator('input[type=file]').setInputFiles({
    name: 'farm.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(raw)),
  })
  copy.data.journal.carp!.consumed = 0
  await upload({ game: storage.world, snapshot: copy })
  await expect(page.locator('.saves [role=status]')).toContainText('Không đọc được')
  expect(await snapshot(page)).toEqual(saved)
  await upload(worldV5)
  await confirmReplacement(page, 'catch')
  await expect(button(page, 'Giữ cá')).toBeEnabled()
  expect((await snapshot(page))!.data).toEqual(importWorld(JSON.stringify(worldV5)).data)
  expect(await snapshot(page, undefined, 'beforeReplace')).toEqual(saved)
  expect(errors).toEqual([])
})

test('07B SAVE-02 denied IndexedDB never starts a writable replacement', async ({ page }) => {
  await page.addInitScript(() => {
    IDBFactory.prototype.open = () => { throw new DOMException('Denied', 'SecurityError') }
  })
  const errors = await open(page)
  await button(page, 'Lưu & khôi phục').click()
  await expect(page.getByRole('dialog')).toContainText('Đã dừng ghi')
  await expect(button(page, 'Tạo nông trại mới')).toHaveCount(0)
  await expect(button(page, 'Lưu ngay')).toHaveCount(0)
  expect(errors).toEqual([])
})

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
      f.journal.carp = { count: 1, kept: 1, consumed: 0, kg: 2, cm: 45 }
      const prefix = touch ? 'touch-' : ''
      await trackScene(page)
      const errors = await openAtPorch(page, f)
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
      await expect(page.locator('.receipt')).toContainText('Chưa đủ tiền')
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
        if(item==='Chép') await use('Xác nhận')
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
      await enterFarm(page)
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
  await traceOpening(page)
  const f = createFarm()
  for (const id in f.inventory) if (id.startsWith('seed-')) f.inventory[id] = 0
  f.money = 0
  f.storage.egg = 48 * 99
  const errors = await playFromSave(page, f)
  await page.keyboard.press('i')
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(page.locator('.inventory')).toContainText('Kho đầy')
  await shot(page, 'relief')
  await button(page, 'Hạt giống hỗ trợ').click()
  await button(page, 'Nhận 3 hạt xà lách').dblclick()
  await expect(page.locator('.receipt')).toContainText('Tặng 3')
  await page.reload()
  await enterPlay(page)
  await page.keyboard.press('i')
  await expect(button(page, 'Hạt xà lách')).toContainText('×3')
  await expect(button(page, 'Hạt giống hỗ trợ')).toHaveCount(0)
  expect((await snapshot(page))!.data).toMatchObject({ storage: f.storage, money: 0 })
  expect(errors).toEqual([])
})

test('SAVE-01 deposit while pending, reload and keep one fish', async ({ page }) => {
  const reader = await saveReader(page)
  const f = createFarm()
  f.pendingCatch = { id: 1, species: 'carp', kg: 2, cm: 40 }
  f.journal = record({}, f.pendingCatch)
  f.inventory.lettuce = 1980
  const errors = await open(page, f)
  await expect(button(page, 'Giữ cá')).toHaveCount(0)
  const desktop = page.viewportSize()!
  async function checkCatchActions(second: string) {
    await page.setViewportSize({ width: 667, height: 285 })
    for (const name of ['Thả cá', second]) {
      const action = button(page, name)
      await expect(action).toHaveText('')
      await expect(action.locator('img').first()).toBeVisible()
      const rect = (await action.boundingBox())!
      expect(Math.min(rect.width, rect.height)).toBeGreaterThanOrEqual(44)
    }
    await page.setViewportSize(desktop)
    for (const name of ['Thả cá', second]) await expect(button(page, name)).toHaveText(name)
  }
  await checkCatchActions('Cất đồ vào kho')
  await button(page, 'Cất đồ vào kho').click()
  await button(page, 'Hạt cà rốt').click()
  await button(page, 'Tất cả').click()
  await button(page, 'Cất vào kho').click()
  await expect(page.locator('.receipt')).toContainText('Đã cất 6')
  const deposited = (await snapshot(page))!
  expect(deposited.data).toMatchObject({
    pendingCatch: f.pendingCatch, journal: f.journal,
    inventory: { carp: 0, 'seed-carrot': 0 }, storage: { 'seed-carrot': 6 },
  })
  await page.reload()
  await enterFarm(page)
  await waitForCatch(page)
  expect(await snapshot(reader)).toEqual(deposited)
  await expect(button(page, 'Giữ cá')).toBeEnabled()
  await checkCatchActions('Giữ cá')
  await button(page, 'Giữ cá').dblclick()
  await expect.poll(async () => (await snapshot(reader))?.data.pendingCatch).toBeNull()
  const data = (await snapshot(reader))!.data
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
  await page.keyboard.press('i')
  await expect(page.locator('.stock-title')).toContainText('45 xu')
  expect((await snapshot(page))!.data.storage.egg).toBe(12)
  expect(errors).toEqual([])
})

test('REL-01 SAVE-04 export and restore in an isolated profile', {tag:'@cloud'}, async ({page, browser}) => {
  repeatedWorldEntry(2)
  const viewport = {width:667,height:375}
  const prepare = async (target: Page, money: number) => {
    await target.setViewportSize(viewport)
    await target.addInitScript(key => localStorage.setItem(key,JSON.stringify({
      schemaVersion:1, savedAt:1, revision:1, data:{sensitivity:1,wake:false}
    })), storage.settings)
    const farm = createFarm()
    farm.money = money
    farm.storage.egg = money
    const errors = await boot(target, farm, 'V2', true)
    await button(target,'Chơi mới').click()
    await button(target,'Hủy').click()
    expect((await snapshot(target))!.data).toEqual(farm)
    await enterPlay(target)
    await saves(target)
    await button(target,'Lưu ngay').click()
    await expect(target.getByRole('dialog')).toContainText('Đã lưu nông trại')
    return errors
  }
  const errors = await prepare(page, 43)
  const saved = (await snapshot(page))!
  const down = page.waitForEvent('download')
  await button(page,'Xuất bản lưu').click()
  const path = await (await down).path()
  const exported = importWorld(await readFile(path, 'utf8'))
  expect(exported.data).toEqual(saved.data)
  const other = await browser.newPage({baseURL:new URL(page.url()).origin})
  try {
    const restoreErrors = await prepare(other, 19)
    const before = (await snapshot(other))!
    const file = other.locator('input[type=file]')
    await file.setInputFiles(path)
    await button(other,'Hủy').click()
    expect(await snapshot(other)).toEqual(before)
    await file.setInputFiles(path)
    await Promise.all([other.waitForEvent('domcontentloaded'), button(other,'Xác nhận thay thế').click()])
    await expect(other.locator('.landing .primary')).toHaveAccessibleName('Tiếp tục')
    const restored = (await snapshot(other))!
    expect(restored.schemaVersion).toBe(worldVersion)
    expect(restored.data).toEqual(exported.data)
    expect(await snapshot(other,undefined,'beforeReplace')).toEqual(before)
    expect(await snapshot(page)).toEqual(saved)
    expect([...errors, ...restoreErrors]).toEqual([])
  } finally {
    await other.close()
  }
})

test('SAVE-03 SAVE-04 manual, export, invalid import, cancel, new game, settings and reimport', async ({
  page,
}) => {
  repeatedWorldEntry(3)
  const reader = await saveReader(page)
  const f = createFarm()
  f.money = 37
  f.storage.tomato = 24
  // enterPlay checks both launchers, canvas and footer on every load.
  const pause = async () => {
    await page.keyboard.press('Escape')
    await expect(button(page, 'Tiếp tục')).toBeFocused()
  }
  const errors = await playFromSave(page, f)
  await pause()
  await settingsGroup(page, 'Chung')
  await button(page, 'Hỗ trợ câu').click()
  await page.keyboard.press('Escape')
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
  await pause()
  await expect.poll(async () => (await snapshot(reader))?.data.money).toBe(100)
  await settingsGroup(page, 'Chung')
  await expect(button(page, 'Hỗ trợ câu')).toHaveAttribute('aria-pressed','true')
  expect((await snapshot(page, undefined, 'beforeReplace'))!.data).toEqual(saved.data)
  await page.keyboard.press('Escape')
  await button(page, 'Lưu & khôi phục').click()
  const fresh = await snapshot(reader)
  await button(page, 'Bản trước khi thay thế').click()
  await expect(page.getByRole('dialog')).toContainText('37 xu')
  await page.keyboard.press('Escape')
  await expect(button(page, 'Bản trước khi thay thế')).toBeFocused()
  await file.setInputFiles(path)
  await expect(page.getByRole('dialog')).toContainText('37 xu')
  await button(page,'Hủy').click()
  expect(await snapshot(reader)).toEqual(fresh)
  await file.setInputFiles(path)
  await expect(page.getByRole('dialog')).toContainText('37 xu')
  await confirmReplacement(page)
  await pause()
  await expect.poll(async () => (await snapshot(reader))?.data.money).toBe(37)
  await button(page, 'Lưu & khôi phục').click()
  expect((await snapshot(reader, undefined, 'beforeReplace'))!.data).toEqual(fresh!.data)
  const restored = (await snapshot(page))!
  expect(restored.schemaVersion).toBe(worldVersion)
  expect(restored.revision).toBeGreaterThan(saved.revision)
  expect(restored.data.storage.tomato).toBe(24)
  expect(errors).toEqual([])
})

test('SAVE-05 Web Locks blocks a second writer until the first closes', async ({ page, context }) => {
  repeatedWorldEntry(2)
  const f = createFarm()
  f.money = 61
  const errors = await playFromSave(page, f)
  await saves(page)
  await button(page, 'Lưu ngay').click()
  await expect(page.getByRole('dialog')).toContainText('Đã lưu nông trại')
  const saved = await snapshot(page)
  const other = await context.newPage()
  await other.goto('/?env=V2&quality=low')
  await expect(other.getByRole('alert')).toContainText('đang quản lý')
  await expect(other.locator('canvas')).toHaveCount(0)
  await other.screenshot({ path: folder + 'locked.png' })
  await other.keyboard.press('i')
  await expect(button(other, 'Cất vào kho')).toBeDisabled()
  await expect(other.locator('.stock-title')).toContainText('61 xu')
  expect(await snapshot(other)).toEqual(saved)
  await page.close()
  await other.reload()
  await enterPlay(other)
  await saves(other)
  await button(other, 'Lưu ngay').click()
  await expect(other.getByRole('dialog')).toContainText('Đã lưu nông trại')
  expect((await snapshot(other))!.data.money).toBe(61)
  expect(errors).toEqual([])
})

test('SAVE-05 no Web Locks, stale revision cannot overwrite another client', async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, 'locks', { value: undefined }))
  const errors = await playFromSave(page, createFarm())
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

for (const viewport of [{ width: 667, height: 375 }, { width: 1366, height: 768 }])
test((viewport.width === 667 ? 'UI-01' : 'UI-01 desktop 1366 × 768') + ' Pause focus, quantity and committed round trip', { tag: '@cloud' }, async ({ page }) => {
  await page.setViewportSize(viewport)
  const farm = createFarm()
  farm.inventory.strawberry = 12
  const errors = await boot(page, farm, 'V2', true)
  await expect(page.locator('.landing .primary')).toHaveAccessibleName('Tiếp tục')
  await enterPlay(page)
  const press = (key: string) => page.keyboard.press(key)
  const get = (name: string) => button(page, name)
  await press('Escape')
  await expect(get('Tiếp tục')).toBeFocused()
  if (viewport.width === 1366) {
    const bounds = await page.locator('.pause-grid').evaluate(grid => ({
      count:grid.children.length, overflow:grid.scrollHeight - grid.clientHeight,
      blocked:[...document.querySelectorAll('dialog[open] button')].filter(button => {
        const r = button.getBoundingClientRect()
        return r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth ||
          !button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      }).map(button=>button.textContent),
    }))
    expect(bounds).toEqual({count:6,overflow:0,blocked:[]})
    if (process.env.FARM_REVIEW) await page.screenshot({path:test.info().outputPath('pause.png')})
  }
  // Observe the actual dialog.close() commit, before another GPU frame
  // can block a second protocol call. A delayed focus would fail here.
  // Acknowledge registration before pressing Enter. Otherwise the input
  // command may close the dialog before the evaluate call reaches Chromium.
  const focusCheck = await page.evaluateHandle(() => {
    const dialog = document.querySelector('dialog[open]')
    if (!dialog) throw Error('Expected an open Pause dialog')
    const resumed = new Promise<boolean>(resolve => {
      const observer = new MutationObserver(() => {
        if (dialog.hasAttribute('open')) return
        observer.disconnect()
        clearTimeout(timer)
        const launchers = document.querySelectorAll('button[aria-label="Tạm dừng"]')
        const button = launchers[0]
        if (!button) return resolve(false)
        const rect = button.getBoundingClientRect()
        resolve(!document.querySelector('dialog[open]') && launchers.length === 1 &&
          button === document.activeElement && button.checkVisibility({visibilityProperty:true}) &&
          rect.width > 0 && rect.height > 0)
      })
      observer.observe(dialog, {attributes:true,attributeFilter:['open']})
      const timer = setTimeout(() => { observer.disconnect(); resolve(false) }, 10_000)
    })
    return { resumed }
  })
  const resumed = focusCheck.evaluate(check => check.resumed)
  await press('Enter')
  expect(await resumed).toBe(true)
  await focusCheck.dispose()
  // Send a real first key. Locator.press would refocus the launcher itself.
  await press('Enter')
  await expect(get('Tiếp tục')).toBeFocused()
  await get('Lưu & khôi phục').click()
  await get('Tạo nông trại mới').click()
  await expect(get('Hủy')).toBeFocused()
  await press('Escape')
  await expect(get('Tạo nông trại mới')).toBeFocused()
  await get('Quay lại').click()
  await expect(get('Lưu & khôi phục')).toBeFocused()
  await get('Túi đồ').click()
  await get('Dâu tây').click()
  await get('Tăng').focus()
  for (let i = 0; i < 3; ++i) await press('Enter')
  await expect(get('Tăng')).toBeFocused()
  await expect(get('Dâu tây')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByLabel('Số lượng')).toHaveValue('4')
  await get('Cất vào kho').dblclick()
  await expect(page.locator('.receipt')).toContainText('Đã cất 4')
  expect((await snapshot(page))!.data).toMatchObject({ inventory: { strawberry: 8 }, storage: { strawberry: 4 } })
  // J06 preview changes tab and removes the shortcut. Keep a keyboard target
  // on the batch without confirming the withdrawal or bringing up the IME.
  await get('Xem lô vừa cất · ×4').press('Enter')
  await expect.soft(get('Dâu tây')).toBeFocused()
  await expect(page.getByLabel('Số lượng')).toHaveValue('4')
  await page.getByLabel('Số lượng').press('Enter')
  await expect(page.getByRole('group',{name:'Điều chỉnh lượng'})).toBeFocused()
  expect((await snapshot(page))!.data).toMatchObject({ inventory: { strawberry: 8 }, storage: { strawberry: 4 } })
  await page.getByRole('button', {name:/^Túi · /}).click()
  await get('Kho · 1/48 ô').click()
  await get('Tất cả').click()
  await get('Lấy ra túi').click()
  await expect(page.locator('.receipt')).toContainText('Đã lấy 4')
  await expect(page.getByText('Chưa có vật phẩm.')).toBeVisible()
  // With an empty store the focused receipt comes after the last Tab stop.
  await expect(page.locator('.balance')).toBeFocused()
  await press('Tab')
  await expect(page.locator('dialog[open] :focus')).toHaveCount(1)
  await press('Escape')
  await expect(get('Túi đồ')).toBeFocused()
  await press('Escape')
  await press('i')
  await expect(get('Dâu tây')).toContainText('×12')
  expect((await snapshot(page))!.data).toMatchObject({ inventory: farm.inventory, storage: farm.storage })
  expect(await page.evaluate(() => ['H17:start', 'H17:complete'].map(name =>
    performance.getEntriesByName(name).length))).toEqual([1, 1])
  expect(errors).toEqual([])
})

test('UI-02 menu reads without play and remembers independent motion choices', {tag:'@cloud'}, async ({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto('/?env=V2')
  await expect(page.locator('.landing .primary')).toHaveAccessibleName('Chơi mới')
  await expect(button(page,'Tiếp tục')).toBeDisabled()
  await settingsGroup(page,'Chuyển động')
  const game = page.locator('main')
  const mode = page.getByLabel('Giảm chuyển động toàn cục')
  await expect(mode).toHaveValue('system')
  await expect(game).toHaveAttribute('data-reduced','true')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await expect(game).toHaveAttribute('data-reduced','false')
  await mode.selectOption('on')
  await expect(game).toHaveAttribute('data-reduced','true')
  await page.emulateMedia({reducedMotion:'reduce'})
  await mode.selectOption('off')
  await expect(game).toHaveAttribute('data-reduced','false')
  await button(page,'Giảm rung camera').click()
  await page.keyboard.press('Tab')
  await expect(page.locator('.settings')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button(page,'Cài đặt')).toBeFocused()
  expect(await snapshot(page)).toBeUndefined()
  await page.reload()
  await settingsGroup(page,'Chuyển động')
  await expect(page.getByLabel('Giảm chuyển động toàn cục')).toHaveValue('off')
  for(const name of ['Giảm rung camera','Hoạt cảnh thức giấc','Lửa và khói'])
    await expect(button(page,name)).toHaveAttribute('aria-pressed','true')
  await expect(page.locator('canvas')).toHaveCount(0)
  expect(await page.evaluate(()=>performance.getEntriesByName('H17:start').length)).toBe(0)
  expect(await snapshot(page)).toBeUndefined()
})

test.describe('Mobile V3.3', () => {
  test.use({viewport: {width: 926, height: 345}, isMobile: true, hasTouch: true})


  const tapButton = (page: Page) => (name: string) => hitButton(page, name, true)

  test('UI-01 compact home, settings and toolbar resize before entry', {tag:'@cloud'}, async ({page}) => {
    await boot(page)
    await expect(page.locator('.entrance h1')).toBeVisible()
    await expect(button(page, 'Tiếp tục')).toBeDisabled()
    await settingsGroup(page, 'Điều khiển')
    for (const [width,height] of [[926,345],[844,320],[667,285],[768,1024],[926,345]] as const) {
      await page.setViewportSize({width,height})
      await expect.poll(() => page.locator('.settings').evaluate(dialog => {
        const rect = dialog.getBoundingClientRect()
        return rect.top >= 0 && rect.bottom <= innerHeight && rect.width <= innerWidth &&
          dialog.scrollHeight <= dialog.clientHeight && dialog.scrollWidth <= dialog.clientWidth
      })).toBe(true)
    }
    expect(await page.locator('.group-3').evaluate(e => e.scrollHeight - e.clientHeight)).toBe(0)
    await button(page,'Quay lại').tap()
    await expect(page.locator('canvas')).toHaveCount(0)
  })

  test('UI-01 compact settings labels and native picker keep their touch targets', {tag:'@cloud'}, async ({page}) => {
    const errors = await boot(page)
    await expect(button(page,'Cài đặt')).toBeVisible()
    await page.evaluate(()=>document.fonts.ready.then(()=>undefined))
    for (const [width,height] of [[844,290],[568,268]] as const) {
      await page.setViewportSize({width,height})
      for (const [group,label] of [['Chung','Liên kết nông trại'],['Đồ họa','Chơi từ Màn hình chính']] as const) {
        await settingsGroup(page,group)
        const action = button(page,label)
        await action.scrollIntoViewIfNeeded()
        expect(await action.evaluate(el=>{
          const box = el.getBoundingClientRect()
          const row = el.closest('.setting-row')!
          const text = document.createRange()
          text.selectNodeContents(el)
          const content = text.getBoundingClientRect()
          return box.height>=44 && content.height<=Number.parseFloat(getComputedStyle(el).lineHeight)+2 &&
            content.left>=box.left && content.right<=box.right && row.scrollWidth<=row.clientWidth &&
            el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
        }),label+' at '+width).toBe(true)
      }
      const quality = page.getByRole('combobox',{name:'Chất lượng đồ họa'})
      await quality.scrollIntoViewIfNeeded()
      expect(await quality.evaluate(el=>{
        const box = el.getBoundingClientRect()
        const face = getComputedStyle(el.parentElement!,'::before')
        const height = box.height-parseFloat(face.top)-parseFloat(face.bottom)
        return el instanceof HTMLSelectElement && box.width>=44 && box.height>=44 && height===32 &&
          [box.top+3,box.bottom-3].every(y=>el.contains(document.elementFromPoint(box.x+box.width/2,y)))
      }),'Quality picker at '+width).toBe(true)
      const value = width===844 ? 'low' : 'auto'
      await quality.selectOption(value)
      await expect(quality).toHaveValue(value)
    }
    expect(await snapshot(page)).toBeUndefined()
    expect(errors).toEqual([])
  })

  test('UI-04 small landscape keeps plot details, actions and seed strip reachable', {tag:'@cloud'}, async ({page}, info) => {
    // Geometry, independent of walking speed. Allow for SwiftShader startup and rendered frames.
    test.setTimeout(420_000)
    const farm = createFarm()
    Object.assign(farm.plots['plot-2']!, {tilled:true, cropId:'strawberry', moisture:60, growthMinutes:5})
    await page.addInitScript(key => localStorage.setItem(key,JSON.stringify({
      schemaVersion:1, savedAt:1, revision:1, data:{sensitivity:1,wake:false}
    })), storage.settings)
    await page.setViewportSize({width:568,height:320})
    await trackScene(page)
    const errors = await boot(page, farm, 'V2', true)
    await enterPlay(page)
    const tap = tapButton(page)
    await tap('Tiện ích')
    await tap('Đặt lại góc nhìn')
    await tap('Tiện ích')

    // Use WASD to reach the plot. Observe the rendered eye and let braking finish
    // before turning. The timed walk tests have their own, unchanged deadline.
    await page.evaluate(async () => {
      const frame = () => new Promise(requestAnimationFrame)
      const eye = () => new DOMMatrix((window as Window & {view?:number[]}).view).inverse()
      const key = (code:string, down:boolean) =>
        window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', {code, bubbles:true}))
      async function move(code:string, arrived:()=>boolean) {
        key(code,true)
        for (let n=0; n<1000 && !arrived(); n++) await frame()
        key(code,false)
        if (!arrived()) throw Error('Did not reach plot via ' + code)
        for (let n=0; n<45; n++) {
          const before = eye()
          await frame()
          if (Math.hypot(before.m41-eye().m41,before.m43-eye().m43)<1e-5) return
        }
      }
      for (let n=0; n<10 && Math.abs(eye().m43)>.001; n++) await frame()
      if (Math.abs(eye().m43)>.001) throw Error('Camera reset failed')
      key('ShiftLeft',true)
      await move('KeyW', () => eye().m43 <= -4.4)
      await move('KeyD', () => eye().m41 >= 10.45)
      key('ShiftLeft',false)
      await move('KeyS', () => eye().m43 >= -3.65)
    })
    await page.setViewportSize({width:926,height:345})
    await controls(page,false)(11.09,-2,.13)
    const plot = page.locator('.plot-actions')
    await expect(button(page,'Xem cây')).toBeVisible()
    const sizes = [
      [568,320],[600,285,true],[620,320],[621,320],[667,285,true],[844,320,true],
      [926,345,true],[600,960],[568,320,true]
    ] as const
    const geometry = async (mode:'actions'|'inspect'|'seeds') => {
      for (const [width,height,insets=false] of sizes) {
        await page.setViewportSize({width,height})
        const measure = () => page.evaluate(({mode,insets,height}) => {
          if (document.querySelector('main')?.clientHeight !== height) return
          function rect(selector:string) {
            const el=document.querySelector<HTMLElement>(selector)!
            const {x,y,width,height}=el.getBoundingClientRect()
            return {x,y,width,height,scroll:el.scrollHeight-el.clientHeight}
          }
          // Exercise both the toolbar and the home indicator without a device-specific CSS rule.
          const [side,top,bottom] = insets ? [54,8,34] as const : [0,0,0] as const
          for (const [key,value] of Object.entries({'--sl':side,'--sr':side,'--st':top,'--sb':bottom})) {
            if (insets) document.documentElement.style.setProperty(key,value+'px')
            else document.documentElement.style.removeProperty(key)
          }
          const panel=mode==='seeds'?'.supplies':'.plot-actions'
          const selectors=[panel,'.stick','.actions','footer','header','nav','.aim']
          if (mode==='seeds') selectors.push('.supply-label')
          const boxes=selectors.map(rect)
          const issues:string[]=[]
          for (const [i,a] of boxes.entries()) {
            if (a.x<side || a.y<top || a.x+a.width>innerWidth-side+.5 || a.y+a.height>innerHeight-bottom+.5 || !a.height)
              issues.push('bounds '+selectors[i])
            for (const [j,b] of boxes.entries()) {
              if (i<j && Math.min(a.x+a.width,b.x+b.width)>Math.max(a.x,b.x)+.5 &&
                  Math.min(a.y+a.height,b.y+b.height)>Math.max(a.y,b.y)+.5)
                issues.push(selectors[i]+' over '+selectors[j])
            }
          }
          const card=boxes[0]!
          if (card.scroll>1) issues.push('panel scroll')
          const facts=mode==='inspect'?rect('.plot-facts'):null
          if (facts && facts.height<40) issues.push('collapsed facts')
          if (mode!=='seeds') {
            const head=rect('.plot-actions>div')
            if (head.y<card.y || head.y+head.height>card.y+card.height) issues.push('header clipped')
            for (const el of document.querySelectorAll('.plot-actions button')) {
              const b=el.getBoundingClientRect()
              if (b.width<44 || b.height<44 || b.top<card.y || b.bottom>card.y+card.height ||
                  b.left<card.x || b.right>card.x+card.width || !el.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2)))
                issues.push('button clipped '+(el.getAttribute('aria-label')||el.textContent))
            }
          }
          return {issues,card,facts,boxes}
        },{mode,insets,height})
        let sample: Awaited<ReturnType<typeof measure>>
        await expect.poll(async () => !!(sample = await measure())).toBe(true)
        const result = sample!
        if ((width===844 && mode==='actions') || (width===600 && mode==='seeds') || (width===568 && !insets && mode==='inspect')) {
          await page.screenshot({path:info.outputPath(mode+'.png')})
        }
        console.log('geometry',mode,width,height,insets,JSON.stringify(result))
        expect.soft(result.issues,mode+' '+width+'×'+height+' '+JSON.stringify(result)).toEqual([])
      }
    }
    await tap('Tiện ích')
    await expect(page.locator('nav')).toHaveAttribute('data-more','true')
    await geometry('actions')
    await tap('Tiện ích')
    await page.setViewportSize({width:926,height:345})
    await tap('Xem cây')
    await expect(plot).toHaveAttribute('data-view','inspect')
    await geometry('inspect')
    await expect(button(page,'Nhổ cây')).toBeVisible()
    await page.setViewportSize({width:926,height:345})
    await tap('Quay lại thao tác')
    await tap('Túi hạt')
    await expect(page.locator('.supplies button')).toHaveCount(9)
    await geometry('seeds')
    expect(errors).toEqual([])
  })

  test('UI-04 fixed HUD, nine stable supply targets, pause, bag and journal', {tag:'@cloud'}, async ({page}) => {
    // A software renderer can spend several seconds between animation frames.
    test.setTimeout(420_000)
    const farm = createFarm()
    farm.money = 12345678
    await page.addInitScript(key => localStorage.setItem(key,JSON.stringify({
      schemaVersion:1, savedAt:1, revision:1, data:{sensitivity:1,wake:false}
    })),storage.settings)
    const errors = await boot(page, farm, 'V2', true)
    await enterPlay(page)
    const tap = tapButton(page)
    const row = page.locator('nav button:visible')
    const positions = () => row.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()))
    const before = await positions()
    await expect(page.getByTestId('open-album')).toBeVisible()
    expect(before).toHaveLength(5)
    await tap('Mở túi đồ')
    await tap('Hạt xà lách')
    await expect(button(page,'Cất vào kho')).toBeEnabled()
    await expect(button(page,'Trang bị · Ô 3')).toHaveCount(0)
    await tap('Tiếp tục')
    await tap('Tiện ích')
    await expect(button(page,'Tiện ích')).toHaveAttribute('aria-expanded','true')
    expect((await positions()).filter(r => r.y === before[0].y)).toEqual(before)
    await tap('Ẩn giao diện')
    await expect(row).toHaveCount(1)
    await tap('Hiện giao diện')
    await expect(page.locator('footer button')).toHaveAccessibleName('Máy ảnh')
    if (await button(page,'Tiện ích').getAttribute('aria-expanded') === 'false') await tap('Tiện ích')
    await tap('Đặt lại góc nhìn')
    await tap('Tiện ích')
    await expect(page.locator('footer [data-tool]')).toHaveCount(6)
    await expect(button(page,'Bỏ dụng cụ')).toBeVisible()
    await tap('Túi hạt')
    const slots = page.locator('.supplies button')
    await expect(slots).toHaveCount(9)
    const boxes = () => slots.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()))
    const initial = await boxes()
    for (const [i,rect] of initial.entries()) {
      expect(rect.y).toBe(initial[0].y)
      expect(Math.min(rect.height,rect.width)).toBeGreaterThanOrEqual(44)
      if (i) expect(rect.x).toBeGreaterThanOrEqual(initial[i-1].right)
      await page.touchscreen.tap(rect.x + rect.width / 2, rect.y + rect.height / 2)
      await expect.poll(() => slots.evaluateAll((nodes,index) => ({
        pressed: nodes.map(n => n.getAttribute('aria-pressed')),
        boxes: nodes.map(n => n.getBoundingClientRect().toJSON()),
        hit: nodes[index]?.getAttribute('aria-pressed'),
        idle: nodes[0]?.parentElement?.hasAttribute('data-idle'),
      }), i)).toEqual({pressed:initial.map((_,j)=>String(i===j)),boxes:initial,hit:'true',idle:false})
    }
    await tap('Tạm dừng')
    await expect(page.locator('.pause-grid button')).toHaveCount(6)
    expect(await page.locator('.pause-grid').evaluate(e => e.scrollHeight - e.clientHeight)).toBe(0)
    await tap('Túi đồ')
    await expect(page.locator('.stock-grid>*')).toHaveCount(24)
    for (const css of ['.stock-grid','.stock-detail','.inventory']) {
      expect(await page.locator(css).evaluate(e => [e.scrollWidth-e.clientWidth,e.scrollHeight-e.clientHeight])).toEqual([0,0])
    }
    await tap('Hạt xà lách')
    await expect(button(page,'Trang bị · Ô 3')).toBeInViewport({ratio:1})
    await tap('Tiếp tục')
    await tap('Nhật ký')
    for (const name of ['Vườn','Đàn','Bếp','Cá']) {
      await tap(name)
      await expect(page.locator('.journal p')).toBeVisible()
      await expect(page.locator('.bar button')).toBeInViewport({ratio:1})
    }
    expect(errors).toEqual([])
  })
})

test('UI-02 S06 cancel, duplicate replacement and recovery from an unavailable scene', {tag:'@cloud'}, async ({page}) => {
  const farm = createFarm()
  farm.money = 42
  await boot(page, farm)
  const original = await snapshot(page)
  await button(page,'Giới thiệu').click()
  await expect(page.locator('.credits')).toContainText('Open-Meteo')
  await expect(page.getByRole('link',{name:'Ghi công'})).toHaveAttribute('href','/credits.txt')
  await page.keyboard.press('Escape')
  await button(page,'Chơi mới').click()
  await expect(button(page,'Hủy')).toBeFocused()
  await page.keyboard.press('Escape')
  expect(await snapshot(page)).toEqual(original)
  await expect(button(page,'Chơi mới')).toBeFocused()
  await button(page,'Chơi mới').click()
  await page.route(/\/Lake-[^/]+\.js$/,r=>r.abort())
  await button(page,'Xác nhận thay thế').evaluate((el:HTMLButtonElement)=>{el.click();el.click()})
  await expect(page.locator('.scene-error')).toContainText('Không thể mở cảnh')
  expect(await snapshot(page,undefined,'beforeReplace')).toEqual(original)
  expect(await snapshot(page)).toMatchObject({revision:2,data:{money:100,farmClock:0}})
  expect(await page.evaluate(()=>['farm:enter','H17:start'].map(n=>performance.getEntriesByName(n).length))).toEqual([1,0])
  await button(page,'Tải lại').click()
  await expect(button(page,'Tiếp tục')).toBeEnabled()
  await expect(page.locator('canvas')).toHaveCount(0)
})

for (const touch of [false,true]) test.describe(touch ? 'Touch' : 'Mouse', () => {
  test.use({ hasTouch:touch, viewport:touch ? {width:667,height:375} : {width:1366,height:768} })
  test('UI-03 C12 I05 full bag, return and commit once', {tag:'@cloud'}, async ({page}, info) => {
    const farm = createFarm()
    farm.pendingCatch = {id:1,species:'carp',kg:2,cm:40}
    farm.journal = record({}, farm.pendingCatch)
    farm.inventory.lettuce = 1980
    const errors = await open(page,farm)
    const capture = async (name:string) => {
      if (!process.env.FARM_REVIEW) return
      await page.waitForTimeout(1000)
      await page.screenshot({path:info.outputPath(name+'.png')})
    }
    const hit = (name:string) => hitButton(page,name,touch)
    if (touch) {
      for (const [width,height] of [[600,960],[844,390],[667,285],[667,375]] as const) {
        await page.setViewportSize({width,height})
        await expect.poll(() => page.locator('.landed .pair button').evaluateAll(nodes => nodes.length === 2 && nodes.every(node=>{
          const r = node.getBoundingClientRect()
          return r.width >= 44 && r.height >= 44 && r.bottom <= innerHeight &&
            node.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2))
        }))).toBe(true)
      }
    }
    if (!touch) {
      const store = button(page,'Cất đồ vào kho')
      await expect(store).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(button(page,'Thả cá')).toBeFocused()
      for (const key of ['Shift+Tab','i','h','Escape']) await page.keyboard.press(key)
      await expect(store).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(button(page,'Quay lại')).toBeFocused()
      await page.getByRole('dialog').dispatchEvent('cancel',{cancelable:true})
      await expect(store).toBeFocused()
      expect((await snapshot(page))!.data.pendingCatch).toEqual(farm.pendingCatch)
    }
    await capture('full')
    await hit('Cất đồ vào kho')
    await expect(button(page,'Kho · 0/48 ô')).toBeDisabled()
    await hit('Quay lại')
    await hit('Cất đồ vào kho')
    await expect(page.getByLabel('Số lượng')).toHaveValue('6')
    await expect(page.locator('.stock-detail')).toContainText('6 → 0')
    await capture('preview')
    await hit('Cất vào kho')
    await expect(page.locator('.receipt')).toContainText('Đã cất 6')
    await expect(page.locator('.stock-detail')).toContainText('Trong túi 0 · Trong kho 6')
    await expect(page.locator('.balance')).toBeFocused()
    await capture('receipt')
    await hit('Trở lại với cá')
    await expect(button(page, 'Giữ cá')).toBeFocused()
    await capture('decision')
    expect((await snapshot(page))!.data).toMatchObject({pendingCatch:farm.pendingCatch,storage:{'seed-lettuce':6}})
    await hit('Giữ cá')
    await expect.poll(async () => (await snapshot(page))!.data.inventory.carp).toBe(1)
    await page.reload()
    expect((await snapshot(page))!.data).toMatchObject({pendingCatch:null,journal:{carp:{count:1,kept:1}}})
    expect(errors).toEqual([])
  })
})

test('UI-03 I01 I04 A14 full catalogue and summary keep focus and preview', {tag:'@cloud'}, async ({page}) => {
  const farm = createFarm()
  farm.pendingCatch = {id:1,species:'carp',kg:2,cm:40}
  farm.journal = record({}, farm.pendingCatch)
  const exempt = [...ids,'tomato','salad']
  for (const key in farm.inventory) if (!exempt.includes(key)) farm.inventory[key] = 5
  const errors = await open(page, farm)
  const before = await snapshot(page)
  await button(page,'Cất đồ vào kho').click()
  await expect(page.locator('.stock-grid button')).toHaveCount(24)
  await expect(button(page,'Túi · 24/24 ô')).toBeVisible()
  await page.getByLabel('Số lượng').fill('0')
  await expect(button(page,'Cất vào kho')).toBeDisabled()
  await button(page,'Tất cả').click()
  const summary = button(page,'Tổng hợp túi và đàn vật nuôi')
  await summary.click()
  await expect(page.locator('.herd-cards article')).toHaveCount(farm.herd.animals.length)
  await expect(button(page,'Quay lại')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(summary).toBeFocused()
  await expect(page.getByLabel('Số lượng')).toHaveValue('5')
  await button(page,'Quay lại').click()
  expect(await snapshot(page)).toEqual(before)
  expect(errors).toEqual([])
})

test('UI-03 C12 I05 one matching fish fits at 24/24 and remains pending until Keep', {tag:'@cloud'}, async ({page}) => {
  const farm = createFarm()
  farm.inventory.lettuce = 19 * 99
  farm.inventory.carp = 99
  farm.storage.egg = 47 * 99
  farm.storage.carp = 98
  farm.pendingCatch = {id:198,species:'carp',kg:2,cm:40}
  farm.journal.carp = {count:198,kept:197,consumed:0,cm:40,kg:2}
  const errors = await open(page, farm)
  await button(page,'Cất đồ vào kho').click()
  await expect(button(page,'Chép')).toHaveAttribute('aria-pressed','true')
  await expect(page.getByLabel('Số lượng')).toHaveValue('1')
  await expect(page.locator('.stock-detail')).toContainText('Sau khi cất sẽ còn chỗ cho cá')
  await expect(button(page,'Trở lại với cá')).toHaveCount(0)
  await page.getByLabel('Số lượng').fill('2')
  await expect(button(page,'Cất vào kho')).toBeDisabled()
  await expect(page.locator('.balance')).toContainText('Kho đầy')
  await button(page,'Tất cả').click()
  await button(page,'Cất vào kho').dblclick()
  await expect(button(page,'Trở lại với cá')).toBeVisible()
  await expect(button(page,'Túi · 24/24 ô')).toBeVisible()
  await expect(page.locator('.stock-detail')).toContainText('Đã có chỗ cho cá')
  await expect(page.locator('.projection')).not.toContainText('→')
  await expect(page.locator('.balance')).not.toContainText('Kho đầy')
  expect(await snapshot(page)).toMatchObject({revision:2,data:{
    inventory:{carp:98},storage:{carp:99},pendingCatch:farm.pendingCatch,journal:farm.journal,
  }})
  await button(page,'Trở lại với cá').click()
  await expect(button(page,'Giữ cá')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect.poll(()=>snapshot(page)).toMatchObject({revision:3,data:{
    inventory:{carp:99},storage:{carp:99},pendingCatch:null,journal:{carp:{count:198,kept:198}},
  }})
  await page.reload()
  expect((await snapshot(page))!.data.inventory.carp).toBe(99)
  expect(errors).toEqual([])
})

// The walk journeys still cover approach, reach and targeting. Isolate the
// panel boundary here using the real App's PlayRequest on the production build.
// Only expose panel opening to this test context, never a game-side shortcut.
type FarmPanel = Parameters<PlayRequest['panel']>[0]
async function panelFixture(page: Page, farm: ReturnType<typeof createFarm>) {
  await page.addInitScript(() => {
    type AppProps = {play?: Pick<PlayRequest, 'panel'>}
    type Root = {current: {child: {memoizedProps: AppProps} | null}}
    Object.assign(window, {__REACT_DEVTOOLS_GLOBAL_HOOK__:{
      supportsFiber:true, inject:()=>1, onCommitFiberUnmount() {},
      onCommitFiberRoot(_:number, root:Root) {
        const play = root.current.child?.memoizedProps.play
        if (play) Object.assign(window,{openFarmPanel:(id:FarmPanel)=>play.panel(id)})
      },
    }})
  })
  const errors = await boot(page,farm)
  const show = async (id: FarmPanel) => {
    await expect(button(page,'Tiếp tục')).toBeEnabled()
    await page.evaluate(id=>(window as unknown as {openFarmPanel:(key:FarmPanel)=>void}).openFarmPanel(id),id)
    await expect(page.locator('dialog[open]')).toBeVisible()
  }
  return {show,errors}
}

for (const touch of [false,true]) test.describe(touch ? 'Touch' : 'Mouse', () => {
  test.use({ hasTouch:touch, isMobile:touch, viewport:touch ? {width:667,height:375} : {width:1366,height:768} })
  test('UI-03 panels I08 I11 H09 H12 next order, focus and draft', {tag:'@cloud'}, async ({page},info) => {
    const farm = createFarm()
    farm.money = 108
    farm.storage.tomato = 1
    farm.inventory.egg = 2
    farm.homestead.decorations = [{id:'books',slot:'snap-01',rotation:0}]
    const {show,errors} = await panelFixture(page,farm)
    const hit = (name:string) => hitButton(page,name,touch)
    const capture = async (name:string) => {
      const dialog = page.locator('dialog[open]')
      await expect(dialog).toBeInViewport({ratio:1})
      expect(await dialog.evaluate(d=>d.scrollWidth-d.clientWidth)).toBe(0)
      if (!process.env.FARM_REVIEW) return
      await page.evaluate(()=>document.fonts.ready)
      await page.waitForTimeout(900)
      await page.screenshot({path:info.outputPath(name+'.png')})
    }
    const detail = page.locator('.stock-detail')
    await show('shop')
    await hit('Mua · 4 xu')
    await expect(page.locator('.receipt')).toContainText('Đã mua 1')
    await capture('shop')
    await expect(detail).toContainText('7 → 8')
    await expect(detail).toContainText('Còn 100 xu')
    await hit('Mở rộng')
    await expect(detail).toContainText('Còn lại 4 xu')
    const offers = page.locator('.stock-grid.offers')
    await expect(offers.locator('button')).toHaveCount(10)
    await expect.poll(()=>offers.evaluate(grid=>grid.scrollHeight-grid.clientHeight)).toBe(0)
    await capture('expansion')
    await hit('Xác nhận · 100 xu')
    await expect(page.locator('.receipt')).toContainText('−100 xu')
    await hit('Mua vật tư')
    await hit('Mua · 4 xu')
    await expect(button(page,'Mua')).toBeDisabled()
    await expect(button(page,'Mua')).toHaveCSS('color','rgb(86, 82, 66)')
    await capture('blocked')
    await expect(page.locator('.balance')).toContainText('Chưa đủ tiền')
    expect(await snapshot(page)).toMatchObject({revision:4,data:{money:0,unlocks:{outside:36},inventory:{'seed-lettuce':8}}})
    await hit('Tiếp tục')

    await show('kitchen')
    const source = 'Xem cà chua trong kho'
    await hit(source)
    await page.keyboard.press('Escape')
    await expect(button(page,source)).toBeFocused()
    await hit(source)
    await hit('Lấy ra túi')
    await expect(page.locator('.balance')).toBeFocused()
    if (touch) await hit('Trở lại bếp')
    else {
      await page.keyboard.press('Tab')
      await expect(button(page,'Trở lại bếp')).toBeFocused()
      await page.keyboard.press('Enter')
    }
    await expect(button(page,'Nấu món này')).toBeDisabled()
    await expect(button(page,'Nấu món này')).toHaveCSS('background-image','none')
    await expect(button(page,'Salad')).toBeFocused()
    await capture('kitchen')
    await page.keyboard.press('Tab')
    await expect(button(page,'Trứng chiên')).toBeFocused()
    await page.keyboard.press('Escape')
    const after = await snapshot(page)
    expect(after).toMatchObject({revision:5,data:{inventory:{tomato:1,lettuce:0,salad:0},storage:{tomato:0}}})

    await show('decor')
    await expect(page.locator('.collection button')).toHaveCount(12)
    await expect(page.getByRole('button',{name:/Sách cũ/})).toBeDisabled()
    await capture('decor')
    await hit('Thử trong Creative')
    await expect(page.locator('dialog[open] h2')).toContainText('Bản nháp')
    await hit('Bỏ bản nháp')
    await hit('Trở về')
    expect(await snapshot(page)).toEqual(after)
    expect(errors).toEqual([])
  })
})

test('UI-03 H09 complete ingredients return focus to cooking without spending stock', {tag:'@cloud'}, async ({page}) => {
  const farm = createFarm()
  farm.storage.egg = 1
  const {show,errors} = await panelFixture(page,farm)
  await show('kitchen')
  await button(page,'Trứng chiên').click()
  await button(page,'Xem trứng gà trong kho').click()
  await button(page,'Lấy ra túi').click()
  await button(page,'Trở lại bếp').click()
  await expect(button(page,'Nấu món này')).toBeFocused()
  await expect(button(page,'Nấu món này')).toBeEnabled()
  await page.keyboard.press('Escape')
  expect(await snapshot(page)).toMatchObject({revision:2,data:{inventory:{egg:1,friedEgg:0},storage:{egg:0}}})
  expect(errors).toEqual([])
})

async function inventoryBinding(page: Page, inventory: string) {
  const bindings = { ...defaultControls.bindings, inventory }
  for (const action of ['journal', 'run', 'jump'] as const)
    if (bindings[action] === inventory) bindings[action] = 'KeyI'
  await page.addInitScript(({key,controls}) => localStorage.setItem(key,JSON.stringify({
    schemaVersion:1, revision:1, savedAt:1, data:{sensitivity:1, controls, wake:false}
  })), {key:storage.settings, controls:{...defaultControls, bindings}})
}

async function alertKeys(page: Page) {
  const alert = page.getByRole('dialog', {name:'Cảnh báo lưu'})
  const reload = button(page,'Tải lại')
  const recover = button(page,'Lưu & khôi phục')
  await expect(alert).toBeVisible()
  // Both interior native moves and the wrapped ends must stay in this dialog.
  await reload.focus()
  for (const [key, target] of [
    ['Tab', recover], ['Shift+Tab', reload], ['Shift+Tab', recover], ['Tab', reload], ['Tab', recover],
  ] as const) {
    await page.keyboard.press(key)
    await expect(alert).toBeVisible()
    await expect(target).toBeFocused()
  }
  for (const key of ['h','F1','Shift+i','Escape']) await page.keyboard.press(key)
  await alert.dispatchEvent('cancel',{cancelable:true})
  await expect(recover).toBeFocused()
  await expect(page.locator('dialog[open]')).toHaveCount(1)
  await expect(page.locator('main.hidden')).toHaveCount(0)
}

test('UI-05 SaveAlert remapped Tab on corrupt boot, recovery and native Back', {tag:'@cloud'}, async ({page},info) => {
  await inventoryBinding(page,'Tab')
  const bad = createFarm()
  bad.inventory.fertilizer = -1
  const errors = await boot(page,bad,'V2',true)
  const before = await snapshot(page)
  await alertKeys(page)
  await page.keyboard.press('i')
  await expect(button(page,'Lưu & khôi phục')).toBeFocused()
  if (process.env.FARM_REVIEW) await page.screenshot({path:info.outputPath('recover.png')})
  await page.keyboard.press('Enter')
  await expect(button(page,'Quay lại')).toBeFocused()
  await page.getByRole('dialog').dispatchEvent('cancel',{cancelable:true})
  await expect(button(page,'Lưu & khôi phục')).toBeFocused()
  expect(await snapshot(page)).toEqual(before)
  expect(errors).toEqual([])
})

test('UI-05 SaveAlert after aborted deposit, default journal and read-only bag', {tag:'@cloud'}, async ({page},info) => {
  const errors = await playFromSave(page,createFarm())
  await page.keyboard.press('i')
  await button(page,'Hạt cà rốt').click()
  const before = await snapshot(page)
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function (value,key) {
      const request = put.call(this,value,key)
      if (key === 'current' && value.data.storage['seed-carrot'] === 1) this.transaction.abort()
      return request
    }
  })
  await button(page,'Cất vào kho').click()
  await expect(page.locator('.receipt')).toContainText('Đã dừng ghi')
  await page.keyboard.press('Escape')
  await alertKeys(page)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(button(page,'Lưu & khôi phục')).toBeFocused()
  if (process.env.FARM_REVIEW) await page.screenshot({path:info.outputPath('aborted.png')})
  await page.keyboard.press('i')
  await expect(button(page,'Cất vào kho')).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(button(page,'Lưu & khôi phục')).toBeFocused()
  expect(await snapshot(page)).toEqual(before)
  expect(errors).toEqual([])
})

test('UI-05 locked tab keeps Shift, arrows and Space local after remapping', {tag:'@cloud'}, async ({page},info) => {
  const errors = await boot(page,createFarm(),'V2',true)
  await expect(button(page,'Tiếp tục')).toBeEnabled()
  const before = await snapshot(page)
  for (const key of ['ShiftLeft','ArrowDown','Space','Digit9']) {
    const reader = await page.context().newPage()
    await reader.setViewportSize({width:667,height:375})
    await inventoryBinding(reader,key)
    await reader.goto('/?env=V2&quality=low')
    const inspect = button(reader,'Xem túi đồ')
    await expect(inspect).toBeFocused()
    await reader.keyboard.press('Tab')
    await expect(button(reader,'Tải lại')).toBeFocused()
    await reader.keyboard.press('Shift+Tab')
    await reader.keyboard.press('ArrowDown')
    await reader.keyboard.press('Shift+9')
    await expect(inspect).toBeFocused()
    if (key === 'ShiftLeft' && process.env.FARM_REVIEW)
      await reader.screenshot({path:info.outputPath('locked.png')})
    if (key === 'Digit9') await reader.keyboard.press('9')
    else {
      // A button activates on Space release. A leaking shortcut fires on keydown.
      await reader.keyboard.down('Space')
      await expect(inspect).toBeFocused()
      await reader.keyboard.up('Space')
    }
    await expect(button(reader,'Cất vào kho')).toBeDisabled()
    await reader.keyboard.press(key === 'Digit9' ? '9' : 'Escape')
    await expect(inspect).toBeFocused()
    expect(await snapshot(reader)).toEqual(before)
    await reader.close()
  }
  expect(errors).toEqual([])
})

test('PWA SAVE-04 transfer a farm to an empty Home Screen profile before playing', {tag:'@cloud'}, async ({browser,baseURL})=>{
  const mobile = {baseURL:baseURL!,locale:'vi-VN',isMobile:true,hasTouch:true,viewport:{width:844,height:390},
    userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 Version/18.2 Mobile Safari/604.1'}
  const source = await browser.newPage(mobile)
  const app = await browser.newPage(mobile)
  try {
    for (const target of [source,app]) {
      await target.addInitScript(standalone=>{
        Object.defineProperty(navigator,'standalone',{value:standalone})
        Object.defineProperty(document,'fullscreenEnabled',{value:false})
      },target===app)
    }
    const farm = createFarm()
    farm.money=781
    farm.storage.egg=13
    const errors = await boot(source,farm)
    const original = await snapshot(source)
    await button(source,'Chế độ chơi game').tap()
    await expect(source.locator('.game-mode')).toContainText('Trong Safari')
    await button(source,'Chuyển nông trại').tap()
    await expect(button(source,'Tạo nông trại mới')).toHaveCount(0)
    const down = source.waitForEvent('download')
    await button(source,'Xuất bản lưu').tap()
    const path = await (await down).path()
    const exported = importWorld(await readFile(path,'utf8'))
    expect(exported.data).toEqual(original!.data)

    const appErrors = await boot(app)
    await button(app,'Nhập bản lưu').tap()
    await expect(button(app,'Lưu ngay')).toHaveCount(0)
    const file = app.locator('input[type=file]')
    await file.setInputFiles({name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')})
    await expect(app.locator('.saves')).toContainText('Không đọc được bản lưu hợp lệ')
    expect(await snapshot(app)).toBeUndefined()
    await file.setInputFiles(path)
    await expect(app.locator('.checking')).toContainText('781 xu')
    await button(app,'Hủy').tap()
    expect(await snapshot(app)).toBeUndefined()
    await file.setInputFiles(path)
    await Promise.all([app.waitForEvent('domcontentloaded'),button(app,'Xác nhận nhập').tap()])
    await expect(app.locator('.landing .primary')).toHaveAccessibleName('Tiếp tục')
    const restored = await snapshot(app)
    expect(restored!.data).toEqual(exported.data)
    await button(app,'Chế độ chơi game').tap()
    await expect(app.locator('.game-mode')).toContainText('Bạn đang chơi trong ứng dụng web.')
    await expect(app.locator('.game-mode')).not.toContainText('Trong Safari')
    await button(app,'Chuyển nông trại').tap()
    await file.setInputFiles(path)
    await expect(button(app,'Xác nhận thay thế')).toBeEnabled()
    await app.keyboard.press('Escape')
    await expect(app.locator('.checking')).toHaveCount(0)
    expect(await snapshot(app)).toEqual(restored)
    expect(await snapshot(source)).toEqual(original)
    for (const target of [source,app]) await expect(target.locator('canvas')).toHaveCount(0)
    expect([...errors,...appErrors]).toEqual([])
  } finally {
    await source.context().close()
    await app.context().close()
  }
})
