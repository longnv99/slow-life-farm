import { writeFileSync } from 'node:fs'
import { defaultControls } from '../../src/input/controls'
import { yard } from '../../src/animals/config'
import { storage } from '../../src/config'
import { waitForWorld, boot, hitButton, traceOpening, enterFarm, utilities, settingsGroup } from './support'
import { expect, test, type Page, type TestInfo } from '@playwright/test'
import { openAtPorch, open, porch, controls, snapshot, trackScene, walk } from './support'
import { createFarm } from '../../src/farm/farm'

async function eye(page: Page) {
  return page.evaluate(() => {
    const v = new DOMMatrix((window as Window & { view?: number[] }).view).inverse()
    return { x: v.m41, y: v.m42, z: v.m43, yaw: Math.atan2(v.m31, v.m33) }
  })
}

test('PA-03 desktop movement tap and sprint during captured mouse look', async ({ page }) => {
  // Put a real down/up pair between callbacks, as during a long frame.
  await page.addInitScript(() => {
    const state = Object.assign(window, { freeze: false })
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = cb => raf(function frame(t) {
      if (state.freeze) raf(frame)
      else cb(t)
    })
  })
  await trackScene(page)
  const errors = await openAtPorch(page)
  await page.mouse.move(410,320)
  await page.mouse.down()
  await page.mouse.move(490,320)
  await expect.poll(async () => (await eye(page)).yaw).toBeCloseTo(-.24, 4)
  const freeze = (value: boolean) => page.evaluate(v => { Object.assign(window, { freeze: v }) }, value)
  await freeze(true)
  await page.keyboard.press('w')
  await page.mouse.move(510,320)
  await freeze(false)
  await expect.poll(async () => (await eye(page)).z, { timeout: 1500 }).toBeLessThan(-.002)
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await page.mouse.move(550,320,{ steps: 5 })
  await page.keyboard.press('Space')
  await page.keyboard.press('e')
  await page.mouse.move(560,320,{ steps: 3 })
  await expect.poll(async () => (await eye(page)).y).toBeGreaterThan(2.25)
  await expect(page.locator('.feedback')).toContainText('Hướng tâm')
  await expect.poll(async () => (await eye(page)).z).toBeLessThan(-1)
  const moved = await eye(page)
  expect(moved.x).toBeGreaterThan(.25)
  expect(moved.yaw).toBeCloseTo(-.45, 4)
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  await page.waitForTimeout(800)
  const rest = await eye(page)
  await page.mouse.move(580,320)
  await page.mouse.up()
  await expect.poll(async () => (await eye(page)).yaw).toBeCloseTo(-.51, 4)
  expect((await eye(page)).z).toBeCloseTo(rest.z, 5)
  await page.keyboard.down('a')
  await page.mouse.down()
  await page.mouse.move(620,320,{ steps: 4 })
  await expect.poll(async () => (await eye(page)).x).toBeLessThan(rest.x-.2)
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.mouse.up()
  await page.keyboard.up('a')
  await page.keyboard.press('Escape')
  await page.waitForTimeout(150)
  const resumed = await eye(page)
  await page.waitForTimeout(200)
  expect(await eye(page)).toEqual(resumed)
  expect(errors).toEqual([])
})

test('PA-03 desktop movement remap conflicts, rollback, toggle, blur and reload', async ({ page }) => {
  await trackScene(page)
  const errors = await open(page)
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await page.keyboard.press('Escape')
  await settingsGroup(page, 'Điều khiển')
  await button('Chạy').click()
  await button('Đổi phím').click()
  const change = button('Đổi phím Tiến')
  await change.click()
  await page.keyboard.press('a')
  await expect(page.getByRole('alert')).toContainText('đã dùng')
  await page.keyboard.press('ArrowUp')
  await expect(change).toContainText('↑')
  await page.screenshot({ path: 'test-results/controls/bindings.png' })
  await page.reload()
  await enterFarm(page)
  await expect(page.locator('footer')).toBeVisible()
  await porch(page)
  const start = await eye(page)
  await page.keyboard.press('Shift')
  await expect(page.locator('.place')).toContainText('Chạy')
  await page.keyboard.press('w')
  await page.waitForTimeout(250)
  expect(await eye(page)).toEqual(start)
  await page.keyboard.down('ArrowUp')
  await expect.poll(async () => (await eye(page)).z).toBeLessThan(-1)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await page.keyboard.up('ArrowUp')
  await button('Tiếp tục').click()
  await expect(page.locator('.place')).not.toContainText('Chạy')
  await page.keyboard.press('Escape')
  await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error('quota') } })
  await settingsGroup(page, 'Điều khiển')
  await button('Đổi phím').click()
  await button('Khôi phục điều khiển mặc định').click()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('alert')).toContainText('Không lưu được')
  await expect(button('Chạy')).toContainText('Bật/tắt')
  await page.reload()
  await enterFarm(page)
  await expect(page.locator('footer')).toBeVisible()
  await porch(page)
  await page.keyboard.press('Escape')
  await settingsGroup(page, 'Điều khiển')
  await button('Đổi phím').click()
  await button('Khôi phục điều khiển mặc định').click()
  await page.keyboard.press('Escape')
  await expect(button('Chạy')).toContainText('Giữ')
  await page.keyboard.press('Escape')
  await button('Tiếp tục').click()
  await page.keyboard.down('w')
  await expect.poll(async () => (await eye(page)).z).toBeLessThan(-.2)
  await page.keyboard.up('w')
  expect(errors).toEqual([])
})

test.describe('PA-03 hybrid', () => {
  test.use({ viewport: { width: 667, height: 375 }, hasTouch: true, isMobile: true })
  test('toggle watering starts once and stops without another use', async ({ page }) => {
    const f = createFarm()
    f.plots['plot-2']!.tilled = true
    await trackScene(page)
    const errors = await openAtPorch(page, f)
    const tap = (name: string) => page.getByRole('button', { name, exact: true }).tap()
    await tap('Tạm dừng')
    await settingsGroup(page, 'Điều khiển')
    await tap('Tưới và thu')
    await page.keyboard.press('Escape')
    await tap('Tiếp tục')
    await walk(page, 'w', -4.83)
    await walk(page, 'd', 10.96)
    await walk(page, 's', -3.53)
    await controls(page, true)(11.09, -2, .1)
    await tap('Bình tưới')
    await expect(page.locator('.feedback')).toContainText('Tưới · Ô đất 02')
    const prompt = (await page.locator('.feedback span').first().boundingBox())!
    expect(prompt.x + prompt.width).toBeLessThan((await page.locator('nav').boundingBox())!.x)
    await tap('Tương tác')
    const moisture = async () => (await snapshot(page))?.data.plots['plot-2']!.moisture ?? 0
    await expect.poll(moisture, { intervals: [40] }).toBeGreaterThan(30)
    const stop = (await page.locator('.stop-tool').boundingBox())!
    expect(stop.y + stop.height).toBeLessThan((await page.locator('.stick').boundingBox())!.y)
    await page.screenshot({ path: 'test-results/controls/water.png' })
    await expect.poll(moisture, { intervals: [40] }).toBeGreaterThan(70)
    const beforeStop = await moisture()
    expect(beforeStop).toBeLessThan(81)
    await tap('Dừng thao tác')
    await expect(page.locator('.stop-tool')).toHaveCount(0)
    await page.waitForTimeout(1250)
    expect(await moisture()).toBeLessThan(81)
    expect(await moisture()).toBeLessThanOrEqual(beforeStop)
    expect(errors).toEqual([])
  })

  test('run, stick, swipe, independent capture loss, swap, jump and rotate', async ({ page }) => {
    await trackScene(page)
    const errors = await openAtPorch(page)
    const button = (name: string) => page.getByRole('button', { name, exact: true })
    await button('Tạm dừng').tap()
    await settingsGroup(page, 'Điều khiển')
    await button('Cần đi').tap()
    await button('Hành trình').tap()
    await page.getByRole('slider', { name: /Độ nhạy vuốt/ }).press('End')
    await page.keyboard.press('Escape')
    await button('Tiếp tục').tap()
    const point = async (selector: string, id: number, dy = 0) => {
      const b = (await page.locator(selector).boundingBox())!
      return { id, x: Math.round(b.x + b.width/2), y: Math.round(b.y+b.height/2) + dy }
    }
    const stick = await point('.stick',1,-28), run = await point('.run',2)
    expect(stick.x).toBeGreaterThan(run.x)
    const cdp = await page.context().newCDPSession(page)
    const look = { id: 3, x: 330, y: 155 }
    const points = [stick, run, look]
    const send = (type: 'touchStart'|'touchMove'|'touchCancel') => cdp.send('Input.dispatchTouchEvent',
      { type, touchPoints: type === 'touchCancel' ? [] : points })
    await page.evaluate(() => document.querySelector('.run')!.addEventListener('gotpointercapture',
      e => { Object.assign(window, { runId: (e as PointerEvent).pointerId }) }))
    await send('touchStart')
    look.x += 40
    run.x += 4
    await send('touchMove')
    await expect(button('Chạy')).toHaveAttribute('aria-pressed','true')
    await expect.poll(async () => (await eye(page)).yaw).toBeCloseTo(-.24, 4)
    await expect.poll(async () => (await eye(page)).z).toBeLessThan(-1)
    const place = (await page.locator('.place').boundingBox())!
    const nav = (await page.locator('nav').boundingBox())!
    expect(place.x + place.width).toBeLessThan(nav.x)
    expect(place.x).toBeGreaterThan((await page.locator('header').boundingBox())!.width + 22)
    await page.screenshot({ path: 'test-results/controls/run.png' })
    const p = await eye(page)
    await page.evaluate(() => {
      const { runId } = window as Window & { runId?: number }
      if (runId === undefined) throw Error('Run button did not capture its pointer')
      document.querySelector('.run')!.releasePointerCapture(runId)
    })
    run.x -= 4
    look.x += 20
    await send('touchMove')
    await expect(button('Chạy')).toHaveAttribute('aria-pressed','false')
    await expect.poll(async () => (await eye(page)).yaw).toBeCloseTo(-.36, 4)
    await expect.poll(async () => (await eye(page)).z).toBeLessThan(p.z-.25)
    points.push(await point('[aria-label="Nhảy"]',4))
    await send('touchStart')
    await expect.poll(async () => (await eye(page)).y, { intervals: [16] }).toBeGreaterThan(2.28)
    await page.setViewportSize({ width: 390, height: 844 })
    await send('touchCancel')
    await page.waitForTimeout(900)
    const rest = await eye(page)
    await page.waitForTimeout(300)
    expect(await eye(page)).toEqual(rest)
    await expect(page.locator('.phone-overlay:modal')).toBeFocused()
    await page.screenshot({ path: 'test-results/controls/portrait.png' })
    await page.setViewportSize({width:844,height:390})
    await expect(page.locator('.phone-overlay')).toHaveCount(0)
    await page.mouse.move(182,350)
    await page.mouse.down()
    await page.mouse.move(222,350)
    await page.mouse.up()
    await expect.poll(async () => (await eye(page)).yaw).toBeCloseTo(rest.yaw-.12, 4)
    await utilities(page)
    await button('Đặt lại góc nhìn').tap()
    await expect.poll(async () => (await eye(page)).z).toBeCloseTo(0, 4)
    const swipe = { id: 6, x: 185, y: 355 }
    points.splice(0, points.length, await point('.stick',5,-30), swipe, await point('.run',7),
      await point('[aria-label="Nhảy"]',8), await point('.action',9))
    await send('touchStart')
    swipe.x += 20
    await send('touchMove')
    await expect.poll(async () => (await eye(page)).y, { intervals: [16] }).toBeGreaterThan(2.28)
    await expect(button('Chạy')).toHaveAttribute('aria-pressed','true')
    await expect(page.locator('.feedback')).toContainText('Hướng tâm')
    await expect.poll(async () => (await eye(page)).z).toBeLessThan(-.4)
    expect((await eye(page)).yaw).toBeCloseTo(-.12, 4)
    await send('touchCancel')
    await expect(button('Chạy')).toHaveAttribute('aria-pressed','false')
    await cdp.detach()
    expect(errors).toEqual([])
  })
})

const locked = (page: Page) => page.evaluate(() =>
  !!document.pointerLockElement && document.pointerLockElement === document.querySelector('.scene'))

async function mouseLook(page: Page, dock = false) {
  await trackScene(page)
  // Use the supported instant wake setting. Budget startup separately from
  // the individual input assertions, as in the P08 and UI-04 journeys.
  test.setTimeout(180_000)
  await page.setViewportSize({width:856,height:532})
  await page.addInitScript(key => localStorage.setItem(key,JSON.stringify({
    schemaVersion:1, savedAt:1, revision:1, data:{sensitivity:1,wake:false}
  })), storage.settings)
  const errors = await boot(page, undefined, 'V2', true)
  await settingsGroup(page, 'Điều khiển')
  const mode = page.getByLabel('Góc nhìn bằng chuột')
  await expect(mode).toHaveValue('drag')
  await mode.selectOption('free')
  await page.keyboard.press('Escape')
  if (dock) await page.setViewportSize({width:740,height:416})
  // Observe H17 and the first rendered P07 matrix in the page. On software
  // each additional locator round-trip can cost several rendered frames.
  await page.evaluate(() => new Promise<void>((resolve,reject) => {
    const observer = new MutationObserver(() => {
      const reset = document.querySelector<HTMLButtonElement>('[aria-label="Đặt lại góc nhìn"]')
      if (!reset) return
      observer.disconnect()
      if (document.pointerLockElement || performance.getEntriesByName('H17:complete').length !== 1)
        return reject(Error('Unexpected lock or incomplete wake'))
      reset.click()
      requestAnimationFrame(function check() {
        const matrix = (window as Window & {view?:number[]}).view
        if (matrix) {
          const pos = new DOMMatrix(matrix).inverse()
          if (Math.abs(pos.m41)+Math.abs(pos.m43)+Math.abs(pos.m31)<.001) return resolve()
        }
        requestAnimationFrame(check)
      })
    })
    observer.observe(document.body,{childList:true,subtree:true})
    document.querySelector<HTMLButtonElement>('.landing .primary')!.click()
  }))
  await expect(page.locator('.look-hint')).toHaveAttribute('data-state','unlocked')
  expect(await locked(page)).toBe(false)
  return errors
}

test('UI-01A desktop movement P13 native lock, P03 and Escape', {tag:'@cloud'}, async ({page}) => {
  const errors = await mouseLook(page)
  const hint = page.locator('.look-hint')
  const feedback = page.locator('.feedback')
  await page.mouse.click(410,320)
  await expect.poll(() => locked(page)).toBe(true)
  await expect(hint).toHaveAttribute('data-state','locked')
  await page.mouse.move(490,320)
  await expect.poll(async () => (await eye(page)).yaw).toBeCloseTo(-.24, 4)
  await expect(feedback).not.toContainText('Hướng tâm')
  await page.mouse.down()
  await page.mouse.up()
  await expect(feedback).toContainText('Hướng tâm')
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await page.keyboard.down('a')
  await page.mouse.move(570,320)
  await expect.poll(async () => (await eye(page)).z).toBeLessThan(-.05)
  await page.keyboard.up('a')
  await page.keyboard.down('d')
  await page.mouse.move(510,320)
  await expect.poll(async () => (await eye(page)).yaw).toBeCloseTo(-.30, 4)
  await page.keyboard.press('Escape')
  await expect.poll(() => locked(page)).toBe(false)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('.place')).not.toContainText('Chạy')
  for (const key of ['w','d','Shift']) await page.keyboard.up(key)
  expect(errors).toEqual([])
})

test('UI-01A desktop movement fullscreen, P13 re-entry, inventory and Drag', {tag:'@cloud'}, async ({page}) => {
  const errors = await mouseLook(page)
  const hint = page.locator('.look-hint')
  await page.getByRole('button',{name:'Toàn màn hình',exact:true}).click()
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true)
  await page.mouse.click(510,320)
  await expect.poll(() => locked(page)).toBe(true)
  await page.mouse.move(610,320)
  await expect.poll(async () => (await eye(page)).yaw).toBeCloseTo(-.30,4)
  await page.keyboard.press('Escape')
  await expect.poll(() => locked(page)).toBe(false)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  if (await page.evaluate(() => !!document.fullscreenElement)) await page.evaluate(() => document.exitFullscreen())
  await page.mouse.click(510,320)
  await expect.poll(() => locked(page)).toBe(true)
  await page.mouse.down()
  await page.keyboard.press('i')
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect.poll(() => locked(page)).toBe(false)
  await page.mouse.up()
  await page.keyboard.press('Escape')
  await expect(hint).toHaveAttribute('data-state','unlocked')
  await page.mouse.move(450,320)
  expect(await locked(page)).toBe(false)
  expect((await eye(page)).yaw).toBeCloseTo(-.30, 4)
  await page.keyboard.press('Escape')
  await settingsGroup(page, 'Điều khiển')
  await page.getByLabel('Góc nhìn bằng chuột').selectOption('drag')
  await page.keyboard.press('Escape')
  await page.getByRole('button', {name:'Tiếp tục', exact:true}).click()
  await page.mouse.move(410,320)
  await page.mouse.down()
  await page.mouse.move(490,320)
  await page.mouse.up()
  await expect.poll(async () => (await eye(page)).yaw).toBeCloseTo(-.54, 4)
  expect(await locked(page)).toBe(false)
  expect(errors).toEqual([])
})

test('UI-01A desktop movement P13 denial, retry, late permission, focus and touch', {tag:'@cloud'}, async ({page}) => {
  await page.addInitScript(() => {
    const state = Object.assign(window, { requests:0, exits:0, grant:()=>{} })
    let owner: Element | null = null
    Object.defineProperty(document,'pointerLockElement',{get:()=>owner})
    document.exitPointerLock = () => {
      state.exits++
      owner = null
      document.dispatchEvent(new Event('pointerlockchange'))
    }
    HTMLElement.prototype.requestPointerLock = function () {
      if (++state.requests === 1) return Promise.reject(Error('denied'))
      return new Promise<void>(resolve => {
        state.grant = () => {
          owner = document.querySelector('.scene')
          document.dispatchEvent(new Event('pointerlockchange'))
          resolve()
        }
        // Only the second request is deliberately delayed until the panel opens.
        if (state.requests > 2) state.grant()
      })
    }
  })
  const errors = await mouseLook(page)
  const hint = page.locator('.look-hint')
  const counts = () => page.evaluate(() => {
    const w = window as Window & { requests?:number, exits?:number }
    return [w.requests,w.exits]
  })
  const grant = () => page.evaluate(() => (window as Window & {grant?:()=>void}).grant!())
  await page.mouse.click(410,320)
  await expect(hint).toHaveAttribute('data-state','denied')
  await page.mouse.down()
  await page.mouse.move(450,320)
  await page.mouse.up()
  await expect.poll(async () => (await eye(page)).yaw).toBeCloseTo(-.12,4)
  expect(await counts()).toEqual([1,0])
  await hitButton(page,'Thử lại')
  await expect(hint).toHaveAttribute('data-state','requesting')
  await page.keyboard.press('i')
  await expect(page.getByRole('dialog')).toBeVisible()
  await grant()
  expect(await counts()).toEqual([2,1])
  await page.keyboard.press('Escape')
  await expect(hint).toHaveAttribute('data-state','unlocked')
  const scene = page.locator('.scene')
  await scene.dispatchEvent('pointerdown',{pointerType:'mouse',button:0})
  expect(await counts()).toEqual([2,1])
  for (const reason of ['touch','browser','blur']) {
    await page.mouse.click(410,320)
    await expect(hint).toHaveAttribute('data-state','locked')
    await page.mouse.down()
    if (reason === 'touch') {
      const cdp = await page.context().newCDPSession(page)
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x:500,y:250}]})
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await cdp.detach()
    } else if (reason === 'browser') await page.evaluate(() => document.exitPointerLock())
    else await page.evaluate(() => window.dispatchEvent(new Event('blur')))
    await page.mouse.up()
    if (reason === 'blur') {
      await expect(page.getByRole('button',{name:'Tiếp tục',exact:true})).toBeFocused()
      await page.evaluate(() => window.dispatchEvent(new Event('focus')))
      expect(await counts()).toEqual([5,4])
      await hitButton(page,'Tiếp tục')
    }
    // Read all three postconditions on the same browser turn.
    await expect.poll(() => page.evaluate(() => ({
      unlocked: !document.pointerLockElement,
      hint: document.querySelector<HTMLElement>('.look-hint')?.dataset.state,
      acted: document.querySelector('.feedback')?.textContent?.includes('Hướng tâm'),
    }))).toEqual({unlocked:true,hint:'unlocked',acted:false})
  }
  expect(await counts()).toEqual([5,4])
  await page.mouse.click(410,320)
  await expect(hint).toHaveAttribute('data-state','locked')
  expect(await counts()).toEqual([6,4])
  expect(errors).toEqual([])
})

// Keep profiling off the shared worker pool. These observations only describe
// event delivery to a changed, non-mirror WebGL view in this browser.
test('UI-01A desktop movement input to view and inventory', {tag:'@performance'}, async ({page}) => {
  await mouseLook(page)
  for (const free of [true,false]) {
    if (!free) {
      await page.keyboard.press('Escape')
      await settingsGroup(page, 'Điều khiển')
      await page.getByLabel('Góc nhìn bằng chuột').selectOption('drag')
      await page.keyboard.press('Escape')
      await page.getByRole('button',{name:'Tiếp tục',exact:true}).click()
    }
    await page.mouse.move(420,300)
    if (free) await page.mouse.click(420,300)
    else await page.mouse.down()
    await expect.poll(() => locked(page)).toBe(free)
    await page.evaluate(() => {
      const w = window as Window & {view?:number[]}
      let matrix = w.view!, lastFrame = 0, start = 0
      const samples = Object.assign(window,{latencies:[] as number[],frameTimes:[] as number[],panels:[] as number[]})
      const controller = new AbortController()
      const {signal} = controller
      document.addEventListener('pointermove',() => { start = performance.now() },{capture:true,signal})
      Object.defineProperty(w,'view',{configurable:true,get:()=>matrix,set(value:number[]) {
        if (start && matrix[0] !== value[0]) {
          samples.latencies.push(performance.now()-start)
          start = 0
        }
        matrix = value
      }})
      function frame(now:number) {
        if (signal.aborted) return
        if (lastFrame) samples.frameTimes.push(now-lastFrame)
        lastFrame = now
        requestAnimationFrame(frame)
      }
      requestAnimationFrame(frame)
      window.addEventListener('keydown',e=>{
        if (e.code !== 'KeyI') return
        const t = performance.now()
        const observer = new MutationObserver(()=>{
          if (document.querySelector('dialog[open]')) {
            observer.disconnect()
            samples.panels.push(performance.now()-t)
            controller.abort()
            Object.defineProperty(w,'view',{configurable:true,value:matrix,writable:true})
          }
        })
        observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
      },{capture:true,signal})
    })
    for (let n=1;n<=30;n++) {
      await page.mouse.move(420+n*4,300)
      await page.waitForFunction(count => (window as Window & {latencies?:number[]}).latencies?.length === count,n)
    }
    if (!free) await page.mouse.up()
    await expect.poll(async () => (await eye(page)).yaw).toBeCloseTo(free ? -.36 : -.72,4)
    await page.keyboard.press('i')
    await expect(page.getByRole('dialog')).toBeVisible()
    const results = await page.evaluate(() => {
      const {latencies,frameTimes,panels} = window as Window & {latencies?:number[],frameTimes?:number[],panels?:number[]}
      return {latencies,frameTimes,panels}
    })
    expect(results.panels).toHaveLength(1)
    console.log(JSON.stringify({free,...results}))
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)
  }
})

test('UI-01A desktop movement P13 fishing activation, interrupted charge and deliberate cast', async ({page}) => {
  const errors = await mouseLook(page,true)
  // Travel to the dock using live input and the rendered eye. P08 separately
  // measures the original walk deadline, including H17 on the default preset.
  await page.keyboard.down('Shift')
  await page.keyboard.down('w')
  await page.waitForFunction(() => new DOMMatrix((window as Window & { view?:number[] }).view).inverse().m43 < -17.5)
  await page.keyboard.up('w')
  await page.keyboard.up('Shift')
  const line = page.locator('.line-hud')
  await page.keyboard.press('6')
  await expect(line).toHaveAttribute('data-phase','Idle')
  await page.mouse.click(368,210)
  await expect.poll(() => locked(page)).toBe(true)
  await expect(line).toHaveAttribute('data-phase','Idle')
  await page.mouse.down()
  await expect(line).toHaveAttribute('data-phase','Charging')
  await page.keyboard.press('Escape')
  await page.mouse.up()
  await expect.poll(() => locked(page)).toBe(false)
  await expect(line).toHaveAttribute('data-phase','Idle')
  await page.mouse.click(368,210)
  await expect.poll(() => locked(page)).toBe(true)
  await expect(line).toHaveAttribute('data-phase','Idle')
  await page.mouse.down()
  await expect(line).toHaveAttribute('data-phase','Charging')
  await page.mouse.up()
  await expect(line).toHaveAttribute('data-phase','Casting')
  await page.mouse.click(368,210,{button:'right'})
  await expect(line).toHaveAttribute('data-phase','Idle')
  expect(errors).toEqual([])
})

test('UI-02 desktop movement P13 compact mouse tutorial and idle strip', {tag:'@cloud'}, async ({page},info) => {
  const errors = await mouseLook(page, true)
  await page.mouse.click(220,185)
  await expect.poll(() => locked(page)).toBe(true)
  await page.keyboard.press('F1')
  await expect(page.locator('.tour')).toContainText('Nhấp vào cảnh')
  await expect(page.locator('.tour')).toContainText('W A S D')
  if (process.env.FARM_REVIEW) await page.screenshot({path:info.outputPath('guide.png')})
  await page.keyboard.press('F1')
  await page.keyboard.press('3')
  const strip = page.locator('.supplies')
  await expect(strip.locator('button')).toHaveCount(9)
  await expect(strip).toHaveAttribute('data-idle','')
  const width = await strip.evaluate(el=>el.getBoundingClientRect().width)
  expect(width).toBeLessThan(90)
  if (process.env.FARM_REVIEW) await page.screenshot({path:info.outputPath('idle.png')})
  await page.mouse.wheel(0,100)
  await expect(strip.locator('[aria-pressed=true]')).toContainText('Cà rốt')
  await page.keyboard.press('2')
  await expect(strip).toHaveCount(0)
  expect(await locked(page)).toBe(true)
  expect(errors).toEqual([])
})

test('UI-02 desktop movement P13 plot wheel and seed strip under native lock', async ({page}) => {
  test.setTimeout(390_000)
  const farm = createFarm()
  farm.plots['plot-2']!.tilled = true
  await trackScene(page)
  await page.setViewportSize({width:960,height:540})
  await page.addInitScript(key => localStorage.setItem(key,JSON.stringify({
    schemaVersion:1, savedAt:1, revision:1, data:{sensitivity:1,wake:false}
  })), storage.settings)
  const errors = await boot(page, farm, 'V2', true)
  await settingsGroup(page,'Điều khiển')
  await page.getByLabel('Góc nhìn bằng chuột').selectOption('free')
  await page.keyboard.press('Escape')
  await page.setViewportSize({width:320,height:180})
  await page.evaluate(() => document.querySelector<HTMLButtonElement>('.landing .primary')!.click())
  // Navigate by the actual view matrix. This is an input test, with no
  // walk-time assertion. PB-02 and P08 measure movement separately.
  await page.evaluate(async () => {
    const frame = () => new Promise(requestAnimationFrame)
    const key = (code:string, down:boolean) => window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
    const view = () => new DOMMatrix((window as Window & { view?: number[] }).view).inverse()
    while (!document.querySelector('footer')) await frame()
    document.querySelector<HTMLButtonElement>('[aria-label="Đặt lại góc nhìn"]')!.click()
    while (Math.abs(view().m41)+Math.abs(view().m43) > .001) await frame()
    key('ShiftLeft',true)
    for (const [code,done] of [
      ['KeyW', () => view().m43 < -4.1],
      ['KeyD', () => view().m41 > 10.36],
      ['KeyS', () => view().m43 > -4.16],
    ] as const) {
      key(code,true)
      while (!done()) await frame()
      key(code,false)
      let last = ''
      for (;;) {
        await frame()
        const v = view()
        const now = v.m41 + ':' + v.m43
        if (last === now) break
        last = now
      }
    }
    key('ShiftLeft',false)
  })
  await page.setViewportSize({width:960,height:540})
  const pos = await eye(page)
  console.log('garden',pos)
  await page.mouse.click(pos.x>11.09?890:70,175)
  await expect.poll(()=>locked(page)).toBe(true)
  const yaw = Math.atan2(pos.x-11.09,pos.z+2)
  const pitch = Math.atan2(.61-pos.y,Math.hypot(pos.x-11.09,pos.z+2))
  await page.mouse.move((pos.x>11.09?890:70)-Math.round(yaw/.003),175-Math.round((.105+pitch)/.003))
  console.log('aim',await eye(page))
  // CDP takes absolute screen coordinates even while native lock is in
  // effect. Keep wheel events inside the canvas after the 180° turn.
  const cdp = await page.context().newCDPSession(page)
  const wheel = (deltaY:number) => cdp.send('Input.dispatchMouseEvent',
    {type:'mouseWheel',x:480,y:270,deltaX:0,deltaY})
  const menu = page.locator('.context-actions')
  const active = menu.locator('[aria-selected=true]')
  await expect(active).toContainText('Chọn hạt')
  await wheel(100)
  await expect(active).toContainText('Tưới nước')
  if (process.env.FARM_REVIEW) await page.screenshot({path:test.info().outputPath('plot.png')})
  await wheel(-100)
  await expect(active).toContainText('Chọn hạt')
  await page.keyboard.press('e')
  const selected = page.locator('.supplies [aria-pressed=true]')
  await expect(selected).toContainText('Xà lách')
  await expect(menu).toHaveCount(0)
  await wheel(100)
  await Promise.all([
    expect(selected).toContainText('Cà rốt'),
    process.env.FARM_REVIEW && page.screenshot({path:test.info().outputPath('seed.png')}),
  ])
  expect(await locked(page)).toBe(true)
  await page.keyboard.press('3')
  await expect(selected).toContainText('Cà chua')
  await wheel(-100)
  await expect(selected).toContainText('Cà rốt')
  expect((await snapshot(page))!.data.inventory).toEqual(farm.inventory)
  await page.mouse.down()
  await page.mouse.up()
  // Switch back immediately, including while the inventory commit is in
  // flight. A hand action becomes available only on the committed plot.
  await page.keyboard.press('1')
  await expect(page.locator('.supplies')).toHaveCount(0)
  // Read through a separate IndexedDB connection before checking the
  // committed HUD. While the writer is pending the choices must stay hidden.
  const pending = await page.evaluate(() => ({
    saving: document.querySelector('.feedback')?.textContent?.includes('Đang lưu túi đồ'),
    menu: !!document.querySelector('.context-actions'),
  }))
  if (pending.saving) expect(pending.menu).toBe(false)
  const stored = (await snapshot(page))!.data
  expect(stored.plots['plot-2']!.cropId).toBe('carrot')
  expect(stored.inventory['seed-carrot']).toBe(farm.inventory['seed-carrot']!-1)
  await expect(active).toContainText('Tưới nước')
  await expect(page.locator('.inspector')).toContainText('Cà rốt · Đã gieo')
  await page.mouse.down()
  await page.mouse.up()
  await expect(page.locator('footer button[aria-pressed=true]')).toHaveAccessibleName('Bình tưới')
  await page.keyboard.press('3')
  await expect(selected).toContainText('Cà rốt')
  expect(await locked(page)).toBe(true)
  await cdp.detach()
  await page.keyboard.press('i')
  await expect(page.locator('.inventory')).toBeVisible()
  expect(await locked(page)).toBe(false)
  await page.keyboard.press('Escape')
  expect(await locked(page)).toBe(false)
  expect(errors).toEqual([])
})

for (const touch of [false,true]) test.describe(touch?'touch':'desktop',()=>{
  test.use({viewport: touch ? {width:667,height:375} : {width:800,height:530}, hasTouch:touch, isMobile:touch})
  test('UI-02 U01 U04 U08 H17 and H08 with system reduction overridden',async({page},info)=>{
    test.setTimeout(390_000)
    await trackScene(page)
    await traceOpening(page)
    await page.emulateMedia({reducedMotion:'reduce'})
    const errors = await boot(page,touch ? undefined : createFarm(),'V2',true)
    const btn = (name:string) => page.getByRole('button',{name,exact:true})
    // As in the V3.3 journeys, hit the exposed centre with real input.
    // This avoids waiting for several identical frames in the live 3D view.
    const press = (name:string) => hitButton(page,name,touch)
    const shot = (name:string) => process.env.FARM_REVIEW && page.screenshot({path:info.outputPath(name+'.png')})
    await shot('home')
    await settingsGroup(page,'Chuyển động')
    await page.getByLabel('Giảm chuyển động toàn cục').selectOption('off')
    await press('Giảm rung camera')
    await expect(btn('Giảm rung camera')).toHaveAttribute('aria-pressed','true')
    await page.evaluate(() => Promise.all(document.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished)))
    await shot('motion')
    await press('Quay lại')
    await press(touch?'Chơi mới':'Tiếp tục')
    // Keep the target viewport for the opening and all UI checks. The
    // intermediate walk measures position only, independent of frame rate.
    const viewport = page.viewportSize()!
    await page.locator('footer').waitFor()
    await page.setViewportSize({width:384,height:216})
    const trace = await page.evaluate(async () => {
      const frame = () => new Promise(requestAnimationFrame)
      const marks = ['farm:enter','farm:frame','H17:start','H17:complete'].map(n=>performance.getEntriesByName(n)[0]!.startTime)
      const key = (code:string, down:boolean) => window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
      const eye = () => new DOMMatrix((window as Window & {view?:number[]}).view).inverse()
      const moved = performance.now()
      key('ShiftLeft',true)
      key('KeyW',true)
      while(eye().m43>5.8) await frame()
      key('ShiftLeft',false)
      while(eye().m43>4.02) await frame()
      key('KeyW',false)
      for (let n=0; n<4; n++) await frame()
      return {marks,moved,x:eye().m41,z:eye().m43}
    })
    console.log('opening',JSON.stringify(trace))
    expect(trace.marks[3]!-trace.marks[2]!).toBeGreaterThanOrEqual(4800)
    // Turn parallel to the front wall, then approach H08 and light it.
    const rotate = async (dx:number,dy:number) => {
      const x=144, y=82
      if (touch) {
        const cdp = await page.context().newCDPSession(page)
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
        await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx,y:y+dy}]})
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
        await cdp.detach()
      } else {
        await page.mouse.move(x,y)
        await page.mouse.down()
        await page.mouse.move(x+dx,y+dy)
        await page.mouse.up()
      }
    }
    for (let i=0;i<3;i++) await rotate(204,32)
    const pos = await page.evaluate(async()=>{
      const frame = () => new Promise(requestAnimationFrame)
      const eye = () => new DOMMatrix((window as Window & {view?:number[]}).view).inverse()
      const key = (down:boolean) => window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code:'KeyW'}))
      await frame()
      key(true)
      while(eye().m41<1.98) await frame()
      key(false)
      for(let n=0;n<5;n++) await frame()
      return [eye().m41,eye().m43]
    })
    await page.setViewportSize(viewport)
    console.log('hearth',pos)
    await expect(page.locator('.feedback')).toContainText('Nhóm lửa')
    if(touch) await press('Tương tác')
    else await page.keyboard.press('e')
    await expect(page.locator('.feedback')).toContainText('Tắt · Lò')
    await page.evaluate(async()=>{for(let i=0;i<6;i++) await new Promise(requestAnimationFrame)})
    await press('Tạm dừng')
    await settingsGroup(page,'Chuyển động')
    await btn('Lửa và khói').scrollIntoViewIfNeeded()
    await press('Lửa và khói')
    await expect(btn('Giảm rung camera')).toHaveAttribute('aria-pressed','true')
    await btn('Giảm rung camera').scrollIntoViewIfNeeded()
    await press('Giảm rung camera')
    await expect(btn('Lửa và khói')).toHaveAttribute('aria-pressed','false')
    await expect(btn('Giảm rung camera')).toHaveAttribute('aria-pressed','false')
    await press('Quay lại')
    await press('Hướng dẫn')
    await expect(page.locator('.tour')).toContainText('1/6')
    await shot('guide')
    await press('Bỏ qua')
    await expect(page.locator('.tour')).toHaveCount(0)
    expect(await page.evaluate(()=>['H17:start','H17:complete'].map(n=>performance.getEntriesByName(n).length))).toEqual([1,1])
    expect(errors).toEqual([])
  })
})

test.describe('UI-04 mobile', () => {
  test.use({ viewport: { width:667, height:375 }, isMobile:true, hasTouch:true })

  async function start(page: Page) {
    await trackScene(page)
    await page.addInitScript(key => {
      if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
        schemaVersion:1, savedAt:1, revision:1, data:{sensitivity:1,wake:false}
      }))
    }, storage.settings)
    const errors = await boot(page, createFarm(), 'V2', true)
    await enterFarm(page)
    await porch(page)
    return errors
  }

  test.describe('11.7C phone canvas', () => {
    test.use({viewport:{width:844,height:844}})
    test('holds the landscape buffer and cancels a captured drag through rotation', async ({page},info) => {
      test.setTimeout(120000)
      await page.setViewportSize({width:720,height:400})
      const errors=await start(page)
      const cdp=await page.context().newCDPSession(page)
      const canvas=await page.locator('canvas').elementHandle()
      const size=()=>canvas.evaluate(el=>[(el as HTMLCanvasElement).width,(el as HTMLCanvasElement).height])
      const buffer=await size()
      expect(buffer).toEqual([720,400])
      const touch=(type:'touchStart'|'touchMove'|'touchEnd',x=0) =>
        cdp.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y:145}]})
      await touch('touchStart',280)
      await touch('touchMove',330)
      await expect.poll(async()=>(await eye(page)).yaw).toBeCloseTo(-.15,4)
      const before=await eye(page)
      await page.screenshot({path:info.outputPath('porch-before.png')})
      await page.setViewportSize({width:390,height:844})
      await expect(page.locator('.phone-overlay:modal')).toBeFocused()
      await touch('touchMove',185)
      await touch('touchEnd')
      await page.keyboard.press('6')
      await page.keyboard.press('Escape')
      if (process.env.FARM_REVIEW) await page.waitForTimeout(2000)
      await page.screenshot({path:info.outputPath('porch-portrait.png')})
      expect(await size()).toEqual(buffer)
      expect(await eye(page)).toEqual(before)
      await page.setViewportSize({width:720,height:400})
      await expect(page.locator('.phone-overlay')).toHaveCount(0)
      await expect(page.locator('footer button').first()).toHaveAttribute('aria-pressed','true')
      await page.screenshot({path:info.outputPath('porch-after.png')})
      expect(await size()).toEqual(buffer)
      expect(await eye(page)).toEqual(before)
      await touch('touchStart',330)
      await touch('touchMove',280)
      await touch('touchEnd')
      await expect.poll(async()=>(await eye(page)).yaw).toBeCloseTo(0,4)
      await cdp.detach()
      expect(errors).toEqual([])
    })
  })

  async function fingers(page: Page) {
    const cdp = await page.context().newCDPSession(page)
    const points = await page.evaluate(() => ['.stick','.scene','.action'].map((selector,index) => {
      const b = document.querySelector(selector)!.getBoundingClientRect()
      return {id:index+1, x:Math.round(b.x+b.width/2), y:Math.round(b.y+b.height/2)-(index===0 ? 25 : 0)}
    }))
    return {
      points,
      send: (type:'touchStart'|'touchMove'|'touchCancel') =>
        cdp.send('Input.dispatchTouchEvent', {type, touchPoints:type==='touchCancel' ? [] : points}),
    }
  }

  test('P03 three finger event to camera and next paint opportunity', {tag:'@performance'}, async ({page}) => {
    test.setTimeout(420_000)
    const errors = await start(page)
    const {points, send} = await fingers(page)
    await page.evaluate(() => {
      // trackScene only publishes viewMatrix for the main framebuffer. Wait for
      // yaw, not translation from the stick. Next rAF bounds a paint opportunity.
      const w = Object.assign(window, { samples:[] as number[][] }) as unknown as Window & {
        view:number[]; samples:number[][]
      }
      let view = w.view
      let pending: number[] | undefined
      window.addEventListener('pointermove', e => {
        if (e.pointerType==='touch' && !pending) pending = [e.timeStamp, performance.now()-e.timeStamp]
      },true)
      Object.defineProperty(w,'view',{ configurable:true, get:()=>view, set:(next:number[])=>{
        const turned = Math.abs(next[2]!-view[2]!)>.01
        view=next
        if (!pending || !turned) return
        const [stamp, delivery]=pending
        const camera=performance.now()-stamp!
        pending=undefined
        requestAnimationFrame(()=>w.samples.push([delivery!,camera,performance.now()-stamp!]))
      }})
    })
    await send('touchStart')
    for (let n=0;n<30;n++) {
      points[1]!.x += n%2 ? -32 : 32
      await send('touchMove')
      await page.waitForFunction(index=>(window as Window & {samples?:number[][]}).samples?.length===index,n+1)
    }
    await send('touchCancel')
    const samples = await page.evaluate(()=>(window as Window & {samples?:number[][]}).samples)
    console.log('three-finger ms',JSON.stringify(samples))
    expect(samples).toHaveLength(30)
    expect(errors).toEqual([])
  })

  test('U06 portrait layout, hand, size, reach, reload and local reset', {tag:'@cloud'}, async ({page},info) => {
    await page.setViewportSize({width:390,height:844})
    const errors=await boot(page,undefined,'V2',true)
    const button=(name:string)=>page.getByRole('button',{name,exact:true})
    const open=async()=>{
      await button('Cài đặt').tap()
      await settingsGroup(page,'Điều khiển')
    }
    await expect(page.locator('.phone-overlay:modal')).toBeFocused()
    await page.screenshot({path:info.outputPath('portrait.png')})
    await page.setViewportSize({width:667,height:375})
    await open()
    await page.screenshot({path:info.outputPath('settings.png')})
    await button('Cần đi').tap()
    await button('Chạy').tap()
    await button('Bố cục cảm ứng').tap()
    const size=page.getByLabel('Cỡ nút thao tác',{exact:true})
    await expect(size).toBeVisible()
    await size.selectOption({label:'Lớn'})
    await page.getByLabel('Cỡ cần đi',{exact:true}).selectOption({label:'Lớn'})
    await page.getByLabel('Vị trí cần đi',{exact:true}).selectOption({label:'Cao hơn'})
    await page.getByLabel('Vị trí nút thao tác',{exact:true}).selectOption({label:'Vào trong'})
    await page.reload()
    await open()
    await button('Bố cục cảm ứng').tap()
    await expect(size).toHaveValue('1')
    await expect(page.locator('.touch-editor').evaluate(el=>[el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])).resolves.toEqual([0,0])
    await page.screenshot({path:info.outputPath('layout.png')})
    await expect(button('Cần đi')).toContainText('Bên phải')
    await button('Đặt lại bố cục').tap()
    await expect(size).toHaveValue('0')
    await expect(button('Cần đi')).toContainText('Bên trái')
    await button('Quay lại').tap()
    await expect(button('Chạy')).toContainText('Bật/tắt')
    await page.reload()
    await open()
    await expect(button('Chạy')).toContainText('Bật/tắt')
    await button('Bố cục cảm ứng').tap()
    await expect(size).toHaveValue('0')
    expect(errors).toEqual([])
  })

  test('P01 P03 P08 three contacts, capture loss, rotation and mouse handoff', {tag:'@cloud'}, async ({page}, info)=>{
    test.setTimeout(240_000)
    const errors=await start(page)
    const {points,send}=await fingers(page)
    await page.evaluate(()=>{
      document.addEventListener('pointerdown',e=>{
        if ((e.target as HTMLElement).closest('.action')) Object.assign(window,{actionId:e.pointerId})
      },true)
    })
    await send('touchStart')
    points[1]!.x+=40
    await send('touchMove')
    await expect.poll(async ()=>(await eye(page)).yaw).toBeCloseTo(-.12,4)
    await expect(page.locator('.feedback')).toContainText('Hướng tâm')
    await page.screenshot({path:info.outputPath('three.png')})
    const before=await eye(page)
    expect(before.z).toBeLessThan(0)
    await page.evaluate(()=>{
      const id=(window as Window & {actionId?:number}).actionId!
      const action=document.querySelector('.action')!
      if (!action.hasPointerCapture(id)) throw Error('missing hold capture')
      action.releasePointerCapture(id)
    })
    points[1]!.x+=20
    points[2]!.x+=5
    await send('touchMove')
    await expect.poll(async ()=>(await eye(page)).yaw).toBeCloseTo(-.18,4)
    expect((await eye(page)).z).toBeLessThan(before.z)
    await page.setViewportSize({width:390,height:844})
    await expect(page.locator('.stick div')).toHaveCSS('transform','none')
    const rest=await eye(page)
    points[1]!.x-=45
    await send('touchMove')
    await send('touchCancel')
    expect(await eye(page)).toEqual(rest)
    await expect(page.locator('.phone-overlay:modal')).toBeFocused()
    await page.setViewportSize({width:844,height:390})
    await expect(page.locator('.phone-overlay')).toHaveCount(0)
    await page.mouse.move(175,360)
    await page.mouse.down()
    await page.mouse.move(205,360)
    await page.mouse.up()
    await expect.poll(async ()=>(await eye(page)).yaw).toBeCloseTo(rest.yaw-.09,4)
    await hitButton(page,'Tạm dừng',true)
    await hitButton(page,'Cài đặt',true)
    await settingsGroup(page,'Điều khiển')
    await expect(page.locator('.group-3')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('U03 U04 stable thumb lanes, safe areas, scroll and numeric keyboard', {tag:'@cloud'}, async ({page}, info)=>{
    test.setTimeout(300_000)
    const errors=await start(page)
    const tap=(name:string)=>hitButton(page,name,true)
    const thumbs=()=>page.locator('.stick,.actions').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().toJSON()))
    await page.setViewportSize({width:844,height:390})
    await expect(page.locator('main')).toHaveCSS('height','390px')
    const resting=await thumbs()
    await tap('Túi hạt')
    await expect(page.locator('.supplies button')).toHaveCount(9)
    expect(await thumbs()).toEqual(resting)
    await page.screenshot({path:info.outputPath('seed-landscape.png')})
    await tap('Tạm dừng')
    await tap('Cài đặt')
    await settingsGroup(page,'Điều khiển')
    await tap('Cần đi')
    await tap('Bố cục cảm ứng')
    for (const part of ['cần đi','nút thao tác']) {
      await page.getByLabel('Cỡ '+part,{exact:true}).selectOption('1')
      await page.getByLabel('Vị trí '+part,{exact:true}).selectOption('inset')
    }
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await tap('Tiếp tục')
    await expect(page.locator('main.swapped')).toBeVisible()
    for (const [width,height,side,top,bottom] of [
      [768,1024,0,47,34],[600,960,0,0,0],[568,320,54,8,34],[667,375,44,0,21],
      [844,390,47,0,21],[1024,768,0,0,0],[667,375,0,0,0]
    ] as const) {
      await page.setViewportSize({width,height})
      await expect(page.locator('main')).toHaveCSS('height',height+'px')
      const issues=await page.evaluate(({side,top,bottom})=>{
        const style=document.documentElement.style
        for (const [key,value] of Object.entries({sl:side,sr:side,st:top,sb:bottom}))
          style.setProperty('--'+key,value+'px')
        const nodes=[...document.querySelectorAll('.stick,.actions button,footer button,nav button,.supplies')]
        const issues:string[]=[]
        const boxes=nodes.map(el=>el.getBoundingClientRect())
        nodes.forEach((el,i)=>{
          const r=boxes[i]!
          if (!r.width) return
          const name=el.getAttribute('aria-label')
          if (r.width<44 || r.height<44 || r.left<side || r.top<top ||
              r.right>innerWidth-side+.5 || r.bottom>innerHeight-bottom+.5 ||
              !el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))
            issues.push(name+': '+JSON.stringify(r))
          for (let j=0;j<i;j++) {
            const b=boxes[j]!
            if (b.width && r.left<b.right && b.left<r.right && r.top<b.bottom && b.top<r.bottom)
              issues.push(name+' over '+nodes[j]!.getAttribute('aria-label'))
          }
        })
        return issues
      },{side,top,bottom})
      console.log(width,height,side,await thumbs())
      expect.soft(issues,width+'×'+height).toEqual([])
      if (width===667 && side) await page.screenshot({path:info.outputPath('insets.png')})
    }
    const strip=page.locator('.supplies')
    const row=(await strip.boundingBox())!
    const cdp=await page.context().newCDPSession(page)
    const point={x:row.x+row.width-24,y:row.y+22}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
    for (let i=0;i<3;i++) {
      point.x-=48
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[point]})
    }
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await expect.poll(()=>strip.evaluate(e=>e.scrollLeft)).toBeGreaterThan(0)
    await expect(strip.locator('button').first()).toHaveAttribute('aria-pressed','true')
    await tap('Mở túi đồ')
    await page.locator('.stock-grid button').first().tap()
    const field=page.getByRole('textbox',{name:'Số lượng'})
    await field.fill('2')
    const before=await snapshot(page)
    await page.setViewportSize({width:667,height:180})
    await expect(field).toBeInViewport({ratio:1})
    await expect(field).toBeFocused()
    await field.press('Enter')
    await expect(field).not.toBeFocused()
    await page.setViewportSize({width:667,height:375})
    expect(await snapshot(page)).toEqual(before)
    expect(errors).toEqual([])
  })
})

test('UI-04 desktop settings keep Mouse Look and keyboard focus across sizes', {tag:'@cloud'},async ({page},info)=>{
  const errors=await boot(page,undefined,'V2',true)
  await settingsGroup(page,'Điều khiển')
  const look=page.getByLabel('Góc nhìn bằng chuột',{exact:true})
  await look.selectOption('free')
  const reset=page.getByRole('button',{name:'Đặt lại bố cục'})
  for (const [width,height] of [[1920,1080],[1366,768],[1024,768]] as const) {
    await page.setViewportSize({width,height})
    const editor=page.getByRole('button',{name:'Bố cục cảm ứng',exact:true})
    await editor.click()
    await reset.click()
    await expect(reset).toBeInViewport({ratio:1})
    const pane=page.locator('.settings-body')
    expect(await pane.evaluate(el=>el.scrollWidth-el.clientWidth)).toBe(0)
    await page.keyboard.press('Escape')
    await expect(editor).toBeFocused()
    await expect(look).toHaveValue('free')
    if (width===1366) await page.screenshot({path:info.outputPath('desktop.png')})
    await page.keyboard.press('Tab')
    const keys=page.getByRole('button',{name:'Đổi phím',exact:true})
    await expect(keys).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('.bindings')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(keys).toBeFocused()
  }
  expect(errors).toEqual([])
})

test.describe('UI-04 landscape cards', () => {
  test.use({viewport:{width:667,height:375}, isMobile:true, hasTouch:true})

  async function start(page:Page, coop=false) {
    const farm=createFarm()
    // Rain keeps the hens in their own beds throughout the geometry checks.
    if (coop) farm.herd.animals.forEach((a,i)=>Object.assign(a,yard.beds[i]))
    // Identical crops across the row keep this about layout when braking
    // places the camera over the neighbouring bed.
    for (const id of ['plot-1','plot-2','plot-3'])
      Object.assign(farm.plots[id]!,{tilled:true,cropId:'strawberry',moisture:60,growthMinutes:5})
    await page.addInitScript(({key,controls})=>localStorage.setItem(key,JSON.stringify({
      schemaVersion:1,savedAt:1,revision:1,data:{sensitivity:1,wake:false,cameraStill:true,controls}
    })),{key:storage.settings,controls:{...defaultControls,leftHanded:true,
      layout:{...defaultControls.layout,actionSize:1,actionPosition:'high'}}})
    await trackScene(page)
    const errors=await boot(page,farm,coop?'V5':'V2',true)
    await enterFarm(page)
    await porch(page)
    await expect(page.locator('main.swapped[data-action-size="1"][data-action-position=high]')).toBeVisible()
    return errors
  }

  // Navigate normally. These tests need a stable target, not a timed walk.
  // Use a small drawing buffer in transit, then restore the requested viewport.
  async function travel(page:Page, route:[string,number][]) {
    await page.setViewportSize({width:320,height:180})
    await page.evaluate(async steps=>{
      const frame=()=>new Promise(requestAnimationFrame)
      const eye=()=>new DOMMatrix((window as Window & {view?:number[]}).view).inverse()
      const key=(code:string,down:boolean)=>window.dispatchEvent(
        new KeyboardEvent(down?'keydown':'keyup',{code,bubbles:true}))
      await frame()
      key('ShiftLeft',true)
      for (const [code,goal] of steps) {
        const arrived=()=>code==='KeyW'?eye().m43<=goal:code==='KeyS'?eye().m43>=goal:eye().m41>=goal
        key(code,true)
        for(let i=0;i<1000 && !arrived();i++) await frame()
        key(code,false)
        if (!arrived()) throw Error('Could not reach '+code+' '+goal)
        for(let i=0;i<45;i++) {
          const last=eye()
          await frame()
          if (Math.hypot(eye().m41-last.m41,eye().m43-last.m43)<1e-5) break
        }
      }
      key('ShiftLeft',false)
    },route)
    await page.setViewportSize({width:926,height:345})
  }

  async function checkCard(page:Page,info:TestInfo,state:string,selector:string) {
    await expect(page.locator(selector)).toBeVisible()
    const samples=[]
    for (const [width,height] of [[926,345],[844,390],[667,375]] as const) {
      await page.setViewportSize({width,height})
      await expect(page.locator('main')).toHaveCSS('height',height+'px')
      const rows=await page.evaluate(selector=>{
        const root=document.documentElement.style
        const main=document.querySelector('main')!
        const panel=main.querySelector(selector)!
        const result=[]
        const name=(el:Element)=>el.getAttribute('aria-label')||el.textContent?.trim()||el.className
        const rect=(el:Element)=>{
          const {x,y,width,height}=el.getBoundingClientRect()
          return [x,y,width,height]
        }
        // Sweep the same CSS inputs as the settings editor without losing the target.
        const original={...main.dataset}
        for(const [left,right,top,bottom] of [[0,0,0,0],[54,0,8,34],[0,54,8,34],[54,54,8,34]] as const) {
          for(const [key,value] of Object.entries({sl:left,sr:right,st:top,sb:bottom}))
            root.setProperty('--'+key,value+'px')
          for(const [swapped,size,position] of [
            [true,1,'high'],[true,1,'inset'],[true,0,'high'],[true,-1,'corner'],[false,1,'high'],[false,1,'inset']
          ] as const) {
            main.classList.toggle('swapped',swapped)
            Object.assign(main.dataset,{stickSize:size,actionSize:size,stickPosition:position,actionPosition:position})
            const card=panel.getBoundingClientRect()
            const issues:string[]=[]
            const hit=(el:Element,x:number,y:number)=>el.contains(document.elementFromPoint(x,y))
            if (!card.height || card.left<left || card.top<top || card.right>innerWidth-right || card.bottom>innerHeight-bottom)
              issues.push('card bounds')
            if (panel.scrollWidth>panel.clientWidth+1) issues.push('horizontal scroll')
            for(const other of main.querySelectorAll('header,nav,footer,.aim')) {
              const b=other.getBoundingClientRect()
              if (b.width && b.left<card.right && b.right>card.left && b.bottom>card.top && b.top<card.bottom)
                issues.push('card over '+(other.className || other.tagName))
            }
            const buttons=[]
            for (const el of [...panel.querySelectorAll('button'),...main.querySelectorAll('.actions button,.stick')]) {
              const r=el.getBoundingClientRect()
              if (!panel.contains(el) && !el.checkVisibility({visibilityProperty:true})) continue
              const label=name(el)
              const inside=panel.contains(el)
              const bounds=inside?card:{left,right:innerWidth-right,top,bottom:innerHeight-bottom}
              if (r.width<44 || r.height<44 || r.left<bounds.left || r.top<bounds.top ||
                  r.bottom>bounds.bottom || r.right>bounds.right) issues.push(label+' bounds')
              const cx=r.left+r.width/2,cy=r.top+r.height/2
              const hits=[[0,0],[0,18],[0,-18],[18,0],[-18,0]].map(([x,y])=>hit(el,cx+x!,cy+y!))
              if (hits.includes(false)) issues.push(label+' hit')
              const x=Math.max(r.left,card.left),y=Math.max(r.top,card.top)
              const dx=Math.min(r.right,card.right)-x,dy=Math.min(r.bottom,card.bottom)-y
              const overlap=!inside && dx>0 && dy>0
              if (overlap) issues.push(label+' over card')
              buttons.push({label,box:rect(el),hits,...(overlap?{overlap:[dx,dy],
                receiver:name(document.elementFromPoint(x+dx/2,y+dy/2)!)}:{})})
            }
            const count=buttons.length-panel.querySelectorAll('button').length
            if (count!==(selector.includes('Waiting')?1:5)) issues.push('missing controls')
            result.push({left,right,top,bottom,swapped,size,position,card:rect(panel),buttons,issues})
          }
        }
        main.classList.add('swapped')
        Object.assign(main.dataset,original)
        for (const key of ['sl','sr','st','sb']) root.removeProperty('--'+key)
        return result
      },selector)
      samples.push({width,height,rows})
      if (width===667 || width===926) await page.screenshot({path:info.outputPath(state+'-'+width+'.png')})
      const failed=rows.filter(r=>r.issues.length)
      expect.soft(failed.length,state+' '+width+' '+JSON.stringify(failed[0]??'')).toBe(0)
    }
    writeFileSync(info.outputPath(state+'.json'),JSON.stringify(samples))
  }

  test('animal care stays clear of the raised run button', {tag:'@cloud'}, async ({page},info)=>{
    test.setTimeout(420_000)
    const errors=await start(page,true)
    await travel(page,[['KeyW',-4.35],['KeyD',24.25],['KeyS',10.42]])
    await controls(page,false)(yard.beds[0]!.x,yard.beds[0]!.z,.3)
    await expect(page.locator('.animal-info button')).toContainText('Vuốt ve')
    await checkCard(page,info,'care','.animal-info')
    await hitButton(page,'Vuốt ve · Bơ',true)
    await expect(page.locator('.animal-info')).toContainText('Gắn bó 5')
    await expect(page.locator('.run')).toHaveAttribute('aria-pressed','false')
    expect(errors).toEqual([])
  })

  test('field checks plot actions and details leave the thumb controls free', {tag:'@cloud'}, async ({page},info)=>{
    test.setTimeout(360_000)
    const errors=await start(page)
    await travel(page,[['KeyW',-4.35],['KeyD',10.45],['KeyS',-4]])
    await controls(page,false)(11.09,-2,.13)
    await expect(page.getByRole('button',{name:'Xem cây'})).toBeVisible()
    await checkCard(page,info,'plot','.plot-actions[data-view=actions]')
    await hitButton(page,'Xem cây',true)
    await checkCard(page,info,'details','.plot-actions[data-view=inspect]')
    await hitButton(page,'Quay lại thao tác',true)
    await expect(page.locator('.plot-actions')).toHaveAttribute('data-view','actions')
    expect(errors).toEqual([])
  })

  test('field checks rod and cancel stay reachable with raised actions', {tag:'@cloud'}, async ({page},info)=>{
    test.setTimeout(360_000)
    await page.emulateMedia({reducedMotion:'no-preference'})
    const errors=await start(page)
    await travel(page,[['KeyW',-17.6]])
    // The phone viewport updates on resize. Wait for the dock layout before
    // taking a touch coordinate from the hotbar used in the small transit view.
    await expect(page.locator('main')).toHaveCSS('height','345px')
    await hitButton(page,'Cần câu',true)
    const tools=page.locator('footer')
    const rod=page.getByRole('button',{name:'Cần câu',exact:true})
    await expect(rod).toHaveAttribute('aria-pressed','true')
    await expect(tools).toHaveCSS('transition-property','opacity')
    await expect(tools).toHaveCSS('transition-duration','0.18s')
    await checkCard(page,info,'rod','.line-hud[data-phase=Idle]')
    await hitButton(page,'Quăng cần',true)
    const cancel=page.locator('.line-hud[data-phase=Waiting] button')
    await expect(cancel).toHaveAccessibleName('Hủy câu',{timeout:60_000})
    await expect(tools).toHaveAttribute('inert','')
    await expect(tools).toHaveCSS('opacity','0')
    expect(await tools.evaluate(bar=>Array.from(bar.querySelectorAll('button')).some(button=>{
      const box=button.getBoundingClientRect()
      return bar.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
    }))).toBe(false)
    await checkCard(page,info,'waiting','.line-hud[data-phase=Waiting]')
    await cancel.tap()
    await expect(page.locator('.line-hud')).toHaveAttribute('data-phase','Idle')
    await expect(tools).not.toHaveAttribute('inert','')
    await expect(tools).toHaveCSS('opacity','1')
    await expect(rod).toHaveAttribute('aria-pressed','true')
    await page.emulateMedia({reducedMotion:'reduce'})
    await expect(tools).toHaveCSS('transition-duration','0s')
    expect(errors).toEqual([])
  })
})

test('UI-05 U06 U07 keyboard layers, remap, silent preferences and rollback', {tag:'@cloud'}, async ({page},info)=>{
  await page.addInitScript(()=>Object.defineProperty(window,'AudioContext',{value:undefined}))
  const errors=await boot(page,undefined,'V2',true)
  const button=(name:string)=>page.getByRole('button',{name,exact:true})
  const press=(key:string)=>page.keyboard.press(key)
  await expect(button('Chơi mới')).toBeEnabled()
  await press('Tab')
  await press('Tab')
  await expect(button('Cài đặt')).toBeFocused()
  await press('Enter')
  await expect(button('Quay lại')).toBeFocused()
  await press('Shift+Tab')
  await expect(button('Gợi ý dụng cụ')).toBeFocused()
  await press('Tab')
  await expect(button('Quay lại')).toBeFocused()
  for(let i=0;i<4;i++) await press('Tab')
  await expect(button('Điều khiển')).toBeFocused()
  await press('Enter')
  for(const name of ['Chạy','Tưới và thu']) {
    await button(name).press('Space')
    await expect(button(name)).toHaveAccessibleDescription('Bật/tắt')
  }
  await button('Đổi phím').press('Enter')
  await press('Tab')
  const first=button('Đổi phím Tiến')
  await expect(first).toBeFocused()
  await press('Enter')
  await press('i')
  await expect(page.getByRole('alert')).toContainText('I đã dùng cho Túi đồ')
  await page.screenshot({path:info.outputPath('keys.png')})
  await press('Escape')
  await expect(first).toBeFocused()
  await press('Space')
  await press('ArrowUp')
  await expect(first).toHaveAccessibleDescription('↑')
  await press('Escape')
  await expect(button('Đổi phím')).toBeFocused()
  await button('Chung').press('Enter')
  await button('Hỗ trợ câu').press('Space')
  await page.locator('.settings-nav').getByRole('button',{name:'Âm thanh'}).press('Enter')
  await expect(page.getByRole('status')).toContainText('Chưa phát được âm thanh')
  await page.locator('.rocker').press('Space')
  await expect(page.getByText(/Chưa phát được âm thanh/)).toHaveCount(0)
  await button('Chuyển động').press('Enter')
  await button('Rung thiết bị').press('Space')
  await button('Giảm rung camera').press('Space')
  await page.getByLabel('Giảm chuyển động toàn cục').selectOption('on')
  await expect(button('Giảm rung camera')).toHaveCSS('transition-duration','0s')
  await page.screenshot({path:info.outputPath('motion.png')})
  await press('Escape')
  await expect(button('Cài đặt')).toBeFocused()
  await page.reload()
  await settingsGroup(page,'Điều khiển')
  await button('Đổi phím').click()
  await expect(first).toContainText('↑')
  const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)!),storage.settings)
  const before=await saved()
  expect(before.data).toMatchObject({assist:true,haptics:false,audio:{muted:true},cameraStill:true,reduction:'on',
    controls:{toggleRun:true,toggleUse:true}})
  await page.evaluate(()=>{Storage.prototype.setItem=()=>{throw Error('quota')}})
  await first.click()
  await press('z')
  await expect(page.getByRole('alert')).toContainText('Không lưu được')
  await expect(first).toContainText('↑')
  expect(await saved()).toEqual(before)
  expect(await snapshot(page)).toBeUndefined()
  expect(errors).toEqual([])
})

// Every case starts its own game and goes through the real WebGL2 handoff.
// Keep the same bindings even in the layout cases so the labels match.
async function startRemappedFarm(page: Page) {
  const bindings = {...defaultControls.bindings, inventory:'Tab', journal:'KeyI'}
  await page.addInitScript(({key, controls}) => localStorage.setItem(key, JSON.stringify({
    schemaVersion:1, revision:1, savedAt:1, data:{sensitivity:1, controls, wake:false},
  })), {key:storage.settings, controls:{...defaultControls, bindings}})
  const errors = await boot(page, undefined, 'V2', true)
  await enterFarm(page)
  await waitForWorld(page, true)
  return errors
}

test('UI-05 U03 U04 wide HUD and portrait handoff', {tag:'@cloud'}, async ({page}) => {
  await trackScene(page)
  const errors = await startRemappedFarm(page)
  await expect(page.locator('header')).toBeHidden()
  await expect(page.locator('footer button')).toHaveAccessibleName('Máy ảnh')
  // A hidden seed selection would still change the variety on the porch.
  await page.locator('footer').hover()
  await page.keyboard.press('3')
  await page.mouse.wheel(0,100)
  await expect(page.locator('[data-tool], .supplies')).toHaveCount(0)
  await porch(page)
  await expect(page.locator('footer [aria-pressed=true]')).toHaveAccessibleName('Bàn tay')
  await page.keyboard.press('3')
  await expect(page.locator('.supplies [aria-pressed=true]')).toContainText('Xà lách')
  await page.keyboard.press('1')
  await expect(page.locator('.supplies')).toHaveCount(0)
  await expect(page.locator('.bag-count')).toBeVisible()
  await expect(page.locator('.bag-count')).toContainText('Túi 4/24 ô')
  await page.keyboard.press('Escape')
  const resume = page.getByRole('button',{name:'Tiếp tục',exact:true})
  await expect(resume).toBeFocused()
  await page.setViewportSize({width:390,height:844})
  await page.evaluate(() => document.fonts.ready)
  await expect(resume).toBeFocused()
  expect(errors).toEqual([])
})

const pauseViewports = {
  desktop: [[1920,1080], [1366,768], [1024,768]],
  compact: [[844,390], [667,375], [390,844]],
} as const

for (const [group, sizes] of Object.entries(pauseViewports)) {
  for (const mode of ['responsive', 'zoom 200%'] as const) {
    test('UI-05 U03 U04 '+mode+' '+group, {tag:'@cloud'}, async ({page}, info) => {
      const started = Date.now()
      await page.setViewportSize({width:667,height:375})
      const errors = await startRemappedFarm(page)
      await page.keyboard.press('Escape')
      const pause = page.locator('dialog.pause[open]')
      await expect(pause).toBeVisible()
      const opened = Date.now()
      const zoom = mode === 'zoom 200%'
      const samples = []
      for (const [width,height] of sizes) {
        const before = Date.now()
        await page.setViewportSize({width,height})
        await page.evaluate(() => document.fonts.ready)
        const sample = await pause.evaluate((panel, zoom) => {
          const all = Array.from(panel.querySelectorAll<HTMLElement>('*'))
          if (zoom) {
            // Read all computed sizes first to avoid multiplying inherited sizes twice.
            const fonts = all.map(e => parseFloat(getComputedStyle(e).fontSize))
            all.forEach((e,i) => e.style.fontSize = 2 * fonts[i]! + 'px')
          }
          const visible = all.filter(e => e.matches('button,h2') && e.checkVisibility())
          const issues = visible.flatMap(e => {
            const r = e.getBoundingClientRect()
            const tooSmall = (zoom || e.matches('button')) && (r.height < 44 || r.width < 44)
            return e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1 || tooSmall ? [e.innerText] : []
          })
          const bounds = panel.getBoundingClientRect()
          return {
            viewport: [innerWidth,innerHeight], issues,
            buttons: visible.filter(e => e.matches('button')).length,
            heading: visible.find(e => e.matches('h2'))?.textContent,
            fits: bounds.top >= 0 && bounds.left >= 0 && bounds.bottom <= innerHeight && bounds.right <= innerWidth,
          }
        }, zoom)
        expect(sample.viewport).toEqual([width,height])
        expect(sample.buttons).toBeGreaterThan(0)
        expect(sample.heading).toBe('Tạm dừng')
        expect.soft(sample.fits, String(width)).toBe(true)
        expect.soft(sample.issues, String(width)).toEqual([])
        if (!zoom && width === 667) await page.screenshot({path:info.outputPath('compact.png')})
        if (zoom && (width === 390 || width === 667))
          await page.screenshot({path:info.outputPath('pause-'+width+'.png')})
        if (zoom) await pause.locator('*').evaluateAll(all => all.forEach(e => (e as HTMLElement).style.removeProperty('font-size')))
        samples.push({...sample, elapsedMs:Date.now() - before})
      }
      writeFileSync(info.outputPath('layout.json'), JSON.stringify({mode, group, openMs:opened-started, samples}))
      expect(errors).toEqual([])
    })
  }
}

test('UI-05 U03 U04 I01 S03 remapped Tab, inner back and repeated keys', {tag:'@cloud'}, async ({page}, info) => {
  const started = Date.now()
  // Run the original sequence at its final portrait size independently of layout checks.
  await page.setViewportSize({width:390,height:844})
  const errors = await startRemappedFarm(page)
  const press=(key:string)=>page.keyboard.press(key)
  const button=(name:string)=>page.getByRole('button',{name,exact:true})
  await press('Escape')
  await page.evaluate(() => document.fonts.ready)
  await expect(button('Tiếp tục')).toBeFocused()
  const opened = Date.now()
  await button('Túi đồ').click()
  await press('Tab')
  await expect(page.locator('.inventory')).toBeVisible()
  await button('Tổng hợp túi và đàn vật nuôi').press('Enter')
  await expect(button('Quay lại')).toBeFocused()
  await page.keyboard.down('Escape')
  await page.keyboard.down('Escape')
  await page.keyboard.up('Escape')
  await expect(button('Tổng hợp túi và đàn vật nuôi')).toBeFocused()
  await press('Escape')
  await expect(button('Túi đồ')).toBeFocused()
  await button('Lưu & khôi phục').press('Enter')
  await button('Tạo nông trại mới').press('Enter')
  await expect(button('Hủy')).toBeFocused()
  await page.locator('dialog[open]').evaluate(d=>d.dispatchEvent(new Event('cancel',{cancelable:true})))
  await expect(button('Tạo nông trại mới')).toBeFocused()
  // Even with no focused control, a held Esc must not trigger native dialog cancel.
  const reset=button('Tạo nông trại mới')
  await reset.press('Enter')
  await expect(button('Hủy')).toBeFocused()
  await page.keyboard.down('Escape')
  await expect(reset).toBeFocused()
  await reset.blur()
  await page.keyboard.down('Escape')
  await page.keyboard.up('Escape')
  await expect(reset).toBeVisible()
  await press('Escape')
  await expect(button('Lưu & khôi phục')).toBeFocused()
  await press('Escape')
  await press('Tab')
  await expect(page.locator('.inventory')).toBeVisible()
  await press('Escape')
  await expect(button('Mở túi đồ')).toBeFocused()
  await press('i')
  await expect(page.locator('.journal-open')).toBeVisible()
  await press('Escape')
  await expect(button('Nhật ký ven hồ')).toBeFocused()
  writeFileSync(info.outputPath('keyboard.json'), JSON.stringify({openMs:opened-started, navigationMs:Date.now()-opened}))
  expect(errors).toEqual([])
})

test.describe('UI-05 touch zoom',()=>{
  test.use({viewport:{width:683,height:384},deviceScaleFactor:2,hasTouch:true,isMobile:true})
  test('U06 U07 switch motion, zoom, rotate and cancel', {tag:'@cloud'},async({page},info)=>{
    const errors=await boot(page,undefined,'V2',true)
    const button=(name:string)=>page.getByRole('button',{name,exact:true})
    await button('Cài đặt').tap()
    await settingsGroup(page,'Chuyển động')
    const vibration=button('Rung thiết bị')
    await vibration.tap()
    await expect(vibration).toHaveAttribute('aria-pressed','false')
    const client=await page.context().newCDPSession(page)
    await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:2})
    await expect.poll(()=>page.evaluate(()=>visualViewport?.scale)).toBe(2)
    await expect(button('Quay lại')).toBeInViewport()
    await client.send('Emulation.setPageScaleFactor',{pageScaleFactor:1})
    await page.setViewportSize({width:390,height:844})
    await expect(page.locator('.phone-overlay:modal')).toBeFocused()
    await page.screenshot({path:info.outputPath('portrait.png')})
    await page.setViewportSize({width:844,height:390})
    await expect(page.locator('.phone-overlay')).toHaveCount(0)
    await expect(vibration).toHaveAttribute('aria-pressed','false')
    await button('Giảm rung camera').tap()
    await expect(button('Giảm rung camera')).toHaveAttribute('aria-pressed','true')
    const mode=page.getByLabel('Giảm chuyển động toàn cục')
    const fits=await mode.evaluate(select=>{
      const context=document.createElement('canvas').getContext('2d')!
      context.font=getComputedStyle(select).font
      return select.clientWidth >= context.measureText('Theo hệ điều hành').width + 30
    })
    expect(fits).toBe(true)
    await page.screenshot({path:info.outputPath('landscape.png')})
    await button('Quay lại').tap()
    await expect(button('Cài đặt')).toBeFocused()
    expect(errors).toEqual([])
  })
})

test('PF-04 desktop movement quality survives reload and live change without resetting the canvas', {tag:'@cloud'}, async ({page},info)=>{
  test.setTimeout(180000)
  await page.addInitScript(key=>{
    if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify({
      schemaVersion:1,revision:1,savedAt:1,data:{sensitivity:1,wake:false}
    }))
  },storage.settings)
  const errors=await boot(page,createFarm(),'V2',true)
  const selector=page.getByLabel('Chất lượng đồ họa',{exact:true})
  await settingsGroup(page,'Đồ họa')
  await expect(selector).toHaveValue('auto')
  await selector.selectOption('medium')
  await page.screenshot({path:info.outputPath('desktop.png')})
  await page.setViewportSize({width:667,height:375})
  await page.reload()
  await settingsGroup(page,'Đồ họa')
  await expect(selector).toHaveValue('medium')
  await page.screenshot({path:info.outputPath('compact.png')})
  await page.keyboard.press('Escape')
  await enterFarm(page)
  await waitForWorld(page,true)
  const canvas = await page.locator('canvas').elementHandle()
  await page.keyboard.press('Escape')
  await settingsGroup(page,'Đồ họa')
  const row=page.locator('.setting-row').filter({has:selector})
  await expect(row).toContainText('Đang dùng · Vừa')
  for (const [value,name] of [['high','Cao'],['low','Thấp']] as const) {
    await selector.selectOption(value)
    await expect(row).toContainText('Đang dùng · '+name,{timeout:30000})
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    expect(await canvas!.evaluate(c=>c.isConnected && !(c as HTMLCanvasElement).getContext('webgl2')!.isContextLost())).toBe(true)
  }
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await waitForWorld(page,true)
  expect(errors).toEqual([])
})
