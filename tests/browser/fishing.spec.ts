import { enterFarm, settingsGroup } from './support'
import { expect, test, type Page } from '@playwright/test'
import { writeFileSync } from 'node:fs'
import { boot, porch, waitForWorld, openAtPorch, open, waitForCatch, measureScene, saveReader, snapshot, trackScene, walk } from './support'
import { createFarm } from '../../src/farm/farm'
import { expectedWeight, makeSpecimen } from '../../src/fishing/catalog'
import { fishHistory, journalAction, record } from '../../src/fishing/journal'
import { storage } from '../../src/config'
import { decodeWorld } from '../../src/persistence/world'

const folder = process.env.FISH_EVIDENCE ? 'docs/evidence/04/' : 'test-results/fishing/'
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
async function dock(page: Page, touch: boolean) {
  await walk(page, 'w', -18.2, touch)
  if (touch) await button(page, 'Cần câu').tap()
  else await page.keyboard.press('6')
  await expect(page.locator('.line-hud')).toHaveAttribute('data-phase', 'Idle')
}

for (const touch of [false, true])
  test.describe(touch ? 'touch' : 'mouse', () => {
    test.use({
      hasTouch: touch,
      isMobile: touch,
      viewport: touch ? { width: 844, height: 390 } : { width: 1366, height: 768 },
    })
    test('G05 complete fishing cycle, reload, journal and decision', async ({ page, browser }) => {
      test.setTimeout(165000)
      const prefix = folder + (touch ? 'touch-' : '')
      const shot = (name: string) => page.screenshot({ path: prefix + name + '.png' })
      await trackScene(page)
      const errors = await openAtPorch(page)
      const cdp = await page.context().newCDPSession(page)
      const action = page.locator('.action')
      const hud = page.locator('.line-hud')
      const phase = (name: string) =>
        expect(hud).toHaveAttribute('data-phase', name, { timeout: name === 'Bite' ? 65000 : 6000 })
      const down = async () => {
        if (touch) {
          const b = (await action.boundingBox())!
          await cdp.send('Input.dispatchTouchEvent', {
            type: 'touchStart',
            touchPoints: [{ x: b.x + 30, y: b.y + 30 }],
          })
        } else await page.mouse.down()
      }
      const up = async () => {
        if (touch) await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        else await page.mouse.up()
      }
      if (touch) {
        await button(page, 'Tạm dừng').tap()
        await settingsGroup(page, 'Chung')
        await button(page, 'Hỗ trợ câu').tap()
        await settingsGroup(page, 'Chuyển động')
        await button(page, 'Giảm rung camera').tap()
        await page.keyboard.press('Escape')
        await button(page, 'Tiếp tục').tap()
      }
      await dock(page, touch)
      await page.mouse.move(550, 230)
      await shot('ready')
      await down()
      await phase('Charging')
      if (touch) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
      } else {
        await page.evaluate(() => window.dispatchEvent(new Event('blur')))
        await expect(page.getByRole('dialog')).toBeVisible()
        await up()
        await button(page, 'Tiếp tục').click()
        await page.mouse.move(550, 230)
      }
      await phase('Idle')
      const trace = await page.evaluateHandle(() => {
        const events: { ms: number; phase: string; text: string; draws: number }[] = []
        const el = document.querySelector('.line-hud')!
        const start = performance.now()
        const observer = new MutationObserver(() => {
          const phase = el.getAttribute('data-phase')!
          if (phase !== events.at(-1)?.phase || phase === 'Reeling')
            events.push({ ms: Math.round(performance.now() - start), phase, text: el.textContent!,
              draws: (window as Window & { draws?: number }).draws ?? 0 })
        })
        observer.observe(el, {
          subtree: true,
          childList: true,
          characterData: true,
          attributes: true,
          attributeFilter: ['data-phase'],
        })
        return events
      })
      await down()
      await phase('Charging')
      await page.waitForTimeout(640)
      await shot('charge')
      await up()
      await phase('Casting')
      await page.waitForTimeout(320)
      await shot('cast')
      await phase('Waiting')
      await page.waitForTimeout(110)
      await shot('splash')
      await page.waitForTimeout(1950)
      await shot('float')
      const sample = measureScene(page)
      await phase('Bite')
      await page.waitForTimeout(250)
      await shot('bite')
      await down()
      await phase('Reeling')
      let held = true,
        changes = 0
      const start = Date.now()
      let captured = false
      while (Date.now() - start < 60000) {
        const value = await page.evaluate(() => {
          const el = document.querySelector('[data-phase=Reeling] [role=meter]')
          return el ? Number(el.getAttribute('aria-valuenow')) : null
        })
        if (value === null) break
        if (held && value > 67) {
          await up()
          held = false
          changes++
        } else if (!held && value < 40) {
          await down()
          held = true
          changes++
        }
        if (!captured && changes >= 1) {
          await shot('fight')
          captured = true
        }
        await page.waitForTimeout(65)
      }
      if (held) await up()
      const keep = button(page, 'Giữ cá')
      await expect(keep).toBeEnabled()
      expect(changes).toBeGreaterThan(1)
      await expect(page.locator('dialog.landed.live')).toBeVisible()
      // The world is paused. Demand frames must still lift the catch.
      const initialDraws = (await trace.jsonValue()).find(e => e.phase === 'Caught')!.draws
      await page.waitForFunction((n) => ((window as Window & { draws?: number }).draws ?? 0) > n + 100, initialDraws)
      await shot('caught')
      const data = decodeWorld(await snapshot(page)).data
      const pending = data.pendingCatch!
      const id = pending.species
      expect(data.journal[id]).toMatchObject({ count: 1, kept: 0 })
      const events = await trace.jsonValue()
      const metrics = await sample
      expect(metrics.medianDraws).toBeGreaterThan(0)
      const tones = await page.evaluate(() => (window as Window & { calls?: number }).calls)
      expect(tones).toBeGreaterThan(0)
      await page.reload()
      await enterFarm(page)
      await expect(keep).toBeEnabled()
      await expect(page.locator('.landed .catch-info :is(svg,img)')).toBeVisible()
      await page.keyboard.press('Escape')
      await expect(keep).toBeVisible()
      expect(decodeWorld(await snapshot(page)).data.pendingCatch).toEqual(pending)
      if (touch) await button(page, 'Thả cá').tap()
      else await keep.dblclick()
      await expect.poll(async () => (await snapshot(page))!.data.pendingCatch).toBeNull()
      await page.reload()
      await enterFarm(page)
      await button(page, 'Nhật ký ven hồ').click()
      await expect(page.locator('.journal')).toContainText(
        touch ? 'Bắt 1 · Giữ 0 · Thả 1' : 'Bắt 1 · Giữ 1 · Thả 0',
      )
      await shot('journal')
      await button(page, 'Tiếp tục').click()
      await button(page, 'Tạm dừng').click()
      const after = decodeWorld(await snapshot(page)).data
      expect(after.pendingCatch).toBeNull()
      expect(after.inventory[id]).toBe(touch ? 0 : 1)
      const decision = touch ? 'releasedAtCatch' : 'bag'
      expect(after.journal).toEqual(journalAction(data.journal, pending.specimen!, decision))
      expect(after.fishHistory).toEqual([{ ...pending.specimen, location: decision }])
      expect(after.specimens).toEqual(touch ? [] : after.fishHistory)
      if (touch) {
        await settingsGroup(page, 'Chung')
        await expect(button(page, 'Hỗ trợ câu')).toHaveAttribute('aria-pressed','true')
        await settingsGroup(page, 'Chuyển động')
        await expect(button(page, 'Giảm rung camera')).toHaveAttribute('aria-pressed','true')
      }
      await shot('bag')
      expect(errors).toEqual([])
      console.log(browser.version(), pending, changes, metrics)
      writeFileSync(
        prefix + 'metrics.json',
        JSON.stringify(
          {
            browser: browser.version(),
            metrics,
            tones,
            changes,
            events,
            pending,
            after: after.journal,
            inventory: after.inventory,
          },
          null,
          2,
        ) + '\n',
      )
    })
  })

test('FISH-05 full bag retains the pending reward until explicit release', async ({ page }) => {
  const reader = await saveReader(page)
  const f = createFarm()
  f.inventory.lettuce = 1980
  f.pendingCatch = { id: 1, species: 'trout', cm: 44, kg: 1.27 }
  f.journal = record({}, f.pendingCatch)
  const errors = await open(page, f)
  await expect(button(page, 'Giữ cá')).toHaveCount(0)
  await expect(page.getByRole('dialog')).toContainText('Túi đầy')
  await page.screenshot({ path: folder + 'full.png' })
  const full = (await snapshot(reader))!
  expect(full.data.pendingCatch).toEqual(f.pendingCatch)
  await page.reload()
  await enterFarm(page)
  await waitForCatch(page)
  expect(await snapshot(reader)).toEqual(full)
  await button(page, 'Thả cá').click()
  await expect.poll(async () => (await snapshot(reader))!.data.pendingCatch).toBeNull()
  const saved = (await snapshot(reader))!.data
  expect(saved.inventory).toEqual(f.inventory)
  expect(saved.journal).toEqual(f.journal)
  expect(errors).toEqual([])
})

test('FISH-05 individual protection and deposit survive reload before Keep', { tag:'@cloud' }, async ({ page }) => {
  const reader = await saveReader(page)
  const f = createFarm()
  const neon = makeSpecimen(1,'07.1',3.5,.5,11,'morning','clear',0)
  const guppy = makeSpecimen(2,'01.2',3.2,expectedWeight(1,3.2),14,'dusk','afterRain',0)
  f.inventory.lettuce = 19*99
  f.inventory.fish7 = 1
  f.specimens = [{ ...neon, location:'bag' }]
  f.journal = record({}, {id:1,species:'fish7',cm:3.5,kg:.0005,specimen:neon})
  f.journal = journalAction(f.journal, neon, 'bag')
  f.pendingCatch = {id:2,species:'fish1',cm:guppy.cm,kg:guppy.grams/1000,specimen:guppy}
  f.journal = record(f.journal, f.pendingCatch)
  f.fishHistory = fishHistory(f.specimens, guppy)
  const errors = await open(page, f)
  await button(page,'Cất đồ vào kho').click()
  await expect(page.getByLabel('Cá thể',{exact:true})).toHaveValue(neon.uid)
  await button(page,'Yêu thích').click()
  await expect(button(page,'Bỏ yêu thích')).toBeEnabled()
  await expect(button(page,'Thả cá ×1')).toBeDisabled()
  await button(page,'Cất vào kho').click()
  await expect(button(page,'Trở lại với cá')).toBeVisible()
  const saved = decodeWorld(await snapshot(reader)).data
  expect(saved.specimens).toEqual([{ ...neon, location:'storage', favorite:true }])
  expect(saved.pendingCatch).toEqual(f.pendingCatch)
  await page.reload()
  await enterFarm(page)
  await waitForCatch(page)
  await button(page,'Giữ cá').click()
  await expect.poll(async () => (await snapshot(reader))!.data.pendingCatch).toBeNull()
  const kept = decodeWorld(await snapshot(reader)).data
  expect(kept.specimens).toEqual([...saved.specimens,{ ...guppy, location:'bag' }])
  expect(kept.fishHistory).toEqual([...kept.specimens].reverse())
  expect(errors).toEqual([])
})

test('G02 locked movement, line break and slack escape at the dock', async ({ page, browser }) => {
  test.setTimeout(240000)
  await page.setViewportSize({ width: 1366, height: 768 })
  await trackScene(page)
  const errors = await openAtPorch(page)
  await dock(page, false)
  const hud = page.locator('.line-hud')
  if (process.env.FISH_EVIDENCE) {
    await page.waitForTimeout(2500)
    const metrics = await measureScene(page, 60000)
    console.log('Dock', metrics)
    writeFileSync(
      folder + 'dock.json',
      JSON.stringify({ browser: browser.version(), metrics }, null, 2) + '\n',
    )
  }
  const eye = () =>
    page.evaluate(() => {
      const matrix = (window as Window & { view?: number[] }).view
      if (!matrix) throw Error('Missing main camera at the dock')
      const view = new DOMMatrix(matrix).inverse()
      return [view.m41, view.m42, view.m43]
    })
  const start = await eye()
  for (const hold of [true, false]) {
    await page.mouse.click(520, 300)
    await expect(hud).toHaveAttribute('data-phase', 'Waiting')
    await page.keyboard.down('s')
    await page.keyboard.down('Shift')
    await page.keyboard.press('Space')
    await page.waitForTimeout(250)
    const locked = await eye()
    for (const [i, n] of start.entries()) expect(locked[i]).toBeCloseTo(n, 4)
    await page.keyboard.up('Shift')
    await page.keyboard.up('s')
    await expect(hud).toHaveAttribute('data-phase', 'Bite', { timeout: 65000 })
    await page.mouse.down()
    await expect(hud).toHaveAttribute('data-phase', 'Reeling')
    if (!hold) await page.mouse.up()
    await expect(hud).toContainText(hold ? 'sắp đứt' : 'Dây chùng', { timeout: 12000 })
    await page.screenshot({ path: folder + (hold ? 'high' : 'low') + '.png' })
    await expect(hud).toContainText(hold ? 'Đã đứt dây' : 'Cá đã tuột', { timeout: 15000 })
    await page.screenshot({ path: folder + (hold ? 'snap' : 'slip') + '.png' })
    if (hold) await page.mouse.up()
    await expect(hud).toHaveAttribute('data-phase', 'Idle')
  }
  expect((await snapshot(page))!.data.journal).toEqual({})
  expect(errors).toEqual([])
})

test('P08 C01–03 mouse hold immediately after choosing the rod between frames', async ({ page }) => {
  await page.addInitScript(() => {
    const state = Object.assign(window, { freeze: false })
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = cb => raf(function frame(t) {
      if (state.freeze) raf(frame)
      else cb(t)
    })
  })
  await trackScene(page)
  // Measured 100 s to the rendered P07 pose on software. Keep walk at 12 s.
  test.setTimeout(180_000)
  const errors = await test.step('H17 standing pose and rendered P07 reset', () => openAtPorch(page))
  await walk(page, 'w', -18.2)
  await page.mouse.move(520, 300)
  await page.evaluate(() => { Object.assign(window, { freeze: true }) })
  await page.keyboard.press('6')
  await page.mouse.down()
  await page.evaluate(() => { Object.assign(window, { freeze: false }) })
  const hud = page.locator('.line-hud')
  await expect(hud).toHaveAttribute('data-phase', 'Charging')
  await expect(hud.getByRole('meter')).toHaveAttribute('aria-valuenow', '100')
  await page.mouse.up()
  await expect(hud).toHaveAttribute('data-phase', 'Casting')
  await page.keyboard.press('x')
  await expect(hud).toHaveAttribute('data-phase', 'Idle')
  expect(errors).toEqual([])
})

test('G06 switch, cancel, pause via journal, timeout and reload while casting', async ({ page }) => {
  test.setTimeout(110000)
  const errors = await openAtPorch(page)
  await dock(page, false)
  const hud = page.locator('.line-hud')
  await page.mouse.move(520, 300)
  await page.mouse.down()
  await expect(hud).toHaveAttribute('data-phase', 'Charging')
  await page.keyboard.press('2')
  await page.mouse.up()
  await expect(button(page, 'Cuốc')).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('6')
  await expect(hud).toHaveAttribute('data-phase', 'Idle')
  await page.mouse.click(520, 300)
  await expect(hud).toHaveAttribute('data-phase', 'Waiting')
  await page.mouse.click(520, 300, { button: 'right' })
  await expect(hud).toHaveAttribute('data-phase', 'Idle')
  await page.mouse.click(520, 300)
  await expect(hud).toHaveAttribute('data-phase', 'Bite', { timeout: 55000 })
  await page.keyboard.press('Tab')
  await expect(page.locator('.journal')).toBeVisible()
  const frozen = await hud.textContent()
  await page.waitForTimeout(4200)
  expect(await hud.textContent()).toEqual(frozen)
  await page.keyboard.press('Escape')
  await expect(hud).toHaveAttribute('data-phase', 'Bite')
  await expect(hud).toContainText('Cá đã nhả mồi', { timeout: 25000 })
  await page.screenshot({ path: folder + 'missed.png' })
  await expect(hud).toHaveAttribute('data-phase', 'Idle')
  await page.mouse.click(520, 300)
  await expect(hud).toHaveAttribute('data-phase', 'Casting')
  await page.reload()
  await enterFarm(page)
  await expect(button(page, 'Bàn tay')).toHaveAttribute('aria-pressed', 'true')
  expect((await snapshot(page))!.data.journal).toEqual({})
  expect(errors).toEqual([])
})

test.describe('11.7C casting on a phone', () => {
  test.use({hasTouch:true, isMobile:true, viewport:{width:667,height:375}})
  test('holds charge across rotation, waits for deliberate input and preserves Pause', async ({page}) => {
    test.setTimeout(210000)
    await trackScene(page)
    await page.addInitScript(key => localStorage.setItem(key,JSON.stringify({
      schemaVersion:1,savedAt:1,revision:1,data:{sensitivity:1,wake:false,cameraStill:true},
    })),storage.settings)
    const errors = await boot(page,undefined,'V2',true)
    await enterFarm(page)
    await waitForWorld(page,true)
    await porch(page)
    const overlay = page.locator('.phone-overlay:modal')
    const portrait = async () => {
      await page.setViewportSize({width:375,height:667})
      await expect(overlay).toBeFocused()
      for (const key of ['Escape','i','1','e','x']) await page.keyboard.press(key)
      await page.touchscreen.tap(195,470)
    }
    const landscape = async () => {
      await page.setViewportSize({width:667,height:375})
      await expect(overlay).toHaveCount(0)
    }
    await button(page,'Tạm dừng').tap()
    await expect(page.locator('.pause-grid')).toBeVisible()
    await portrait()
    await landscape()
    await expect(page.locator('dialog.pause:modal')).toBeVisible()
    await button(page,'Tiếp tục').tap()
    // Observe the real camera on the way to the dock, allowing software WebGL
    // to draw each tick without changing the simulation clock.
    await page.keyboard.down('Shift')
    await page.keyboard.down('w')
    try {
      await page.waitForFunction(() => {
        const view = (window as Window & {view?:number[]}).view
        return new DOMMatrix(view).inverse().m43 < -17.7
      },undefined,{timeout:120000})
    } finally {
      await page.keyboard.up('w')
      await page.keyboard.up('Shift')
    }
    await button(page,'Cần câu').tap()
    const hud = page.locator('.line-hud')
    await expect(hud).toHaveAttribute('data-phase','Idle')
    const cdp = await page.context().newCDPSession(page)
    const b = (await page.locator('.action').boundingBox())!
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:b.x+b.width/2,y:b.y+b.height/2}]})
    await expect(hud).toHaveAttribute('data-phase','Charging')
    await portrait()
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await cdp.detach()
    const power = await hud.locator('[role=meter]').getAttribute('aria-valuenow')
    await landscape()
    await page.evaluate(async () => {
      for (let i=0;i<6;i++) await new Promise(requestAnimationFrame)
    })
    await expect(hud).toHaveAttribute('data-phase','Charging')
    await expect(hud.locator('[role=meter]')).toHaveAttribute('aria-valuenow',power!)
    await page.locator('.action').tap()
    await expect(hud).toHaveAttribute('data-phase','Waiting',{timeout:30000})
    await portrait()
    await expect(hud).toHaveAttribute('data-phase','Waiting')
    await landscape()
    await expect(hud).toHaveAttribute('data-phase','Waiting')
    await hud.getByRole('button',{name:'Hủy câu'}).tap()
    await expect(hud).toHaveAttribute('data-phase','Idle')
    expect(errors).toEqual([])
  })
})
