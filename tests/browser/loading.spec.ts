import { enterFarm, saveReader, settingsGroup, snapshot, traceOpening } from './support'
import { expect, test } from '@playwright/test'

test('spawn waits for Lake, restoration and the main frame before enabling the HUD', async ({ page }) => {
  // Two WebGL starts. On software the first screen alone can take 18 s.
  test.setTimeout(240_000)
  const reader = await saveReader(page)
  await traceOpening(page)
  const hud = page.locator('header, nav, footer, .aim, .actions, .stick, .place, .feedback')
  const status = page.getByRole('status')
  const menu = page.getByRole('dialog', { name: 'Menu chính' })
  const beforePlay = async () => {
    await expect(hud).toHaveCount(0)
    await expect(page.locator('canvas, .wake-skip, .landed, .save-error')).toHaveCount(0)
    expect(await page.evaluate(() => performance.getEntriesByName('H17:start'))).toEqual([])
  }
  const loading = async (text: string) => {
    await expect(status).toBeVisible()
    await expect(status).toHaveText(text)
    await expect(hud).toHaveCount(0)
    // The app keeps an empty, closed Pause dialog mounted while reading.
    await expect(page.locator('dialog[open], dialog:visible')).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('data-bound', 'false')
  }
  let resume!: () => void
  const pending = new Promise<void>((resolve) => {
    resume = resolve
  })
  await page.route(
    /\/Lake-[^/]+\.js$/,
    async (route) => {
      await pending
      await route.continue()
    },
    { times: 1 },
  )
  // Dispatch a real key on the first visible skip button. Several locator
  // round trips can outlast the entire opening on a slow renderer.
  await page.exposeFunction('skipOpening', () => page.keyboard.down('Space'))
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const draw = gl.drawElementsInstanced
    let main = false
    gl.drawElementsInstanced = function (...args) {
      draw.apply(this, args)
      if (!main && !this.getParameter(this.FRAMEBUFFER_BINDING)) {
        main = true
        performance.mark('test:main')
      }
    }
    // Continue can use the offline cache and finish between two locator
    // calls. Sample the actual hit target at paint time on both entries.
    let sampled = false
    let requested = false
    let skipKey: KeyboardEvent | undefined
    window.addEventListener('keydown', event => {
      if (event.code === 'Space' && event.isTrusted && !event.repeat &&
          document.querySelector('.wake-skip') && !document.querySelector('footer'))
        skipKey = event
    })
    const observer = new MutationObserver(() => {
      const status = document.querySelector('.scene .opening-status[role=status]')
      if (!sampled && status) {
        sampled = true
        requestAnimationFrame(() => {
          const box = status.getBoundingClientRect()
          const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
          const progress = status.querySelector('progress')
          document.documentElement.dataset.cover = String(status.contains(top) && status.checkVisibility() &&
            status.textContent === 'Đang mở nông trại…' && !!progress?.checkVisibility() && !progress.hasAttribute('value'))
        })
      }
      const skip = document.querySelector<HTMLElement>('.wake-skip')
      if (!requested && skip?.checkVisibility() && skip.getBoundingClientRect().height) {
        requested = true
        document.documentElement.dataset.skipFrame = String(main && !document.querySelector('footer'))
        const veil = document.querySelector('.wake-veil')
        document.documentElement.dataset.scenic = String(!!veil && getComputedStyle(veil).backgroundImage.includes('url(')
          && !document.querySelector('.opening-status'))
        void (window as Window & { skipOpening?: () => Promise<void> }).skipOpening!()
      }
      const footer = document.querySelector('footer')
      if (!footer && !document.querySelector('dialog[open], .opening-status, .wake-skip')) return
      if (footer) {
        observer.disconnect()
        document.documentElement.dataset.accepted = String(skipKey?.defaultPrevented)
      }
      document.documentElement.dataset.firstFrame = String(main)
      // Probe the very first key at HUD commit, before passive effects can run.
      const shift = new KeyboardEvent('keydown', { code: 'ShiftLeft', cancelable: true })
      window.dispatchEvent(shift)
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ShiftLeft' }))
      document.documentElement.dataset.bound = String(shift.defaultPrevented)
    })
    observer.observe(document, { childList: true, subtree: true })
  })
  await page.goto('/?env=V2&quality=low', { waitUntil: 'domcontentloaded' })
  await expect(menu).toBeVisible()
  await beforePlay()
  expect(await snapshot(reader)).toBeUndefined()
  await menu.getByRole('button', { name: 'Chơi mới' }).click()
  await loading('Đang mở nông trại…')
  await page.keyboard.press('i')
  await page.keyboard.press('h')
  await loading('Đang mở nông trại…')
  await page.screenshot({ path: 'test-results/scene/opening.png' })
  console.log('[wake] release Lake')
  resume()
  const ready = async () => {
    await page.locator('footer').waitFor({state: 'visible'})
    // Observe the handoff together. On software, each serial protocol
    // round trip can spend another 5–9 seconds waiting on the renderer.
    const handoff = await page.evaluate(() => ({
      skipFrame: document.documentElement.dataset.skipFrame,
      cover: document.documentElement.dataset.cover,
      scenic: document.documentElement.dataset.scenic,
      accepted: document.documentElement.dataset.accepted,
      marks: ['test:main', 'H17:start', 'H17:complete'].map(name =>
        performance.getEntriesByName(name).length),
    }))
    expect(handoff).toEqual({ skipFrame: 'true', cover: 'true', scenic: 'true', accepted: 'true', marks: [1, 1, 1] })
    await page.keyboard.down('Space')
    await page.keyboard.up('Space')
    await Promise.all([
      expect(page.locator('.place')).toContainText('Nhà gỗ'),
      expect(page.locator('.wake-skip')).toHaveCount(0),
      expect(page.locator('html')).toHaveAttribute('data-bound', 'true'),
      expect(page.locator('.aim')).toBeVisible(),
      expect(page.locator('html')).toHaveAttribute('data-first-frame', 'true'),
      expect(status).toHaveCount(0),
      expect(page.getByRole('dialog')).toHaveCount(0),
    ])
  }
  await ready()
  await expect(page.locator('html')).toHaveAttribute('data-bound', 'true')

  // Hold the real open event on reload, after the renderer chunk has loaded.
  await page.addInitScript(() => {
    const open = indexedDB.open.bind(indexedDB)
    indexedDB.open = (...args) => {
      const request = open(...args)
      request.addEventListener(
        'success',
        (event) => {
          event.stopImmediatePropagation()
          window.addEventListener('restore', () => request.dispatchEvent(new Event('success')), {
            once: true,
          })
          document.documentElement.dataset.reading = 'true'
        },
        { once: true },
      )
      return request
    }
  })
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('data-reading', 'true')
  await loading('Đang đọc bản lưu…')
  await beforePlay()
  const saved = await snapshot(reader)
  expect(saved).toBeDefined()
  await page.keyboard.press('Tab')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await page.evaluate(() => window.dispatchEvent(new Event('restore')))
  await expect(menu).toBeVisible()
  await expect(status).toHaveCount(0)
  await beforePlay()
  await expect(page.locator('html')).toHaveAttribute('data-bound', 'false')
  expect(await snapshot(reader)).toEqual(saved)
  await page.setViewportSize({width:844, height:390})
  await menu.getByRole('button', { name: 'Tiếp tục' }).click()
  await ready()
  await page.keyboard.press('i')
  await expect(page.getByRole('dialog')).toBeVisible()
})

test('VA-08C H17 persisted lifecycle, lost context, P07 and intentional reload',async ({page})=>{
  // Initial load, full context restoration, P07 click and intentional reload.
  test.setTimeout(240_000)
  await traceOpening(page)
  // Trigger at the first visible opening, not after a second trip through
  // CDP. On a slow renderer that can already be a different player state.
  await page.addInitScript(()=>{
    let button: HTMLElement | null = null
    new MutationObserver(()=>{
      const skip=document.querySelector<HTMLElement>('.wake-skip')
      if(!skip || button===skip || !skip.getBoundingClientRect().height) return
      button=skip
      const canvas = document.querySelector('canvas')!
      if(!sessionStorage.lost){
        sessionStorage.lost='yes'
        const extension=canvas.getContext('webgl2')!.getExtension('WEBGL_lose_context')!
        canvas.addEventListener('webglcontextlost',()=>{
          document.documentElement.dataset.contextLost='true'
          window.addEventListener('recover',()=>extension.restoreContext(),{once:true})
        },{once:true})
        extension.loseContext()
      }else{
        const event=new KeyboardEvent('keydown',{code:'Space',cancelable:true})
        window.dispatchEvent(event)
        window.dispatchEvent(new KeyboardEvent('keyup',{code:'Space'}))
        document.documentElement.dataset.skipped=String(event.defaultPrevented)
      }
    }).observe(document,{childList:true,subtree:true})
  })
  await page.goto('/?quality=low&env=V6')
  await enterFarm(page)
  const skip = page.locator('.wake-skip'), hud = page.locator('footer')
  // The failure is injected only after the first screen pass. The alert
  // deadline belongs to WebGL loss, not to the start of navigation.
  await page.waitForFunction(()=>document.documentElement.dataset.contextLost==='true')
  await expect(page.getByRole('alert')).toContainText('Mất kết nối')
  await expect(hud).toHaveCount(0)
  await page.evaluate(()=>window.dispatchEvent(new Event('recover')))
  await hud.waitFor()
  await expect(page.locator('html')).toHaveAttribute('data-skipped','true')
  await page.getByRole('button',{name:'Đặt lại góc nhìn'}).click()
  await expect(page.locator('.place')).toContainText('Hiên nhà')
  await page.evaluate(()=>{
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
    window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))
  })
  await hud.waitFor()
  await expect(skip).toHaveCount(0)
  expect(await page.evaluate(()=>performance.getEntriesByName('H17:complete').length)).toBe(1)
  await page.reload()
  await enterFarm(page)
  await hud.waitFor()
  await expect(page.locator('html')).toHaveAttribute('data-skipped','true')
  await expect(page.locator('.place')).toContainText('Nhà gỗ')
})

test.describe('touch H17',()=>{
  test.use({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
  test('VA-08C repeated taps, disabled audio and animation off', async ({page})=>{
    // Two entries and real touch delivery on the rendered scene.
    test.setTimeout(180_000)
    const skip = page.locator('.wake-skip')
    await traceOpening(page)
    await page.exposeFunction('firstButton', async (box: DOMRect) => {
      await Promise.all(Array.from({length:3},()=>page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)))
    })
    await page.addInitScript(()=>{
      Object.defineProperty(window,'AudioContext',{value:undefined})
      // Arrange input between frames, like P08. On SwiftShader the compositor
      // took 13.25 s to deliver a burst to a button visible for 10.13 s.
      // Yield only while dispatching to the mounted target. No simulated
      // events, clock changes, or control over the resulting game state.
      const frame = window.requestAnimationFrame.bind(window)
      let delivering = false
      window.requestAnimationFrame = callback => frame(function next(time) {
        if (delivering) frame(next)
        else callback(time)
      })
      let taps = 0
      window.addEventListener('touchstart',event=>{
        if (!event.isTrusted) return
        document.documentElement.dataset.tapCount=String(++taps)
        performance.mark('test:touch-'+taps)
      },{capture:true,passive:true})
      new MutationObserver((_,obs)=>{
        const el=document.querySelector('.wake-skip')
        if(!el) return
        obs.disconnect()
        el.addEventListener('click', event => {
          if (event.isTrusted && !performance.getEntriesByName('H17:complete').length)
            document.documentElement.dataset.tapped='true'
        },{once:true})
        const report=(window as Window & {firstButton?:(box:DOMRect)=>Promise<void>}).firstButton!
        document.documentElement.dataset.touchHeight=String(el.getBoundingClientRect().height)
        // Keep native pacing on devices. Only the measured software renderer
        // needs a scheduling barrier for this functional input check.
        const gl = document.querySelector('canvas')!.getContext('webgl2')!
        const ext = gl.getExtension('WEBGL_debug_renderer_info')
        delivering = !!ext && /SwiftShader/i.test(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL))
        if (delivering) performance.mark('test:touch-between-frames')
        void report(el.getBoundingClientRect().toJSON()).finally(() => {
          delivering = false
          window.requestAnimationFrame = frame
        })
      }).observe(document,{subtree:true,childList:true})
    })
    await page.goto('/?env=V5&quality=low')
    await enterFarm(page)
    await page.locator('footer').waitFor()
    expect(Number(await page.locator('html').getAttribute('data-touch-height'))).toBeGreaterThanOrEqual(48)
    await expect(page.locator('html')).toHaveAttribute('data-tap-count','3')
    await expect(page.locator('html')).toHaveAttribute('data-tapped','true')
    await expect(page.locator('.place')).toContainText('Nhà gỗ')
    await expect(page.locator('footer button')).toHaveAccessibleName('Máy ảnh')
    await expect(page.getByRole('button',{name:'Tương tác',exact:true})).toBeVisible()
    await expect(page.locator('.actions [aria-label="Bỏ dụng cụ"]')).toBeHidden()
    await page.getByRole('button',{name:'Tạm dừng'}).tap()
    await settingsGroup(page, 'Chuyển động')
    await page.getByRole('button',{name:'Hoạt cảnh thức giấc'}).tap()
    await page.reload()
    await enterFarm(page)
    await page.locator('footer').waitFor()
    await expect(skip).toHaveCount(0)
    const duration=await page.evaluate(()=>performance.getEntriesByName('H17:complete')[0]!.startTime-
      performance.getEntriesByName('H17:start')[0]!.startTime)
    expect(duration).toBeLessThan(100)
    await expect(page.locator('.place')).toContainText('Nhà gỗ')
  })
})
