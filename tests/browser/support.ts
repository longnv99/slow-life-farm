import type { Page } from '@playwright/test'
import type { Snapshot } from '../../src/persistence/save'
import { worldVersion } from '../../src/persistence/world'
import type { Farm } from '../../src/farm/farm'
import { storage } from '../../src/config'
type Fixture = Omit<Farm, 'herd' | 'journal' | 'pendingCatch' | 'money' | 'storage'>
export async function snapshot(page: Page, write?: Fixture, key = 'current') {
  return page.evaluate(
    async ({ dbName, write, key, version }) => {
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const req = indexedDB.open(dbName)
        req.onupgradeneeded = () => req.result.createObjectStore('snapshots')
        req.onsuccess = () => resolve(req.result)
        req.onerror = () => reject(req.error)
      })
      const tx = db.transaction('snapshots', write ? 'readwrite' : 'readonly')
      const store = tx.objectStore('snapshots')
      if (write) store.put({ schemaVersion: version, savedAt: 1, revision: 1, data: write }, key)
      const req = store.get(key)
      await new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(tx.error)
      })
      db.close()
      return req.result as Snapshot<Farm> | undefined
    },
    { dbName: storage.world, write, key, version: write && !('herd' in write) ? 1 : worldVersion },
  )
}

export async function open(page: Page, fixture?: Fixture) {
  const errors: string[] = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.location().url + ' ' + m.text())
  })
  if (fixture) {
    // Set up IndexedDB on the preview origin before starting the application.
    await page.route(
      '/farm-fixture',
      (route) =>
        route.fulfill({
          contentType: 'text/html',
          body: '<!doctype html><link rel="icon" href="/lake.svg">',
        }),
      { times: 1 },
    )
    await page.goto('/farm-fixture')
    await snapshot(page, fixture)
  }
  await page.goto('/')
  await page.waitForFunction(() => {
    const gl = document.querySelector('canvas')?.getContext('webgl2')
    return !!gl?.getParameter(gl.CURRENT_PROGRAM)
  })
  return errors
}

// Follow the normal path using WASD. Read the eye position from the live view matrix.
export async function walk(page: Page, key: 'a' | 'd' | 'w' | 's', target: number, touch = false) {
  const cdp = touch ? await page.context().newCDPSession(page) : null
  if (cdp) {
    const box = (await page.locator('.stick').boundingBox())!
    const x = box.x + box.width / 2 + (key === 'a' ? -40 : key === 'd' ? 40 : 0)
    const y = box.y + box.height / 2 + (key === 'w' ? -40 : key === 's' ? 40 : 0)
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
  } else await page.keyboard.down(key)
  try {
    await page.waitForFunction(
      ({ key, target }) => {
        const gl = document.querySelector('canvas')!.getContext('webgl2')!
        const program = gl.getParameter(gl.CURRENT_PROGRAM)
        const loc = gl.getUniformLocation(program, 'viewMatrix')
        const matrix = loc ? gl.getUniform(program, loc) : (window as Window & { view?: number[] }).view
        if (!matrix) return false
        const view = new DOMMatrix(matrix).inverse()
        return key === 'a'
          ? view.m41 <= target
          : key === 'd'
            ? view.m41 >= target
            : key === 'w'
              ? view.m43 <= target
              : view.m43 >= target
      },
      { key, target },
      { timeout: 12000 },
    )
  } finally {
    if (cdp) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await cdp.detach()
    } else await page.keyboard.up(key)
  }
}

export function trackScene(page: Page) {
  return page.addInitScript(() => {
    const proto = WebGL2RenderingContext.prototype
    const sample = Object.assign(window, { draws: 0, calls: 0 })
    for (const key of [
      'drawArrays',
      'drawElements',
      'drawArraysInstanced',
      'drawElementsInstanced',
    ] as const) {
      const draw = proto[key]
      Object.defineProperty(proto, key, {
        configurable: true,
        writable: true,
        value: function (...args: number[]) {
          sample.draws++
          return Reflect.apply(draw, this, args)
        },
      })
    }
    const start = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (when) {
      if (this.context.state === 'running') sample.calls++
      start.call(this, when)
    }
    const get = proto.getUniformLocation
    const matrix = proto.uniformMatrix4fv
    const views = new WeakSet<WebGLUniformLocation>()
    proto.getUniformLocation = function (program, name) {
      const loc = get.call(this, program, name)
      if (loc && name === 'viewMatrix') views.add(loc)
      return loc
    }
    proto.uniformMatrix4fv = function (...args) {
      if (args[0] && views.has(args[0])) Object.assign(window, { view: Array.from(args[2]) })
      return matrix.apply(this, args)
    }
  })
}

export function measureScene(page: Page, duration = 10000) {
  return page.evaluate(async duration => {
    const sample = window as Window & { draws?: number; calls?: number }
    const draws: number[] = []
    const gl = document.querySelector('canvas')!.getContext('webgl2')!
    const ext = gl.getExtension('WEBGL_debug_renderer_info')
    const frames: number[] = []
    const start = await new Promise<number>(requestAnimationFrame)
    let last = start
    while (last - start < duration) {
      sample.draws = 0
      const now = await new Promise<number>(requestAnimationFrame)
      draws.push(sample.draws)
      frames.push(now - last)
      last = now
    }
    frames.sort((a, b) => a - b)
    draws.sort((a, b) => a - b)
    return {
      medianDraws: draws[Math.floor(draws.length / 2)],
      maxDraws: draws.at(-1),
      oscillators: sample.calls,
      gpu: ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      width: innerWidth,
      height: innerHeight,
      dpr: devicePixelRatio,
      frames: frames.length,
      ms: last - start,
      fps: 1000 / frames[Math.floor(frames.length * 0.5)]!,
      mean: (frames.length * 1000) / (last - start),
      p95: frames[Math.floor(frames.length * 0.95)],
      bytes: ['navigation', 'resource']
        .flatMap((k) => performance.getEntriesByType(k) as PerformanceResourceTiming[])
        .reduce((n, e) => n + e.transferSize, 0),
    }
  }, duration)
}
