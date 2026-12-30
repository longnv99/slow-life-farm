import { expect, test } from '@playwright/test'
import { storage } from '../../src/config'
import { createFarm } from '../../src/farm/farm'
import { boot, enterFarm, waitForWorld } from './support'

test('13.2 P3 Retry opens the selected full-size photo after a failed read', async ({page}) => {
  test.setTimeout(180000)
  await page.setViewportSize({width:720,height:400})
  await page.addInitScript(key => {
    localStorage.setItem(key, JSON.stringify({ schemaVersion:1, savedAt:1, revision:1, data:{
      sensitivity:1, wake:false, reduction:'on',
    }}))
  }, storage.settings)
  const errors = await boot(page,createFarm(),'V2',true)
  await enterFarm(page)
  await waitForWorld(page,true)
  const id = (name: string) => page.getByTestId(name)
  const notes = ['Bên cửa sổ', 'Nắng qua rèm']
  for (const [slot, note] of notes.entries()) {
    if (slot) await id('album-close').click()
    await expect(id('camera-tool')).toBeEnabled()
    await page.keyboard.press('7')
    await expect(id('camera-frame')).toBeVisible({timeout:30000})
    if (slot) await page.keyboard.press('Equal')
    await page.keyboard.press('e')
    await expect(id('photo-review')).toBeVisible({timeout:30000})
    await id('photo-caption').click()
    await id('photo-note').fill(note)
    await id('photo-done').click()
    await id('photo-add').click()
    await expect(id('album-slot-'+slot)).toContainText(note)
  }

  // Both slot zero and a nonzero slot must retry the original image request.
  for (const [slot, note] of notes.entries()) {
    await page.evaluate(() => {
      const get = IDBObjectStore.prototype.get
      IDBObjectStore.prototype.get = function (key) {
        if (this.name !== 'images') return get.call(this,key)
        IDBObjectStore.prototype.get = get
        // One missing result, without touching the stored image or its thumbnail.
        return get.call(this,'missing')
      }
    })
    await id('album-slot-'+slot).click()
    const alert = id('album').getByRole('alert')
    await expect(alert).toContainText('Không tải được ảnh.')
    await alert.getByRole('button',{name:'Thử lại'}).click()
    await expect(id('photo-review')).toHaveAttribute('data-stored','true')
    await expect(id('photo-caption')).toContainText(note)
    await id('photo-back').click()
    await expect(id('album-slot-'+slot)).toContainText(note)
  }
  expect(errors).toEqual([])
})
