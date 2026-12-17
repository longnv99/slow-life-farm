import { expect, test } from '@playwright/test'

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
      if (!document.querySelector('footer')) return
      observer.disconnect()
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
    await expect(page.locator('footer')).toBeVisible()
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
