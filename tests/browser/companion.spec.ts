import { expect, test, type Page } from '@playwright/test'
import { storage } from '../../src/config'
import { createFarm } from '../../src/farm/farm'
import { boot, enterFarm, hitButton, porch, snapshot, trackScene, waitForWorld } from './support'

const view = (page:Page) => page.evaluate(()=>{
  const m = new DOMMatrix((window as unknown as {view:number[]}).view).inverse()
  return {x:m.m41,z:m.m43,yaw:Math.atan2(m.m31,m.m33),pitch:Math.asin(-m.m32)}
})
async function aim(page:Page,yaw:number,pitch:number) {
  const eye = await view(page)
  const dx = (eye.yaw-yaw)/.003, dy = (eye.pitch-pitch)/.003
  const steps = Math.max(1,Math.ceil(Math.max(Math.abs(dx)/215,Math.abs(dy)/100)))
  const {width,height} = page.viewportSize()!
  for(let i=0;i<steps;i++) {
    await page.mouse.move(width/2,height/2)
    await page.mouse.down()
    await page.mouse.move(width/2+Math.round(dx/steps),height/2+Math.round(dy/steps))
    await page.mouse.up()
  }
}
async function start(page:Page,state:'adopted'|'ready'|'legacy') {
  await trackScene(page)
  await page.addInitScript(key=>{
    localStorage.setItem(key,JSON.stringify({schemaVersion:1,savedAt:1,revision:1,data:{
      sensitivity:1,wake:false,cameraStill:true,
    }}))
    const streams:HTMLMediaElement[] = []
    const create = AudioContext.prototype.createMediaElementSource
    AudioContext.prototype.createMediaElementSource = function(audio) {
      streams.push(audio)
      return create.call(this,audio)
    }
    Object.assign(window,{streams})
  },storage.settings)
  const farm = createFarm()
  if (state==='adopted') farm.cat = {name:'Bug',adopted:true,bond:40}
  else if (state==='ready') farm.cat.bond = 40
  else Reflect.deleteProperty(farm,'cat') // Last release, same v6 envelope.
  const errors = await boot(page,farm,state==='adopted'?'V5':'V2',true)
  await enterFarm(page)
  await waitForWorld(page,true)
  return errors
}

test('13.1 desktop befriends the stray on the porch and commits a named companion',async({page},info)=>{
  test.setTimeout(210000)
  await page.setViewportSize({width:960,height:540})
  const errors = await start(page,'legacy')
  await porch(page)
  await aim(page,Math.atan2(-1.15,-.96),Math.atan2(-1.45,1.5))
  const modal = page.locator('dialog.cat-panel')
  for(const [action,bond] of [['Cho ăn',25],['Vuốt ve',40],['Nhận nuôi',40]] as const) {
    await expect(page.locator('.feedback')).toContainText('Gặp mèo',{timeout:30000})
    await page.keyboard.press('e')
    await expect(modal).toBeVisible()
    if (action==='Cho ăn') await expect(modal.getByRole('heading')).toHaveText('Mèo mướp cam')
    if (action==='Nhận nuôi') {
      const field = modal.getByRole('textbox')
      await expect(field).toHaveValue('Bug')
      await expect(modal.getByRole('progressbar',{name:'Thân thiết'})).toHaveAttribute('value','40')
      await expect(modal.locator('img')).toHaveJSProperty('naturalWidth',160)
      await page.screenshot({path:info.outputPath('adopt.png')})
      await field.fill('Mực')
    }
    await hitButton(page,action)
    await expect(modal).toHaveCount(0)
    // The dialog suspends WebGL and clears the picked id. Wait for the
    // resumed simulation to acknowledge this action before the next press.
    const notice = action==='Cho ăn' ? 'Mèo ăn ngon lành' : action==='Vuốt ve' ? 'Mèo rúc vào tay' : 'Chào mừng mèo'
    await expect(page.locator('.feedback')).toContainText(notice,{timeout:20000})
    await expect.poll(async()=>(await snapshot(page))?.data.cat,{timeout:20000})
      .toEqual({adopted:action==='Nhận nuôi',bond,name:action==='Nhận nuôi'?'Mực':''})
  }
  const backup = await snapshot(page,undefined,'previous')
  expect(backup?.data.cat.bond).toBeGreaterThanOrEqual(40)
  await page.keyboard.press('Escape')
  await hitButton(page,'Gọi mèo')
  await expect(page.locator('.feedback')).toContainText('Mèo đang tới',{timeout:20000})
  expect(errors).toEqual([])
})

test.describe('13.1 companion panel',()=>{
  test.use({isMobile:true,hasTouch:true,viewport:{width:844,height:390}})
  test('13.1 hotfix keeps Call cat and Resume on one row in landscape Pause',async({page},info)=>{
    test.setTimeout(165000)
    const errors = await start(page,'ready')
    for (const [width,height] of [[844,390],[568,320]] as const) {
      await page.setViewportSize({width,height})
      await hitButton(page,'Tạm dừng',true)
      const pair = page.locator('dialog.pause .cat-resume button')
      await expect(pair).toHaveText(['Gọi mèo','Tiếp tục'])
      await page.evaluate(()=>document.fonts.ready)
      // Visual height and touch target are deliberately different on Mobile V3.3.
      const actions = page.locator('dialog.pause :is(.tour-start,.pause-grid button,.cat-resume button)')
      const boxes = await actions.evaluateAll(nodes=>nodes.map(el=>{
        const {x,y,width,height} = el.getBoundingClientRect()
        const face = getComputedStyle(el,'::before')
        const visibleHeight = height-parseFloat(face.top)-parseFloat(face.bottom)
        return {x,y,width,height,visibleHeight,inside:x>=0 && y>=0 && x+width<=innerWidth && y+height<=innerHeight,
          fits:el.scrollWidth<=el.clientWidth && el.scrollHeight<=el.clientHeight,
          hit:el.contains(document.elementFromPoint(x+width/2,y+height/2))}
      }))
      expect(boxes).toHaveLength(9)
      for (const button of boxes) {
        expect(button).toMatchObject({inside:true,fits:true,hit:true,visibleHeight:36})
        expect(Math.min(button.height,button.width)).toBeGreaterThanOrEqual(44)
      }
      const call = boxes.at(-2)!, resume = boxes.at(-1)!
      expect(call.y).toBe(resume.y)
      expect(call.height).toBe(resume.height)
      expect(call.width).toBeCloseTo(resume.width,0)
      expect(call.x+call.width).toBeLessThan(resume.x)
      await page.screenshot({path:info.outputPath('pause-'+width+'.png')})
      await hitButton(page,width===844?'Tiếp tục':'Gọi mèo',true)
      await expect(page.locator('dialog.pause')).not.toBeVisible()
    }
    await expect(page.locator('.feedback')).toContainText('Hãy mở cửa cho mèo',{timeout:20000})
    expect(errors).toEqual([])
  })

  test('13.1 touch adoption keeps the cat in view and commits the edited name',async({page},info)=>{
    test.setTimeout(165000)
    const errors = await start(page,'ready')
    await porch(page)
    await aim(page,Math.atan2(-1.15,-.96),Math.atan2(-1.45,1.5))
    await expect(page.locator('.feedback')).toContainText('Gặp mèo',{timeout:30000})
    await hitButton(page,'Tương tác',true)
    const panel = page.getByRole('dialog',{name:'Mèo mướp cam'})
    await expect(panel).toBeVisible()
    expect(await panel.evaluate(node=>node.getBoundingClientRect().right < innerWidth*.42 &&
      node.scrollHeight <= node.clientHeight && node.scrollWidth <= node.clientWidth &&
      Array.from(node.querySelectorAll('button,input')).every(el=>{
        const {width,height} = el.getBoundingClientRect()
        return width>=44 && height>=44
      })
    )).toBe(true)
    const field = panel.getByRole('textbox',{name:'Tên mèo'})
    await field.tap()
    await expect(field).toBeFocused()
    await field.fill('')
    await expect(panel.getByRole('button',{name:'Nhận nuôi'})).toBeDisabled()
    await field.fill('Nắng')
    await page.screenshot({path:info.outputPath('touch-adopt.png')})
    await hitButton(page,'Nhận nuôi',true)
    await expect(panel).toHaveCount(0)
    await expect.poll(async()=>(await snapshot(page))?.data.cat,{timeout:20000})
      .toEqual({adopted:true,bond:40,name:'Nắng'})
    expect(errors).toEqual([])
  })
})

test.describe('13.1 landscape Low',()=>{
  test.use({isMobile:true,hasTouch:true,viewport:{width:844,height:390}})
  test('13.1 landscape Low joins by the radio, pets by touch, drinks and leaves',async({page},info)=>{
    test.setTimeout(360000)
    const errors = await start(page,'adopted')
    async function go(key:'a'|'w',target:number) {
      await page.keyboard.down(key)
      try {
        await page.waitForFunction(({key,target})=>{
          const m = new DOMMatrix((window as unknown as {view:number[]}).view).inverse()
          return (key==='w'?m.m43:m.m41)<=target+.21
        },{key,target},{timeout:70000})
      } finally { await page.keyboard.up(key) }
      await page.evaluate(async()=>{for(let i=0;i<4;i++) await new Promise(requestAnimationFrame)})
    }
    await aim(page,0,-.08)
    await go('a',0)
    await go('w',4.15)
    await go('a',-2.15)
    const eye = await view(page)
    const z = eye.z-2.55
    await aim(page,Math.atan2(eye.x+2.12,z),Math.atan2(-1.15,Math.hypot(eye.x+2.12,z)))
    await expect(page.locator('.feedback')).toContainText('Ghế cửa sổ',{timeout:30000})
    await hitButton(page,'Tương tác',true)
    await expect(page.locator('.relax')).toBeVisible()
    await hitButton(page,'Radio ven hồ',true)
    await hitButton(page,'Phát',true)
    const playing = () => page.evaluate(()=>{
      const {streams} = window as unknown as {streams:HTMLMediaElement[]}
      return streams.length===1 && !streams[0]!.paused && streams[0]!.currentTime>0
    })
    await expect.poll(playing).toBe(true)
    await hitButton(page,'Đóng',true)
    const cat = page.locator('.relax [data-pet]')
    await expect(cat).toBeAttached({timeout:170000})
    await expect(page.locator('.relax')).toHaveAttribute('inert','',{timeout:12000})
    const before = await view(page)
    const cdp = await page.context().newCDPSession(page)
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:320,y:130}]})
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:631,y:275}]})
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await cdp.detach()
    await expect.poll(async()=>(await view(page)).yaw).toBeLessThan(before.yaw-.75)
    // The camera can finish moving before the auto-hidden bar fades in.
    // Wake it on the canvas and wait for the same visible targets a player
    // would see. Still require native touch at the unobstructed centre.
    async function seatAction(name:string) {
      await page.touchscreen.tap(330,170)
      await expect(page.locator('.relax')).toHaveCSS('opacity','1')
      await hitButton(page,name,true)
    }
    await seatAction('Vuốt ve')
    await expect(cat).toBeDisabled()
    await expect(page.locator('.relax [aria-label="Uống trà"]')).toBeDisabled()
    await expect.poll(async()=>(await snapshot(page))?.data.cat.bond).toBe(55)
    await expect(cat).toBeEnabled({timeout:75000})
    expect(await playing()).toBe(true)
    await page.screenshot({path:info.outputPath('seated.png')})
    await seatAction('Đồ uống')
    await hitButton(page,'Uống trà',true)
    await expect(cat).toBeDisabled()
    await expect(cat).toBeEnabled({timeout:90000})
    expect((await view(page)).yaw).toBeCloseTo(before.yaw-.933,2)
    expect(await playing()).toBe(true)
    await seatAction('Đứng lên')
    await expect(page.locator('footer')).toBeVisible({timeout:25000})
    expect(errors).toEqual([])
  })
})
