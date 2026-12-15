/* global window, WebGL2RenderingContext, DOMMatrix, performance */
import { mkdir, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

// Capture two real input poses per slot. Hold presentation callbacks after
// the main pass reaches the same walking distance, never write the game pose.
const out = 'test-results/' + process.argv[2]
await mkdir(out, { recursive: true })
const server = await preview({
  build: { outDir: process.argv[3] || 'dist' },
  preview: { host: '127.0.0.1', port: 4184, strictPort: true },
})
const browser = await chromium.launch({ args: ['--enable-gpu', '--enable-unsafe-swiftshader'] })
try {
  const viewport = { width: 1366, height: 768 }
  const page = await browser.newPage({ viewport })
  const errors = [],
    samples = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const views = new WeakSet()
    const get = gl.getUniformLocation,
      set = gl.uniformMatrix4fv
    const state = (window.handsCapture = { walk: false, freeze: false })
    gl.getUniformLocation = function (program, name) {
      const loc = get.call(this, program, name)
      if (loc && name === 'viewMatrix') views.add(loc)
      return loc
    }
    gl.uniformMatrix4fv = function (loc, transpose, m) {
      if (views.has(loc) && m[4] * m[12] + m[5] * m[13] + m[6] * m[14] < 0) {
        const eye = new DOMMatrix(m).inverse()
        if (state.walk && eye.m43 <= -2.05) state.freeze = true
        state.eye = [eye.m41, eye.m42, eye.m43, performance.now()]
      }
      return set.apply(this, arguments)
    }
    const raf = window.requestAnimationFrame.bind(window)
    window.requestAnimationFrame = (callback) =>
      raf(function frame(t) {
        if (state.freeze) raf(frame)
        else callback(t)
      })
  })
  await page.goto('http://127.0.0.1:4184')
  await page.locator('footer').waitFor()
  const button = (name) => page.getByRole('button', { name, exact: true })
  const shot = async (name) => {
    samples.push({ name, eye: await page.evaluate(() => window.handsCapture.eye) })
    await page.screenshot({ path: out + '/' + name + '.jpg', quality: 94 })
  }
  for (let n = 1; n <= 6; n++) {
    await button('Đặt lại góc nhìn').click()
    await page.waitForTimeout(280)
    if (process.argv[4]) {
      await page.mouse.move(610, 190)
      await page.mouse.down()
      await page.mouse.move(610, 190 + Number(process.argv[4]), { steps: 6 })
      await page.mouse.up()
    }
    await page.keyboard.press(String(n))
    await page
      .locator('footer button[aria-pressed=true]')
      .and(page.locator('footer button').nth(n - 1))
      .waitFor()
    await page.waitForTimeout(1450)
    await shot('idle-' + n)
    await page.evaluate(() => {
      window.handsCapture.walk = true
    })
    await page.keyboard.down('w')
    await page.waitForFunction(() => window.handsCapture.freeze, null, { polling: 20 })
    await shot('walk-' + n)
    await page.keyboard.up('w')
    await page.evaluate(() => {
      window.handsCapture.walk = window.handsCapture.freeze = false
    })
    await page.waitForTimeout(230)
  }
  await writeFile(
    out + '/poses.json',
    JSON.stringify({ browser: browser.version(), viewport, samples, errors }, null, 2),
  )
  if (errors.length) throw Error(errors.join('\n'))
} finally {
  await browser.close()
  await server.close()
}
