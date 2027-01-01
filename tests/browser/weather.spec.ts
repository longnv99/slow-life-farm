import { species, makeSpecimen } from '../../src/fishing/catalog'
import { record, fishHistory, journalAction } from '../../src/fishing/journal'
import { varieties } from '../../src/farm/config'
import { recipes } from '../../src/farm/homestead'
import { validFarm } from '../../src/farm/farm'
import { expect, test } from '@playwright/test'
import { forecast, now } from '../weather'
import { boot, enterFarm, open, porch, snapshot, trackScene } from './support'
import { expanded } from '../fullFarm'

const api = 'https://api.open-meteo.com/**'
for (const touch of [false,true]) test.describe(touch ? 'touch' : 'desktop', () => {
  test.use({ hasTouch:touch, isMobile:touch,
    viewport:touch ? {width:844,height:390} : {width:1366,height:768} })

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
    await expect(panel).toContainText('Địa phương · Live')
    expect(calls).toHaveLength(2)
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

for (const [width,height] of [[1366,768],[844,390],[768,1024]] as const) {
  const touch = width < 1000
  test.describe('11.6A '+width,()=>{
    test.use({viewport:{width,height},isMobile:touch,hasTouch:touch})
    test('local forecast from settings and pause, wake, HUD, inventory and four journal tabs',async({page,context})=>{
      test.setTimeout(360000)
      await page.clock.setFixedTime(new Date(now))
      await context.grantPermissions(['geolocation'])
      await context.setGeolocation({latitude:35.12345,longitude:138.67891})
      const calls:string[]=[]
      await page.route(api,route=>{
        calls.push(route.request().url())
        return route.fulfill({json:forecast()})
      })
      const farm=expanded()
      farm.money=1234567
      farm.homestead.crops=[...varieties]
      farm.homestead.recipes=[...recipes]
      for (const animal of farm.herd.animals) animal.bond=10
      // Populate real form records as well as the two-digit species counters.
      let id = 0
      for (const s of species) for (let n = 0; n < 17; n++) {
        const specimen = makeSpecimen(++id, s.forms[0]!.formId, s.maxCm, s.maxG, 25, 'night', 'rain', 0)
        farm.journal = record(farm.journal, { id, species: s.key, cm: s.maxCm, kg: s.maxG / 1000, specimen })
        farm.fishHistory = fishHistory(farm.fishHistory, specimen)
        const location = n === 0 ? 'releasedAtCatch' : n === 1 && s.forms[0]!.grill ? 'consumed' : 'sold'
        if (location !== 'releasedAtCatch') {
          farm.journal = journalAction(farm.journal, specimen, 'bag')
          farm.journal = journalAction(farm.journal, { ...specimen, location: 'bag' }, location)
        }
        farm.fishHistory = fishHistory(farm.fishHistory, { ...specimen, location })
      }
      expect(validFarm(farm)).toBe(true)
      await trackScene(page)
      const errors=await boot(page,farm,'reality')
      const shot=async(name:string)=>{
        if (process.env.FARM_REVIEW) await page.screenshot({path:'test-results/'+width+'-'+name+'.png'})
      }
      await page.locator('.landing [data-return=settings]').click()
      await page.evaluate(()=>document.fonts.ready.then(()=>true))
      const rocker=page.locator('.setting-row .rocker').first()
      await page.keyboard.press('Tab')
      await rocker.focus()
      await shot('settings')
      await page.locator('.settings [data-return=weather]').click()
      const panel=page.locator('dialog.sky')
      const locate=panel.locator('.region button')
      expect(calls).toHaveLength(0)
      await locate.click()
      await expect(panel).toContainText('Địa phương · Live')
      await expect(panel.locator('.sync')).toContainText('Đã cấp quyền')
      await expect(panel.locator('.sync')).toBeInViewport({ratio:0.98})
      expect(calls).toHaveLength(1)
      expect(calls[0]).toContain('latitude=35.1&longitude=138.7')
      await shot('location')
      await panel.locator('.modes button').first().click()
      await page.keyboard.press('Escape')
      await page.keyboard.press('Escape')
      // Same software-renderer input barrier as VA-08C. A full scene frame
      // can outlast Skip. Hold between frames only for the screenshot/input.
      await page.evaluate(()=>{
        const frame=window.requestAnimationFrame.bind(window)
        let holding=false
        window.requestAnimationFrame=callback=>frame(function next(time){
          if (holding) frame(next)
          else callback(time)
        })
        new MutationObserver((_,observer)=>{
          const button=document.querySelector('.wake-skip')
          if (!button) return
          observer.disconnect()
          const gl=document.querySelector('canvas')!.getContext('webgl2')!
          const ext=gl.getExtension('WEBGL_debug_renderer_info')
          holding=!!ext && /SwiftShader/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
          const release=()=>{ holding=false; window.requestAnimationFrame=frame }
          button.addEventListener('click',release,{once:true})
          window.addEventListener('keydown',e=>{if(e.code==='Space') release()},{once:true})
        }).observe(document.body,{childList:true,subtree:true})
      })
      await enterFarm(page)
      const skip=page.locator('.wake-skip')
      await skip.waitFor()
      const hint=skip.locator('kbd')
      if(touch) await expect(hint).toBeHidden()
      else expect(await hint.evaluate(el=>el.clientWidth>=el.scrollWidth)).toBe(true)
      await shot('wake')
      const box=(await skip.boundingBox())!
      if (width===1366) await page.keyboard.press('Space')
      else if (width===844) await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
      else await page.mouse.click(box.x+box.width/2,box.y+box.height/2)
      await page.locator('footer').waitFor()
      await expect(page.locator('header')).toBeHidden()
      await porch(page)
      await expect(page.locator('header .amount')).toBeVisible()
      await expect(page.locator('header .amount')).toContainText('1.234.567')
      await shot('hud')
      await page.keyboard.press('Escape')
      const pause=page.locator('dialog.pause')
      await pause.locator('[data-return=weather]').click()
      const before=(await snapshot(page))!.data.farmClock
      if (touch) await context.setGeolocation({latitude:36.2,longitude:139.3})
      await locate.click()
      await expect(panel).toContainText(touch?'Địa phương · Live':'Địa phương · Cache')
      expect(calls).toHaveLength(touch?3:2)
      expect((await snapshot(page))!.data.farmClock).toBe(before)
      await shot('paused')
      await page.keyboard.press('Escape')
      await pause.locator('[data-return=storage]').click()
      await page.locator('.stock-grid').evaluate(el=>{el.scrollTop=el.scrollHeight})
      await shot('bag')
      await page.keyboard.press('Escape')
      await pause.locator('[data-return=journal]').click()
      const journal=page.locator('.ledger .journal')
      for (const [i,name] of ['garden','herd','fish','kitchen'].entries()) {
        await page.locator('.chapters button').nth(i).click()
        const cards=journal.locator(name==='fish' ? 'button.fish-tile' : 'article')
        await expect(cards).toHaveCount([varieties.length,farm.herd.animals.length+1,species.length,recipes.length][i]!)
        if(name==='fish') {
          await expect(journal.locator('button.fish-tile:has(> span):has(strong):has(.specimen-art)')).toHaveCount(species.length)
          await expect(cards.locator('strong')).toHaveText(species.map(s=>s.name))
        }
        await shot(name!)
        expect.soft(await cards.evaluateAll(nodes=>nodes.filter(card=>{
          const rect=card.getBoundingClientRect()
          return card.scrollWidth>card.clientWidth+1 || Array.from(card.children).some(child=>{
            const c=child.getBoundingClientRect()
            return c.top<rect.top-1 || c.bottom>rect.bottom+1 || c.right>rect.right+1
          })
        }).map(card=>card.textContent)),name).toEqual([])
      }
      expect(errors).toEqual([])
    })
  })
}

const sizes=[{width:390,height:844},{width:844,height:390},{width:1366,height:768}]

for(const language of ['vi','de']) test('11.6A location status '+language+' at three widths',async({page,context})=>{
  test.setTimeout(180000)
  await page.clock.setFixedTime(new Date(now))
  await page.route(api,route=>route.fulfill({json:forecast()}))
  if(language==='vi') {
    await context.grantPermissions(['geolocation'])
    await context.setGeolocation({latitude:35.12,longitude:138.68})
  } else await page.addInitScript(()=>{
    localStorage.setItem('slow-life.language','de')
    navigator.geolocation.getCurrentPosition=(_,failure)=>failure?.({code:1} as GeolocationPositionError)
  })
  const farm=expanded()
  farm.money=1234567
  const errors=await boot(page,farm,'reality')
  await page.setViewportSize(sizes[0]!)
  await page.locator('.landing [data-return=settings]').click()
  await page.locator('.settings [data-return=weather]').click()
  const panel=page.locator('dialog.sky')
  for(const size of sizes) {
    await page.setViewportSize(size)
    await panel.locator('.region button').click()
    await expect(panel.locator('.sync')).toContainText(language==='vi'?'Live':'Website-Einstellungen')
    await expect.soft(panel.locator('.sync')).toBeInViewport({ratio:0.98})
    if(process.env.FARM_REVIEW) await page.screenshot({path:'test-results/'+language+'-'+size.width+'.png'})
  }
  expect(errors).toEqual([])
})

test('11.6A German large HUD amount at three widths',async({page})=>{
  test.setTimeout(180000)
  await page.clock.setFixedTime(new Date(now))
  await page.route(api,route=>route.fulfill({json:forecast()}))
  await page.addInitScript(()=>localStorage.setItem('slow-life.language','de'))
  const farm=expanded()
  farm.money=1234567
  const errors=await boot(page,farm,'reality')
  await page.setViewportSize(sizes[2]!)
  await enterFarm(page)
  await page.locator('footer').waitFor()
  await page.locator('nav [data-reset]').click()
  await expect(page.locator('header .amount')).toBeVisible()
  for(const size of [...sizes].reverse()) {
    await page.setViewportSize(size)
    await expect(page.locator('header .amount')).toContainText('1.234.567')
    if(process.env.FARM_REVIEW) await page.screenshot({path:'test-results/de-hud-'+size.width+'.png'})
    expect.soft(await page.locator('header').evaluate(el=>{
      const box=(selector:string)=>el.querySelector(selector)!.getBoundingClientRect()
      const amount=box('.amount'), bag=box('.bag-count')
      const weather=box('.weather-hud'), coins=box('header>b')
      return (weather.right<=coins.left || weather.bottom<=coins.top) && amount.right<=innerWidth &&
        (!bag.width || Math.abs(amount.left-bag.left)<1)
    }),String(size.width)).toBe(true)
  }
  expect(errors).toEqual([])
})

test('11.6A settings label and switch track, portrait coin unit',async({page})=>{
  test.setTimeout(150000)
  const farm=expanded()
  farm.money=3
  await trackScene(page)
  const errors=await boot(page,farm,'V2',true)
  await page.locator('.landing [data-return=settings]').click()
  await page.evaluate(()=>document.fonts.ready.then(()=>true))
  const track=page.locator('.setting-row .rocker').first()
  for(const size of [{width:1366,height:768},{width:844,height:390},{width:390,height:844}]) {
    await page.setViewportSize(size)
    if(size.width===1366) {
      const body=page.locator('.settings-body')
      expect(await body.evaluate(el=>getComputedStyle(el,'::-webkit-scrollbar').width)).toBe('6px')
      await body.hover()
      await page.mouse.wheel(0,500)
      await expect.poll(()=>body.evaluate(el=>el.scrollTop)).toBeGreaterThan(0)
      await body.evaluate(el=>{el.scrollTop=0})
    }
    await track.hover()
    const trackOutline=()=>track.evaluate(el=>getComputedStyle(el,'::before').outlineStyle)
    await expect.poll(trackOutline).toBe('solid')
    await page.mouse.move(0,0)
    await page.keyboard.press('Tab')
    await track.focus()
    await page.keyboard.press('Space')
    await expect(track).toBeFocused()
    await expect(track).toHaveCSS('outline-style','none')
    expect(await trackOutline()).toBe('none')
    expect(await track.evaluate(el=>el.clientHeight>=44 && getComputedStyle(el,'::before').height==='28px')).toBe(true)
    if(process.env.FARM_REVIEW) await page.screenshot({path:'test-results/'+size.width+'-settings.png'})
  }
  await page.keyboard.press('Escape')
  await enterFarm(page)
  await page.locator('footer').waitFor()
  await expect(page.locator('header')).toBeHidden()
  await porch(page)
  await expect(page.locator('header .amount span')).toBeVisible()
  await expect(page.locator('header .amount')).toHaveText('3 xu')
  if(process.env.FARM_REVIEW) await page.screenshot({path:'test-results/390-hud.png'})
  expect(errors).toEqual([])
})
