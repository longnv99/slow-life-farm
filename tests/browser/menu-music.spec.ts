import { expect, test, type Page } from '@playwright/test'
import { createFarm } from '../../src/farm/farm'
import { boot, settingsGroup } from './support'

type Theme = { outputs:number; peak:number; time:number; duration:number | undefined; loop:boolean | undefined; paused:boolean | undefined; pauses:number }

// Observe the real media element and master without unlocking or starting audio from the test.
async function menu(page: Page, saved = true) {
  let requests = 0
  page.on('request', request => {
    if (new URL(request.url()).pathname === '/audio/the-last-tram.mp3') requests++
  })
  await page.addInitScript(() => {
    let track: HTMLMediaElement | undefined
    let pauses = 0
    const create = AudioContext.prototype.createMediaElementSource
    AudioContext.prototype.createMediaElementSource = function(media) {
      const source = create.call(this,media)
      track = media
      media.addEventListener('pause', () => pauses++)
      return source
    }
    const outputs: AnalyserNode[] = []
    const connect = AudioNode.prototype.connect
    Object.defineProperty(AudioNode.prototype,'connect',{value:function(this:AudioNode,...args:unknown[]) {
      if (args[0] === this.context.destination) {
        const meter = this.context.createAnalyser()
        Reflect.apply(connect,this,[meter])
        outputs.push(meter)
      }
      return Reflect.apply(connect,this,args)
    }})
    const pcm = new Float32Array(2048)
    Object.assign(window,{pauseTheme:() => track?.pause(),readTheme:():Theme => {
      outputs[0]?.getFloatTimeDomainData(pcm)
      return {outputs:outputs.length,peak:Math.max(...pcm.map(Math.abs)),time:track?.currentTime ?? 0,
        duration:track?.duration,loop:track?.loop,paused:track?.paused,pauses}
    }})
  })
  const read = () => page.evaluate(() => (window as unknown as {readTheme:()=>Theme}).readTheme())
  const errors = await boot(page,saved ? createFarm() : undefined,'V2',true)
  const music = page.locator('.entrance .menu-music')
  await expect(music).toHaveAttribute('aria-pressed','false')
  expect(requests).toBe(0)
  return {errors,music,read,requests:()=>requests}
}

test('11.7F playback · desktop plays The Last Tram on demand, keeps position and stops on farm entry', async ({page}) => {
  const {errors,music,read,requests} = await menu(page)
  const mute = page.locator('.settings-body .rocker')
  const master = page.getByRole('slider',{name:'Tổng',exact:true})
  await settingsGroup(page,'Âm thanh')
  await mute.click()
  await page.keyboard.press('Escape')
  await expect(music).toBeDisabled()
  await settingsGroup(page,'Âm thanh')
  await mute.click()
  await master.fill('0')
  await page.keyboard.press('Escape')
  await expect(music).toBeDisabled()
  await settingsGroup(page,'Âm thanh')
  await master.fill('80')
  await page.keyboard.press('Escape')
  await expect(music).toBeEnabled()
  expect(requests()).toBe(0)

  await music.click()
  await expect(music).toHaveAttribute('aria-pressed','true')
  await expect.poll(async () => (await read()).time).toBeGreaterThan(.6)
  await expect.poll(async () => (await read()).peak).toBeGreaterThan(.0005)
  expect(requests()).toBeGreaterThan(0)
  const playing = await read()
  expect(playing).toMatchObject({outputs:1,loop:true,paused:false})
  expect(playing.duration).toBeCloseTo(60,1)
  await page.getByRole('button',{name:/A little world for Zuly/}).click()
  await expect(page.getByRole('dialog',{name:'Dear Zuly,'})).toBeVisible()
  await expect.poll(async () => (await read()).time).toBeGreaterThan(playing.time)
  await page.keyboard.press('Escape')
  await expect(music).toBeVisible()
  const before = await read()
  expect(before.pauses).toBe(playing.pauses)

  await page.getByRole('button',{name:'Chơi mới',exact:true}).click()
  await expect(page.getByRole('button',{name:'Xác nhận thay thế'})).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(music).toHaveAttribute('aria-pressed','true')
  await expect.poll(async () => (await read()).paused).toBe(false)
  expect((await read()).time).toBeGreaterThanOrEqual(before.time)
  await page.locator('.landing .primary').click()
  await expect(page.locator('canvas')).toBeAttached()
  await expect(music).toHaveCount(0)
  await expect.poll(read).toMatchObject({outputs:1,paused:true})
  expect(errors).toEqual([])
})

test.describe('11.7F playback · mobile landscape', () => {
  test.use({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
  test('icon buttons are touch sized and music pauses in the background and portrait', async ({page}) => {
    const {errors,music,read} = await menu(page)
    const language = page.locator('.entrance .language-button')
    await expect(language).toHaveAccessibleName(/Tiếng Việt/)
    await expect(music).toHaveAccessibleName(/\S/)
    for (const button of [language,music]) {
      await expect(button).toBeInViewport({ratio:1})
      const box = (await button.boundingBox())!
      expect(Math.min(box.width,box.height)).toBeGreaterThanOrEqual(44)
      expect((await button.innerText()).trim()).toBe('')
    }
    const paused = (value:boolean) => expect.poll(async () => (await read()).paused).toBe(value)
    await music.tap()
    await paused(false)
    await music.tap()
    await expect(music).toHaveAttribute('aria-pressed','false')
    await paused(true)
    await music.tap()
    await paused(false)
    await expect.poll(async () => (await read()).time).toBeGreaterThan(.1)
    await page.evaluate(() => {
      Object.defineProperty(document,'hidden',{configurable:true,value:true})
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await paused(true)
    await page.evaluate(() => {
      Reflect.deleteProperty(document,'hidden')
      document.dispatchEvent(new Event('visibilitychange'))
    })
    await expect(music).toHaveAttribute('aria-pressed','false')
    await music.tap()
    await paused(false)
    await page.setViewportSize({width:390,height:844})
    await expect(page.locator('.phone-overlay')).toBeVisible()
    await paused(true)
    expect(errors).toEqual([])
  })
})

test('11.7F recovery · a missing track can be retried and a quick double press leaves it off', async ({page}) => {
  let attempts = 0
  await page.route('**/audio/the-last-tram.mp3', async route => {
    if (++attempts === 1) await route.fulfill({status:200,contentType:'audio/mpeg',body:'invalid audio'})
    else await route.continue()
  })
  const {music,read} = await menu(page)
  await music.click()
  await expect(page.getByRole('status')).toContainText('Không phát được bài này.')
  await expect(music).toHaveAttribute('aria-pressed','false')
  await music.click()
  await expect.poll(async () => (await read()).time).toBeGreaterThan(.15)
  await page.evaluate(() => (window as unknown as {pauseTheme:()=>void}).pauseTheme())
  await expect(music).toHaveAttribute('aria-pressed','false')
  await music.dblclick()
  await expect(music).toHaveAttribute('aria-pressed','false')
  await expect.poll(read).toMatchObject({outputs:1,paused:true})
  await expect(page.locator('.entrance-tools [role=status]')).toHaveCount(0)
})

test('11.7F recovery · music stops when a failed first save replaces the menu with recovery', async ({page}) => {
  const {music,read} = await menu(page,false)
  await music.click()
  await expect(music).toHaveAttribute('aria-pressed','true')
  await page.evaluate(() => {
    const put = IDBObjectStore.prototype.put
    IDBObjectStore.prototype.put = function(value,key) {
      const req = put.call(this,value,key)
      if (key === 'current') this.transaction.abort()
      return req
    }
  })
  await page.getByRole('button',{name:'Chơi mới',exact:true}).click()
  await expect(page.locator('.save-error')).toBeVisible()
  await expect(music).toHaveCount(0)
  await expect.poll(read).toMatchObject({paused:true})
})
