/* global document, window, requestAnimationFrame */
// Single-use process. Vite initializes NODE_ENV during SSR and preview.
// Never initialize Vite or Playwright's probe browser in the selector.
import { chromium } from '@playwright/test'
import { args, channels } from './test-environment.mjs'

// A channel is an independent browser. Never fall back to the default
// executable when a branded channel is missing or unknown.
async function contextProbe(project) {
  const browser = await chromium.launch({ args, channel:channels[project] })
  try {
    const page = await browser.newPage()
    const info = await page.evaluate(() => {
      const gl = document.createElement('canvas').getContext('webgl2')
      const ext = gl?.getExtension('WEBGL_debug_renderer_info')
      return { webgl2:!!gl, renderer:ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : null }
    })
    return { ...info, version:browser.version() }
  } finally { await browser.close() }
}

// A clean page under the same build and rendering flags is the independent
// control for two walk failures. This observation never grants a test PASS.
async function walkControl() {
  const { createServer, preview } = await import('vite')
  const vite = await createServer({ configFile:false, server:{ middlewareMode:true, hmr:false }, optimizeDeps:{ noDiscovery:true } })
  let support
  try { support = await vite.ssrLoadModule('/tests/browser/support.ts') }
  finally { await vite.close() }
  const server = await preview({ preview:{ host:'127.0.0.1', port:4173, strictPort:true } })
  const report = { diagnostic:true, events:[], errors:[] }
  let browser
  try {
    browser = await chromium.launch({ args })
    const page = await browser.newPage({ baseURL:'http://127.0.0.1:4173', viewport:{width:1366,height:768} })
    page.setDefaultTimeout(15000)
    await support.trackScene(page)
    await page.addInitScript(() => {
      const events = window.trace = []
      const hud = new window.MutationObserver(() => {
        if (document.querySelector('footer')) {
          events.push({ event:'HUD', ms:performance.now() })
          hud.disconnect()
        }
      })
      hud.observe(document, { subtree:true, childList:true })
      window.addEventListener('keydown', e => {
        if (e.code !== 'KeyW') return
        const canvas = document.querySelector('.scene canvas')
        const gl = canvas.getContext('webgl2')
        const ext = gl.getExtension('WEBGL_debug_renderer_info')
        events.push({ event:'ready', renderer:ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) })
        // D107 observation, read only. A missing field means inconclusive.
        let node = canvas[Object.keys(canvas).find(k => k.startsWith('__reactFiber'))]
        while (node && !node.memoizedProps?.session) node = node.return
        const session = node?.memoizedProps?.session
        function record(event) {
          const z = window.view && new window.DOMMatrix(window.view).inverse().m43
          events.push({ event, ms:performance.now(), tick:session?.tick, status:session?.status, z })
        }
        record('keydown')
        requestAnimationFrame(function frame() {
          record('frame')
          if (events.length < 1024) requestAnimationFrame(frame)
        })
      })
    })
    try {
      // The route starts at P07, not at the post-H17 bed inside the cabin.
      report.errors = await support.openAtPorch(page)
      await support.walk(page, 'w', -18.2)
      report.outcome = 'arrived'
    } catch (error) { report.outcome = error.message }
    report.events = await page.evaluate(() => window.trace)
  } finally {
    await browser?.close()
    await server.close()
  }
  return report
}

const [kind, project] = process.argv.slice(2)
if (kind === 'walk') process.send(await walkControl())
else if (kind === 'context' && Object.hasOwn(channels,project)) process.send(await contextProbe(project))
else throw Error('Unknown probe')
