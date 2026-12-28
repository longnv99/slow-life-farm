import { enterFarm } from './support'
import { expect, test } from '@playwright/test'
import { forecast, now } from '../weather'
import { open, snapshot } from './support'
import { expanded } from '../fullFarm'

const api = 'https://api.open-meteo.com/**'
for (const touch of [false,true]) test.describe(touch ? 'touch' : 'desktop', () => {
  test.use({ hasTouch:touch, isMobile:touch,
    viewport:touch ? {width:390,height:844} : {width:1366,height:768} })

  test('08B ENV-02–05 W09–12 consent, rain, creative, offline and reload', async ({ page, context }) => {
    await page.clock.setFixedTime(new Date(now))
    const calls: URL[] = []
    await page.route(api, route => {
      calls.push(new URL(route.request().url()))
      const data = forecast()
      if (calls.length > 1) Object.assign(data.current, { temperature_2m:17, weather_code:45, precipitation:0 })
      return route.fulfill({ json:data })
    })
    await context.grantPermissions(['geolocation'])
    await context.setGeolocation({ latitude:35.12345, longitude:138.67891 })
    await page.addInitScript(() => {
      const geo = navigator.geolocation
      const get = geo.getCurrentPosition.bind(geo)
      geo.getCurrentPosition = (...args) => {
        document.documentElement.dataset.asked = 'yes'
        get(...args)
      }
    })
    const farm = expanded()
    farm.speed = 4
    for (const id of ['plot-1','glass-1'])
      Object.assign(farm.plots[id]!, { tilled:true, moisture:40, cropId:'lettuce' })
    const errors = await open(page,farm,'reality')
    const hud = page.locator('.weather-hud')
    const panel = page.locator('.sky')
    const button = (name:RegExp) => page.getByRole('button',{name})
    const choose = (name:RegExp) => touch ? button(name).tap() : button(name).click()
    const menu = async () => {
      if (touch) await choose(/Tạm dừng/)
      else await page.keyboard.press('Escape')
      await choose(/Thời tiết & giờ/)
      await expect(panel).toBeVisible()
    }
    await expect(hud).toContainText('Đà Lạt · Live')
    await expect(page.locator('html')).not.toHaveAttribute('data-asked','yes')
    expect(calls).toHaveLength(1)
    expect(calls[0]!.searchParams.get('wind_speed_unit')).toBe('ms')
    expect(calls[0]!.searchParams.get('timezone')).toBe('auto')
    const saved = async () => (await snapshot(page))!.data
    await expect.poll(async () => (await saved()).activeSeconds).toBeGreaterThan(1)
    await menu()
    await expect(panel).toContainText('Mưa')
    await expect(panel).toContainText('0,1°')
    await expect(panel.getByRole('link',{name:'CC BY 4.0'})).toHaveAttribute('href','https://creativecommons.org/licenses/by/4.0/')
    await page.screenshot({path:test.info().outputPath('reality.png')})
    const paused = await saved()
    expect(paused.plots['plot-1']!.moisture).toBeGreaterThan(40)
    expect(paused.plots['glass-1']!.moisture).toBeLessThan(40)
    await choose(/Dùng vị trí/)
    await expect(panel).toContainText('Đã cấp quyền')
    expect(calls).toHaveLength(1)
    await choose(/Tiếp tục/)
    await expect(hud).toContainText('Địa phương · Live')
    expect(calls[1]!.searchParams.get('latitude')).toBe('35.1')
    expect(calls[1]!.searchParams.get('longitude')).toBe('138.7')
    await menu()
    await expect(panel).toContainText('17 °C')
    await expect(panel).toContainText('Sương')
    await page.waitForTimeout(250)
    const before = await saved()
    await choose(/Creative/)
    await panel.getByRole('slider',{name:/Giờ trời/}).press('End')
    await panel.getByRole('slider',{name:/Gió/}).press('Home')
    await choose(/Mưa tắt/)
    await expect(panel).toContainText('23:59 · Mưa')
    await expect(panel).toContainText('Gió 0 m/s')
    expect(await saved()).toEqual(before)
    expect(await panel.evaluate(n => n.scrollWidth <= n.clientWidth)).toBe(true)
    await page.screenshot({path:test.info().outputPath('creative.png')})
    await choose(/Tiếp tục/)
    await expect(hud).toContainText('Creative · Mô phỏng')
    await context.setOffline(true)
    await expect.poll(async () => (await saved()).farmClock).toBeGreaterThan(before.farmClock)
    const after = await saved()
    expect(after.farmClock-before.farmClock).toBe(4*(after.activeSeconds-before.activeSeconds))
    await menu()
    await choose(/Đà Lạt/)
    await expect(panel).toContainText('Cache')
    await expect(panel).toContainText('Ngoại tuyến')
    await expect(panel).toContainText('22 °C')
    const stored = await page.evaluate(() => JSON.stringify([localStorage,sessionStorage]))
    expect(stored+JSON.stringify(after)).not.toMatch(/35\.12345|138\.67891|latitude|longitude/)
    await context.setOffline(false)
    await page.reload()
    await enterFarm(page)
    await expect(hud).toContainText('Đà Lạt · Cache')
    await expect(page.locator('html')).not.toHaveAttribute('data-asked','yes')
    expect(calls).toHaveLength(2)
    expect(errors).toEqual([])
  })
})

test('08B W10 denied falls back without transmitting a local position', async ({ page }) => {
  await page.clock.setFixedTime(new Date(now))
  let calls = 0
  await page.route(api, route => {
    calls++
    return route.fulfill({ json:forecast() })
  })
  await page.addInitScript(() => {
    navigator.geolocation.getCurrentPosition = (_,error) => error?.({code:1} as GeolocationPositionError)
  })
  const errors = await open(page,undefined,'reality')
  await expect(page.locator('.weather-hud')).toContainText('Live')
  await page.keyboard.press('Escape')
  await page.locator('[data-return=weather]').press('Enter')
  await page.getByRole('button',{name:/Dùng vị trí/}).press('Enter')
  await expect(page.locator('.sync')).toContainText('bị từ chối')
  await page.getByRole('button',{name:'Quay lại'}).press('Enter')
  await expect(page.locator('[data-return=weather]')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.locator('.weather-hud')).toContainText('Đà Lạt · Cache')
  expect(calls).toBe(1)
  expect(errors).toEqual([])
})

test('REL-01 cold forecast outage and disconnect keep local play available', {tag:'@cloud'}, async ({page, context}) => {
  const calls:string[] = []
  await page.route(api, route => {
    calls.push(route.request().url())
    return route.fulfill({status:503,json:{error:true}})
  })
  const errors:string[] = []
  page.on('pageerror',error => errors.push(error.message))
  const start = Date.now()
  let offlineHud = ''
  let resumed = false
  await page.exposeFunction('recordOfflineHud',(text:string)=>{ offlineHud=text })
  await page.exposeFunction('recordResume',(ok:boolean)=>{ resumed=ok })
  await page.goto('/?quality=low')
  console.log('REL-01 loaded ms',Date.now()-start)
  // Subscribe before entering, as in inventory.waitForPlay. Polling for
  // visibility over the protocol can cost multiple software WebGL frames.
  const [weather] = await Promise.all([page.evaluate(()=>new Promise<string>(resolve=>{
    const observer = new MutationObserver(check)
    function check() {
      const footer = document.querySelector('footer')
      if (!footer?.checkVisibility({visibilityProperty:true}) ||
          !footer.getBoundingClientRect().width || !footer.getBoundingClientRect().height) return
      observer.disconnect()
      // Observe the actual DOM commit, even if a slow WebGL frame blocks
      // subsequent locator requests. Never synthesize a network event.
      window.addEventListener('offline',()=>{
        const changed = new MutationObserver(report)
        function report() {
          const nodes = document.querySelectorAll<HTMLElement>('.weather-hud')
          if (nodes.length!==1 || !nodes[0]!.innerText.includes('Ngoại tuyến')) return
          changed.disconnect()
          const api = window as Window & {recordOfflineHud?:(value:string)=>void}
          api.recordOfflineHud?.(nodes[0]!.innerText)
        }
        changed.observe(document.body,{childList:true,subtree:true,characterData:true})
        report()
      },{once:true})
      const hud = document.querySelectorAll<HTMLElement>('.weather-hud')
      resolve(hud.length===1 ? hud[0]!.innerText : '')
    }
    observer.observe(document.body,{childList:true,subtree:true,attributes:true})
    check()
  })), enterFarm(page)])
  console.log('REL-01 HUD ms',Date.now()-start)
  expect(weather).toContain('Đà Lạt · Mô phỏng')
  expect(weather).toContain('Không lấy được thời tiết')
  expect(calls).toHaveLength(1)
  // Start the original 10s assertion budget after the browser has
  // applied the network change, not while disconnecting its workers.
  await context.setOffline(true)
  console.log('REL-01 disconnected ms',Date.now()-start)
  await expect.poll(()=>offlineHud).toContain('Ngoại tuyến')
  console.log('REL-01 offline ms',Date.now()-start)
  await Promise.all([
    page.keyboard.press('Escape'),
    expect(page.getByRole('button',{name:'Tiếp tục',exact:true})).toBeFocused(),
  ])
  console.log('REL-01 focus ms',Date.now()-start)
  // As in UI-01, capture the actual close commit while the next WebGL
  // frame is still pending. Require one visible, enabled and focused button.
  await page.evaluate(()=>{
    const dialog = document.querySelector('dialog[open]')
    if (!dialog) throw Error('Expected Pause dialog')
    const observer = new MutationObserver(()=>{
      if (dialog.hasAttribute('open')) return
      observer.disconnect()
      const buttons = document.querySelectorAll('button[aria-label="Tạm dừng"]')
      const button = buttons[0]
      const api = window as Window & {recordResume?:(ok:boolean)=>void}
      api.recordResume?.(!!button && buttons.length===1 && !document.querySelector('dialog[open]') &&
        button.matches(':enabled') && !button.closest('[aria-disabled=true],[aria-hidden=true],[inert]') &&
        button===document.activeElement && button.checkVisibility({visibilityProperty:true}) &&
        button.getBoundingClientRect().width>0 && button.getBoundingClientRect().height>0)
    })
    observer.observe(dialog,{attributes:true,attributeFilter:['open']})
  })
  await page.keyboard.press('Escape')
  await expect.poll(()=>resumed).toBe(true)
  console.log('REL-01 resumed ms',Date.now()-start)
  expect(errors).toEqual([])
})
