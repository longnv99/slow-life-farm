import { expect, test, type Page } from '@playwright/test'
import { open, porch, trackScene, walk } from './support'

type Probe = { outputs: number; state?: string; peak: number }
type Meter = Window & { readMix: () => Probe }

// Read rendered PCM after the actual game master. Never resume or inject audio from tests.
async function meter(page: Page) {
  await page.addInitScript(() => {
    const meters: AnalyserNode[] = []
    const original = AudioNode.prototype.connect
    Object.defineProperty(AudioNode.prototype,'connect',{value:function(this:AudioNode,...args:unknown[]) {
      if (args[0] === this.context.destination) {
        const analyser = this.context.createAnalyser()
        Reflect.apply(original,this,[analyser])
        meters.push(analyser)
      }
      return Reflect.apply(original,this,args)
    }})
    const data = new Float32Array(2048)
    Object.assign(window,{readMix:()=>{
      const node = meters.at(-1)
      node?.getFloatTimeDomainData(data)
      return {outputs:meters.length, state:node?.context.state, peak:Math.max(...data.map(Math.abs))}
    }})
  })
  return () => page.evaluate(() => (window as unknown as Meter).readMix())
}

test('08D UX-05 W13 unlock, mute, isolate ambience and footsteps, repeat and background', async ({page}) => {
  await trackScene(page)
  const read = await meter(page)
  const errors = await open(page,undefined,'V5')
  const esc = () => page.keyboard.press('Escape')
  const button = (name:string) => page.getByRole('button',{name,exact:true})
  const slider = (name:string) => page.getByRole('slider',{name,exact:true})
  const expand = () => page.getByText('Âm lượng',{exact:true}).click()
  const audible = () => expect.poll(async () => (await read()).peak).toBeGreaterThan(.0005)
  const suspended = () => expect.poll(async () => (await read()).state).toBe('suspended')
  expect((await read()).outputs).toBe(0)
  await page.keyboard.press('Shift')
  await audible()
  await esc()
  await suspended()
  await button('Âm bật').click()
  await esc()
  await porch(page)
  await walk(page,'w',-2.8)
  await suspended()
  await esc()
  await button('Âm tắt').click()
  await expand()
  await slider('Môi trường').press('Home')
  await slider('Tổng').press('ArrowLeft')
  await esc()
  await expect.poll(async () => (await read()).state).toBe('running')
  await expect.poll(async () => (await read()).peak).toBeLessThan(.00001)
  await page.keyboard.down('s')
  try {
    // A footfall lasts only 125–320 ms. Poll the master on every frame
    // while walking so increasing poll intervals cannot miss every step.
    await page.waitForFunction(() => (window as unknown as Meter).readMix().peak > .0005,
      undefined, { polling: 'raf', timeout: 10_000 })
  } finally { await page.keyboard.up('s') }
  await esc()
  await suspended()
  await slider('Hiệu ứng').press('Home')
  await slider('Môi trường').press('End')
  await button('Tiếp tục').click()
  await audible()
  await page.evaluate(() => {
    Object.defineProperty(document,'hidden',{configurable:true,value:true})
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await suspended()
  await page.evaluate(() => {
    Reflect.deleteProperty(document,'hidden')
    document.dispatchEvent(new Event('visibilitychange'))
  })
  await suspended()
  await button('Tiếp tục').click()
  await audible()
  expect((await read()).outputs).toBe(1)
  await page.reload()
  await button('Tạm dừng').click()
  await expand()
  await expect(slider('Tổng')).toHaveValue('79')
  await expect(slider('Hiệu ứng')).toHaveValue('0')
  await expect(slider('Môi trường')).toHaveValue('100')
  expect(errors).toEqual([])
})

test.describe('touch',()=>{
  test.use({hasTouch:true,isMobile:true,viewport:{width:844,height:390}})
  test('08D W13 mute survives reload, touch resumes and zero master silences rain',async ({page},info)=>{
    const read = await meter(page)
    const errors = await open(page,undefined,'V5')
    const tap = (name:string) => page.getByRole('button',{name,exact:true}).tap()
    await tap('Tạm dừng')
    await tap('Âm bật')
    await page.reload()
    await tap('Tạm dừng')
    await tap('Âm tắt')
    await page.locator('.mixer summary').tap()
    const master = page.getByRole('slider',{name:'Tổng',exact:true})
    await master.fill('0')
    await tap('Tiếp tục')
    await expect(page.getByRole('dialog')).not.toBeVisible()
    expect((await read()).outputs).toBe(0)
    await tap('Tạm dừng')
    await master.tap()
    await expect(master).not.toHaveValue('0')
    await page.locator('.mixer').scrollIntoViewIfNeeded()
    await page.screenshot({path:info.outputPath('mixer.png')})
    await tap('Tiếp tục')
    await expect.poll(async () => (await read()).peak).toBeGreaterThan(.0005)
    expect((await read()).outputs).toBe(1)
    expect(errors).toEqual([])
  })
})
