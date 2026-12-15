/* global WebGL2RenderingContext, window, performance, requestAnimationFrame, DOMMatrix */
import { mkdir, writeFile } from 'node:fs/promises'
import process from 'node:process'
import { chromium } from '@playwright/test'
import { preview } from 'vite'

const out = 'test-results/' + process.argv[2]
await mkdir(out, { recursive: true })
const server = await preview({ build: { outDir: process.argv[3] || 'dist' },
  preview: { host: '127.0.0.1', port: 4185, strictPort: true } })
const browser = await chromium.launch({ args: ['--enable-gpu', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } })
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype
    const get = gl.getUniformLocation, set = gl.uniformMatrix4fv
    const views = new WeakSet(), slow = [], keys = [], gaps = []
    const sources = new WeakMap(), variants = new WeakMap()
    const shader = gl.shaderSource, attach = gl.attachShader
    gl.shaderSource = function (s, source) {
      sources.set(s, source.match(/^#define (SHADER_TYPE|USE_\w+|DOUBLE_SIDED|OPAQUE|FLIP_SIDED).*$/gm))
      return shader.apply(this, arguments)
    }
    gl.attachShader = function (p, s) {
      variants.set(p, [...new Set([...(variants.get(p) || []), ...sources.get(s) || []])])
      return attach.apply(this, arguments)
    }
    let turn
    const drags = []
    window.addEventListener('pointerdown', () => { turn ??= performance.now() }, true)
    window.addEventListener('pointermove', e => {
      if (e.buttons && drags.length < 12) drags.push({ x: e.clientX, stamp: e.timeStamp, received: performance.now() })
    }, true)
    gl.getUniformLocation = function (program, name) {
      const loc = get.call(this, program, name)
      if (loc && name === 'viewMatrix') views.add(loc)
      return loc
    }
    let eye, pending, last = 0, frame = 0
    for (const key of ['getProgramParameter','getShaderParameter','getActiveUniform','linkProgram',
      'getProgramInfoLog','getAttribLocation','getUniformLocation','texImage2D','texSubImage2D','bufferData']) {
      const method = gl[key]
      gl[key] = function () {
        const start = performance.now()
        const result = method.apply(this, arguments)
        const ms = performance.now() - start
        if (eye && (ms > 3 || key === 'linkProgram')) slow.push({ start, key, ms,
          variant: variants.get(arguments[0]) })
        return result
      }
    }
    function tick(t) {
      frame++
      if (eye && t-last > 40) gaps.push([last,t-last])
      last = t
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
    window.addEventListener('keydown', e => {
      if (!/^Key[WASD]$/.test(e.code)) return
      pending = { key: e.code, stamp: e.timeStamp, received: performance.now(), frame, eye }
      keys.push(pending)
    }, true)
    gl.uniformMatrix4fv = function (loc, transpose, m) {
      if (views.has(loc) && m[4]*m[12]+m[5]*m[13]+m[6]*m[14] < 0) {
        const p = new DOMMatrix(m).inverse()
        eye = [p.m41,p.m43,Math.atan2(-m[8],m[0])]
        if (pending && Math.hypot(eye[0]-pending.eye[0],eye[1]-pending.eye[1]) > .0001) {
          pending.ms = performance.now()-pending.stamp
          pending.frames = frame-pending.frame
          pending.to = eye
          pending = undefined
        }
      }
      return set.apply(this, arguments)
    }
    Object.assign(window, { report: { keys, gaps, slow, drags, get turn() { return turn } } })
  })
  await page.goto('http://127.0.0.1:4185/')
  await page.locator('footer').waitFor()
  await page.waitForTimeout(3000)
  await page.mouse.move(420,320)
  await page.mouse.down()
  for (let i=0; i<40; i++) {
    const x = i%2 ? 420 : 760
    const key = 'wsad'[i%4]
    // On the first pass press W before the flock enters the frustum.
    if (!i) await page.mouse.move(500,320)
    else await page.mouse.move(x,320,{ steps: 5 })
    await page.keyboard.down(key)
    await page.mouse.move(x+40,320,{ steps: 5 })
    await page.keyboard.up(key)
    await page.waitForTimeout(210)
  }
  await page.mouse.up()
  const data = await page.evaluate(() => window.report)
  const p95 = key => data.keys.map(k => k[key]).sort((a,b) => a-b)[Math.ceil(data.keys.length*.95)-1]
  const result = { browser: browser.version(), responses: data.keys.filter(k=>k.ms).length,
    linkedDuringTurn: data.slow.filter(s => s.start >= data.turn && s.key === 'linkProgram').length,
    p95: p95('ms'), frames: p95('frames'), ...data }
  await writeFile(out+'/controls.json',JSON.stringify(result,null,2))
  process.stdout.write(JSON.stringify({ ...result, keys: undefined, slow: undefined, drags: undefined })+'\n')
  if (result.responses !== 40 || result.frames > 2 || result.p95 > 1000/30 || result.linkedDuringTurn)
    process.exitCode = 1
} finally {
  await browser.close()
  await server.close()
}
