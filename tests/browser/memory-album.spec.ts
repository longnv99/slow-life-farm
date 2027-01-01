import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { storage } from '../../src/config'
import { defaultControls } from '../../src/input/controls'
import { createFarm } from '../../src/farm/farm'
import { windowEye } from '../../src/world/cabin'
import { boot, enterFarm, hitButton, trackScene, waitForWorld } from './support'

type Probe = Window & { view: number[]; streams: HTMLMediaElement[] }
const eye = (page: Page) => page.evaluate(() => {
  const pose = new DOMMatrix((window as unknown as Probe).view).inverse()
  return { x:pose.m41, z:pose.m43, yaw:Math.atan2(pose.m31,pose.m33), pitch:Math.asin(-pose.m32) }
})
const settle = (page: Page) => page.evaluate(async () => {
  for (let i=0;i<5;i++) await new Promise(requestAnimationFrame)
})

async function start(page: Page, seat=false, reduction=seat ? 'off' : 'on') {
  await page.setViewportSize(seat ? {width:720,height:400} : {width:960,height:540})
  await trackScene(page)
  await page.addInitScript(({ key, seat, reduction }) => {
    localStorage.setItem(key, JSON.stringify({ schemaVersion:1, savedAt:1, revision:1, data:{
      sensitivity:1, wake:false, cameraStill:true, reduction,
    }}))
    if (!seat) return
    const streams: HTMLMediaElement[] = []
    const create = AudioContext.prototype.createMediaElementSource
    AudioContext.prototype.createMediaElementSource = function (audio) {
      streams.push(audio)
      return create.call(this,audio)
    }
    Object.assign(window,{streams})
  }, { key:storage.settings, seat, reduction })
  const errors = await boot(page,createFarm(),seat ? 'V5' : 'V2',true)
  await enterFarm(page)
  await waitForWorld(page,true)
  return errors
}

async function aim(page: Page, yaw: number, pitch: number) {
  const here = await eye(page)
  const dx = (here.yaw-yaw)/.003, dy = (here.pitch-pitch)/.003
  const {width,height} = page.viewportSize()!
  const steps = Math.ceil(Math.max(1,Math.abs(dx)/220,Math.abs(dy)/100))
  for (let i=0;i<steps;i++) {
    await page.mouse.move(width/2,height/2)
    await page.mouse.down()
    await page.mouse.move(width/2+Math.round(dx/steps),height/2+Math.round(dy/steps))
    await page.mouse.up()
  }
  await settle(page)
}

// Observe committed data without writing synthetic photos or using the game's store.
async function album(page: Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve,reject) => {
      const open = indexedDB.open('slow-life-farm:albums')
      open.onsuccess = () => resolve(open.result)
      open.onerror = () => reject(open.error)
    })
    const tx = db.transaction(['albums','images','prints'])
    const albums = tx.objectStore('albums').getAll()
    const images = tx.objectStore('images').getAll()
    const prints = tx.objectStore('prints').getAll()
    db.close()
    await new Promise<void>((resolve,reject) => {
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error)
    })
    const first = images.result[0] && await createImageBitmap(images.result[0])
    const shape = first && [first.width,first.height]
    first?.close()
    return {
      albums: albums.result,
      shape,
      images: images.result.length,
      slots: prints.result.map(item => item.slot),
      caption: prints.result[0]?.caption,
      thumbnails: prints.result.every(item => item.thumbnail.size && !item.image),
    }
  })
}

test('13.2 finder keycaps center desktop letters and arrows at large and small sizes', async ({page},info) => {
  test.setTimeout(150000)
  await page.setViewportSize({width:960,height:540})
  await page.addInitScript(({key,controls}) => {
    localStorage.setItem(key,JSON.stringify({schemaVersion:1,savedAt:1,revision:1,
      data:{sensitivity:1,controls,wake:false,reduction:'on'}}))
  },{key:storage.settings,controls:{...defaultControls,leftHanded:true}})
  const errors = await boot(page,createFarm(),'V2',true)
  await enterFarm(page)
  await waitForWorld(page,true)
  await page.keyboard.press('7')
  await expect(page.getByTestId('camera-frame')).toBeVisible({timeout:30000})
  for (const [width,height] of [[1902,888],[960,540]] as const) {
    await page.setViewportSize({width,height})
    const keys = page.locator('.finder kbd')
    await expect(keys).toHaveText(['X','H','E','←','→'])
    await page.evaluate(() => document.fonts.ready)
    const misaligned = await keys.evaluateAll(nodes => nodes.filter(key => {
      const range = document.createRange()
      range.selectNodeContents(key)
      const text = range.getBoundingClientRect(), box = key.getBoundingClientRect()
      return key.scrollWidth > key.clientWidth || key.scrollHeight > key.clientHeight ||
        Math.abs(text.x + text.width/2 - box.x - box.width/2) > 1 ||
        Math.abs(text.y + text.height/2 - box.y - box.height/2) > 1
    }).map(key => key.textContent))
    expect(misaligned).toEqual([])
    const presets = page.locator('.finder-films [aria-pressed]')
    await expect(presets).toHaveText(['Gốc','Nắng Thông','Sương Mai'])
    await expect(presets.locator('i')).toHaveCount(0)
    const bars = page.locator('.finder-close,.finder-films,.finder-zoom')
    await expect(bars).toHaveCount(3)
    for (const bar of await bars.all()) {
      const bounds = (await bar.boundingBox())!
      expect(bounds.height).toBe(width === 960 ? 36 : 40)
    }
    // Outside the glass, clicks should still reach the controls, not fire the shutter.
    const missed = await page.locator('.finder-close,.finder-films button,.finder-zoom button').evaluateAll(
      buttons => buttons.filter(button => {
        const box = button.getBoundingClientRect()
        return [-21,21].some(dy => !button.contains(
          document.elementFromPoint(box.x + box.width/2, box.y + box.height/2 + dy)))
      }).map(button => button.outerHTML))
    expect(missed).toEqual([])
    // Restore the hint before taking evidence even on slow software renderers.
    await page.keyboard.press('h')
    await page.keyboard.press('h')
    await expect(page.locator('.finder')).toHaveAttribute('data-hints','true')
    await page.screenshot({path:info.outputPath('finder-keys-' + width + '.png')})
  }
  await page.getByTestId('film-1').click()
  await expect(page.getByTestId('film-1')).toHaveAttribute('aria-pressed','true')
  await page.getByTestId('zoom-in').click()
  await expect(page.getByTestId('zoom')).toHaveText('1,25×')
  await page.keyboard.press('x')
  await expect(page.getByTestId('camera-tool')).toBeVisible()
  expect(errors).toEqual([])
})

// The paper is part of the desk artwork, so hidden DOM slots alone cannot
// distinguish a closed book from two already visible empty pages.
async function paperCoverage(page: Page, screenshot: Buffer) {
  return page.evaluate(async src => {
    const image = new Image()
    image.src = src
    await image.decode()
    const canvas = document.createElement('canvas')
    canvas.width = 96
    canvas.height = 54
    const ctx = canvas.getContext('2d')!
    ctx.drawImage(image,0,0,96,54)
    return [22,55].map(x => {
      const pixels = ctx.getImageData(x,14,14,26).data
      let paper = 0
      for (let i=0;i<pixels.length;i+=4)
        if (pixels[i]! > 225 && pixels[i+1]! > 195 && pixels[i+2]! > 150) paper++
      return paper / (14*26)
    })
  },'data:image/png;base64,' + screenshot.toString('base64'))
}

test('13.2 album hides prints and empty frames until the cover finishes opening', async ({page},info) => {
  test.setTimeout(180000)
  await page.emulateMedia({reducedMotion:'no-preference'})
  const errors = await start(page,false,'system')
  const id = (name: string) => page.getByTestId(name)
  const cover = page.locator('.memory-cover')
  const slots = page.locator('.memory-book > .memory-page [data-place]')
  // A stalled decode can stay pending even after the image loses its src.
  await page.evaluate(() => {
    const decode = HTMLImageElement.prototype.decode
    HTMLImageElement.prototype.decode = function () {
      if (!/\/Cover(?:-[^/]+)?\.webp$/.test(this.src)) return decode.call(this)
      HTMLImageElement.prototype.decode = decode
      document.documentElement.dataset.heldCover = 'true'
      return new Promise<void>(() => {})
    }
  })
  for (const action of ['open-album','photo-add','open-album']) {
    if (action === 'photo-add') {
      await page.keyboard.press('7')
      await expect(id('camera-frame')).toBeVisible({timeout:30000})
      await page.keyboard.press('e')
      await expect(id('photo-review')).toBeVisible({timeout:30000})
    }
    // Hold the actual CSS timeline so slow renderers cannot skip the faulty frames.
    const pause = await page.addStyleTag({content:
      '.memory-album::before, .memory-album *, .memory-album *::before { animation-play-state: paused !important }'})
    await id(action).click()
    await expect(cover).toHaveCount(1,{timeout:12000})
    await expect(page.locator('html')).toHaveAttribute('data-held-cover','true')
    await expect(slots).toHaveCount(4)
    await expect(slots.locator('.memory-tape').filter({visible:true})).toHaveCount(0)
    await expect(page.locator('.memory-print[data-paste=true]')).toHaveCount(0)
    const {delay,duration} = await cover.evaluate(node => {
      const timing = node.getAnimations()[0]!.effect!.getTiming()
      return {delay:Number(timing.delay), duration:Number(timing.duration)}
    })
    expect(delay).toBeGreaterThan(0)
    const turning = delay + duration * .35
    for (const time of [0, delay-1, turning, delay + duration - 1]) {
      await id('album').evaluate((node,t) => {
        for (const animation of node.getAnimations({subtree:true})) animation.currentTime = t
      },time)
      expect(await slots.evaluateAll(nodes => nodes.every(node => getComputedStyle(node).visibility === 'hidden'))).toBe(true)
      if (action === 'photo-add') {
        const path = time === 0 ? info.outputPath('album-closed.png') :
          time === turning ? info.outputPath('album-turning.png') : undefined
        const [left,right] = await paperCoverage(page,await page.screenshot(path ? {path} : {}))
        if (time <= turning) expect(left).toBeLessThan(.03)
        else expect(left).toBeGreaterThan(.85)
        if (time < delay) expect(right).toBeLessThan(.03)
        else expect(right).toBeGreaterThan(.75)
      }
    }
    await pause.evaluate(style => (style as HTMLStyleElement).remove())
    await expect(cover).toHaveCount(0)
    await expect(id('album-slot-0')).toBeVisible()
    await expect(id('album-slot-3')).toBeVisible()
    if (action === 'photo-add') {
      await expect(id('album-slot-0')).toHaveAttribute('data-paste','true')
      await expect(id('album-slot-0').locator('img')).toHaveJSProperty('naturalWidth',320)
      await id('album').evaluate(node => Promise.all(node.getAnimations({subtree:true}).map(a=>a.finished)))
      await page.screenshot({path:info.outputPath('cover-open.png')})
    }
    await id('album-close').click()
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await expect(page.locator('main')).toHaveAttribute('data-reduced','true')
  await id('open-album').click()
  await expect(id('album-slot-0')).toBeVisible()
  await expect(cover).toHaveCount(0)
  expect(await id('album').evaluate(node => node.getAnimations({subtree:true}).length)).toBe(0)
  expect(errors).toEqual([])
})

test('13.2 desktop captures, recovers from quota, fills two spreads and keeps local favorites',async({page},info) => {
  test.setTimeout(360000)
  const errors = await start(page)
  const id = (name: string) => page.getByTestId(name)
  const slot = (n: number) => id('album-slot-'+n)
  const note = 'Nắng ấm bên hồ'
  const edit = 'Mưa trên đồi thông'
  async function download() {
    const result = page.waitForEvent('download')
    await id('photo-download').click()
    const file = await result
    expect(file.suggestedFilename()).toMatch(/\.png$/)
    const bytes = await readFile(await file.path())
    expect(bytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a')
    expect(bytes.readUInt32BE(16)).toBeGreaterThan(100)
    return bytes
  }
  await id('open-album').click()
  await expect(slot(0)).toBeVisible()
  await expect(id('album').locator('button[data-place]')).toHaveCount(0)
  await id('album-close').click()
  let exported: Buffer | undefined
  for (let i=0;i<5;i++) {
    await expect(id('camera-tool')).toBeEnabled()
    if (i) {
      await aim(page,[0,.79,-.45,.24,-.88][i]!,-.11)
      await page.keyboard.press('7')
    } else await id('camera-tool').click()
    await expect(id('camera-frame')).toBeVisible({timeout:30000})
    await expect(id('shutter')).toBeEnabled()
    if (i===1) {
      await page.keyboard.press('h')
      await expect(id('shutter')).toBeHidden()
      await page.keyboard.press('h')
      await page.keyboard.press('ArrowRight')
      await expect(id('film-1')).toHaveAttribute('aria-pressed','true')
      await page.keyboard.press('Equal')
      await expect(id('zoom')).toHaveText(/1[,.]25×/)
    }
    if (i===2) {
      await page.keyboard.press('ArrowLeft')
      await expect(id('film-2')).toHaveAttribute('aria-pressed','true')
    }
    await page.keyboard.press('e')
    await expect(id('photo-review')).toBeVisible({timeout:30000})
    if (!i) {
      await id('photo-caption').click()
      const field = id('photo-note')
      await expect(field).toBeFocused()
      await page.keyboard.type('xe7')
      await expect(field).toHaveValue('xe7')
      await field.fill(note.normalize('NFD'))
      await id('photo-done').click()
      await expect(id('photo-caption')).toContainText(note)
      // Fail the image write after the thumbnail request has been queued.
      await page.evaluate(() => {
        const add = IDBObjectStore.prototype.add
        IDBObjectStore.prototype.add = function (...args) {
          if (this.name === 'images') {
            IDBObjectStore.prototype.add = add
            throw new DOMException('quota','QuotaExceededError')
          }
          return add.apply(this,args)
        }
      })
      await id('photo-add').click()
      await expect(id('photo-review').getByRole('alert')).toContainText('Hết chỗ lưu')
      expect(await album(page)).toMatchObject({ albums:[], images:0, slots:[] })
      exported = await download()
    }
    await id('photo-add').click()
    await expect(slot(i)).toHaveJSProperty('tagName','BUTTON')
    await expect(slot(i).locator('img')).toHaveJSProperty('naturalWidth',320)
    await expect(id('album').locator('button[data-place]')).toHaveCount(i%4+1)
    if (i === 3 || i === 4) await page.screenshot({path:info.outputPath('slot-'+(i+1)+'.png')})
    if (i<4) await id('album-close').click()
  }
  await id('album-prev').click()
  await expect(slot(0)).toContainText(note)
  await id('album-next').click()
  await expect(slot(4)).toBeVisible()
  await id('album-prev').click()
  await slot(0).click()
  expect((await download()).equals(exported!)).toBe(true)
  await id('photo-caption').click()
  await id('photo-note').fill(edit)
  await id('photo-done').click()
  await expect(id('photo-pin')).toContainText('Treo trong nhà')
  await id('photo-pin').click()
  await expect(id('photo-pin')).toHaveAttribute('aria-pressed','true')
  const committed = await album(page)
  expect(committed).toMatchObject({ albums:[{count:5,pins:[0]}], images:5, slots:[0,1,2,3,4], caption:edit, thumbnails:true })
  expect(committed.shape[0]*3).toBe(committed.shape[1]*4)
  await page.reload()
  await enterFarm(page)
  await waitForWorld(page,true)
  await settle(page)
  await page.screenshot({path:info.outputPath('cabin-pinned.png')})
  await id('open-album').click()
  await expect(slot(0)).toContainText(edit)
  await slot(0).click()
  await expect(id('photo-pin')).toHaveAttribute('aria-pressed','true')
  await id('photo-pin').click()
  await expect(id('photo-pin')).toHaveAttribute('aria-pressed','false')
  await id('photo-back').click()
  await expect(slot(0)).toContainText(edit)
  expect(await album(page)).toEqual({ ...committed, albums:[{count:5,pins:[]}] })
  await id('album-close').click()
  await expect(id('camera-tool')).toBeEnabled()
  expect(errors).toEqual([])
})

test('13.2 window seat camera preserves the radio, posture and viewing angle',async({page},info) => {
  test.setTimeout(300000)
  const errors = await start(page,true)
  await aim(page,0,-.1)
  for (const [key,to] of [['a',0],['w',4.14],['a',-1.29]] as const) {
    await page.keyboard.down(key)
    try {
      await page.waitForFunction(({key,to}) => {
        const pose = new DOMMatrix((window as unknown as Probe).view).inverse()
        return (key==='w' ? pose.m43 : pose.m41) <= to+.21
      },{key,to},{timeout:90000})
    } finally { await page.keyboard.up(key) }
    await settle(page)
  }
  const here = await eye(page), x = here.x+2.12, z = here.z-2.55
  await aim(page,Math.atan2(x,z),Math.atan2(-1.15,Math.hypot(x,z)))
  await expect(page.locator('.feedback')).toContainText('Ghế cửa sổ',{timeout:30000})
  await page.keyboard.press('e')
  await expect(page.getByTestId('seat-camera')).toBeVisible()
  await expect.poll(async() => (await eye(page)).x,{timeout:30000}).toBeCloseTo(windowEye.x,3)
  await page.mouse.move(307,141)
  await hitButton(page,'Radio ven hồ')
  await hitButton(page,'Phát')
  const time = () => page.evaluate(() => {
    const {streams} = window as unknown as Probe
    return streams.length === 1 && !streams[0]!.paused ? streams[0]!.currentTime : 0
  })
  await expect.poll(time).toBeGreaterThan(.1)
  await hitButton(page,'Đóng')
  const before = await eye(page)
  const startTime = await time()
  await page.keyboard.press('7')
  await expect(page.getByTestId('camera-frame')).toBeVisible({timeout:30000})
  await expect(page.locator('.relax')).toBeHidden()
  await page.screenshot({path:info.outputPath('seat-view.png')})
  expect(await time()).toBeGreaterThan(startTime)
  await page.keyboard.press('x')
  await expect(page.getByTestId('seat-camera')).toBeEnabled()
  await settle(page)
  const after = await eye(page)
  for (const k of ['x','z','yaw','pitch'] as const) expect(after[k]).toBeCloseTo(before[k],3)
  await page.mouse.move(322,160)
  await page.getByTestId('seat-camera').click()
  await expect(page.getByTestId('camera-frame')).toBeVisible()
  await page.keyboard.press('x')
  await expect(page.locator('.mini .transport')).toHaveAttribute('aria-label','Tạm dừng')
  expect(await time()).toBeGreaterThan(startTime)
  expect(errors).toEqual([])
})

test('14 pins a note and pressed flower at the dresser without inventing milestones',async({page},info)=>{
  test.setTimeout(180000)
  const errors = await start(page)
  const here = await eye(page)
  await aim(page,Math.atan2(here.x-.83,here.z-9.76),.40)
  await expect(page.locator('.feedback')).toContainText('Tường kỷ niệm',{ timeout:30000 })
  await page.keyboard.press('e')
  const wall = page.locator('.wall-editor')
  await expect(wall.getByRole('button',{name:'Con cá đầu tiên'})).toBeDisabled()
  const note = 'Nắng qua rèm\nChuông mèo ngoài cửa'
  await wall.locator('textarea').fill(note)
  await wall.getByRole('button',{name:'Thạch thảo'}).click()
  await page.getByRole('button',{name:'Xong',exact:true}).click()
  await expect(wall).toBeHidden()
  await settle(page)
  await page.screenshot({path:info.outputPath('wall.png')})
  await page.keyboard.press('e')
  await expect(wall.locator('textarea')).toHaveValue(note)
  await expect(wall.getByRole('button',{name:'Thạch thảo'})).toHaveAttribute('aria-pressed','true')
  await wall.locator('textarea').fill('Bản nháp mới')
  await page.keyboard.press('Escape')
  await page.getByRole('button',{name:'Bỏ bản nháp'}).click()
  await expect(wall).toBeHidden()
  const saved = await album(page)
  expect(saved.images).toBe(0)
  expect(saved.albums).toEqual([{ count:0,pins:[],wall:{note,flower:'purple',milestone:null} }])
  expect(errors).toEqual([])
})
