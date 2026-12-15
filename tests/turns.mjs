/* global window, document, performance, MutationObserver, requestAnimationFrame, WebGL2RenderingContext */
import { writeFile } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

// Alternate builds in fresh browsers. Keep the cold turn and nine repeated turns separate.
function instrument() {
  const now = () => +performance.now().toFixed(2)
  const row = { frames: [], turns: [], waits: [], events: [] }
  new MutationObserver(() => {
    if (!row.hud && document.querySelector('footer')) row.hud = now()
  }).observe(document, { childList: true, subtree: true })
  const gl = WebGL2RenderingContext.prototype
  let drew = false, previous
  const draw = gl.drawElementsInstanced
  gl.drawElementsInstanced = function () {
    if (!drew && !this.getParameter(this.FRAMEBUFFER_BINDING)) drew = true
    return draw.apply(this, arguments)
  }
  function tick(t) {
    if (drew) row.readyFrame ??= t
    if (row.hud && t - previous > 40) row.frames.push([previous, +(t-previous).toFixed(2)])
    previous = t
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
  for (const name of ['getProgramInfoLog','getShaderInfoLog','getUniformLocation','texSubImage2D','bufferData']) {
    const original = gl[name]
    gl[name] = function () {
      const start = now()
      const result = original.apply(this, arguments)
      const duration = now() - start
      if (duration > 3) row.waits.push([start, name, +duration.toFixed(2)])
      return result
    }
  }
  const Audio = window.AudioContext
  window.AudioContext = class extends Audio {
    constructor(...args) {
      const start = now()
      super(...args)
      row.audio = [start, +(now()-start).toFixed(2)]
    }
  }
  for (const type of ['keydown','pointerdown','pointerup']) {
    window.addEventListener(type, e => {
      if (type === 'pointerdown') row.turns.push(now())
      row.events.push([type,e.timeStamp,now()])
    }, true)
  }
  Object.assign(window, { row })
}

const results = []
const orders = [['before','after'],['after','before'],['before','after']]
for (const [round,order] of orders.entries()) for (const id of order) {
  const server = await preview({ build: { outDir: id === 'before' ? process.argv[2] : 'dist' },
    preview: { host: '127.0.0.1', port: 4185, strictPort: true } })
  const browser = await chromium.launch({ args: ['--enable-gpu','--enable-unsafe-swiftshader'] })
  try {
    const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
    await page.addInitScript(instrument)
    await page.goto('http://127.0.0.1:4185/')
    await page.locator('footer').waitFor()
    await page.waitForTimeout(3000)
    if (round !== 1) {
      await page.keyboard.down('w')
      await page.waitForTimeout(1300)
      await page.keyboard.up('w')
      await page.waitForTimeout(600)
      await page.keyboard.down('s')
      await page.waitForTimeout(550)
      await page.keyboard.up('s')
      await page.waitForTimeout(500)
    }
    await page.mouse.move(520,320)
    for (let i=0; i<10; i++) {
      await page.mouse.down()
      await page.mouse.move(820,320,{ steps:14 })
      await page.mouse.move(520,320,{ steps:14 })
      await page.mouse.up()
      await page.waitForTimeout(150)
    }
    const row = await page.evaluate(() => window.row)
    results.push({ id, round, ...row })
    await writeFile(process.argv[3], JSON.stringify(results, null, 2))
    process.stdout.write(JSON.stringify([id,round,row.readyFrame,row.hud,row.audio,row.frames])+'\n')
  } finally {
    await browser.close()
    await server.close()
  }
}
