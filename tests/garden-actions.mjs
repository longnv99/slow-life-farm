/* global window, DOMMatrix, WebGL2RenderingContext */
import { mkdir, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

// Production build, normal keyboard and mouse route to plot 02. The
// stills step the browser clock. The clip uses unmodified wall time.
const out = 'test-results/' + process.argv[2]
const record = process.argv[4] === 'video'
const water = process.argv[5] === 'water'
await mkdir(out, { recursive: true })
const server = await preview({
  build: { outDir: process.argv[3] || 'dist' },
  preview: { host: '127.0.0.1', port: 4184, strictPort: true },
})
const browser = await chromium.launch({ args: ['--enable-gpu', '--enable-unsafe-swiftshader'] })
try {
  const viewport = { width: 1366, height: 768 }
  const page = await browser.newPage({
    viewport,
    ...(record ? { recordVideo: { dir: out, size: viewport } } : {}),
  })
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const views = new WeakSet()
    const get = gl.getUniformLocation,
      set = gl.uniformMatrix4fv
    gl.getUniformLocation = function (program, name) {
      const loc = get.call(this, program, name)
      if (loc && name === 'viewMatrix') views.add(loc)
      return loc
    }
    gl.uniformMatrix4fv = function (loc, transpose, m) {
      if (views.has(loc) && m[4] * m[12] + m[5] * m[13] + m[6] * m[14] < 0) {
        const eye = new DOMMatrix(m).inverse()
        window.eye = [eye.m41, eye.m42, eye.m43]
      }
      return set.apply(this, arguments)
    }
  })
  if (!record) await page.clock.install()
  await page.goto('http://127.0.0.1:4184')
  await page.locator('footer').waitFor()
  await page.waitForFunction(() => window.eye)
  async function walk(key, axis, end, direction) {
    await page.keyboard.down(key)
    await page.waitForFunction(
      ([axis, end, direction]) => (window.eye[axis] - end) * direction >= -0.2,
      [axis, end, direction],
    )
    await page.keyboard.up(key)
    await page.waitForTimeout(370)
    // A slow encoder can miss a release by a few steps. Walk back
    // along the same path if the resting eye overshot the bed.
    const rest = await page.evaluate(() => window.eye)
    if (Math.abs(rest[axis] - end) > 0.34 && (rest[axis] - end) * direction > 0) {
      const back = { w: 's', s: 'w', d: 'a' }[key]
      await page.keyboard.down(back)
      await page.waitForFunction(
        ([axis, end, direction]) => (window.eye[axis] - end) * direction < 0.21,
        [axis, end, direction],
      )
      await page.keyboard.up(back)
      await page.waitForTimeout(470)
    }
  }
  await walk('w', 2, -4.83, -1)
  await walk('d', 0, 10.96, 1)
  await walk('s', 2, -3.53, 1)
  await page.mouse.move(110, 270)
  await page.mouse.down()
  await page.mouse.move(1157, 513, { steps: 6 })
  await page.mouse.up()
  await page.keyboard.press('2')
  await page.waitForTimeout(950)
  const label = await page.locator('.feedback').textContent()
  const eye = await page.evaluate(() => window.eye)
  if (!label?.includes('Ô đất 02')) throw Error(JSON.stringify({ label, eye }))
  if (water) {
    await page.keyboard.press('e')
    await page.waitForTimeout(1020)
    await page.keyboard.press('3')
    await page.waitForTimeout(600)
    await page.keyboard.press('e')
    await page.waitForTimeout(910)
    await page.keyboard.press('4')
    await page.waitForTimeout(720)
  }
  const shots = water
    ? [
        ['carry', 0],
        ['lift', 128],
        ['start', 256],
        ['pour', 320],
        ['left', 384],
        ['right', 560],
        ['tail', 736],
        ['rest', 1264],
      ]
    : [
        ['idle', 0],
        ['prepare', 240],
        ['swing', 384],
        ['impact', 496],
        ['recovery', 688],
        ['rest', 992],
      ]
  if (record) {
    await page.keyboard.press('e')
    // Mouse-down on the can is an additional use/hold. Keep the
    // real-time clip to one E press. The stepped stills also exercise yaw.
    await page.waitForTimeout(1750)
  } else {
    await page.clock.pauseAt(new Date((await page.evaluate(() => Date.now())) + 500))
    let last = 0
    for (const [name, ms] of shots) {
      if (name === 'left') {
        await page.mouse.move(560, 320)
        await page.mouse.down()
        await page.mouse.move(458, 342, { steps: 3 })
      }
      if (name === 'right') {
        await page.mouse.move(640, 306, { steps: 5 })
        await page.mouse.up()
      }
      if (ms) await page.clock.runFor(ms - last)
      await page.screenshot({ path: out + '/' + name + '.jpg', quality: 94 })
      if (!ms) await page.keyboard.press('e')
      last = ms
    }
  }
  const result = await page.locator('.inspector').textContent()
  await writeFile(
    out + '/capture.json',
    JSON.stringify(
      {
        browser: browser.version(),
        viewport,
        eye,
        record,
        shots: record ? [] : shots,
        label,
        result,
        errors,
      },
      null,
      2,
    ),
  )
  if (!result?.includes(water ? 'Ẩm 40%' : 'Đã xới') || errors.length)
    throw Error(JSON.stringify({ result, errors }))
  await page.close()
} finally {
  await browser.close()
  await server.close()
}
