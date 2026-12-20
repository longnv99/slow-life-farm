/* global document, window, requestAnimationFrame */
// Location and rendering are independent. A hint can restrict execution, never
// promote a masked, missing or software context to a physical GPU.
import { chromium } from '@playwright/test'

export const args = ['--enable-gpu', '--enable-unsafe-swiftshader']

export function location(env, platform, requested = 'auto') {
  if (!['auto','cloud','local','unknown'].includes(requested)) throw Error('Invalid --environment')
  const marker = ['CODEX_ENVIRONMENT_ID','CODEX_CAAS_SESSION_ID','CODESPACES','GITHUB_ACTIONS',
    'GITLAB_CI','BUILDKITE','CIRCLECI','CI'].find(k => env[k] && !/^(false|0)$/i.test(env[k]))
  if (requested !== 'auto') return { host:requested, reason:'--environment ' + requested }
  if (marker) return { host:'cloud', reason:marker }
  if (['win32','darwin'].includes(platform) || env.DISPLAY || env.WAYLAND_DISPLAY)
    return { host:'local', reason:'desktop OS or display' }
  return { host:'unknown', reason:'no Cloud marker or desktop signal' }
}

export function rendererType(value) {
  if (!value || typeof value !== 'string') return 'unknown'
  if (/swiftshader|llvmpipe|softpipe|software|lavapipe|basic render|microsoft warp|virtualbox|virtio|vmware/i.test(value)) return 'software'
  if (/\b(intel|nvidia|radeon|geforce|adreno|mali|apple (?:m\d|a\d|gpu)|amd (?:radeon|graphics)|iris xe)\b/i.test(value)) return 'hardware'
  return 'unknown'
}

const channels = { chromium:undefined, chrome:'chrome', edge:'msedge' }

export function browserProjects(names) {
  for (const name of names) if (!Object.hasOwn(channels,name)) throw Error('Unknown browser project: ' + name)
  return [...new Set(names)]
}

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

export async function detect(options, projects, needsTiming, probe = contextProbe,
  env = process.env, platform = process.platform) {
  const { host, reason } = location(env, platform, options.environment)
  const requested = options.renderer ?? 'auto'
  if (!['auto','hardware','software','unknown'].includes(requested)) throw Error('Invalid --renderer')
  const browsers = {}
  const reasons = [reason]
  if (options.diagnostic) reasons.push('diagnostic only, no acceptance or reuse')
  const needed = browserProjects([...projects, ...(needsTiming ? ['chromium'] : [])])
  const permitted = host === 'local' && !options.diagnostic && ['auto','hardware'].includes(requested)
  for (const project of needed) {
    let observed
    try { observed = await probe(project) }
    catch (error) { observed = { error:String(error?.message ?? error).split('\n')[0] || 'Browser probe failed' } }
    const unavailable = !observed || !!observed.error || !!observed.unavailable
    const type = unavailable || observed.webgl2 === false ? 'unknown' : rendererType(observed.renderer)
    const hardware = permitted && type === 'hardware'
    browsers[project] = { ...observed, type, unavailable, hardware }
    reasons.push(project + ': ' + (observed?.error || (observed?.webgl2 !== false && observed?.renderer) || 'WebGL2 unavailable or renderer masked'))
  }
  const types = new Set(needed.map(p => browsers[p].type))
  const renderer = types.size > 1 ? 'mixed' : types.values().next().value ?? 'unknown'
  // Summary for display only. Eligibility belongs to
  // each individual project, including the benchmark's Chromium probe.
  const hardware = needed.some(p => browsers[p].hardware)
  const all = hardware && needed.every(p => browsers[p].hardware)
  if (!needed.length) reasons.push('No browser or measurement required. Probe omitted.')
  else if (requested !== 'auto') reasons.push(requested === 'hardware' && !all ?
    'Hardware request not verified for all projects. Unverified projects remain guarded.' : '--renderer ' + requested)
  return { host, renderer, requested, browsers, hardware, reasons,
    profile:!needed.length ? 'static/unit' : all ? 'local-hardware' : hardware ? 'mixed' : 'guarded' }
}

export function verifiedProject(machine,project) {
  const info = machine?.browsers?.[project]
  return machine?.host === 'local' && info?.hardware === true && info.type === 'hardware' &&
    !info.unavailable && !info.error && info.webgl2 !== false && rendererType(info.renderer) === 'hardware'
}

// A clean page under the same build and rendering flags is the independent
// control for two walk failures. This observation never grants a test PASS.
export async function walkControl() {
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
    const page = await browser.newPage({ baseURL:'http://127.0.0.1:4173' })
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
      report.errors = await support.open(page)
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

export function slowTicks(trace, observed) {
  if (rendererType(observed) !== 'software' || !trace || trace.errors?.length !== 0 ||
      !/waitForFunction: Timeout 12000ms/.test(trace.outcome)) return false
  const log = trace.events
  const first = log.find(t => t.event === 'keydown')
  if (log.find(t => t.event === 'ready')?.renderer !== observed ||
      !log.some(t => t.event === 'HUD' && t.ms < first?.ms) || first?.status !== 'ready') return false
  const frames = log.filter(t => t.event === 'frame' && t.ms > first.ms && t.status === 'ready')
  const last = frames.find(t => t.ms - first.ms >= 10000)
  if (!last) return false
  const elapsed = last.ms - first.ms
  const count = frames.indexOf(last) + 1
  const distance = first.z - last.z
  const steps = last.tick - first.tick
  return count >= 2 && elapsed / count >= 500 && steps > 0 && steps <= 5 * count &&
    distance > 0 && distance < 5 && steps * 1000 / elapsed < 12
}
