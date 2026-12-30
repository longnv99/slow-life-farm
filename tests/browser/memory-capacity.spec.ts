import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { storage } from '../../src/config'
import { createFarm } from '../../src/farm/farm'
import { boot, enterFarm, waitForWorld } from './support'

test.use({isMobile:true, hasTouch:true, viewport:{width:844,height:390}, locale:'vi-VN'})

// Only in this isolated browser context, expand one real exposure into a dense
// pre-limit album. Preserve the game's profile key, image and thumbnail blobs.
async function records(page: Page, seed = false) {
  return page.evaluate(async seed => {
    const db = await new Promise<IDBDatabase>((resolve,reject) => {
      const open = indexedDB.open('slow-life-farm:albums')
      open.onsuccess = () => resolve(open.result)
      open.onerror = () => reject(open.error)
    })
    const tx = db.transaction(['albums','images','prints'], seed ? 'readwrite' : 'readonly')
    const albums = tx.objectStore('albums')
    const images = tx.objectStore('images')
    const prints = tx.objectStore('prints')
    const state = albums.getAll()
    const count = images.count()
    const neighbors = prints.getAll(undefined,3)
    if (seed) {
      const source = images.getAll(undefined,1)
      source.onsuccess = () => {
        const shot = neighbors.result[0]
        for (let slot = 1; slot < 99; slot++) {
          prints.add({...shot, slot, id:shot.id + '-' + slot})
          images.add(source.result[0],[shot.profile,slot])
        }
        albums.put({count:99,pins:[]},shot.profile)
      }
    }
    db.close()
    await new Promise<void>((resolve,reject) => {
      tx.oncomplete = () => resolve()
      tx.onabort = () => reject(tx.error)
    })
    const ids = Object.fromEntries(neighbors.result.filter(p => p.slot < 3).map(p => [p.slot,p.id]))
    const {count:total,pins} = state.result[0] as {count:number,pins:number[]}
    return { count:total, pins, images:count.result, ids }
  }, seed)
}

test('13.2 capacity keeps full prints downloadable and reuses only a confirmed deletion', async ({page},info) => {
  test.setTimeout(300000)
  await page.addInitScript(key => {
    localStorage.setItem(key,JSON.stringify({schemaVersion:1,savedAt:1,revision:1,
      data:{sensitivity:1,wake:false,reduction:'on'}}))
  }, storage.settings)
  const errors = await boot(page, createFarm(), 'V2', true)
  await enterFarm(page)
  await waitForWorld(page,true)
  const id = (name: string) => page.getByTestId(name)
  const slot = (index: number) => id('album-slot-' + index)
  async function shoot(note: string, film: number) {
    await id('camera-tool').tap()
    await expect(id('camera-frame')).toBeVisible({timeout:30000})
    await id('film-' + film).tap()
    await id('shutter').tap()
    await expect(id('photo-review')).toBeVisible({timeout:30000})
    await id('photo-caption').tap()
    await id('photo-note').fill(note)
    await id('photo-done').tap()
    await expect(id('photo-caption')).toContainText(note)
  }

  await shoot('Bình yên bên cửa sổ', 0)
  await id('photo-add').tap()
  await expect(id('album-count')).toHaveText('1/100')
  await expect(id('album-warning')).toHaveCount(0)
  await records(page,true)
  await id('album-close').tap()
  await id('open-album').tap()
  await expect(id('album-count')).toHaveText('99/100')
  await expect(id('album-warning')).toHaveText('Gần đầy')
  await id('album-last').tap()
  await expect(slot(98)).toHaveJSProperty('tagName','BUTTON')
  await expect(slot(99)).toHaveJSProperty('tagName','SPAN')
  await id('album-prev').tap()
  await expect(slot(94)).toBeVisible()
  for (const [name,label] of Object.entries({prev:'Trang trước', next:'Trang sau', first:'Trang đầu', last:'Trang cuối'})) {
    const button = id('album-' + name)
    await expect(button).toHaveAccessibleName(label)
    const rect = await button.boundingBox()
    expect(rect?.width).toBeGreaterThanOrEqual(44)
    expect(rect?.height).toBeGreaterThanOrEqual(44)
  }
  await id('album-next').tap()
  await expect(slot(98)).toBeVisible()
  await id('album-first').tap()
  await expect(slot(0)).toBeVisible()
  await id('album-close').tap()

  await shoot('Tấm ảnh thứ một trăm', 1)
  await id('photo-add').tap()
  await expect(id('album-count')).toHaveText('100/100')
  await expect(id('album-warning')).toHaveText('Album đầy')
  await expect(slot(99)).toContainText('Tấm ảnh thứ một trăm')
  await expect(slot(99).locator('img')).toHaveJSProperty('naturalWidth',320)
  await page.screenshot({path:info.outputPath('album-full.png')})
  await id('album-close').tap()

  await shoot('Buổi sáng trong căn nhà nhỏ', 2)
  await expect(id('photo-review').getByRole('status')).toContainText('Album đầy')
  await expect(id('photo-add')).toBeDisabled()
  await expect(id('photo-back')).toBeEnabled()
  await expect(id('photo-download')).toBeEnabled()
  await page.screenshot({path:info.outputPath('photo-full.png')})
  const downloading = page.waitForEvent('download')
  await id('photo-download').tap()
  const file = await downloading
  expect(file.suggestedFilename()).toMatch(/\.png$/)
  expect((await readFile(await file.path())).subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a')
  await expect(id('photo-add')).toBeDisabled()
  await id('photo-back').tap()
  await expect(id('camera-frame')).toBeVisible()
  await id('camera-close').tap()

  await id('open-album').tap()
  await slot(1).tap()
  await id('photo-pin').tap()
  await expect(id('photo-pin')).toHaveAttribute('aria-pressed','true')
  await id('photo-delete').tap()
  await id('photo-delete-cancel').tap()
  await expect(id('photo-delete-confirm')).toBeHidden()
  const before = await records(page)
  expect(before).toMatchObject({count:100,images:100,pins:[1]})
  await id('photo-delete').tap()
  await expect(id('photo-delete-confirm')).toBeVisible()
  await page.screenshot({path:info.outputPath('delete.png')})
  await id('photo-delete-confirm').tap()
  await expect(id('album-count')).toHaveText('99/100')
  await expect(slot(1)).toHaveJSProperty('tagName','SPAN')
  expect(await records(page)).toEqual({
    count:99, images:99, pins:[], ids:{0:before.ids[0],2:before.ids[2]},
  })
  await id('album-close').tap()

  await shoot('Một ngày mới', 1)
  await id('photo-add').tap()
  await expect(id('album-count')).toHaveText('100/100')
  await expect(slot(1)).toContainText('Một ngày mới')
  const after = await records(page)
  expect(after).toEqual({...before, pins:[], ids:{...before.ids, 1:expect.any(String)}})
  expect(after.ids[1]).not.toBe(before.ids[1])
  expect(errors).toEqual([])
})
