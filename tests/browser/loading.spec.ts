import { expect, test, type Page } from '@playwright/test'

test('spawn waits for Lake, restoration and the main frame before enabling the HUD', async ({ page }) => {
  const hud = page.locator('header, nav, footer, .aim, .actions, .stick, .place, .feedback, dialog')
  const status = page.getByRole('status')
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
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const draw = gl.drawElementsInstanced
    let main = false
    gl.drawElementsInstanced = function (...args) {
      draw.apply(this, args)
      if (!main && !this.getParameter(this.FRAMEBUFFER_BINDING)) main = true
    }
    const observer = new MutationObserver(() => {
      const footer = document.querySelector('footer')
      if (!footer && !document.querySelector('dialog[open]')) return
      if (footer) observer.disconnect()
      document.documentElement.dataset.firstFrame = String(main)
      // Probe the very first key at HUD commit, before passive effects can run.
      const shift = new KeyboardEvent('keydown', { code: 'ShiftLeft', cancelable: true })
      window.dispatchEvent(shift)
      window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ShiftLeft' }))
      document.documentElement.dataset.bound = String(shift.defaultPrevented)
    })
    observer.observe(document, { childList: true, subtree: true })
  })
  await page.goto('/?env=V2', { waitUntil: 'domcontentloaded' })
  await expect(status).toBeVisible()
  await expect(hud).toHaveCount(0)
  await page.keyboard.press('i')
  await page.keyboard.press('h')
  await page.screenshot({ path: 'test-results/scene/opening.png' })
  resume()
  const ready = async () => {
    await expect(page.locator('.wake-skip')).toBeVisible()
    await expect(page.locator('footer')).toHaveCount(0)
    await page.keyboard.down('Space')
    await expect(page.locator('footer')).toBeVisible()
    await page.keyboard.down('Space')
    await page.keyboard.up('Space')
    await expect(page.locator('.place')).toContainText('Nhà gỗ')
    await expect(page.locator('.wake-skip')).toHaveCount(0)
    await expect(page.locator('html')).toHaveAttribute('data-bound', 'true')
    await expect(page.locator('.aim')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-first-frame', 'true')
    await expect(status).toHaveCount(0)
    await expect(page.getByRole('dialog')).toHaveCount(0)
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
  await expect(page.locator('canvas')).toBeVisible()
  await expect(status).toBeVisible()
  await expect(hud).toHaveCount(0)
  await page.keyboard.press('Tab')
  await page.evaluate(() => window.dispatchEvent(new Event('blur')))
  await page.evaluate(() => window.dispatchEvent(new Event('restore')))
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.locator('html')).toHaveAttribute('data-bound', 'false')
  await page.getByRole('button', { name: 'Tiếp tục' }).click()
  await ready()
  await page.keyboard.press('i')
  await expect(page.getByRole('dialog')).toBeVisible()
})

// Preserve the timing of both navigations, even if the test deadline
// interrupts the second one before the next footer becomes observable.
async function traceOpening(page: Page) {
  const start=Date.now()
  page.on('console',msg=>{
    if(msg.text().startsWith('[wake]')) console.log(Date.now()-start,msg.text())
  })
  await page.addInitScript(()=>{
    const trace=(stage:string)=>console.log('[wake]',stage,Math.round(performance.now()))
    trace('document')
    new PerformanceObserver(list=>{
      for(const mark of list.getEntries()) trace(mark.name)
    }).observe({entryTypes:['mark']})
    new MutationObserver((_,observer)=>{
      if(!document.querySelector('footer')) return
      trace('footer')
      observer.disconnect()
    }).observe(document,{childList:true,subtree:true})
  })
}

test('VA-08C H17 persisted lifecycle, lost context, P07 and intentional reload',async ({page})=>{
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
        canvas.addEventListener('webglcontextlost',()=>window.addEventListener('recover',
          ()=>extension.restoreContext(),{once:true}),{once:true})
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
  const skip = page.locator('.wake-skip'), hud = page.locator('footer')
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
  await hud.waitFor()
  await expect(page.locator('html')).toHaveAttribute('data-skipped','true')
  await expect(page.locator('.place')).toContainText('Nhà gỗ')
})

test.describe('touch H17',()=>{
  test.use({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
  test('VA-08C repeated taps, disabled audio and animation off', async ({page})=>{
    const skip = page.locator('.wake-skip')
    await traceOpening(page)
    let send!: (box: DOMRect)=>void
    const position=new Promise<DOMRect>(resolve=>{send=resolve})
    await page.exposeFunction('firstButton',send)
    await page.addInitScript(()=>{
      Object.defineProperty(window,'AudioContext',{value:undefined})
      new MutationObserver((_,obs)=>{
        const el=document.querySelector('.wake-skip')
        if(!el) return
        obs.disconnect()
        el.addEventListener('click',()=>{document.documentElement.dataset.tapped='true'},{once:true})
        const report=(window as Window & {firstButton?:(box:DOMRect)=>void}).firstButton!
        report(el.getBoundingClientRect().toJSON())
      }).observe(document,{subtree:true,childList:true})
    })
    await page.goto('/?env=V5')
    const box=await position
    expect(box.height).toBeGreaterThanOrEqual(48)
    for (let i=0;i<3;i++) await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
    await page.locator('footer').waitFor()
    await expect(page.locator('html')).toHaveAttribute('data-tapped','true')
    await expect(page.locator('.place')).toContainText('Nhà gỗ')
    await expect(page.locator('footer [aria-pressed=true]')).toHaveAccessibleName('Bàn tay')
    await page.getByRole('button',{name:'Tạm dừng'}).tap()
    await page.getByRole('button',{name:'Thức giấc bật'}).tap()
    await page.reload()
    await page.locator('footer').waitFor()
    await expect(skip).toHaveCount(0)
    const duration=await page.evaluate(()=>performance.getEntriesByName('H17:complete')[0]!.startTime-
      performance.getEntriesByName('H17:start')[0]!.startTime)
    expect(duration).toBeLessThan(100)
    await expect(page.locator('.place')).toContainText('Nhà gỗ')
  })
})
