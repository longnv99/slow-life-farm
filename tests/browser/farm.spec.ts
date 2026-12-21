import { enterFarm, settingsGroup } from './support'
import { test, expect, type Page } from '@playwright/test'
import { openAtPorch, open, snapshot, walk } from './support'
import { act, advance, createFarm } from '../../src/farm/farm'
import { crops, type CropId } from '../../src/farm/config'


const folder = 'test-results/farm/'
function snap(page: Page, name: string) {
  const project = test.info().project.name
  const prefix = project === 'chromium' ? '' : project + '-'
  return page.screenshot({ path: folder + prefix + name + '.png' })
}

async function garden(page: Page, touch = false) {
  await walk(page, 'w', -4.83)
  await walk(page, 'd', 10.96)
  await walk(page, 's', -3.53)
  if (touch) {
    const cdp = await page.context().newCDPSession(page)
    for (let i = 0; i < 3; i++) {
      const start = { id: 1, x: 180, y: 102 }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [start] })
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ id: 1, x: 529, y: 183 }],
      })
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
  } else {
    await page.mouse.move(110, 270)
    await page.mouse.down()
    await page.mouse.move(1157, 513, { steps: 6 })
    await page.mouse.up()
  }
  await expect(page.locator('.feedback')).toContainText('Ô đất 02')
}

function planted(crop: CropId, id: string, seconds: number) {
  let f = createFarm()
  for (const action of ['till', 'sow', 'water'] as const) {
    const r = act(f, id, action, crop, 0)
    if (!r.ok) throw Error(r.message)
    f = r.farm
  }
  for (let i = 0; i < seconds; i++) f = advance(f, 1, 'normal')
  return f
}

// Compose deterministic plot states from domain ticks. No renderer overrides.
function rows(seconds: number) {
  const f = createFarm()
  f.activeSeconds = f.farmClock = seconds
  for (const [i, crop] of (
    ['tomato', 'lettuce', 'carrot', 'lettuce', 'carrot', 'tomato'] as const
  ).entries()) {
    const id = 'plot-' + [1, 2, 3, 7, 8, 9][i]
    f.plots[id] = planted(crop, id, seconds).plots[id]!
    f.inventory['seed-' + crop]!--
  }
  return f
}

test.describe('farm desktop', () => {
  test.use({ viewport: { width: 1366, height: 768 } })
  test('garden overview with all twelve beds at maturity', async ({ page, browser }) => {
    const f = rows(1080)
    for (const [i, crop] of (['carrot', 'tomato', 'lettuce', 'tomato', 'lettuce', 'carrot'] as const).entries()) {
      const id = 'plot-' + [4, 5, 6, 10, 11, 12][i]
      f.plots[id] = planted(crop, id, 1080).plots[id]!
      f.inventory['seed-' + crop]!--
    }
    const errors = await openAtPorch(page, f)
    await walk(page, 'w', -5.53)
    await walk(page, 'd', 13.88)
    await page.mouse.move(110, 270)
    await page.mouse.down()
    await page.mouse.move(1157, 346, { steps: 8 })
    await page.mouse.up()
    await expect(page.locator('.place')).toHaveText('Vườn rau')
    await page.waitForTimeout(2500)
    const metrics = await page.evaluate(async () => {
      const deltas = []
      const start = await new Promise<number>(requestAnimationFrame)
      let last = start
      while (last - start < 10000) {
        const now = await new Promise<number>(requestAnimationFrame)
        deltas.push(now - last)
        last = now
      }
      deltas.sort((a, b) => a - b)
      return {
        frames: deltas.length,
        ms: last - start,
        medianFPS: 1000 / deltas[Math.floor(deltas.length / 2)]!,
        meanFPS: (1000 * deltas.length) / (last - start),
        p95ms: deltas[Math.floor(deltas.length * 0.95)],
        dpr: devicePixelRatio,
      }
    })
    console.log(browser.version(), metrics)
    await snap(page, 'garden')
    expect(errors).toEqual([])
  })
  test('1366x768 guards, till, sow, fertilize, water, cancel removal, pause and reload', async ({ page }) => {
    const errors = await openAtPorch(page)
    await garden(page)
    const press = (k: string) => page.keyboard.press(k)
    const panel = page.locator('.inspector')
    await press('3')
    await press('e')
    await expect(page.locator('.feedback')).toContainText('xới đất trước')
    await press('2')
    await press('e')
    await expect(panel).toContainText('Đã xới')
    await snap(page, 'till')
    await press('3')
    await page.getByRole('button', { name: /Cà rốt/ }).click()
    await press('e')
    await expect(panel).toContainText('Cà rốt · Đã gieo')
    await expect(page.locator('.supplies')).toContainText('Cà rốt · 5')
    await page.getByRole('button', { name: /Phân ·/ }).click()
    await press('e')
    await expect(panel).toContainText('Đã bón')
    await press('4')
    await page.mouse.click(520, 300)
    await expect(panel).toContainText('Ẩm 40%')
    await page.waitForTimeout(225)
    await snap(page, 'water')
    await press('1')
    await page.getByRole('button', { name: 'Nhổ cây' }).click()
    await page.getByRole('button', { name: 'Giữ cây' }).click()
    await expect(panel).toContainText('Cà rốt')
    await press('Escape')
    await settingsGroup(page, 'Chung')
    await page.getByLabel('Tốc độ nông trại').selectOption({label:'4×'})
    await expect.poll(async () => (await snapshot(page))?.data.speed).toBe(4)
    const saved = (await snapshot(page))!
    await page.waitForTimeout(1300)
    expect(await snapshot(page)).toEqual(saved)
    await snap(page, 'bag')
    await page.reload()
    await enterFarm(page)
    await expect(page.locator('canvas')).toBeVisible({ timeout: 30000 })
    await expect(page.locator('footer')).toBeVisible()
    await press('i')
    await page.locator('.wallet').click()
    await expect(page.locator('.bag')).toContainText('5 hạt · 0 rau')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await settingsGroup(page, 'Chung')
    await expect(page.getByLabel('Tốc độ nông trại')).toHaveValue('4')
    expect((await snapshot(page))!.data.plots['plot-2']!.growthMinutes).toBeLessThanOrEqual(
      saved.data.plots['plot-2']!.growthMinutes + 0.08,
    )
    expect(errors).toEqual([])
  })

  test('rejects corrupt farm data without overwriting the old snapshot', async ({ page }) => {
    const bad = createFarm()
    bad.inventory.fertilizer = -1
    await open(page, bad)
    await expect(page.locator('.save-error')).toContainText('Đã dừng ghi')
    await page.keyboard.press('i')
    await expect(page.locator('.stock-foot .primary')).toBeDisabled()
    expect((await snapshot(page))?.data).toEqual(bad)
  })

  test('1366x768 ripe crops, double pick and reload keep a single reward', async ({ page }) => {
    const errors = await openAtPorch(page, rows(1080))
    await garden(page)
    await expect(page.locator('.inspector')).toContainText('Có thể hái')
    await page.keyboard.press('5')
    await page.waitForTimeout(1350)
    await snap(page, 'mature')
    await page.keyboard.press('e')
    await page.keyboard.press('e')
    await expect(page.locator('.inspector')).toContainText('Đã xới')
    await page.reload()
    await enterFarm(page)
    await expect(page.locator('canvas')).toBeVisible({ timeout: 30000 })
    const after = (await snapshot(page))!.data
    expect(after.inventory.lettuce).toBe(2)
    expect(after.plots['plot-2']!.cropId).toBeNull()
    expect((await snapshot(page, undefined, 'previous'))?.data).toBeDefined()
    expect(errors).toEqual([])
  })

  test('full inventory preserves the plant, then explicit removal clears it', async ({ page }) => {
    const f = rows(1080)
    f.inventory.lettuce = 20 * 99 - 1
    const errors = await openAtPorch(page, f)
    await garden(page)
    await page.keyboard.press('5')
    await page.keyboard.press('e')
    await expect(page.locator('.feedback')).toContainText('Túi đầy')
    await expect(page.locator('.inspector')).toContainText('Có thể hái')
    await snap(page, 'full')
    await page.keyboard.press('1')
    await page.getByRole('button', { name: 'Nhổ cây' }).click()
    await page.getByRole('button', { name: 'Xác nhận nhổ' }).click()
    await expect(page.locator('.inspector')).toContainText('Đã xới')
    await expect.poll(async () => (await snapshot(page))?.data.plots['plot-2']?.cropId).toBeNull()
    expect((await snapshot(page))?.data.inventory.lettuce).toBe(1979)
    expect(errors).toEqual([])
  })

  for (const [name, seconds, label] of [
    ['seeded', 2, 'Đã gieo'],
    ['sprout', 271, 'Nảy mầm'],
    ['growing', 595, 'Đang lớn'],
  ] as const) {
    test('stage ' + name, async ({ page }) => {
      const f = rows(seconds)
      for (const [id, p] of Object.entries(f.plots)) {
        if (!p.cropId) continue
        const scale = crops[p.cropId].minutes / crops.tomato.minutes
        f.plots[id] = planted(p.cropId, id, Math.round(scale * seconds)).plots[id]!
      }
      const errors = await openAtPorch(page, f)
      await garden(page)
      await expect(page.locator('.inspector')).toContainText(label)
      await snap(page, name)
      expect(errors).toEqual([])
    })
  }
})

test.describe('farm touch', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true })
  test('touch tools and continuous watering over adjacent plots', async ({ page }) => {
    const f = createFarm()
    f.plots['plot-1']!.tilled = f.plots['plot-3']!.tilled = true
    const errors = await openAtPorch(page, f)
    await garden(page, true)
    const tap = (name: string | RegExp) => page.getByRole('button', { name }).tap()
    await tap('Cuốc')
    await expect(page.getByRole('button', { name: 'Cuốc' })).toHaveAttribute('aria-pressed', 'true')
    await tap('Tương tác')
    await expect(page.locator('.inspector')).toContainText('Đã xới')
    await tap('Túi hạt')
    await tap(/Cà chua/)
    await tap('Tương tác')
    await expect(page.locator('.inspector')).toContainText('Cà chua')
    await snap(page, 'touch-seeds')
    await tap('Bình tưới')
    const cdp = await page.context().newCDPSession(page)
    const rect = (await page.locator('.action').boundingBox())!
    const hand = { id: 1, x: rect.x + 32, y: rect.y + 32 }
    const stick = (await page.locator('.stick').boundingBox())!
    const left = { id: 2, x: stick.x + 96, y: stick.y + 56 }
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [hand] })
    await expect(page.locator('.inspector')).toContainText('Ẩm 40%')
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [hand, left] })
    await expect(page.locator('.feedback')).toContainText('Ô đất 01', { timeout: 2000 })
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
    await expect.poll(async () => (await snapshot(page))?.data.plots['plot-1']?.moisture).toBeGreaterThan(39)
    await page.waitForTimeout(1300)
    expect((await snapshot(page))!.data.plots['plot-1']!.moisture).toBeLessThanOrEqual(40)
    expect(errors).toEqual([])
  })
})

test.describe('live farm', () => {
  test.use({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true })
  test('touch lettuce from bare ground through all stages with the active 4x clock', async ({ page }) => {
    test.slow()
    await page.addInitScript(() => {
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.context.state === 'running') document.documentElement.dataset.audioPlayed = 'true'
        return Reflect.apply(start, this, args)
      }
    })
    const errors = await openAtPorch(page)
    await garden(page, true)
    const tap = (name: string | RegExp) => page.getByRole('button', { name }).tap()
    const use = () => tap('Tương tác')
    const panel = page.locator('.inspector')
    await tap('Cuốc')
    await use()
    await expect(panel).toContainText('Đã xới')
    await tap('Túi hạt')
    await use()
    await expect(panel).toContainText('Đã gieo')
    await tap(/Phân ·/)
    await use()
    await expect(panel).toContainText('Đã bón')
    await tap('Bình tưới')
    await use()
    await expect(panel).toContainText('Ẩm 40%')
    await expect(page.locator('html')).toHaveAttribute('data-audio-played', 'true')
    await tap('Tạm dừng')
    await settingsGroup(page, 'Chung')
    await page.getByLabel('Tốc độ nông trại').selectOption({label:'4×'})
    await page.keyboard.press('Escape')
    await tap('Tiếp tục')
    const start = Date.now()
    for (const [phase, label] of [
      ['seeded', 'Đã gieo'],
      ['sprout', 'Nảy mầm'],
      ['growing', 'Đang lớn'],
      ['mature', 'Có thể hái'],
    ]) {
      await expect(panel).toContainText(label!, { timeout: 65000 })
      console.log(phase, (Date.now() - start) / 1000, await panel.textContent())
      await snap(page, 'live-' + phase)
    }
    await tap('Giỏ tre')
    await use()
    await use()
    await expect(panel).toContainText('Đã xới')
    await expect.poll(async () => (await snapshot(page))?.data.inventory.lettuce).toBe(2)
    expect(errors).toEqual([])
  })
})
