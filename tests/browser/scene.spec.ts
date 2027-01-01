import { boot, snapshot, enterFarm, settingsGroup, utilities } from './support'
import { porch, traceOpening } from './support'
import { storage } from '../../src/config'
import { expect, test, type Page } from '@playwright/test'
import { createFarm } from '../../src/farm/farm'

async function openLake(page: Page, view = 'V2', low = false) {
  const errors: string[] = []
  page.on('pageerror', err => errors.push(err.message))
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.location().url + " " + msg.text()) })
  await page.goto('/?env='+view+(low ? '&quality=low' : ''))
  // Observe the HUD commit itself and both subsequent frames, rather than
  // starting the two-frame check one or more GPU passes after the commit.
  const rendered = page.evaluate(() => new Promise<boolean>(resolve => {
    const observer = new MutationObserver(() => {
      if (!document.querySelector('footer')) return
      observer.disconnect()
      const canvas = document.querySelector('canvas')
      const gl = canvas?.getContext('webgl2')
      if (!canvas || !gl || gl.isContextLost() || !gl.getParameter(gl.CURRENT_PROGRAM)) return resolve(false)
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const rect = canvas.getBoundingClientRect()
        resolve(canvas.isConnected && canvas.checkVisibility({visibilityProperty:true}) &&
          rect.width > 0 && rect.height > 0 && !gl.isContextLost())
      }))
    })
    observer.observe(document.body,{childList:true,subtree:true})
  }))
  await enterFarm(page)
  expect(await rendered).toBe(true)
  expect(errors).toEqual([])
  return errors
}

for (const [width,height] of [[1366,768],[768,1024],[844,390],[667,375],[1024,768],[1920,1080]] as const) {
  test.describe(`${width}x${height}`, () => {
    test.use({ viewport: { width, height }, hasTouch: width <= 844, isMobile: width <= 844 })
    test('renders WebGL2 without overflow', async ({ page, browser }, info) => {
      // On software WebGL the frame and screenshot took up to 74 s together.
      test.setTimeout(120_000)
      if (width === 1366) await traceOpening(page)
      // This is a HUD geometry check. Keep both rendered frames and read
      // the GL renderer and bounds together before another expensive frame.
      const errors = await openLake(page, 'V2', true)
      const { elements, gpu, overlaps } = await page.locator('header, footer, nav, .stick:visible, .actions:visible, .place, footer button, canvas').evaluateAll((nodes, mobile) => {
        const gl = document.querySelector('canvas')!.getContext('webgl2')!
        const extension = gl.getExtension('WEBGL_debug_renderer_info')
        const gpu = gl.getParameter(extension ? extension.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
        const bounds = mobile ? ['.stick', 'footer', '.actions'].map(css => document.querySelector(css)!.getBoundingClientRect()) : []
        return {
          elements: nodes.map(n => n.getBoundingClientRect().toJSON()),
          gpu,
          overlaps: bounds.some((a,i) => bounds.some((b,j) =>
            i !== j && a.bottom > b.top && b.bottom > a.top && a.right > b.left && b.right > a.left)),
        }
      }, width <= 844)
      if (width === 1366) console.log('[wake] checking bounds',elements.length)
      for (const rect of elements) {
        expect(rect.left).toBeGreaterThanOrEqual(0)
        expect(rect.top).toBeGreaterThanOrEqual(0)
        expect(rect.bottom).toBeLessThanOrEqual(height)
        expect(rect.right).toBeLessThanOrEqual(width)
      }
      if (width <= 844) expect(overlaps).toBe(false)
      const name = info.project.name
      const prefix = name === 'chromium' ? '' : name + '-'
      if (width === 1366) console.log(name, browser.version(), gpu)
      await page.screenshot({ path: `test-results/scene/${prefix}${width}x${height}.png` })
      expect(errors).toEqual([])
    })
  })
}

// Read back the view matrix sent to WebGL. No test-only state is exposed by the app.
async function view(page: Page) {
  return page.locator('canvas').evaluate(canvas => {
    const gl = (canvas as HTMLCanvasElement).getContext('webgl2')!
    const program = gl.getParameter(gl.CURRENT_PROGRAM)
    const uniform = gl.getUniformLocation(program, 'viewMatrix')
    if (!uniform) throw new Error('No view matrix')
    return Array.from<number>(gl.getUniform(program, uniform))
  })
}

async function frames(page: Page, count = 3) {
  await page.evaluate(async n => {
    for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame)
  }, count)
}

test('desktop movement, drag, reset, blur and settings survive reload', async ({ page }) => {
  const errors = await openLake(page)
  await porch(page)
  const initial = await view(page)
  await page.keyboard.down('w')
  await expect.poll(async () => (await view(page))[14]).toBeGreaterThan(initial[14]!)
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.up('w')
  await settingsGroup(page, 'Điều khiển')
  await page.getByRole('slider', { name: /Độ nhạy camera/ }).press('ArrowRight')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Tiếp tục' }).click()
  await frames(page)
  const resumed = await view(page)
  await frames(page)
  expect(await view(page)).toEqual(resumed)
  await page.mouse.move(620, 305)
  await page.mouse.down()
  await page.mouse.move(770, 300)
  await page.mouse.up()
  await expect.poll(async () => (await view(page))[0]).toBeLessThan(1)
  await page.getByRole('button', { name: 'Đặt lại góc nhìn' }).click()
  await expect.poll(() => view(page)).toEqual(initial)
  await page.reload()
  await enterFarm(page)
  await page.getByRole('button', { name: 'Tạm dừng' }).click()
  await settingsGroup(page, 'Điều khiển')
  await expect(page.getByRole('slider', { name: /Độ nhạy camera/ })).toHaveValue('1.1')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  expect(errors).toEqual([])
})

test.describe('touch controls', () => {
  test.use({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true })
  test('simultaneous stick and swipe, cancel releases both', async ({ page }) => {
    const errors = await openLake(page)
    await porch(page)
    const session = await page.context().newCDPSession(page)
    const stick = await page.locator('.stick').boundingBox()
    const left = { id: 1, x: stick!.x + 56, y: stick!.y + 18 }
    const right = { id: 2, x: 590, y: 200 }
    const initial = await view(page)
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [left,right] })
    await session.send('Input.dispatchTouchEvent', { type: 'touchMove',
      touchPoints: [left, { ...right, x: 715 }] })
    await expect.poll(async () => (await view(page))[0]).toBeLessThan(.99)
    await session.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] })
    await frames(page)
    const stopped = await view(page)
    expect(stopped[14]).toBeGreaterThan(initial[14]!)
    await frames(page)
    expect(await view(page)).toEqual(stopped)
    await utilities(page)
    await page.getByRole('button', { name: 'Đặt lại góc nhìn' }).tap()
    await expect.poll(() => view(page)).toEqual(initial)
    expect(errors).toEqual([])
  })
})

test('desktop movement with hotbar, targeted light, mouse click and cancel',async({page})=>{
  const errors=await openLake(page,'V6')
  await porch(page)
  await page.keyboard.press('4')
  await expect(page.getByRole('button',{name:'Bình tưới'})).toHaveAttribute('aria-pressed','true')
  await page.mouse.move(430,300)
  await page.mouse.down()
  await page.mouse.move(634,300)
  await page.mouse.up()
  await expect(page.locator('.feedback')).toContainText('Tắt · Đèn hiên')
  await page.keyboard.press('e')
  await expect(page.locator('.feedback')).toContainText('Thắp · Đèn hiên')
  await page.mouse.click(520,300)
  await expect(page.locator('.feedback')).toContainText('Tắt · Đèn hiên')
  await page.mouse.click(520,300,{button:'right'})
  await expect(page.getByRole('button',{name:'Bàn tay'})).toHaveAttribute('aria-pressed','true')
  await page.keyboard.press('h')
  await expect(page.locator('footer')).toBeHidden()
  await page.getByRole('button',{name:'Hiện giao diện'}).click()
  await expect(page.locator('footer')).toBeVisible()
  expect(errors).toEqual([])
})

test.describe('touch action',()=>{
  test.use({ viewport: {width:667,height:375},isMobile:true,hasTouch:true })
  test('select tool, aim, move and act with three pointers',async({page})=>{
    const errors=await openLake(page,'V6')
    await porch(page)
    const cdp=await page.context().newCDPSession(page)
    await page.getByRole('button',{name:'Cần câu'}).tap()
    await expect(page.getByRole('button',{name:'Cần câu'})).toHaveAttribute('aria-pressed','true')
    const stick=(await page.locator('.stick').boundingBox())!
    const hand=(await page.locator('.action').boundingBox())!
    const left={id:1,x:stick.x+56,y:stick.y+55}
    const right={id:2,x:280,y:145}
    const action={id:3,x:hand.x+32,y:hand.y+32}
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[left,right]})
    right.x+=204
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[left,right]})
    await expect(page.locator('.feedback')).toContainText('Tắt · Đèn hiên')
    const start=await view(page)
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[left,right,action]})
    await expect(page.locator('.feedback')).toContainText('Thắp · Đèn hiên')
    await expect.poll(async()=>(await view(page))[14]).toBeGreaterThan(start[14]!)
    await cdp.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]})
    await frames(page)
    const end=await view(page)
    await frames(page)
    expect(await view(page)).toEqual(end)
    await page.getByRole('button',{name:'Bỏ dụng cụ'}).tap()
    await expect(page.getByRole('button',{name:'Bàn tay'})).toHaveAttribute('aria-pressed','true')
    expect(errors).toEqual([])
  })
})

test('missing WebGL2 gives an actionable fallback', async ({ page }) => {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext = function(this: HTMLCanvasElement, id: string, options?: unknown) {
      return id === 'webgl2' ? null : Reflect.apply(get, this, [id, options])
    } as typeof get
  })
  await page.goto('/')
  await expect(page.getByRole('alert')).toContainText('Cần WebGL 2')
  const reload = page.getByRole('button', { name: 'Tải lại' })
  await expect(reload).toBeFocused()
  for (const key of ['Tab','Shift+Tab','Escape','i']) {
    await page.keyboard.press(key)
    await expect(reload).toBeFocused()
  }
  await expect(page.locator('canvas')).toHaveCount(0)
})

test('context loss stops the scene and allows a clean reload', async ({ page }) => {
  await openLake(page)
  await page.locator('canvas').evaluate(canvas => {
    const gl = (canvas as HTMLCanvasElement).getContext('webgl2')!
    gl.getExtension('WEBGL_lose_context')!.loseContext()
  })
  await expect(page.getByRole('alert')).toContainText('Mất kết nối')
  await page.getByRole('button', { name: 'Tải lại' }).click()
  await expect(page.locator('canvas')).toBeVisible()
})

test('invalid local settings are preserved with session-only fallback', async ({ page }) => {
  await page.addInitScript(key => localStorage.setItem(key, '{bad'), storage.settings)
  await openLake(page, 'V2', true)
  await page.keyboard.press('Escape')
  await settingsGroup(page, 'Điều khiển')
  await expect(page.getByRole('dialog')).toContainText('chỉ áp dụng cho phiên này')
  await page.getByRole('slider', { name: /Độ nhạy camera/ }).press('ArrowRight')
  expect(await page.evaluate(key => localStorage.getItem(key), storage.settings)).toBe('{bad')
})

test('fullscreen toggles and visibility loss pauses the scene', async ({ page }) => {
  const errors = await openLake(page)
  await page.getByRole('button', { name: 'Toàn màn hình' }).click()
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true)
  await page.getByRole('button', { name: 'Thoát toàn màn hình' }).click()
  await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(false)
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true })
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await expect(page.getByRole('dialog')).toBeVisible()
  expect(errors).toEqual([])
})

test.describe('11.7C phone rotation', () => {
  test.use({ viewport:{width:390,height:844}, hasTouch:true, isMobile:true })

  test('portrait boot, blocked input, repeated turns and menu focus', async ({page}, info) => {
    await page.goto('/?env=V2')
    const overlay = page.locator('dialog.phone-overlay:modal')
    const original = await page.evaluateHandle(() => document)
    await expect(overlay).toHaveAccessibleName('Xoay điện thoại để tiếp tục')
    await expect(overlay).toHaveAccessibleDescription('Một góc nhỏ bình yên đang chờ bạn.')
    await expect(overlay).toBeFocused()
    await expect(overlay.locator('.turn-phone')).toHaveCSS('animation-name','turn-phone')
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({path:info.outputPath('launch.png')})
    await page.touchscreen.tap(195,550)
    await page.keyboard.press('Escape')
    await page.keyboard.press('Enter')
    await expect(overlay).toBeFocused()
    await expect(page.locator('canvas')).toHaveCount(0)
    await page.setViewportSize({width:844,height:390})
    await expect(overlay).toHaveCount(0)
    await page.locator('.landing [data-return=settings]').tap()
    await settingsGroup(page, 'Điều khiển')
    const panel = page.locator('dialog.settings')
    const button = panel.locator('button:visible').first()
    await button.focus()
    const originalPanel = await panel.elementHandle()
    await page.emulateMedia({reducedMotion:'reduce'})
    for (const width of [320,390,430]) {
      await page.setViewportSize({width,height:width*2})
      await expect(overlay.locator('.turn-phone')).toHaveCSS('animation-name','none')
      expect(await overlay.boundingBox()).toEqual({x:0,y:0,width,height:width*2})
      await page.keyboard.press('Escape')
      await page.keyboard.press('Tab')
      await page.touchscreen.tap(10,10)
      await expect(overlay).toBeFocused()
      await page.setViewportSize({width:844,height:390})
      await expect(overlay).toHaveCount(0)
      await expect(button).toBeFocused()
      await expect(panel.locator('.group-3')).toBeVisible()
      expect(await originalPanel.evaluate(node => node.isConnected)).toBe(true)
    }
    expect(await original.evaluate(node => node === document)).toBe(true)
  })
})

test('11.7C device detection exempts desktop, large touch screens and tablet split view', async ({browser}) => {
  for (const [touch, width, screenWidth] of [[false,390,390],[true,600,600],[true,768,768],[true,390,820]] as const) {
    const page = await browser.newPage({hasTouch:touch, isMobile:touch,
      viewport:{width,height:960}, screen:{width:screenWidth,height:1024}})
    try {
      await page.goto('/?env=V2')
      await expect(page.locator('.landing')).toBeVisible()
      await expect(page.locator('.phone-overlay')).toHaveCount(0)
      await page.locator('.landing [data-return=settings]').click()
      await expect(page.locator('dialog.settings:modal')).toBeVisible()
    } finally {
      await page.close()
    }
  }
})

test('11.7E desktop dedication opens a modal letter without entering the farm', async ({page}) => {
  const errors = await boot(page, createFarm())
  const trigger = page.getByRole('button', {name:/A little world for Zuly — Snoopy/})
  const letter = page.getByRole('dialog', {name:'Dear Zuly,'})
  const close = letter.getByRole('button')
  const saved = await snapshot(page)
  await expect(trigger).toBeInViewport({ratio:1})
  await expect(letter).toBeHidden()
  await expect(trigger).toHaveText('A little world for Zuly')
  const strokes = trigger.locator('path')
  await expect(strokes).toHaveCount(8)
  await expect(strokes.last()).toHaveCSS('animation-name', 'zuly-pen')
  await expect(strokes.last()).toHaveCSS('animation-delay', '1.62s')
  await trigger.locator('svg').click()
  await expect(close).toBeFocused()
  await expect(letter.locator('p')).toHaveText([
    'Giữa một thế giới luôn vội vã, Snoopy muốn tạo ra một nơi mà thời gian có thể trôi chậm lại.',
    'Một căn nhà gỗ, một mặt hồ, những chiều mưa và vài bản nhạc dịu dàng.',
    'Một thế giới nhỏ, dành riêng cho Zuly.',
  ])
  await expect(letter.getByRole('img', {name:'Snoopy ♡'})).toBeVisible()
  await expect(letter.locator('.heart path')).toHaveCSS('animation-delay', '1.79s')
  await letter.locator('p').first().click()
  await page.keyboard.press('Tab')
  await expect(close).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()

  await page.locator('.landing button').last().focus()
  await page.keyboard.press('Tab')
  await expect(page.locator('.entrance .menu-music')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(page.locator('.entrance .language-button')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(trigger).toBeFocused()
  await page.keyboard.press('Enter')
  await close.click()
  await expect(trigger).toBeFocused()
  await trigger.click()
  // The backdrop must consume a click directly above the menu's primary action.
  const start = await page.locator('.landing .primary').boundingBox()
  await page.mouse.click(start!.x + 12, start!.y + 20)
  await expect(letter).toBeHidden()
  await expect(page.locator('.landing .primary')).toHaveText('Tiếp tục')
  await expect(page.locator('canvas')).toHaveCount(0)
  expect(await snapshot(page)).toEqual(saved)
  expect(errors).toEqual([])
})

test.describe('11.7E mobile landscape', () => {
  test.use({viewport:{width:844,height:390}, hasTouch:true, isMobile:true, reducedMotion:'reduce'})
  test('touch, reduced motion and rotation keep the letter usable', async ({page}) => {
    const errors = await boot(page)
    const trigger = page.getByRole('button', {name:/A little world for Zuly — Snoopy/})
    const letter = page.getByRole('dialog', {name:'Dear Zuly,'})
    for (const [width,height] of [[844,390],[667,375],[568,320]] as const) {
      await page.setViewportSize({width,height})
      await expect(trigger).toBeInViewport({ratio:1})
      const menu = await page.locator('.landing').boundingBox()
      expect((await trigger.boundingBox())!.x).toBeGreaterThan(menu!.x + menu!.width)
      await trigger.tap()
      await expect(letter).toBeInViewport({ratio:1})
      await expect(letter.getByRole('button')).toBeInViewport({ratio:1})
      expect(await letter.evaluate(el=>el.scrollWidth <= el.clientWidth && el.scrollTop === 0)).toBe(true)
      expect(await page.locator('.entrance').evaluate(el=>el.getAnimations({subtree:true}).length)).toBe(0)
      if (width === 844) {
        await page.setViewportSize({width:height,height:width})
        await expect(page.locator('.phone-overlay')).toBeVisible()
        await page.keyboard.press('Escape')
        await page.setViewportSize({width,height})
        await expect(page.locator('.phone-overlay')).toBeHidden()
        await expect(letter).toBeVisible()
      }
      await letter.locator('p').last().tap()
      await expect(letter).toBeVisible()
      await page.touchscreen.tap(10, height / 2)
      await expect(letter).toBeHidden()
    }
    await trigger.tap()
    await letter.getByRole('button').tap()
    await expect(letter).toBeHidden()
    await expect(page.locator('.landing .primary')).toHaveText('Chơi mới')
    expect(errors).toEqual([])
  })
})

test('PWA UI-04 keeps the desktop menu and checks install resources', {tag:'@cloud'}, async ({page})=>{
  const errors = await boot(page)
  await expect(page.locator('.landing')).toBeVisible()
  for (const viewport of [{width:1366,height:768},{width:640,height:380}]) {
    await page.setViewportSize(viewport)
    await expect(page.locator('.mode-launch')).toHaveCount(0)
    await settingsGroup(page,'Đồ họa')
    await expect(page.locator('.settings [data-return="gameMode"]')).toHaveCount(0)
    await expect(page.getByRole('button',{name:'Toàn màn hình'})).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.locator('.landing')).toBeVisible()
  }
  const resources = await page.evaluate(async()=>{
    const link = (rel:string)=>document.querySelector<HTMLLinkElement>('link[rel="'+rel+'"]')!.href
    const manifest = await (await fetch(link('manifest'))).json()
    const sizes = []
    for (const url of [link('apple-touch-icon'),...manifest.icons.map((icon:{src:string})=>icon.src)]) {
      const img = new Image()
      img.src=url
      await img.decode()
      sizes.push(img.naturalWidth+'x'+img.naturalHeight)
    }
    return {manifest,sizes}
  })
  expect(resources.manifest).toMatchObject({id:'/',start_url:'/',scope:'/',display:'standalone'})
  expect(resources.sizes).toEqual(['180x180','192x192','512x512','512x512'])
  expect(errors).toEqual([])
})

test.describe('PWA UI-04 mobile',()=>{
  test.use({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
  test('Game Mode install prompt, fullscreen, rotation and focus', {tag:'@cloud'}, async ({page})=>{
    const errors = await boot(page)
    const launcher = page.locator('.mode-launch')
    await expect(launcher).toBeVisible()
    expect(await launcher.evaluate(el=>el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight)).toBe(true)
    const offer = () => page.evaluate(()=>!window.dispatchEvent(Object.assign(
      new Event('beforeinstallprompt',{cancelable:true}),{
        prompt:async()=>{document.title+='!'; return {outcome:'dismissed'}}
      })))
    expect(await offer()).toBe(true)
    await launcher.tap()
    const panel = page.locator('.game-mode')
    const install = panel.getByRole('button',{name:'Cài Slow Life'})
    const original = await page.title()
    await install.tap()
    await expect(page).toHaveTitle(original+'!')
    await expect(install).toHaveCount(0)
    await panel.getByRole('button',{name:'Toàn màn hình'}).tap()
    await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(true)
    await panel.getByRole('button',{name:'Thoát toàn màn hình'}).tap()
    await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(false)
    await page.setViewportSize({width:390,height:844})
    await expect(page.locator('.phone-overlay')).toBeVisible()
    await page.setViewportSize({width:844,height:285})
    await expect(page.locator('.phone-overlay')).toHaveCount(0)
    await expect(panel).toBeVisible()
    expect(await offer()).toBe(true)
    await expect(install).toBeVisible()
    await page.evaluate(()=>window.dispatchEvent(new Event('appinstalled')))
    await expect(install).toHaveCount(0)
    await expect(panel).toContainText('Đã cài đặt.')
    await panel.locator('.back').tap()
    await expect(launcher).toBeFocused()
    expect(await snapshot(page)).toBeUndefined()
    expect(errors).toEqual([])
  })

  test('Home Screen offline launch uses matching chunks and retains the current farm', {tag:'@cloud'}, async ({page,context})=>{
    test.setTimeout(120_000)
    await page.addInitScript(key=>{
      if (location.protocol==='about:') return
      Object.defineProperty(navigator,'standalone',{value:true})
      if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify({
        schemaVersion:1, savedAt:1, revision:1, data:{sensitivity:1,wake:false}
      }))
    },storage.settings)
    const errors = await openLake(page,'V2',true)
    await page.keyboard.press('Escape')
    await expect(page.locator('dialog.pause')).toBeVisible()
    await page.evaluate(async()=>{ await navigator.serviceWorker.ready })
    const saved = await snapshot(page)
    expect(saved).toBeDefined()
    await page.goto('about:blank')
    await context.setOffline(true)
    await page.goto('/')
    await expect(page.locator('.landing .primary')).toHaveAccessibleName('Tiếp tục')
    expect(await snapshot(page)).toEqual(saved)
    const missing = await page.evaluate(async()=>{
      const name = (await caches.keys()).find(key=>key.startsWith('slow-life-static-'))!
      const cache = await caches.open(name)
      const manifest = await (await fetch('/manifest.webmanifest')).json()
      const urls = ['/index.html','/manifest.webmanifest','/apple-touch-icon.png',
        ...manifest.icons.map((item:{src:string})=>item.src),
        ...Array.from(document.querySelectorAll<HTMLScriptElement>('script[src]'),script=>script.src)]
      const results = await Promise.all(urls.map(url=>cache.match(url,{ignoreVary:true})))
      return urls.filter((_,i)=>!results[i]?.ok)
    })
    expect(missing).toEqual([])
    expect(errors).toEqual([])
  })
})
