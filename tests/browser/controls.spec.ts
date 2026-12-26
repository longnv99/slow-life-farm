import { storage } from '../../src/config'
import { boot, hitButton, traceOpening, enterFarm, utilities, settingsGroup } from './support'
import { expect, test, type Page } from '@playwright/test'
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
    await page.screenshot({ path: 'test-results/controls/portrait.png' })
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
