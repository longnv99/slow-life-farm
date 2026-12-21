import { expect, test } from '@playwright/test'
import { expanded } from '../fullFarm'
import { openAtPorch, controls, snapshot, trackScene, walk } from './support'
import { foliageShader } from '../../src/render/foliage'

test('VA-02 W01 vertical clearance under hanging flowers and over grass', async ({ page }) => {
  // Run the shared GLSL on WebGL2. Read current and trailing force separately.
  const samples = await page.evaluate(source => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const gl = canvas.getContext('webgl2',{ antialias:false })!
    const program = gl.createProgram()!
    function attach(type: number, code: string) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, '#version 300 es\nprecision highp float;\n'+code)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader)!)
      gl.attachShader(program,shader)
    }
    attach(gl.VERTEX_SHADER,'void main(){gl_Position=vec4(0.,0.,0.,1.);gl_PointSize=1.;}')
    attach(gl.FRAGMENT_SHADER,source+`
      out vec4 result;
      void main(){
        result=vec4(overlap(2.12,2.34),overlap(0.,.2).x,1.);
      }`)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program)!)
    gl.useProgram(program)
    for (const key of ['brush','tail']) gl.uniform3f(gl.getUniformLocation(program,key),0,1,0)
    return [0,.30,.36,.42,0].map((y,i,steps) => {
      gl.uniform2f(gl.getUniformLocation(program,'feet'),y,steps[i-1]??0)
      gl.drawArrays(gl.POINTS,0,1)
      const value = new Uint8Array(4)
      gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,value)
      return [...value]
    })
  },foliageShader)
  expect(samples[0]).toEqual([0,0,255,255])
  expect(samples[1]).toEqual([0,0,0,255])
  expect(samples[2]![0]).toBeGreaterThan(0)
  expect(samples[2]![0]).toBeLessThan(255)
  expect(samples[3]![0]).toBe(255)
  expect(samples[4]).toEqual([0,255,255,255])
})

// Observe actual one-shot buffers at the Web Audio boundary, without a game hook.
// Existing farm cues use offsets into the shared 1 s noise buffer.
for (const touch of [false, true]) test.describe(touch ? 'stick' : 'keyboard', () => {
  test.use({ hasTouch: touch, isMobile: touch,
    viewport: touch ? { width: 844, height: 390 } : { width: 1366, height: 768 } })
  test('PB-06 W01–07 local rain, leaves, wet path, stone and sheltered boards', async ({ page }) => {
    await trackScene(page)
    await page.addInitScript(() => {
      history.replaceState(null,'','?pb06=rain&env=V2')
      const state = Object.assign(window, { sounds: [] as number[] })
      const start = AudioBufferSourceNode.prototype.start
      AudioBufferSourceNode.prototype.start = function (...args) {
        if (this.buffer && !this.loop && this.buffer.duration < .5)
          state.sounds.push(Math.round(this.buffer.duration*1000))
        return start.apply(this,args)
      }
    })
    const farm = expanded()
    const errors = await openAtPorch(page,farm)
    const cues = () => page.evaluate(() => (window as Window & { sounds?: number[] }).sounds!.splice(0))
    // Start on a wet path after the local shower has settled, without unlocking audio early.
    await page.waitForTimeout(2500)
    await walk(page,'w',-2.67,touch)
    expect(await cues()).toEqual(expect.arrayContaining([170,230]))
    await walk(page,'d',3.95,touch)
    expect(await cues()).toEqual(expect.arrayContaining([240,390]))
    await page.waitForTimeout(660)
    expect(await cues()).toEqual([])
    await walk(page,'w',-4.92,touch)
    await walk(page,'d',13.94,touch)
    await cues()
    await walk(page,'s',11.6,touch)
    const route = await cues()
    expect(route).toContain(125)
    expect(route.at(-1)).toBe(170)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeVisible()
    await expect.poll(async () => (await snapshot(page))?.data.activeSeconds).toBeGreaterThan(0)
    const after = (await snapshot(page))!.data
    for (const id of ['plot-1','glass-1'])
      expect(after.plots[id]!.moisture).toBe(farm.plots[id]!.moisture)
    expect(errors).toEqual([])
  })
})

test('08C ENV-06 W08 W11 H04 daylight, manual lamp through rain and Auto at night', async ({page}) => {
  await trackScene(page)
  await page.addInitScript(() => {
    const proto = WebGL2RenderingContext.prototype
    const get = proto.getUniformLocation
    proto.getUniformLocation = function (program,name) {
      const loc = get.call(this,program,name)
      if (loc && name === 'skyState')
        Object.assign(window,{ sky:() => Array.from(this.getUniform(program,loc) as Float32Array) })
      return loc
    }
  })
  const errors = await openAtPorch(page)
  const sky = () => page.evaluate(() => (window as Window & { sky?:()=>number[] }).sky!())
  const hud = page.locator('.feedback')
  const aim = controls(page,false)
  await aim(1.26,-1.8,1.4)
  await expect(hud).toContainText('Thắp · Đèn hiên')
  await page.keyboard.press('e')
  await expect(hud).toContainText('Tắt · Đèn hiên')
  await page.keyboard.press('e')
  await expect(hud).toContainText('Thắp · Đèn hiên')
  await page.keyboard.press('Escape')
  const click = (name:RegExp) => page.getByRole('button',{name}).click()
  await click(/Thời tiết & giờ/)
  await click(/Creative/)
  await page.getByRole('slider',{name:/Giờ trời/}).press('End')
  await click(/Mưa tắt/)
  expect((await sky())[0]).toBe(1)
  await click(/Tiếp tục/)
  await expect.poll(async () => (await sky())[3]).toBeGreaterThan(.08)
  const mid = await sky()
  expect(mid[0]).toBeGreaterThan(0)
  expect(mid[0]!+mid[3]!).toBeCloseTo(1)
  await expect.poll(async () => (await sky())[3],{timeout:20000}).toBe(1)
  expect((await sky())[0]).toBe(0)
  await expect(hud).toContainText('Thắp · Đèn hiên')
  await click(/Đèn tự động/)
  await expect(hud).toContainText('Tắt · Đèn hiên')
  expect(errors).toEqual([])
})
