import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { storage } from '../../src/config'
import { createFarm } from '../../src/farm/farm'
import { defaultControls } from '../../src/input/controls'
import { boot, enterFarm, waitForWorld } from './support'

async function committed(page: Page) {
  return page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve,reject) => {
      const open = indexedDB.open('slow-life-farm:albums')
      open.onsuccess = () => resolve(open.result)
      open.onerror = () => reject(open.error)
    })
    const tx = db.transaction(['albums','prints','images'])
    const albums = tx.objectStore('albums').getAll()
    const prints = tx.objectStore('prints').getAll()
    const images = tx.objectStore('images').getAll()
    db.close()
    await new Promise<void>((resolve,reject) => {
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error)
    })
    return {
      counts: albums.result.map(album => album.count),
      prints: prints.result.map(print => ({slot:print.slot, caption:print.caption, id:print.id})),
      images: images.result.map(blob => blob instanceof Blob && blob.size > 0),
    }
  })
}

test('13.2 P1 quota on album and world autosave keeps the print downloadable until retry', async ({page},info) => {
  test.setTimeout(180000)
  await page.setViewportSize({width:960,height:540})
  await page.addInitScript(key => {
    localStorage.setItem(key,JSON.stringify({schemaVersion:1,savedAt:1,revision:1,
      data:{sensitivity:1,wake:false,reduction:'on'}}))
  },storage.settings)
  const errors = await boot(page,createFarm(),'V2',true)
  await enterFarm(page)
  await waitForWorld(page,true)
  const id = (name:string) => page.getByTestId(name)
  const note = 'Nắng bên hồ'
  await id('camera-tool').click()
  await id('shutter').click({timeout:30000})
  const review = id('photo-review')
  await expect(review).toBeVisible({timeout:30000})
  await id('photo-caption').click()
  await id('photo-note').fill(note)
  await id('photo-done').click()

  // Simulate a full origin after the thumbnail has been queued. Arm the
  // second failure here so it always hits the next genuine world autosave.
  await page.evaluate(() => {
    const store = IDBObjectStore.prototype
    const {add, put} = store
    store.add = function (...args) {
      if (this.name !== 'images') return add.apply(this,args)
      store.add = add
      store.put = function (value,key) {
        if (this.name !== 'snapshots' || key !== 'current') return put.call(this,value,key)
        store.put = put
        throw new DOMException('World full','QuotaExceededError')
      }
      throw new DOMException('Album full','QuotaExceededError')
    }
  })
  await id('photo-add').click()
  const alert = review.getByRole('alert')
  await expect(alert).toContainText('Đã dừng ghi',{timeout:45000})
  await expect(alert).toBeVisible()
  await expect(alert).toContainText('Hết chỗ lưu')
  await expect(id('photo-add')).toContainText('Thử lại')
  await expect(id('photo-caption')).toHaveText(note)
  await expect(review.locator('.memory-paper img')).toBeVisible()
  const recovery = page.getByRole('dialog',{name:'Cảnh báo lưu'})
  await expect(recovery).toHaveCount(0)
  expect(await committed(page)).toEqual({counts:[], prints:[], images:[]})

  await page.screenshot({path:info.outputPath('rescue.png')})
  const pending = page.waitForEvent('download')
  await id('photo-download').click()
  const download = await pending
  const png = await readFile(await download.path())
  expect(png.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a')
  await id('photo-add').click()
  await expect(recovery).toBeVisible()
  await expect(recovery).toContainText('Đã dừng ghi')
  await expect(recovery.getByRole('button',{name:'Lưu & khôi phục'})).toBeEnabled()
  await expect(review).toHaveCount(0)
  const album = await committed(page)
  expect(album).toEqual({counts:[1], prints:[{slot:0, caption:note, id:expect.any(String)}], images:[true]})
  expect(download.suggestedFilename()).toBe('Slow-Life-' + album.prints[0]!.id + '.png')
  expect(errors).toEqual([])
})

test.describe('Small touch screen', () => {
  test.use({isMobile:true,hasTouch:true,viewport:{width:568,height:320}})

  test('13.2 stored caption survives double quota while the keyboard is open', async ({page},info) => {
    test.setTimeout(180000)
    await page.addInitScript(({key,controls}) => {
      localStorage.setItem(key,JSON.stringify({schemaVersion:1,savedAt:1,revision:1,
        data:{sensitivity:1,controls,wake:false,reduction:'on'}}))
    },{key:storage.settings,controls:{...defaultControls,leftHanded:true}})
    const errors = await boot(page,createFarm(),'V2',true)
    await enterFarm(page)
    await waitForWorld(page,true)
    const id = (name:string) => page.getByTestId(name)
    await id('camera-tool').tap()
    await id('shutter').tap({timeout:30000})
    await id('photo-add').tap({timeout:30000})
    await id('album-slot-0').tap()
    await id('photo-caption').tap()
    const note = 'Hẹn mùa thông sau'
    await id('photo-note').fill(note)
    // Simulate a landscape keyboard reducing the available viewport.
    await page.setViewportSize({width:568,height:188})
    await page.evaluate(() => {
      const store = IDBObjectStore.prototype
      const put = store.put
      let tried = false
      store.put = function (value,key) {
        if (!tried && this.name === 'prints') {
          tried = true
          throw new DOMException('Caption quota','QuotaExceededError')
        }
        if (tried && this.name === 'snapshots' && key === 'current') {
          store.put = put
          throw new DOMException('World quota','QuotaExceededError')
        }
        return put.call(this,value,key)
      }
    })
    await id('photo-done').tap()
    await expect(id('photo-review').getByRole('alert')).toContainText('Đã dừng ghi',{timeout:45000})
    await expect(id('photo-note')).toHaveValue(note)
    await expect(page.locator('main')).toHaveClass(/swapped/)
    await page.screenshot({path:info.outputPath('draft.png')})
    const pending = page.waitForEvent('download')
    await id('photo-download').tap()
    expect((await pending).suggestedFilename()).toMatch(/\.png$/)
    await id('photo-done').tap()
    await expect(page.getByRole('dialog',{name:'Cảnh báo lưu'})).toBeVisible()
    const album = await committed(page)
    expect(album.prints).toEqual([{slot:0,caption:note,id:expect.any(String)}])
    expect(errors).toEqual([])
  })
})
