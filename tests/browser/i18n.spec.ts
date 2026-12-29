import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { languages, locales } from '../../src/ui/i18n/locale'
const labels=['Chơi mới','New game','เกมใหม่','はじめから','새 게임','新游戏','Game baru','Nueva partida','Novo jogo','Nouvelle partie','Neues Spiel']

const letterText = [
  'Giữa một thế giới luôn vội vã, Snoopy muốn tạo ra một nơi mà thời gian có thể trôi chậm lại.',
  'Một căn nhà gỗ, một mặt hồ, những chiều mưa và vài bản nhạc dịu dàng.',
  'Một thế giới nhỏ, dành riêng cho Zuly.',
]

for(const [width,height] of [[1280,720],[844,390]] as const) {
  test.describe('LANG-03 '+width,()=>{
    test.use({viewport:{width,height},hasTouch:width<900,isMobile:width<900,locale:'it-IT'})
    test('switch all languages without navigation and persist in General',async({page})=>{
      test.setTimeout(120000)
      await page.goto('/')
      const root=page.locator('html')
      const menu=page.locator('.entrance .language-button')
      const picker=page.locator('dialog.languages[open]')
      await expect(menu).toHaveAccessibleName(/English/)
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
        expect(await menu.getAttribute('aria-label')).toContain(languages[code])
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
        const trigger = page.locator('.dedication')
        await expect(trigger).toHaveText('A little world for Zuly')
        await trigger.click()
        const letter = page.getByRole('dialog',{name:'Dear Zuly,'})
        const words = code==='vi' ? null : JSON.parse(readFileSync(new URL('../../src/ui/i18n/'+code.split('-')[0]+'.json',import.meta.url),'utf8'))
        await expect(letter.locator('article')).toHaveAttribute('lang',code)
        await expect(letter.locator('p')).toHaveText(letterText.map(key=>words ? words[key] : key))
        await expect(letter.locator('p').first()).toHaveCSS('font-family',await menu.evaluate(el=>getComputedStyle(el).fontFamily))
        await expect(letter.locator('.seal b')).toHaveText('ĐÀ LẠT')
        await expect(letter.locator('.love')).toHaveText('With love,')
        await expect(letter.getByRole('img',{name:'Snoopy ♡'})).toBeVisible()
        await page.evaluate(()=>document.fonts.ready.then(()=>true))
        expect(await letter.evaluate(el=>el.scrollWidth<=el.clientWidth),code).toBe(true)
        await letter.getByRole('button').click()
        await expect(trigger).toBeFocused()
        await page.locator('.landing [data-return=settings]').click()
        await expect(page.locator('.settings .language-button')).toContainText(languages[code])
        const clipping=await page.locator('.group-0 .setting-row').evaluateAll(rows=>rows.filter(row=>
          row.scrollWidth>row.clientWidth+1).map(row=>row.textContent))
        expect.soft(clipping,code).toEqual([])
        await page.keyboard.press('Escape')
      }
      expect(await original.evaluate(doc=>doc===document)).toBe(true)
      await page.reload()
      await expect(menu).toHaveAccessibleName(/Deutsch/)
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

import { enterFarm, snapshot } from './support'

for (const [width,height] of [[1280,720],[768,1024],[844,390]] as const) {
  test.describe('LANG-04 '+width,()=>{
    test.use({viewport:{width,height},hasTouch:width<900,isMobile:width<900})
    test('offline farm HUD and round-trip seed transfer in all locales',async({page,context})=>{
      test.setTimeout(1200000)
      const errors:string[]=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.goto('/?quality=low')
      await page.locator('.entrance .language-button').click()
      await page.evaluate(()=>document.fonts.ready.then(()=>true))
      await page.keyboard.press('Escape')
      await enterFarm(page)
      await page.locator('footer').waitFor()
      await page.keyboard.press('Escape')
      await expect(page.locator('.pause-grid')).toBeVisible()
      const initial=(await snapshot(page))!.data
      await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true)
      await context.setOffline(true)
      const capture=async(name:string)=>{
        await expect.poll(()=>page.evaluate(()=>Array.from(document.images)
          .filter(img=>img.getClientRects().length && !img.naturalWidth).map(img=>img.src))).toEqual([])
        if(process.env.FARM_REVIEW) await page.screenshot({path:'test-results/'+name+'.png'})
      }
      for(const code of locales) {
        const words = code==='vi'?null:JSON.parse(readFileSync(new URL('../../src/ui/i18n/'+code.split('-')[0]+'.json',import.meta.url),'utf8'))
        const word=(key:string):string=>words?words[key]:key
        await page.locator('.pause-grid [data-return=settings]').click()
        await page.locator('.settings .language-button').click()
        await page.locator('dialog.languages span[lang="'+code+'"]').click()
        await expect(page.locator('html')).toHaveAttribute('lang',code)
        await page.keyboard.press('Escape')
        await page.keyboard.press('Escape')
        const pause=page.locator('dialog.pause')
        await expect(pause).toHaveAccessibleName(word('Tạm dừng'))
        await pause.locator('[data-return=storage]').click()
        const bag=page.locator('.inventory')
        const transfer=bag.locator('.stock-foot .primary')
        const item=bag.getByRole('button',{name:word('Hạt xà lách'),exact:true})
        await item.click()
        await expect(item).toHaveAccessibleDescription(word('Số lượng')+' '+initial.inventory['seed-lettuce'])
        await expect(transfer).toHaveAccessibleName(word('Cất vào kho'))
        await page.evaluate(()=>document.fonts.ready.then(()=>true))
        const issues=await bag.evaluate(root=>{
          const labels=[...root.querySelectorAll('button, .stock-title h2,.stock-detail strong')]
          return labels.filter(el=>el.clientWidth && (el.scrollWidth>el.clientWidth+2 || el.scrollHeight>el.clientHeight+2))
            .map(el=>[el.textContent,el.scrollWidth-el.clientWidth,el.scrollHeight-el.clientHeight])
        })
        expect.soft(issues,code).toEqual([])
        await capture('bag-'+width+'-'+code)
        await transfer.click()
        await expect(bag.locator('.receipt')).toContainText(word('Đã cất'))
        await bag.locator('.stock-tabs button').nth(1).click()
        await item.click()
        await expect(transfer).toHaveAccessibleName(word('Lấy ra túi'))
        await transfer.click()
        await expect(bag.locator('.receipt')).toContainText(word('Đã lấy'))
        const after=(await snapshot(page))!.data
        expect(after.inventory).toEqual(initial.inventory)
        expect(after.storage).toEqual(initial.storage)
        expect(after.money).toEqual(initial.money)
        await page.keyboard.press('Escape')
        await pause.locator('button.resume').click()
        await expect(page.locator('footer')).toHaveAccessibleName(word('Dụng cụ'))
        await capture('hud-'+width+'-'+code)
        await page.keyboard.press('Escape')
        await expect(pause).toBeVisible()
        console.log('LANG-04',width,code,issues)
      }
      await page.reload()
      await expect(page.locator('html')).toHaveAttribute('lang','de')
      await expect(page.locator('.landing .primary')).toBeEnabled()
      expect(errors).toEqual([])
    })
  })
}

test.describe('11.7C translations', () => {
  test.use({viewport:{width:320,height:568},isMobile:true,hasTouch:true})
  test('portrait prompt fits all eleven languages at launch', async ({page}) => {
    await page.addInitScript(() => localStorage.setItem('slow-life.language',new URLSearchParams(location.search).get('lang')!))
    for (const code of locales) {
      await page.goto('/?env=V2&lang='+code)
      const overlay = page.locator('.phone-overlay:modal')
      const words = code==='vi' ? null : JSON.parse(readFileSync(new URL('../../src/ui/i18n/'+code.split('-')[0]+'.json',import.meta.url),'utf8'))
      const title = 'Xoay điện thoại để tiếp tục'
      const note = 'Một góc nhỏ bình yên đang chờ bạn.'
      await expect(overlay).toHaveAccessibleName(words ? words[title] : title)
      await expect(overlay).toHaveAccessibleDescription(words ? words[note] : note)
      await expect(page.locator('html')).toHaveAttribute('lang',code)
      await page.evaluate(() => document.fonts.ready)
      expect(await overlay.evaluate(el => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth),code).toBe(true)
    }
  })
})
