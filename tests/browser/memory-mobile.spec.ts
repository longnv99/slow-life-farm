import { expect, test } from '@playwright/test'
import { storage } from '../../src/config'
import { createFarm } from '../../src/farm/farm'
import { defaultControls } from '../../src/input/controls'
import { boot, enterFarm, waitForWorld } from './support'

test.use({isMobile:true,hasTouch:true,viewport:{width:568,height:320},locale:'en-US'})

test('13.2 touch on Low keeps swapped tools accessible through pinch, retake and paste', async ({page},info)=>{
  test.setTimeout(240000)
  await page.addInitScript(({key,controls})=>{
    localStorage.setItem(key,JSON.stringify({schemaVersion:1,savedAt:1,revision:1,
      data:{sensitivity:1,controls,wake:false,reduction:'on'}}))
  },{key:storage.settings, controls:{...defaultControls, leftHanded:true}})
  const errors = await boot(page,createFarm(),'V2',true)
  await enterFarm(page)
  await waitForWorld(page,true)
  const id = (name:string)=>page.getByTestId(name)
  const tool = page.locator('footer button')
  await expect(tool).toHaveCount(7)
  for (const button of await tool.all()) {
    expect(await button.evaluate(b=>{
      const r=b.getBoundingClientRect()
      return r.width>=44 && r.height>=44 && b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    })).toBe(true)
  }
  await page.screenshot({path:info.outputPath('tools.png')})
  await tool.nth(1).tap()
  await expect(tool.nth(1)).toHaveAttribute('aria-pressed','true')
  await id('camera-tool').tap()
  await expect(id('camera-frame')).toBeVisible({timeout:30000})
  expect((await id('shutter').boundingBox())!.x).toBeLessThan(100)
  await expect(page.locator('.finder kbd')).toHaveCount(0)
  const session = await page.context().newCDPSession(page)
  async function pinch(type:'touchStart'|'touchMove'|'touchEnd', span?:number) {
    const touchPoints=span ? [{x:284-span,y:136,id:1},{x:284+span,y:136,id:2}] : []
    await session.send('Input.dispatchTouchEvent',{type,touchPoints})
  }
  await pinch('touchStart',45)
  await pinch('touchMove',90)
  await pinch('touchEnd')
  await expect(id('zoom')).toHaveText('2×')
  await id('film-2').tap()
  await expect(id('film-2')).toHaveAttribute('aria-pressed','true')
  await page.screenshot({path:info.outputPath('aim.png')})
  // Keep one finger on the scene and release the shutter with the other.
  const button = (await id('shutter').boundingBox())!
  const aim = { x:280, y:150, id:1 }
  const press = {x:button.x+button.width/2, y:button.y+button.height/2, id:2}
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[aim]})
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[aim,press]})
  await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await expect(id('photo-review')).toBeVisible({timeout:30000})
  await id('photo-back').tap()
  await id('camera-close').tap()
  await expect(tool.nth(1)).toHaveAttribute('aria-pressed','true')
  await id('camera-tool').tap()
  await id('shutter').tap({timeout:30000})
  await id('photo-caption').tap()
  await id('photo-note').fill('Gió nhẹ\nNắng ấm')
  await id('photo-done').tap()
  // Recover a lost context with an unsaved caption and the world pass covered.
  await page.evaluate(()=>{
    const canvas = document.querySelector<HTMLCanvasElement>('.scene canvas')!
    const extension = canvas.getContext('webgl2')!.getExtension('WEBGL_lose_context')!
    window.addEventListener('recover',()=>extension.restoreContext(),{once:true})
    extension.loseContext()
  })
  await expect(page.locator('.fallback [role=alert]')).toBeVisible()
  await page.evaluate(()=>window.dispatchEvent(new Event('recover')))
  await expect(page.locator('main')).toHaveAttribute('data-memories','true',{timeout:45000})
  await expect(id('photo-caption')).toContainText('Nắng ấm')
  await id('photo-add').tap()
  await expect(id('album-slot-0')).toContainText('Gió nhẹ')
  await expect(id('album-slot-1')).toHaveJSProperty('tagName','SPAN')
  await page.screenshot({path:info.outputPath('album.png')})
  await id('album-close').tap()
  await expect(id('open-album')).toBeVisible()
  expect(errors).toEqual([])
})
