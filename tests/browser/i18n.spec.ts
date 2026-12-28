import { expect, test } from '@playwright/test'
import { languages, locales } from '../../src/ui/i18n/locale'
const labels=['Chơi mới','New game','เกมใหม่','はじめから','새 게임','新游戏','Game baru','Nueva partida','Novo jogo','Nouvelle partie','Neues Spiel']

for(const [width,height] of [[1280,720],[390,844]] as const) {
  test.describe('LANG-03 '+width,()=>{
    test.use({viewport:{width,height},hasTouch:width<500,isMobile:width<500,locale:'it-IT'})
    test('switch all languages without navigation and persist in General',async({page})=>{
      test.setTimeout(120000)
      await page.goto('/')
      const root=page.locator('html')
      const menu=page.locator('.entrance .language-button')
      const picker=page.locator('dialog.languages[open]')
      await expect(menu).toContainText('English')
      const original=await page.evaluateHandle(()=>document)
      for(const code of locales){
        await menu.click()
        await picker.locator('span[lang="'+code+'"]').click()
        await expect(root).toHaveAttribute('lang',code)
        await expect(picker.locator('[aria-pressed=true]')).toContainText(languages[code])
        expect(await picker.locator("small").evaluateAll(nodes=>nodes.every(n=>n.getBoundingClientRect().right<=n.nextElementSibling!.getBoundingClientRect().left))).toBe(true)
        await page.evaluate(()=>document.fonts.ready.then(()=>true))
        if(process.env.FARM_REVIEW && code==='vi') await page.screenshot({path:'test-results/picker-'+width+'.png'})
        await picker.locator('.language-foot button').click()
        await expect(menu).toBeFocused()
        await expect(page.locator('.landing button').nth(1)).toHaveAccessibleName(labels[locales.indexOf(code)]!)
        await page.evaluate(()=>document.fonts.ready.then(()=>true))
        const family=code==='ja'?'Zen Maru Gothic':code==='ko'?'Jua':code==='zh-CN'?'ZCOOL KuaiLe':'Mali'
        const loaded=await menu.evaluate((button,font)=>{
          const style=getComputedStyle(button)
          return style.fontFamily.replaceAll('"','').startsWith(font) &&
            Array.from(document.fonts).some(face=>face.family.replaceAll('"','')===font && face.status==='loaded')
        },family)
        expect.soft(loaded,code+' '+family).toBe(true)
        if(process.env.FARM_REVIEW) await page.screenshot({path:'test-results/menu-'+width+'-'+code+'.png'})
        const overflow = await page.locator('.landing button,.entrance .language-button').evaluateAll(nodes=>nodes.filter(n=>{
          const r=n.getBoundingClientRect()
          return r.x<0||r.y<0||r.right>innerWidth||r.bottom>innerHeight||n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1
        }).map(n=>n.textContent))
        expect.soft(overflow,code).toEqual([])
        await page.locator('.landing [data-return=settings]').click()
        await expect(page.locator('.settings .language-button')).toContainText(languages[code])
        const clipping=await page.locator('.group-0 .setting-row').evaluateAll(rows=>rows.filter(row=>
          row.scrollWidth>row.clientWidth+1).map(row=>row.textContent))
        expect.soft(clipping,code).toEqual([])
        await page.keyboard.press('Escape')
      }
      expect(await original.evaluate(doc=>doc===document)).toBe(true)
      await page.reload()
      await expect(menu).toContainText('Deutsch')
      await page.locator('.landing [data-return=settings]').click()
      const settings=page.locator('.settings .language-button')
      await settings.click()
      await picker.locator('span[lang=th]').click()
      await page.keyboard.press('Escape')
      await expect(settings).toBeFocused()
      await expect(settings).toContainText(languages.th)
      await page.evaluate(()=>document.fonts.ready.then(()=>true))
      if(process.env.FARM_REVIEW) await page.screenshot({path:'test-results/settings-'+width+'.png'})
      await settings.click()
      await picker.locator('section button').first().click()
      await expect(root).toHaveAttribute('lang','en')
      expect(await page.evaluate(()=>localStorage.getItem('slow-life.language'))).toBeNull()
    })
  })
}
