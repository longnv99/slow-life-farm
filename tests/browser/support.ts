import { expect, type Page } from '@playwright/test'
import type { Snapshot } from '../../src/persistence/save'
import { worldVersion } from '../../src/persistence/world'
import type { Farm } from '../../src/farm/farm'
import { storage } from '../../src/config'
import { player } from '../../src/world/layout'
import { timing } from '../../src/config'
type Fixture = Pick<Farm, 'plots' | 'inventory' | 'activeSeconds' | 'farmClock' | 'speed'>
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

// Read committed data from a separate document in the same storage partition.
// A slow WebGL frame in the game can otherwise stall the poll itself. Open
// this tab before boot so it cannot interrupt input or pause a running farm.
export async function saveReader(page: Page) {
  const reader = await page.context().newPage()
  await reader.route('/save-reader', route =>
    route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Save observer</title>' }))
  await reader.goto('/save-reader')
  await page.bringToFront()
  return reader
}

// Use the real menu on normal boots. Recovery screens take precedence
// and must never implicitly confirm a choice.
export async function enterFarm(page: Page) {
  await page.locator('.landing .primary,canvas,.save-error,.landed').first().waitFor({state:'attached'})
  const start = page.locator('.landing .primary')
  if (await start.count()) await start.click()
}

export async function settingsGroup(page: Page, name: string) {
  const panel = page.locator('.settings-pane')
  if (!await panel.count()) await page.getByRole('button',{name:'Cài đặt',exact:true}).click()
  const select = panel.locator('select[aria-label="Nhóm cài đặt"]')
  if (await select.isVisible()) await select.selectOption({label:name})
  else await panel.locator('.settings-nav').getByRole('button',{name,exact:true}).click()
}

// A live WebGL frame can outlast an actionability round trip. Read the
// accessible target, its enabled state and centre hit in one DOM snapshot.
// Keep native input and fail on duplicate, obscured or offscreen buttons.
export async function hitButton(page: Page, name: string, touch = false) {
  const target = page.getByRole('button', {name, exact:true})
  let point: [number,number] | undefined
  await expect.poll(async () => {
    point = await target.evaluateAll(nodes => {
      if (nodes.length > 1) throw Error('Ambiguous button')
      const el = nodes[0]
      if (!el || el.matches(':disabled') || el.closest('[aria-disabled=true]') || !el.checkVisibility()) return
      const r = el.getBoundingClientRect()
      const x = r.left + r.width / 2, y = r.top + r.height / 2
      if (!r.width || !r.height || !el.contains(document.elementFromPoint(x,y))) throw Error('Obstructed button')
      return [x,y] as [number,number]
    })
    return point
  }, {message:'Hit target: ' + name}).toBeDefined()
  if (touch) await page.touchscreen.tap(...point!)
  else await page.mouse.click(...point!)
}

export async function utilities(page: Page) {
  const more = page.getByRole('button',{name:'Tiện ích'})
  if (await more.isVisible() && await more.getAttribute('aria-expanded')==='false') await more.click()
}

export async function boot(page: Page, fixture?: Fixture, view: 'V2' | 'V5' | 'reality' = 'V2', low = false) {
  await page.addInitScript(() => {
    for (const event of ['keydown', 'keyup'] as const)
      window.addEventListener(event, e => Object.assign(window, { sprint: e.shiftKey }))
  })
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
  // Keep existing journeys independent of the network, real hour and rainfall.
  await page.goto(view === 'reality' ? '/' : '/?env=' + view + (low ? '&quality=low' : ''))
  return errors
}

export async function open(page: Page, fixture?: Fixture, view: 'V2' | 'V5' | 'reality' = 'V2') {
  const errors = await boot(page, fixture, view)
  await enterFarm(page)
  await waitForWorld(page, true)
  return errors
}

// A load event only covers the HTML shell. Restoration and the first screen
// pass also run on reload. Use the same readiness barrier and action budget
// in both cases. Never create the game's context from a test before R3F does.
export async function waitForWorld(page: Page, controls = false) {
  await page.waitForFunction(controls => {
    if (document.querySelector('.landed, .save-error')) return true
    if (controls ? !document.querySelector('footer')?.checkVisibility() : !document.querySelector('footer, .wake-skip')) return false
    const gl = document.querySelector('canvas')?.getContext('webgl2')
    return !!gl && !gl.isContextLost() && !!gl.getParameter(gl.CURRENT_PROGRAM)
  }, controls)
}

export async function waitForControls(page: Page) {
  await page.locator('footer').waitFor({state:'visible'})
}

export async function waitForCatch(page: Page) {
  await waitForWorld(page)
  await page.locator('.landed').waitFor({state:'visible'})
}

// Only journeys defined relative to homePose use P07. Verify both the
// default standing camera and the rendered reset before sending movement.
export async function porch(page: Page) {
  await waitForControls(page)
  const at = (x:number,z:number,yaw:number) => page.waitForFunction(([x,z,yaw]) => {
    // trackScene already intercepted the actual non-mirror matrix.
    let matrix = (window as Window & {view?:number[]}).view
    if (!matrix) {
      const gl = document.querySelector('canvas')!.getContext('webgl2')!
      const program = gl.getParameter(gl.CURRENT_PROGRAM)
      const loc = program && gl.getUniformLocation(program,'viewMatrix')
      if (loc) matrix = gl.getUniform(program,loc)
    }
    if (!matrix) return false
    const eye = new DOMMatrix(matrix).inverse()
    const arrived = Math.abs(eye.m41-x!)<.001 && Math.abs(eye.m43-z!)<.001 &&
      Math.abs(Math.atan2(eye.m31,eye.m33)-yaw!)<.001
    if (!arrived) return false
    if (z === 0) return true
    // Read the launcher on the same frame as the standing pose. A second
    // protocol trip can take several WebGL frames at desktop resolution.
    const more = document.querySelector<HTMLButtonElement>('button[aria-label="Tiện ích"]')
    const expanded = more?.checkVisibility({visibilityProperty:true}) ? more.getAttribute('aria-expanded') : null
    const name = expanded === 'false' ? 'Tiện ích' : 'Đặt lại góc nhìn'
    const targets = document.querySelectorAll<HTMLButtonElement>('button[aria-label="' + name + '"]')
    const button = targets[0]
    if (targets.length !== 1 || !button?.checkVisibility({visibilityProperty:true}) ||
        button.disabled || button.closest('[aria-disabled=true]')) throw Error('Unavailable button: ' + name)
    const rect = button.getBoundingClientRect()
    const cx = rect.left + rect.width/2, cy = rect.top + rect.height/2
    if (!rect.width || !rect.height || !button.contains(document.elementFromPoint(cx,cy)))
      throw Error('Obstructed button: ' + name)
    return {cx,cy,expanded}
  },[x,z,yaw])
  const pose = await at(1.35,8.51,Math.atan2(1.78,6.51))
  const target = await pose.jsonValue()
  await pose.dispose()
  if (typeof target !== 'object') throw Error('Missing P07 launcher')
  await page.mouse.click(target.cx,target.cy)
  if (target.expanded === 'false') await hitButton(page, 'Đặt lại góc nhìn')
  if (target.expanded !== null) await hitButton(page, 'Tiện ích')
  await (await at(0,0,0)).dispose()
}

export async function openAtPorch(...args: Parameters<typeof open>) {
  const errors = await open(...args)
  await porch(args[0])
  return errors
}

// Follow the normal path using WASD. Read the eye position from the live view matrix.
export async function walk(page: Page, key: 'a' | 'd' | 'w' | 's', target: number, touch = false) {
  // Release early by the controller's coasting distance, then verify rest in the live view.
  const running = await page.evaluate(() => (window as Window & { sprint?: boolean }).sprint)
  let coast = 0
  let speed = running ? player.run : player.speed
  while (speed > 0) {
    speed = Math.max(0, speed - (speed > player.speed ? player.runBraking : player.braking) / timing.hz)
    coast += speed / timing.hz
  }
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
      { key, target: target + (key === 'a' || key === 'w' ? coast : -coast) },
      { timeout: 12000 },
    )
  } finally {
    if (cdp) {
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      await cdp.detach()
    } else await page.keyboard.up(key)
  }
  await page.evaluate(async () => {
    const gl = document.querySelector('canvas')!.getContext('webgl2')!
    let last = '', stable = 0
    for (let i = 0; i < 120; i++) {
      await new Promise(requestAnimationFrame)
      const program = gl.getParameter(gl.CURRENT_PROGRAM)
      const loc = gl.getUniformLocation(program, 'viewMatrix')
      const m = loc ? gl.getUniform(program, loc) : (window as Window & { view?: number[] }).view
      if (!m) continue
      const eye = new DOMMatrix(m).inverse()
      const point = eye.m41 + ',' + eye.m43
      stable = point === last ? stable + 1 : 0
      if (stable >= 3) return
      last = point
    }
    throw Error('Camera did not settle after releasing movement')
  })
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
    // The lake reflection also uploads viewMatrix, with a mirrored eye.
    // Track the draw target without a synchronous GPU read on each upload.
    const bind = proto.bindFramebuffer
    const offscreen = new WeakSet<WebGL2RenderingContext>()
    proto.bindFramebuffer = function (target, buffer) {
      bind.call(this, target, buffer)
      if (target === this.READ_FRAMEBUFFER) return
      if (buffer) offscreen.add(this)
      else offscreen.delete(this)
    }
    proto.getUniformLocation = function (program, name) {
      const loc = get.call(this, program, name)
      if (loc && name === 'viewMatrix') views.add(loc)
      return loc
    }
    proto.uniformMatrix4fv = function (...args) {
      if (args[0] && views.has(args[0]) && !offscreen.has(this)) {
        Object.assign(window, { view: Array.from(args[2]) })
      }
      return matrix.apply(this, args)
    }
  })
}

export function measureScene(page: Page, duration = 10000) {
  return page.evaluate(async (duration) => {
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
      longFrames100ms: frames.filter((ms) => ms > 100).length,
      maxFrameMs: frames.at(-1),
      p95: frames[Math.floor(frames.length * 0.95)],
      bytes: ['navigation', 'resource']
        .flatMap((k) => performance.getEntriesByType(k) as PerformanceResourceTiming[])
        .reduce((n, e) => n + e.transferSize, 0),
    }
  }, duration)
}

export function controls(page: Page, touch: boolean) {
  let yaw = 0,
    pitch = -0.105
  return async (x?: number, z = 0, height = 0.3) => {
    await page.waitForTimeout(120)
    // Read the actual stopping point after joystick release, including the last frame of motion.
    const eye = await page.waitForFunction(() => {
      const gl = document.querySelector('canvas')!.getContext('webgl2')!
      const program = gl.getParameter(gl.CURRENT_PROGRAM)
      const location = gl.getUniformLocation(program, 'viewMatrix')
      const matrix = location
        ? gl.getUniform(program, location)
        : (window as Window & { view?: number[] }).view
      if (!matrix) return false
      const view = new DOMMatrix(matrix).inverse()
      return { x: view.m41, z: view.m43 }
    })
    const stop = await eye.jsonValue()
    if (!stop) throw Error('Camera unavailable')
    const { x: px, z: pz } = stop
    const delta = x === undefined ? yaw : yaw - Math.atan2(px - x, pz - z)
    const tilt = x === undefined ? -0.105 : Math.atan2(height - 1.65, Math.hypot(px - x, pz - z))
    const dx = Math.round(Math.atan2(Math.sin(delta), Math.cos(delta)) / 0.003)
    const dy = Math.round((pitch - tilt) / 0.003)
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(dx) / 440, Math.abs(dy) / 182)))
    yaw -= Math.round(dx / n) * n * 0.003
    pitch -= Math.round(dy / n) * n * 0.003
    const cdp = touch ? await page.context().newCDPSession(page) : null
    for (let i = 0; i < n; i++) {
      const from = { x: dx > 0 ? 208 : 610, y: dy > 0 ? 100 : 265 }
      const to = { x: from.x + Math.round(dx / n), y: from.y + Math.round(dy / n) }
      if (cdp) {
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] })
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [to] })
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
      } else {
        await page.mouse.move(from.x, from.y)
        await page.mouse.down()
        await page.mouse.move(to.x, to.y, { steps: 4 })
        await page.mouse.up()
      }
    }
    await cdp?.detach()
    await page.waitForTimeout(200)
  }
}

// Retain a timeline even if a later navigation or action exhausts the
// original test deadline. Never poll a synchronous WebGL getter per frame.
export async function traceOpening(page: Page) {
  const start = Date.now()
  page.on('console', msg => {
    if (msg.text().startsWith('[wake]')) console.log(Date.now()-start,msg.text())
  })
  await page.addInitScript(() => {
    const trace = (stage:string) => console.log('[wake]',Math.round(performance.now()),stage)
    trace('document')
    new PerformanceObserver(list => {
      for (const mark of list.getEntries()) trace(mark.name+'@'+Math.round(mark.startTime))
    }).observe({entryTypes:['mark']})
    let previous = ''
    new MutationObserver(() => {
      const state = ['canvas','.wake-skip','footer','dialog[open]','.landed','.save-error','[role=alert]']
        .filter(selector => document.querySelector(selector)).join(' ')+' '+(document.querySelector('.place')?.textContent ?? '')
      if (state !== previous) trace(previous=state)
    }).observe(document,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['open']})
    for (const event of ['webglcontextlost','webglcontextrestored','pageshow','pagehide','blur','visibilitychange']) {
      window.addEventListener(event,()=>trace(event),true)
    }
    window.addEventListener('click',event=>{
      const button = event.target instanceof Element && event.target.closest('button')
      if (button) trace('click '+(button.ariaLabel || button.textContent))
    },true)
    // Observe the first walk without another GL read or a new animation loop.
    // These are frame samples, never substitutes for the movement assertion.
    let walking = false, samples = 0
    window.addEventListener('keydown',event=>{ if (event.code==='KeyW') walking=true })
    window.addEventListener('keyup',event=>{ if (event.code==='KeyW') walking=false })
    let last=performance.now(), count=0
    function frame() {
      const now=performance.now()
      if (walking && samples<12 && now-last>250) {
        const view = (window as Window & {view?: number[]}).view
        if (view) {
          trace('W gap='+Math.round(now-last)+' z='+new DOMMatrix(view).inverse().m43.toFixed(3))
          samples++
        }
      }
      if (now-last>250 && count++<16) trace('frame gap '+Math.round(now-last))
      last=now
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  })
}
