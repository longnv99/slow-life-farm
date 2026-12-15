/* global WebGL2RenderingContext, window, document, performance, requestAnimationFrame, DOMMatrix */
import { mkdir, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

// Run from the project root. A separate capture pass keeps screenshots out of the frame samples.
const out = 'test-results/' + process.argv[2]
await mkdir(out, { recursive: true })
const server = await preview({
  build: { outDir: process.argv[3] || 'dist' },
  preview: { host: '127.0.0.1', port: 4183, strictPort: true },
})
const browser = await chromium.launch({ args: ['--enable-gpu', '--enable-unsafe-swiftshader'] })
try {
  for (let i = 0; i <= 3; i++) {
    const page = await browser.newPage({
      viewport: { width: 1366, height: 768 },
      ...(!i && { recordVideo: { dir: out } }),
    })
    const log = []
    page.on('console', m => { if (m.text().includes('dropped')) log.push(m.text()) })
    await page.addInitScript(() => {
      const gl = WebGL2RenderingContext.prototype
      const views = new WeakSet()
      const get = gl.getUniformLocation
      gl.getUniformLocation = function (program, name) {
        const loc = get.call(this, program, name)
        if (loc && name === 'viewMatrix') views.add(loc)
        return loc
      }
      const set = gl.uniformMatrix4fv
      const view = new Float32Array(16)
      let mirror = false, draws = 0, ready = false
      gl.uniformMatrix4fv = function (loc, transpose, m) {
        if (views.has(loc)) {
          // Inverse translation of a rigid view. A reflected eye is below water.
          if (m[4]*m[12] + m[5]*m[13] + m[6]*m[14] > 0) mirror = true
          else {
            view.set(m)
            ready = true
          }
        }
        return set.apply(this, arguments)
      }
      for (const name of ['drawArrays','drawElements','drawArraysInstanced','drawElementsInstanced']) {
        const draw = gl[name]
        gl[name] = function () { draws++; return draw.apply(this, arguments) }
      }
      const frames = [], events = []
      for (const type of ['keydown','keyup','pointerdown','pointerup'])
        window.addEventListener(type, e => events.push([performance.now(), type, e.code]))
      function sample(t) {
        if (ready) {
          const eye = new DOMMatrix(view).inverse()
          frames.push([t, draws, Number(mirror), eye.m41, eye.m42, eye.m43, eye.m13])
        }
        draws = 0
        mirror = false
        requestAnimationFrame(sample)
      }
      requestAnimationFrame(sample)
      Object.assign(window, { framesLog: frames, eventsLog: events })
    })
    await page.goto('http://127.0.0.1:4183/')
    await page.waitForFunction(() => window.framesLog.length > 2)
    await page.waitForTimeout(3000)
    const cdp = await page.context().newCDPSession(page)
    const heap = async () => (await cdp.send('Runtime.getHeapUsage')).usedSize
    const before = await heap()
    const start = await page.evaluate(() => performance.now())
    const wait = ms => page.waitForTimeout(ms)
    const hold = async (key, ms) => {
      await page.keyboard.down(key)
      await wait(ms)
      await page.keyboard.up(key)
    }
    await wait(1000)
    await hold('w', 1300)
    await wait(600)
    await hold('s', 550)
    await wait(500)
    await page.mouse.move(520, 320)
    await page.mouse.down()
    await page.mouse.move(820, 320, { steps: 14 })
    await page.mouse.move(520, 320, { steps: 14 })
    await page.mouse.up()
    await wait(500)
    await hold('w', 7100)
    await wait(500)
    await page.keyboard.press('Space')
    await wait(900)
    await page.keyboard.press('6')
    await wait(1000)
    if (!i) await page.screenshot({ path: out + '/dock.png' })
    else {
      await wait(3000)
      await page.keyboard.press('1')
      await hold('s', 6000)
      for (let n = 0; n < 10; n++) {
        await hold('w', 600)
        await wait(600)
        await hold('s', 600)
        await wait(600)
      }
      await page.waitForFunction(t => performance.now() >= t + 60000, start)
    }
    const after = await heap()
    const data = await page.evaluate(() => {
      const gl = document.querySelector('canvas').getContext('webgl2')
      const ext = gl.getExtension('WEBGL_debug_renderer_info')
      return { gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
        frames: window.framesLog, events: window.eventsLog,
        bytes: ['navigation','resource'].flatMap(k => performance.getEntriesByType(k))
          .reduce((n,e) => n+e.transferSize, 0) }
    })
    await page.close()
    if (!i) await page.video().saveAs(out + '/movement.webm')
    const frames = data.frames.filter(f => f[0] >= start && f[0] < start + 60000)
    const intervals = frames.slice(1).map((f,j) => f[0]-frames[j][0])
    const sorted = intervals.slice().sort((a,b) => a-b)
    const q = p => sorted[Math.floor(p*sorted.length)]
    const draws = frames.map(f => f[1]).sort((a,b) => a-b)
    const result = { browser: browser.version(), gpu: data.gpu, bytes: data.bytes, readyFrame: data.frames[0][0],
      before, after, log, start, events: data.events, count: intervals.length,
      mean: intervals.length*1000/(frames.at(-1)[0]-frames[0][0]), median: 1000/q(.5),
      p95: q(.95), p99: q(.99), max: sorted.at(-1), over50: sorted.filter(v => v>50).length,
      spikes: intervals.flatMap((v,j) => v>100 ? [[frames[j][0],v]] : []),
      mirrorFrames: frames.filter(f => f[2]).length, medianDraw: draws[Math.floor(draws.length/2)],
      peakDraw: draws.at(-1), columns: 'ms,draws,mirror,x,y,z,inverseView[2]',
      samples: frames.filter((f,j) => j%30 === 0 || data.events.some(e => Math.abs(e[0]-f[0])<260)) }
    await writeFile(out + '/' + i + '.json', JSON.stringify(result, (k,v) =>
      typeof v === 'number' ? +v.toFixed(5) : v))
    process.stdout.write(JSON.stringify([i,result.mean,result.peakDraw,result.mirrorFrames,frames.at(-1)])+'\n')
  }
} finally {
  await browser.close()
  await server.close()
}
