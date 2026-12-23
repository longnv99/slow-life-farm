import { storage } from '../../src/config'
import { boot, enterFarm, utilities, settingsGroup } from './support'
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
  await page.getByRole('button',{name:'Thử lại'}).click()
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
    if (reason === 'blur') await page.getByRole('button',{name:'Tiếp tục',exact:true}).click()
    // Read all three postconditions on the same browser turn.
    await expect.poll(() => page.evaluate(() => ({
      unlocked: !document.pointerLockElement,
      hint: document.querySelector<HTMLElement>('.look-hint')?.dataset.state,
      acted: document.querySelector('.feedback')?.textContent?.includes('Hướng tâm'),
    }))).toEqual({unlocked:true,hint:'unlocked',acted:false})
  }
  expect(await counts()).toEqual([5,4])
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
