/* global WebGL2RenderingContext, requestAnimationFrame, window, document, devicePixelRatio, innerWidth, innerHeight, performance */
import console from 'node:console'
import process from 'node:process'
import { writeFile } from 'node:fs/promises'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

const server = await preview({ preview: { port: 4174, host: '127.0.0.1', strictPort: true } })
const browser = await chromium.launch({ channel: 'chrome' })
const folder = 'docs/evidence/01'
const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})

async function turn(dx, dy = 0) {
  await page.mouse.move(100, 300)
  await page.mouse.down()
  await page.mouse.move(100 + dx, 300 + dy, { steps: 8 })
  await page.mouse.up()
}

async function snap(name) {
  await page.waitForTimeout(500)
  const area = await page.locator('.place').textContent()
  console.log(name, area)
  await page.screenshot({ path: folder + '/' + name + '.png' })
}

async function walk(key, ms) {
  await page.keyboard.down(key)
  await page.waitForTimeout(ms)
  await page.keyboard.up(key)
  await page.waitForTimeout(250)
}

async function sample(seconds) {
  return page.evaluate(async (seconds) => {
    const times = [],
      draws = []
    let last = await new Promise(requestAnimationFrame)
    const start = last
    while (last - start < seconds * 1000) {
      window.draws = 0
      const now = await new Promise(requestAnimationFrame)
      draws.push(window.draws)
      times.push(now - last)
      last = now
    }
    times.sort((a, b) => a - b)
    draws.sort((a, b) => a - b)
    const mid = Math.floor(times.length * 0.5)
    return {
      ms: last - start,
      frames: times.length,
      medianFPS: 1000 / times[mid],
      meanFPS: (1000 * times.length) / (last - start),
      p95ms: times[Math.floor(times.length * 0.95)],
      medianDraws: draws[mid],
      maxDraws: draws.at(-1),
    }
  }, seconds)
}

try {
  await page.addInitScript(() => {
    const proto = WebGL2RenderingContext.prototype
    window.draws = 0
    for (const method of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const draw = proto[method]
      proto[method] = function (...args) {
        window.draws++
        return Reflect.apply(draw, this, args)
      }
    }
  })
  await page.goto('http://127.0.0.1:4174/')
  await page.waitForFunction(() => window.draws > 120)
  await page.waitForTimeout(2500)
  const info = await page.evaluate(() => {
    const gl = document.querySelector('canvas').getContext('webgl2')
    return {
      gpu: gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),
      dpr: devicePixelRatio,
      viewport: [innerWidth, innerHeight],
      transferBytes: ['navigation', 'resource']
        .flatMap((t) => performance.getEntriesByType(t))
        .reduce((n, r) => n + r.transferSize, 0),
    }
  })
  const report = { chrome: browser.version(), ...info }
  if (!process.argv.includes('--photos')) {
    report.porch = await sample(10)
    await page.keyboard.down('w')
    report.walkToDock = await sample(6)
    await page.keyboard.up('w')
    report.dock = await sample(10)
    console.log(report)
    await writeFile(folder + '/metrics.json', JSON.stringify(report, null, 2) + '\n')
  } else await walk('w', 6000)
  await page.keyboard.press('h')
  await snap('dock')
  await turn(1047, -51)
  await snap('cabin')
  await page.keyboard.press('h')
  const reset = async () => page.getByRole('button', { name: 'Đặt lại góc nhìn' }).click()
  await reset()
  await turn(204)
  await page.keyboard.press('e')
  await snap('lantern')
  await reset()
  await walk('w', 1910)
  await page.keyboard.down('Shift')
  await walk('d', 2800)
  await page.keyboard.up('Shift')
  await turn(1047, 63)
  await snap('garden')
  await walk('w', 1010)
  await turn(343, 156)
  await page.keyboard.press('4')
  await page.waitForTimeout(1250)
  await page.locator('.feedback').getByText(/Ô đất/).waitFor({ timeout: 2500 })
  await snap('plot')
  await reset()
  await walk('w', 1900)
  await page.keyboard.down('Shift')
  await walk('a', 3550)
  await page.keyboard.up('Shift')
  await turn(1010, -45)
  await snap('storage')
  await walk('w', 4200)
  await snap('workbench')
  await reset()
  await walk('w', 1900)
  await page.keyboard.down('Shift')
  await walk('d', 4910)
  await page.keyboard.up('Shift')
  await turn(985, -16)
  await walk('w', 2250)
  await snap('yard')
  if (errors.length) throw new Error(errors.join('\n'))
} finally {
  await browser.close()
  await server.close()
}
