import { enterFarm } from './support'
import { expect, test, type Page } from '@playwright/test'
import { createFarm } from '../../src/farm/farm'
import { openAtPorch, porch, controls, measureScene, snapshot, trackScene, walk } from './support'

const button = (page:Page,name:string)=>page.getByRole('button',{name,exact:true})
function keepsakes() {
  const farm=createFarm()
  farm.homestead.crops=['carrot','lettuce','tomato']
  farm.homestead.recipes=['salad','friedEgg']
  farm.herd.animals[0]!.bond=5
  farm.journal.carp={count:1,kept:0,cm:36,kg:1,consumed:0}
  farm.homestead.decorations=[{id:'books',slot:'snap-08',rotation:0}]
  return farm
}
async function visit(page:Page,touch=false) {
  const aim=controls(page,touch)
  const act=async (label:string)=>{
    await expect(page.locator('.feedback')).toContainText(label)
    if(touch) await page.locator('.action').tap()
    else await page.keyboard.press('e')
  }
  await walk(page,'d',2.18,touch)
  await aim(2.18,2.15,1.25)
  await act('Mở · Cửa nhà')
  await page.waitForTimeout(850)
  await aim()
  await walk(page,'s',4.04,touch)
  await walk(page,'a',.18,touch)
  await walk(page,'s',7.72,touch)
  await walk(page,'a',-2.99,touch)
  await walk(page,'s',8.43,touch)
  await aim(-2.99,9.4,.94)
  return {aim,act}
}

for(const touch of [false,true]) test.describe(touch?'touch':'desktop',()=>{
  test.use({hasTouch:touch,isMobile:touch,viewport:touch?{width:844,height:390}:{width:1366,height:768}})
  test('07D H12–16 shelf, journal, cancel, move, Creative and reload',async({page},info)=>{
    await trackScene(page)
    const f=keepsakes()
    const errors=await openAtPorch(page,f)
    const shot=(name:string)=>page.screenshot({path:info.outputPath(name+'.png')})
    const choose=async(name:string)=>touch?button(page,name).tap():button(page,name).click()
    const hud=page.locator('.feedback')
    const {aim,act}=await visit(page,touch)
    await act('Trang trí')
    await expect(button(page,'Bình cúc')).toBeVisible()
    await shot('collection')
    if (touch) {
      for (const [width,height] of [[600,960],[667,375],[1024,768],[1920,1080]] as const) {
        await page.setViewportSize({width,height})
        expect(await page.getByRole('dialog').evaluate(d=>d.scrollWidth<=d.clientWidth)).toBe(true)
        await shot('menu-'+width)
      }
      await page.setViewportSize({width:844,height:390})
    }
    await choose('Bình cúc')
    await expect(hud).toContainText('Đặt · Ô 09')
    await choose('Xoay 90°')
    await expect(hud).toContainText('90°')
    await page.waitForTimeout(350)
    await shot('lift')
    await aim(-3.50,9.4,1.03)
    await act('Ô này đã có đồ')
    await shot('occupied')
    await aim(-2.99,9.4,1.1)
    await act('Đặt · Ô 09 · 90°')
    await expect(hud).toContainText('Nhấc · Bình cúc')
    await expect.poll(async()=>(await snapshot(page))!.data.homestead.decorations.length).toBe(2)
    await act('Nhấc · Bình cúc')
    await aim(-2.48,9.4,1.1)
    await expect(hud).toContainText('Đặt · Ô 10')
    if (touch) await choose('Hủy')
    else await page.mouse.click(450,345,{button:'right'})
    await expect(button(page,'Xoay 90°')).toHaveCount(0)
    await aim(-2.99,9.4,1.11)
    await act('Nhấc · Bình cúc')
    await aim(-2.48,9.4,1.1)
    await act('Đặt · Ô 10 · 90°')
    const saved=[...f.homestead.decorations,{id:'vase',slot:'snap-10',rotation:90}]
    await expect.poll(async()=>(await snapshot(page))!.data.homestead.decorations).toEqual(saved)
    await shot('placed')
    if(touch) await choose('Nhật ký ven hồ')
    else await page.keyboard.press('Tab')
    const notes=page.locator('.journal')
    const carp=notes.locator('.fish-tile').first()
    await expect(carp.locator('.specimen-art')).toHaveCount(1)
    await expect(carp).toHaveText('Cá chép và Koi')
    await carp.click()
    await notes.locator('.fish-stats > summary').click()
    await expect(notes).toContainText('Bắt 1 · Giữ 0 · Thả 1')
    await page.locator('.ledger .back').click()
    await choose('Đàn')
    await expect(notes).toContainText('Gắn bó 5')
    await expect(notes.locator('article')).toHaveCount(1)
    await choose('Vườn')
    await expect(notes.locator('article')).toHaveCount(3)
    await shot('garden')
    await choose('Bếp')
    await expect(notes).toContainText('Salad')
    await shot('recipes')
    await choose('Tiếp tục')
    await aim(-2.99,9.4,.94)
    await act('Trang trí')
    await choose('Thử trong Creative')
    await expect(page.getByRole('dialog')).toContainText('Creative · Bản nháp')
    const before=await snapshot(page)
    await choose('Vịt gỗ')
    await act('Đặt · Ô 09')
    await expect(hud).toContainText('Đã thay đổi bản nháp')
    await page.waitForTimeout(2100)
    await shot('creative')
    expect(await snapshot(page)).toEqual(before)
    await choose('Thoát Creative')
    await expect(hud).toContainText('Trang trí')
    await act('Trang trí')
    await choose('Thử trong Creative')
    await choose('Đèn bão')
    await act('Đặt · Ô 09')
    await expect(hud).toContainText('Đã thay đổi bản nháp')
    await page.reload()
    await enterFarm(page)
    await expect(button(page,'Mở túi đồ')).toBeVisible()
    await porch(page)
    const data=(await snapshot(page))!.data
    expect(data.homestead.decorations).toEqual(saved)
    expect(data.inventory).toEqual(f.inventory)
    expect(data.money).toBe(f.money)
    const again=await visit(page,touch)
    await again.aim(-2.48,9.4,1.1)
    await expect(hud).toContainText('Nhấc · Bình cúc')
    await shot('reload')
    await again.act('Nhấc · Bình cúc')
    await choose('Cất')
    await expect.poll(async()=>(await snapshot(page))!.data.homestead.decorations).toEqual(f.homestead.decorations)
    expect(errors).toEqual([])
  })
})

test('07D first and repeated preview @performance',async({page},info)=>{
  await trackScene(page)
  const errors=await openAtPorch(page,keepsakes())
  const {act}=await visit(page)
  for(const pass of ['first','repeat']){
    await act('Trang trí')
    await expect(button(page,'Vòng lá')).toBeVisible()
    const sample=measureScene(page,2600)
    await button(page,'Vòng lá').click()
    for(let i=0;i<4;i++){
      await button(page,'Xoay 90°').click()
      await page.waitForTimeout(310)
    }
    await expect(page.locator('.feedback')).toContainText('Đặt · Ô 09 · 0°')
    await button(page,'Hủy').click()
    const stats=await sample
    console.log(pass,stats)
    await info.attach(pass,{body:JSON.stringify(stats),contentType:'application/json'})
  }
  expect(errors).toEqual([])
})
