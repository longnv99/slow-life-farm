import { expect, test } from '@playwright/test'
import { boot, settingsGroup } from './support'

for (const [width,height] of [[1366,768],[600,960],[844,390]] as const) {
  const touch=width<1000
  test.describe('CozySelect '+(touch?'mobile ':'')+width,()=>{
    test.use({viewport:{width,height},hasTouch:touch,isMobile:touch})
    test('picker, dismissal, focus and committed quality',async({page})=>{
      const errors=await boot(page)
      const shot=async(name:string)=>{
        if(process.env.FARM_REVIEW) await page.screenshot({path:'test-results/'+width+'-'+name+'.png'})
      }
      await page.locator('.landing [data-return=settings]').click()
      await page.evaluate(()=>document.fonts.ready.then(()=>true))
      await expect(page.getByLabel('Tốc độ nông trại')).toBeDisabled()
      if(width<height) {
        const group=page.getByLabel('Nhóm cài đặt').filter({visible:true})
        await group.tap()
        await shot('category')
        await page.getByRole('option',{name:'Đồ họa'}).tap()
      } else await settingsGroup(page,'Đồ họa')
      const quality=page.getByLabel('Chất lượng đồ họa')
      const medium=quality.locator('option[value=medium]')
      if(touch) await quality.tap()
      else await quality.press('Space')
      await expect(medium).toBeVisible()
      if(!touch) await medium.hover()
      await shot('quality')
      for(const option of await quality.locator('option').all()) await expect(option).toBeInViewport({ratio:.98})
      await page.keyboard.press('Escape')
      await expect(quality).toBeFocused()
      await expect(quality).toHaveValue('auto')
      if(touch) {
        await quality.tap()
        await medium.tap()
      } else {
        await quality.press('Space')
        await page.keyboard.press('Home')
        await page.keyboard.press('ArrowDown')
        await page.keyboard.press('ArrowDown')
        await page.keyboard.press('Enter')
      }
      await expect(quality).toHaveValue('medium')
      await quality.click()
      await shot('selected')
      await page.locator('.panel-title h2').click()
      await expect(quality).toHaveValue('medium')
      await page.keyboard.press('Escape')
      await expect(page.locator('.landing')).toBeVisible()
      expect(errors).toEqual([])
    })
  })
}

test('Cozy navigation, German labels and near-edge touch layout picker',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('slow-life.language','de'))
  await page.setViewportSize({width:360,height:640})
  const errors=await boot(page)
  await expect(page.locator('.landing .primary .icon-next')).toBeVisible()
  await page.locator('.entrance .language-button').click()
  await expect(page.locator('.languages section .icon-check')).toHaveCount(1)
  await page.locator('.language-head button').click()
  const settings=page.locator('.landing [data-return=settings]')
  await expect(settings).toHaveCSS('cursor','pointer')
  await settings.click()
  await expect(page.locator('.setting-row select:disabled')).toHaveCSS('cursor','not-allowed')
  const group=page.locator('.category select')
  await group.selectOption('4')
  const motion=page.locator('.group-4 select')
  await motion.focus()
  await page.keyboard.press('Space')
  await expect(motion.locator('option').last()).toBeInViewport({ratio:.98})
  await page.keyboard.press('Escape')
  await expect(motion).toBeFocused()
  await group.selectOption('3')
  await page.locator('[data-return=layout]').click()
  for(const size of [{width:360,height:640},{width:740,height:360}]) {
    await page.setViewportSize(size)
    const editor=page.locator('.touch-editor')
    const position=editor.locator('select').last()
    await position.click()
    const last=position.locator('option').last()
    await expect(last).toBeInViewport({ratio:.98})
    if(process.env.FARM_REVIEW) await page.screenshot({path:'test-results/layout-'+size.width+'.png'})
    await last.click()
    await expect(position).toHaveValue('inset')
    expect(await editor.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1)
  }
  await page.locator('button.back').click()
  await expect(page.locator('[data-return=layout]')).toBeFocused()
  expect(errors).toEqual([])
})
