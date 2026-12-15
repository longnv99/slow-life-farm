/* global window, document, MutationObserver, performance, requestAnimationFrame, IDBFactory, IDBObjectStore, WebGL2RenderingContext, HTMLCanvasElement, fetch, location, setTimeout, clearTimeout */
import { spawn } from 'node:child_process'
import console from 'node:console'
import { access, mkdir, mkdtemp, readFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import process from 'node:process'
import { chromium } from '@playwright/test'
import { createServer, preview } from 'vite'

// Same in-page probes in both modes. No sync GPU reads on the loading path.
function measure() {
  const now = () => Math.round(performance.now() * 10) / 10
  const m = { textures: [], gl: {}, passes: [], size: [window.innerWidth, window.innerHeight] }
  const observer = new MutationObserver(() => {
    if (!m.canvas && document.querySelector('.scene canvas')) m.canvas = now()
    if (!m.hud && document.querySelector('.aim')) m.hud = now()
  })
  observer.observe(document, { childList: true, subtree: true })
  function hook(proto, name, observe) {
    const original = proto[name]
    proto[name] = function (...args) {
      const t = performance.now()
      const result = original.apply(this, args)
      if (!m.frame) observe.call(this, result, args, performance.now() - t)
      return result
    }
  }
  hook(IDBFactory.prototype, 'open', (req) => {
    m.open = now()
    req.addEventListener('success', () => {
      m.db = now()
    })
  })
  hook(IDBObjectStore.prototype, 'get', (req) => {
    req.addEventListener('success', () => {
      m.read = now()
      if (req.result) m.restored = true
    })
  })
  const put = IDBObjectStore.prototype.put
  IDBObjectStore.prototype.put = function (...args) {
    const req = put.apply(this, args)
    this.transaction.addEventListener('complete', () => {
      m.saved ??= now()
    })
    return req
  }
  hook(HTMLCanvasElement.prototype, 'getContext', function (ctx, [type]) {
    if (type === '2d') m.textures.push([this.width, this.height, now()])
    if (type === 'webgl2' && this.isConnected) m.context ??= now()
  })
  const gl = WebGL2RenderingContext.prototype
  for (const key of [
    'compileShader',
    'linkProgram',
    'getProgramInfoLog',
    'getShaderInfoLog',
    'getProgramParameter',
    'getActiveUniform',
    'getUniformLocation',
    'texImage2D',
    'texSubImage2D',
    'bufferData',
  ]) {
    hook(gl, key, (_, args, dt) => {
      const stat = (m.gl[key] ??= [0, 0])
      stat[0]++
      stat[1] += dt
    })
  }
  let target = null,
    size = '',
    last = ''
  hook(gl, 'bindFramebuffer', (_, [type, value]) => {
    if (type !== gl.READ_FRAMEBUFFER) target = value
  })
  hook(gl, 'viewport', (_, [, , w, h]) => {
    size = w + 'x' + h
  })
  hook(gl, 'clear', () => {
    const pass = target ? size : 'main'
    if (pass !== last) m.passes.push([(last = pass), now()])
  })
  for (const key of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced']) {
    hook(gl, key, function () {
      m.lastDraw = now()
      if (target || m.main) return
      m.main = now()
      requestAnimationFrame(() => {
        m.frame = now()
        const ext = this.getExtension('WEBGL_debug_renderer_info')
        if (ext) m.gpu = this.getParameter(ext.UNMASKED_RENDERER_WEBGL)
      })
    })
  }
  async function report() {
    if (!m.frame || !m.hud || (!m.saved && now() - m.frame < 3500)) return requestAnimationFrame(report)
    observer.disconnect()
    const lake = performance.getEntriesByType('resource').find((r) => /\/Lake[-.]/.test(r.name))
    if (lake) m.lake = [lake.startTime, lake.responseEnd, lake.transferSize]
    m.marks = performance
      .getEntriesByType('measure')
      .filter((e) => e.name.startsWith('load-'))
      .map((e) => [e.name, e.startTime, e.duration])
    await fetch('/__timings', {
      method: 'POST',
      body: JSON.stringify(m, (_, v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : v)),
    })
    if (!location.hash) {
      location.hash = 'warm'
      location.reload()
    }
  }
  requestAnimationFrame(report)
}

const [, , label, source = '.', modes = 'prod,dev', variants = 'plain,debug', count = '3', build = 'dist'] =
  process.argv
if (!label || !/^[\w-]+$/.test(label))
  throw new Error('Usage: node tests/loading.mjs <run-name> [root] [prod,dev] [plain,debug] [pairs] [dist]')
const root = resolve(source)
const out = resolve('test-results', label)
await mkdir(out, { recursive: true })
const host = '127.0.0.1',
  port = 4186,
  url = 'http://' + host + ':' + port + '/'
const executablePath = process.env.LOAD_BROWSER || chromium.executablePath()
await access(executablePath)
for (const mode of modes.split(',')) {
  const dev = mode === 'dev'
  let record
  const html = await readFile(resolve(root, dev ? '.' : build, 'index.html'), 'utf8')
  function configure(s) {
    s.middlewares.use(async (req, res, next) => {
      if (req.url === '/__timings') {
        let data = ''
        for await (const chunk of req) data += chunk
        res.end('ok')
        record(JSON.parse(data))
      } else if (req.url === '/') {
        const content = dev ? await s.transformIndexHtml('/', html) : html
        res.setHeader('Content-Type', 'text/html; charset=utf-8')
        res.end(content.replace('<head>', '<head><script>(' + measure.toString() + ')()</script>'))
      } else next()
    })
  }
  const config = {
    root,
    plugins: [{ name: 'load-probes', configureServer: configure, configurePreviewServer: configure }],
    build: { outDir: build },
    server: { host, port, strictPort: true },
    preview: { host, port, strictPort: true },
  }
  const server = dev ? await createServer(config) : await preview(config)
  if (dev) await server.listen()
  try {
    for (const variant of variants.split(','))
      for (let i = 1; i <= Number(count); i++) {
        const rows = []
        let timeout, fail
        const done = new Promise((accept, reject) => {
          fail = reject
          timeout = setTimeout(() => reject(new Error('startup timeout')), 90000)
          record = (row) => {
            rows.push(row)
            console.log(label, mode, variant, i, rows.length, row.frame, row.hud, row.saved, row.passes)
            if (rows.length === 2) accept()
          }
        })
        const args = [
          '--enable-gpu',
          '--enable-unsafe-swiftshader',
          '--window-size=1366,768',
          '--no-first-run',
          '--disable-background-networking',
        ]
        const dir = await mkdtemp(join(tmpdir(), 'slow-life-load-'))
        let child, browser
        try {
          if (variant === 'plain') {
            child = spawn(executablePath, [...args, '--headless', '--user-data-dir=' + dir, url], {
              windowsHide: true,
              stdio: 'ignore',
            })
            child.once('error', fail)
          } else {
            browser = await chromium.launch({ executablePath, args })
            const context = await browser.newContext({ viewport: null })
            const page = await context.newPage()
            if (variant === 'debug') {
              await (await context.newCDPSession(page)).send('Debugger.enable')
              await context.tracing.start({ screenshots: true, snapshots: true })
            }
            page.on('pageerror', console.error)
            await page.goto(url)
          }
          await done
          await writeFile(join(out, [mode, variant, i].join('-') + '.json'), JSON.stringify(rows, null, 2))
          if (!rows[0].saved || !rows[1].restored) throw new Error('Warm reload did not restore a saved farm')
        } finally {
          clearTimeout(timeout)
          await browser?.close()
          if (child) {
            const stopped = new Promise((resolve) => child.once('exit', resolve))
            if (child.kill()) await stopped
          }
          await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 250 })
        }
      }
  } finally {
    await server.close()
  }
}
