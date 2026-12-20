import type { Page } from '@playwright/test'
import { writeFileSync } from 'node:fs'

// This is also called by eligible exclusive journeys. Same frame window,
// instrumentation, warm-up and browser flags as the dedicated invocation.
export async function sample(page: Page, route: string, browser: string) {
  const duration = Number(process.env.FARM_SAMPLE_MS)
  if (![30000, 60000].includes(duration) || process.env.FARM_ROUTE !== route)
    throw Error('Invalid sample protocol')
  const cdp = await page.context().newCDPSession(page)
  const before = await cdp.send('Runtime.getHeapUsage')
  const metrics = await page.evaluate(async ({ms, expected}) => {
    const state = window as Window & { draws?: number }
    const gl = document.querySelector('canvas')!.getContext('webgl2')!
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const gpu = ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
    if (expected && gpu !== expected) throw Error('Game GPU differs from the verified renderer')
    const deltas: number[] = [], calls: number[] = []
    let last = await new Promise<number>(requestAnimationFrame)
    const start = last
    Object.assign(window, { measuring: true })
    while (last - start < ms) {
      state.draws = 0
      const now = await new Promise<number>(requestAnimationFrame)
      deltas.push(now - last)
      calls.push(state.draws)
      last = now
    }
    const sorted = [...deltas].sort((a, b) => a - b)
    const quantile = (p: number) => sorted[Math.floor(p * sorted.length)]!
    calls.sort((a, b) => a - b)
    return { gpu, width: innerWidth, height: innerHeight, dpr: devicePixelRatio,
      frames: deltas.length, ms: last - start, deltas, mean: deltas.length * 1000 / (last - start),
      fps: 1000 / quantile(.5), p95: quantile(.95), p99: quantile(.99), maxFrameMs: sorted.at(-1),
      longFrames50ms: deltas.filter(t => t > 50).length, longFrames100ms: deltas.filter(t => t > 100).length,
      medianDraws: calls[Math.floor(calls.length / 2)], maxDraws: calls.at(-1) }
  }, { ms:duration, expected:process.env.FARM_EXPECTED_GPU })
  const after = await cdp.send('Runtime.getHeapUsage')
  await cdp.detach()
  if (!metrics.medianDraws || !metrics.gpu) throw Error('Incomplete frame or GPU data')
  const record = { route, duration, browser, ...metrics, before, after }
  writeFileSync('measurement.json', JSON.stringify(record), { flag: 'wx' })
  return { ...record, deltas: undefined }
}
