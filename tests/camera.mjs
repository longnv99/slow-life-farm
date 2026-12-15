/* global WebGL2RenderingContext, window, document, performance, requestAnimationFrame */
import { mkdir, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

// Measure browser event -> first changed main view submission, never the reflection.
// At 30 Hz gate rAF callbacks in pairs on a 60 Hz host. Keep real elapsed time.
function instrument(hz) {
  const raf = window.requestAnimationFrame.bind(window)
  if (hz === 30) {
    let last = -Infinity
    window.requestAnimationFrame = callback => {
      function frame(t) {
        if (last === t || t - last >= 25) {
          last = t
          callback(t)
        } else raf(frame)
      }
      return raf(frame)
    }
  }
  const gl = WebGL2RenderingContext.prototype
  const views = new WeakSet()
  const get = gl.getUniformLocation, upload = gl.uniformMatrix4fv
  gl.getUniformLocation = function (program, name) {
    const loc = get.call(this, program, name)
    if (loc && name === 'viewMatrix') views.add(loc)
    return loc
  }
  const events = [], frames = []
  let yaw, pending, initial, frameId = 0
  function count(t) {
    frameId++
    if (events.length) frames.push(t)
    requestAnimationFrame(count)
  }
  requestAnimationFrame(count)
  window.addEventListener('pointermove', e => {
    if (!e.buttons) return
    pending = { type: e.pointerType, x: e.clientX, stamp: e.timeStamp,
      received: performance.now(), frame: frameId, from: yaw }
    events.push(pending)
  }, true)
  gl.uniformMatrix4fv = function (loc, transpose, m) {
    if (views.has(loc) && m[4]*m[12] + m[5]*m[13] + m[6]*m[14] < 0) {
      initial ??= Array.from(m)
      yaw = Math.atan2(-m[8], m[0])
      if (pending && Math.abs(yaw - pending.from) > 1e-6) {
        pending.changed = performance.now()
        pending.to = yaw
        pending.frames = frameId - pending.frame
        pending = undefined
      }
    }
    return upload.apply(this, arguments)
  }
  Object.assign(window, { capture: { events, frames, get yaw() { return yaw }, get initial() { return initial } } })
}

const out = 'test-results/' + process.argv[2]
await mkdir(out, { recursive: true })
const server = await preview({ build: { outDir: process.argv[3] || 'dist' },
  preview: { host: '127.0.0.1', port: 4184, strictPort: true } })
const browser = await chromium.launch({ args: ['--enable-gpu', '--enable-unsafe-swiftshader'] })
const p95 = a => a.toSorted((a,b) => a-b)[Math.ceil(a.length * .95)-1]
try {
  for (const touch of [false, true]) for (const hz of [60, 30]) {
    const viewport = touch ? { width: 844, height: 390 } : { width: 1366, height: 768 }
    const page = await browser.newPage({ viewport, isMobile: touch, hasTouch: touch })
    await page.addInitScript(instrument, hz)
    await page.goto('http://127.0.0.1:4184/')
    await page.waitForFunction(() => window.capture.yaw !== undefined)
    await page.waitForTimeout(3000)
    const cdp = await page.context().newCDPSession(page)
    const x = touch ? 490 : 720, y = touch ? 170 : 320
    const send = (type, dx) => cdp.send('Input.dispatchTouchEvent', {
      type, touchPoints: type === 'touchEnd' ? [] : [{ id: 1, x: x + dx, y }],
    })
    if (touch) await send('touchStart', 0)
    else {
      await page.mouse.move(x, y)
      await page.mouse.down()
    }
    for (let i = 0; i < 36; i++) {
      const dx = i % 2 ? 0 : 24
      if (touch) await send('touchMove', dx)
      else await page.mouse.move(x + dx, y)
      await page.waitForTimeout(95 + i % 7)
    }
    if (touch) await send('touchEnd', 0)
    else await page.mouse.up()
    const { events, frames, yaw, gpu, initial } = await page.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      return { ...window.capture, gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) }
    })
    const result = { browser: browser.version(), gpu, viewport, touch, hz, initial, count: events.length,
      fps: (frames.length-1)*1000/(frames.at(-1)-frames[0]),
      frameP95: p95(frames.slice(1).map((t,i) => t-frames[i])),
      deliveryP95: p95(events.map(e => e.received-e.stamp)),
      eventP95: p95(events.map(e => e.changed-e.stamp)),
      handlerP95: p95(events.map(e => e.changed-e.received)),
      fullTurns: events.filter(e => Math.abs(e.to + (e.x-x)*0.003) < 1e-6).length,
      cyclesP95: p95(events.map(e => e.frames)), yaw }
    await writeFile(out + '/' + (touch ? 'touch' : 'mouse') + hz + '.json',
      JSON.stringify({ ...result, events, frames }, null, 2))
    process.stdout.write(JSON.stringify(result) + '\n')
    if (events.length !== 36 || events.some(e => !e.changed || e.type !== (touch ? 'touch' : 'mouse')) ||
        Math.abs(yaw) > 1e-6 || result.fullTurns !== 36 ||
        result.eventP95 > 2000/hz || result.cyclesP95 > 2) process.exitCode = 1
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
