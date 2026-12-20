/* global window, document, HTMLCanvasElement, WebGL2RenderingContext, IDBFactory, MutationObserver, performance, requestAnimationFrame */
// Observation only. Run from the repository root after a production build.
import { chromium } from 'playwright'
import { createServer, preview } from 'vite'
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import process from 'node:process'
import console from 'node:console'

function observe() {
  const events = []
  const log = (event, detail) => events.push({ ms: Math.round(performance.now()), event, ...detail })
  const hud = new MutationObserver(() => {
    if (!document.querySelector('footer')) return
    hud.disconnect()
    log('HUD')
  })
  hud.observe(document, { childList: true, subtree: true })
  const open = IDBFactory.prototype.open
  IDBFactory.prototype.open = function (...args) {
    const db = open.apply(this, args)
    db.addEventListener('success', () => log('db-open', { name: args[0] }))
    return db
  }

  let session
  const canvas = () => document.querySelector('.scene canvas')
  function state(event) {
    // Same production-only inspection as the visual replay. Do not drive the loop.
    const node = canvas()
    if (!session && node instanceof HTMLCanvasElement) {
      let fiber = node[Object.keys(node).find(key => key.startsWith('__reactFiber'))]
      while (fiber && !fiber.memoizedProps?.session) fiber = fiber.return
      session = fiber?.memoizedProps?.session
    }
    const eye = window.view && new window.DOMMatrix(window.view).inverse()
    log(event, { tick: session?.tick, status: session?.status, z: eye?.m43, draws: window.draws })
  }
  for (const event of ['keydown', 'keyup']) window.addEventListener(event, e => {
    if (e.code === 'KeyW') state(event)
  })
  const prototype = WebGL2RenderingContext.prototype
  for (const name of ['getUniformLocation', 'getUniform', 'getParameter']) {
    const read = prototype[name]
    prototype[name] = function (...args) {
      if (!session || (name === 'getParameter' && args[0] !== this.CURRENT_PROGRAM)) {
        return read.apply(this, args)
      }
      const t = performance.now()
      const result = read.apply(this, args)
      log(name, { duration: performance.now() - t })
      return result
    }
  }
  window.walkTrace = events
  window.observeFrames = () => {
    const gl = canvas().getContext('webgl2')
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const lake = performance.getEntriesByType('resource').find(e => e.name.includes('/Lake-'))
    log('ready', {
      renderer: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      lakeLoadedMs: lake?.responseEnd,
      size: [gl.drawingBufferWidth, gl.drawingBufferHeight],
    })
    state('start')
    requestAnimationFrame(function frame() {
      state('frame')
      requestAnimationFrame(frame)
    })
  }
}

const vite = await createServer({
  configFile: false, server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true },
})
const { open, trackScene, walk } = await vite.ssrLoadModule('/tests/browser/support.ts')
await vite.close()
const server = await preview({ preview: { host: '127.0.0.1', port: 4173, strictPort: true } })
let browser
try {
  browser = await chromium.launch({ args: ['--enable-gpu', '--enable-unsafe-swiftshader'] })
  const page = await browser.newPage({ baseURL: 'http://127.0.0.1:4173' })
  await trackScene(page)
  await page.addInitScript(observe)
  const report = {
    diagnostic: true,
    head: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    chunk: readdirSync('dist/assets').find(file => /^Lake-.*\.js$/.test(file)),
    browser: browser.version(),
  }
  try {
    report.errors = await open(page)
    await page.evaluate(() => window.observeFrames())
    await walk(page, 'w', -18.2)
    report.outcome = 'arrived'
    if (report.errors.length) process.exitCode = 1
  } catch (error) {
    report.outcome = error.message
    process.exitCode = 1
  }
  report.events = await page.evaluate(() => window.walkTrace)
  mkdirSync('test-results', { recursive: true })
  const path = mkdtempSync('test-results/walk-') + '/trace.json'
  writeFileSync(path, JSON.stringify(report, null, 2) + '\n')
  console.log(path, report.outcome)
} finally {
  await browser?.close()
  await server.close()
}
