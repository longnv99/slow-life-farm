import { expect, test } from '@playwright/test'
import { storage } from '../../src/config'
import { createFarm } from '../../src/farm/farm'
import { boot, enterFarm, porch, trackScene, waitForWorld } from './support'

// The offline worker would otherwise answer the GLB request from its precache.
test.use({isMobile:true, hasTouch:true, viewport:{width:568,height:320}, serviceWorkers:'block'})

test('13.2 P2 touch can exit a stalled camera load and still shoot after timeout', async ({page},info) => {
  test.setTimeout(150000)
  await page.addInitScript(key=>{
    localStorage.setItem(key,JSON.stringify({schemaVersion:1,savedAt:1,revision:1,
      data:{sensitivity:1,wake:false,reduction:'on'}}))
  },storage.settings)
  let requests = 0
  // Keep only the model pending. A fresh visit must start its own request.
  await page.route(/\/Camera(?:-[^/]+)?\.glb$/, () => { requests++ })
  await trackScene(page)
  const errors = await boot(page,createFarm(),'V2',true)
  await enterFarm(page)
  await waitForWorld(page,true)
  await porch(page)
  const id = (name:string)=>page.getByTestId(name)
  const tools = page.locator('footer button')
  await expect(tools).toHaveCount(7)
  await tools.nth(1).tap()
  await expect(tools.nth(1)).toHaveAttribute('aria-pressed','true')
  await id('camera-tool').tap()
  await expect.poll(()=>requests).toBe(1)
  await expect(page.locator('.memory-layer')).toHaveAttribute('data-stage','raise')
  await expect(id('camera-close')).toHaveAccessibleName('Cất máy')
  await page.screenshot({path:info.outputPath('loading.png')})
  await id('camera-close').tap()
  await expect(tools.nth(1)).toHaveAttribute('aria-pressed','true')

  await tools.nth(4).tap()
  await expect(tools.nth(4)).toHaveAttribute('aria-pressed','true')
  await id('camera-tool').tap()
  await expect.poll(()=>requests).toBe(2)
  await expect(id('shutter')).toBeVisible({timeout:20000})
  await id('shutter').tap()
  await expect(id('photo-review').locator('.memory-paper img')).toBeVisible({timeout:30000})
  await id('photo-back').tap()
  await id('camera-close').tap()
  await expect(tools.nth(4)).toHaveAttribute('aria-pressed','true')
  expect(errors).toEqual([])
})
