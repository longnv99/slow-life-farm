import { createServer } from 'vite'
import { fileURLToPath } from 'node:url'
import { expect, test, type Page, type Route } from '@playwright/test'
import { storage } from '../../src/config'
import { defaultControls } from '../../src/input/controls'
import { entry, radioPosition, windowEye } from '../../src/world/cabin'
import { player } from '../../src/world/layout'
import { enterFarm, hitButton, snapshot, trackScene, waitForWorld } from './support'

// Two deterministic filtered noise beds. Never written to public/ or fetched from a service.
function noise(seed:number) {
  const n=8000*30
  const b=Buffer.alloc(44+n*2)
  b.write('RIFF')
  b.writeUInt32LE(b.length-8,4)
  b.write('WAVEfmt ',8)
  b.writeUInt32LE(16,16)
  b.writeUInt16LE(1,20)
  b.writeUInt16LE(1,22)
  b.writeUInt32LE(8000,24)
  b.writeUInt32LE(16000,28)
  b.writeUInt16LE(2,32)
  b.writeUInt16LE(16,34)
  b.write('data',36)
  b.writeUInt32LE(2*n,40)
  const decay=seed===1?.87:.52
  let sample=0
  for(let i=0;i<n;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    sample=sample*decay+(seed/2147483648-1)*1450
    b.writeInt16LE(Math.round(sample),44+i*2)
  }
  return b
}

// Serve seekable WAVs with the same byte ranges as Vite/static hosting.
function stream(route:Route, seed:number) {
  const file=noise(seed)
  const match=/^bytes=(\d+)-(\d*)$/.exec(route.request().headers().range ?? '')
  const start=Number(match?.[1] || 0)
  const end=Math.min(file.length-1,Number(match?.[2] || file.length-1))
  const headers:Record<string,string>={'Accept-Ranges':'bytes'}
  if (match) headers['Content-Range']='bytes '+start+'-'+end+'/'+file.length
  return route.fulfill({status:match?206:200,headers,contentType:'audio/wav',body:file.subarray(start,end+1)})
}

type Probe = Window & {view:number[]; streams:MediaElementAudioSourceNode[]}
const screen=(page:Page)=>page.evaluate(()=>{
  const m=new DOMMatrix((window as unknown as Probe).view).inverse()
  return {x:m.m41,z:m.m43,yaw:Math.atan2(m.m31,m.m33),pitch:Math.asin(-m.m32)}
})
const frames=(page:Page,n:number)=>page.evaluate(async n=>{
  for(let i=0;i<n;i++) await new Promise(requestAnimationFrame)
},n)
async function aim(page:Page,x?:number,z=2.55,h=.5) {
  const eye=await screen(page)
  const yaw=x===undefined ? 0 : Math.atan2(eye.x-x,eye.z-z)
  const pitch=x===undefined ? -.1 : Math.atan2(h-1.65,Math.hypot(eye.x-x,eye.z-z))
  const dx=Math.round((eye.yaw-yaw)/.003),dy=Math.round((eye.pitch-pitch)/.003)
  const {width,height}=page.viewportSize()!
  const count=Math.ceil(Math.max(1,Math.abs(dx)/230,Math.abs(dy)/105))
  const locked=await page.evaluate(()=>!!document.pointerLockElement)
  for(let i=0;i<count;i++){
    const a=width/2,b=height/2
    if (!locked) {
      await page.mouse.move(a,b)
      await page.mouse.down()
    }
    await page.mouse.move(a+Math.round(dx/count),b+Math.round(dy/count))
    if (!locked) await page.mouse.up()
  }
  await frames(page,3)
}

async function go(page:Page,key:'w'|'a'|'d',to:number) {
  await page.keyboard.down(key)
  try {
    await page.waitForFunction(({key,to})=>{
      const eye=new DOMMatrix((window as unknown as Probe).view).inverse()
      return key==='w'?eye.m43<=to+.21:key==='a'?eye.m41<=to+.21:eye.m41>=to-.21
    },{key,to},{timeout:90000})
  } finally { await page.keyboard.up(key) }
  await frames(page,5)
}

async function windowSeat(page:Page,env:string,mouseLook=false,size={width:720,height:400}) {
  await trackScene(page)
  await page.addInitScript(({key,controls})=>{
    localStorage.setItem(key,JSON.stringify({schemaVersion:1,savedAt:1,revision:1,data:{
      sensitivity:1,wake:false,cameraStill:true,controls,
    }}))
    const streams:MediaElementAudioSourceNode[]=[]
    const create=AudioContext.prototype.createMediaElementSource
    AudioContext.prototype.createMediaElementSource=function(audio) {
      const node=create.call(this,audio)
      streams.push(node)
      return node
    }
    Object.assign(window,{streams})
  },{key:storage.settings,controls:{...defaultControls,mouseLook}})
  const errors:string[]=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error') errors.push(m.text())})
  await page.setViewportSize(size)
  await page.goto('/?env='+env+'&quality='+(env==='V4'?'medium':'low'))
  await enterFarm(page)
  await waitForWorld(page,true)
  console.log('Cabin',await screen(page))
  await aim(page)
  await go(page,'a',0)
  await go(page,'w',4.14)
  await aim(page)
  await go(page,'a',-1.29)
  console.log('Window',await screen(page))
  return errors
}

test('11.7 first radio focus avoids new shaders, textures and playlist requests',async({page},info)=>{
  test.setTimeout(180000)
  let requests=0
  await page.route('/music/playlist.json',route=>{
    requests++
    return route.fulfill({json:[]})
  })
  const errors=await windowSeat(page,'V5')
  const initialRequests=requests
  await page.evaluate(()=>{
    const gl=WebGL2RenderingContext.prototype
    const probe=Object.assign(window,{compiles:0,textures:0})
    const compile=gl.compileShader, texture=gl.createTexture
    gl.compileShader=function(shader) { probe.compiles++; compile.call(this,shader) }
    gl.createTexture=function() { probe.textures++; return texture.call(this) }
  })
  const prompt=page.locator('.feedback')
  for(let i=0;i<2;i++){
    await expect(prompt).not.toContainText('Radio ven hồ')
    await aim(page,radioPosition.x,radioPosition.z,radioPosition.base+.21)
    await expect(prompt).toContainText('Mở · Radio ven hồ')
    expect(await page.evaluate(()=>{
      const {compiles,textures}=window as unknown as {compiles:number;textures:number}
      return {compiles,textures}
    })).toEqual({compiles:0,textures:0})
    expect(requests).toBe(initialRequests)
    if (!i) {
      await page.screenshot({path:info.outputPath('first-focus.png')})
      await aim(page)
    }
  }
  await page.keyboard.press('e')
  await expect(page.locator('dialog.radio')).toContainText('playlist.json')
  const close=page.locator('dialog.radio .radio-close')
  await expect(close).toBeFocused()
  await expect(close).toHaveCSS('outline-style','none')
  await hitButton(page,'Đóng')
  expect(errors).toEqual([])
})

test('11.7 rainy window, transport, quiet HUD, tea and return',async({page},info)=>{
  test.setTimeout(360000)
  const tracks=['Gió qua đồi','Mưa lất phất','Bờ thông','Nắng sớm','Đêm trên hồ','Suối nhỏ'].map((title,i)=>({
    id:'sample-'+i,title,duration:30,src:'/music/'+(i%2+1)+'.wav',
  }))
  await page.route('/music/playlist.json',r=>r.fulfill({json:tracks}))
  for(const i of [1,2]) await page.route('/music/'+i+'.wav',r=>stream(r,i))
  const errors=await windowSeat(page,'V5')
  await aim(page,-2.12)
  await expect(page.locator('.feedback')).toContainText('Ghế cửa sổ')
  await page.keyboard.press('e')
  const mini=page.locator('.mini')
  await expect(mini).toBeVisible()
  await page.keyboard.press('1')
  const panel=page.locator('dialog.radio')
  await expect(panel).toBeVisible()
  await expect(page.locator('footer')).toHaveCount(0)
  const read=()=>page.evaluate(()=>{
    const streams=(window as unknown as Probe).streams
    const el=streams[0]?.mediaElement
    return {count:streams.length,src:el?.getAttribute('src'),at:el?.currentTime,paused:el?.paused}
  })
  expect((await read()).count).toBe(0)
  await hitButton(page,'Phát')
  await expect.poll(async()=>(await read()).at).toBeGreaterThan(.1)
  await hitButton(page,'Bài sau')
  await expect.poll(async()=>(await read()).src).toBe('/music/2.wav')
  await expect(panel.locator('[aria-current=true]')).toContainText('Mưa lất phất')
  const seek=page.getByRole('slider',{name:'Tua'})
  await expect(seek).toBeEnabled()
  await seek.press('Home')
  await seek.press('PageUp')
  await expect.poll(async()=>(await read()).at).toBeGreaterThan(2.9)
  await hitButton(page,'Tạm dừng')
  await expect.poll(async()=>(await read()).paused).toBe(true)
  await page.getByRole('slider',{name:'Âm lượng'}).press('ArrowRight')
  await page.getByRole('combobox').selectOption('15')
  await page.getByRole('combobox').selectOption('0')
  await page.setViewportSize({width:1366,height:768})
  await frames(page,4)
  await page.screenshot({path:info.outputPath('03-player.png')})
  await hitButton(page,'Phát')
  await page.keyboard.press('Escape')
  await expect(panel).toHaveCount(0)
  await expect(mini).toContainText('Mưa lất phất')
  await page.mouse.move(512,300)
  await page.screenshot({path:info.outputPath('02-seated-rain.png')})
  await expect(page.locator('.relax')).toHaveAttribute('inert','',{timeout:12000})
  await page.keyboard.press('e')
  await expect(page.locator('.relax')).not.toHaveAttribute('inert','')
  await hitButton(page,'Radio ven hồ')
  await expect(panel).toBeVisible()
  await hitButton(page,'Đóng')
  await page.setViewportSize({width:720,height:400})
  await page.mouse.move(300,150)
  await hitButton(page,'Đồ uống')
  await hitButton(page,'Uống trà')
  await expect(page.getByRole('button',{name:'Đồ uống'})).toBeDisabled()
  // The idle HUD can become inert before the simulation finishes the sip.
  await expect(page.locator('.relax-actions button[aria-label="Uống trà"]')).toBeEnabled({timeout:90000})
  await page.mouse.move(320,150)
  await hitButton(page,'Đứng lên')
  await expect(page.locator('footer')).toBeVisible()
  await expect(page.getByTestId('camera-tool')).toBeVisible()
  await expect(page.locator('[data-tool], .cabin-expand')).toHaveCount(0)
  await page.keyboard.press('F1')
  await expect(page.locator('aside.tour')).toBeVisible()
  await expect(page.locator('[data-tool], .cabin-expand')).toHaveCount(0)
  await page.keyboard.press('F1')
  await expect(page.locator('aside.tour')).toHaveCount(0)
  await expect(page.locator('.feedback')).toContainText('Ghế cửa sổ')
  await aim(page)
  // Approach from the latch side. At z ≈ 3.92 the centre of the aisle
  // is inside the inward swing and the door correctly refuses to open.
  await go(page,'d',entry.x-.8)
  const approach=await screen(page)
  const clearance=Math.hypot(entry.x+entry.leaf/2-approach.x,approach.z-entry.z)
  console.log('Door approach',approach,clearance)
  expect(clearance).toBeGreaterThan(entry.leaf+player.radius+.03)
  await aim(page,entry.x,entry.z,1.36)
  const prompt=page.locator('.feedback')
  await expect(prompt).toContainText('Mở · Cửa nhà')
  await page.keyboard.press('e')
  await expect(prompt).not.toContainText('Cửa nhà')
  await aim(page,entry.x,.6,player.eye)
  await go(page,'w',.6)
  expect((await screen(page)).z).toBeLessThan(1)
  await expect(page.locator('footer [data-tool]')).toHaveCount(6)
  expect((await read()).count).toBe(1)
  expect((await snapshot(page))!.data.farmClock).toBeGreaterThan(0)
  expect(errors).toEqual([])
})

test.describe('11.7 window seat touch',()=>{
  test.use({hasTouch:true,isMobile:true,viewport:{width:844,height:844}})
  test('11.7C portrait seat, repeated turns and radio resume in place',async({page},info)=>{
    test.setTimeout(240000)
    await page.route('/music/playlist.json',r=>r.fulfill({json:[
      {id:'rain',title:'Mưa lất phất',src:'/music/1.wav',duration:30},
    ]}))
    await page.route('/music/1.wav',r=>stream(r,1))
    const errors=await windowSeat(page,'V5',false,{width:568,height:320})
    await page.setViewportSize({width:720,height:400})
    await aim(page,-2.12)
    await expect(page.locator('.feedback')).toContainText('Ngồi · Ghế cửa sổ')
    await page.locator('.actions .action').tap()
    await expect(page.locator('.relax-actions > button, .seat-group > button')).toHaveCount(4)
    await expect.poll(async()=>(await screen(page)).pitch,{timeout:30000}).toBeCloseTo(windowEye.pitch,4)
    const start=await screen(page)
    expect(start.yaw).toBeCloseTo(windowEye.yaw,4)
    const canvas=await page.locator('canvas').elementHandle()
    const overlay=page.locator('.phone-overlay:modal')
    await page.screenshot({path:info.outputPath('seat-before.png')})
    for(const [width,height] of [[390,844],[360,800],[720,400]] as const){
      await page.setViewportSize({width,height})
      if (width < height) {
        await expect(overlay).toBeFocused()
        await page.keyboard.press('e')
        await page.keyboard.press('Escape')
        await page.keyboard.press('1')
        await page.touchscreen.tap(230,200)
        await page.mouse.move(140,350)
        await page.mouse.down()
        await page.mouse.move(275,395)
        await page.mouse.up()
        await expect(page.locator('dialog.radio,.pause-grid')).toHaveCount(0)
        if (width === 390 && process.env.FARM_REVIEW) await page.waitForTimeout(2100)
      } else await expect(overlay).toHaveCount(0)
      await frames(page,3)
      const next=await screen(page)
      expect(next.x).toBeCloseTo(windowEye.x,4)
      expect(next.z).toBeCloseTo(windowEye.z,4)
      expect(next.yaw).toBeCloseTo(start.yaw,4)
      expect(next.pitch).toBeCloseTo(start.pitch,4)
      await expect(page.locator('.relax-actions button[aria-pressed]')).toHaveCount(0)
      if (width<height) await page.screenshot({path:info.outputPath('default-seat-'+width+'.png')})
    }
    // Keep controls awake through a screenshot even on a software renderer.
    await page.keyboard.press('Tab')
    await expect(page.locator('.relax:not([inert])')).toBeVisible()
    await page.screenshot({path:info.outputPath('seat-after.png')})
    await hitButton(page,'Radio ven hồ',true)
    const radio=page.locator('dialog.radio:modal')
    await expect(radio.locator('.transport')).toBeVisible()
    await hitButton(page,'Phát',true)
    const audio=()=>page.evaluate(()=>{
      const streams=(window as unknown as Probe).streams
      const el=streams[0]!.mediaElement
      return {paused:el.paused,at:el.currentTime,count:streams.length}
    })
    await expect.poll(async()=>(await audio()).at).toBeGreaterThan(.1)
    for (const playing of [true,false]) {
      if (!playing) await hitButton(page,'Tạm dừng',true)
      await radio.locator('.radio-close').focus()
      const before=await audio()
      await page.setViewportSize({width:390,height:844})
      await expect(overlay).toBeFocused()
      await expect.poll(async()=>(await audio()).paused).toBe(true)
      const at=(await audio()).at
      expect(at).toBeGreaterThanOrEqual(before.at)
      await page.keyboard.press('Escape')
      await page.keyboard.press('Space')
      await page.touchscreen.tap(110,270)
      await frames(page,8)
      expect((await audio()).at).toBeCloseTo(at,2)
      await page.setViewportSize({width:667,height:375})
      await expect(overlay).toHaveCount(0)
      await expect(radio.locator('.radio-close')).toBeFocused()
      await expect.poll(async()=>(await audio()).paused).toBe(!playing)
      if (playing) await expect.poll(async()=>(await audio()).at).toBeGreaterThan(at)
      else expect((await audio()).at).toBeCloseTo(at,2)
      expect((await audio()).count).toBe(1)
    }
    await hitButton(page,'Đóng',true)
    await frames(page,4)
    expect(await canvas.evaluate(el=>el===document.querySelector('canvas'))).toBe(true)
    expect((await screen(page)).yaw).toBeCloseTo(start.yaw,4)
    await expect(page.locator('.relax')).toBeVisible()
    expect(errors).toEqual([])
  })

  test('stays seated when the hand button disappears before touchend with an empty playlist',async({page},info)=>{
    test.setTimeout(180000)
    await page.route('/music/playlist.json',r=>r.fulfill({json:[]}))
    const errors=await windowSeat(page,'V5')
    await aim(page,-2.12)
    const prompt=page.locator('.feedback')
    await expect(prompt).toContainText('Ngồi · Ghế cửa sổ')
    const hand=page.locator('.actions .action')
    await expect(hand).toBeVisible()
    const point=await hand.evaluate(el=>{
      const rect=el.getBoundingClientRect()
      return {x:rect.left+rect.width/2,y:rect.top+rect.height/2}
    })
    const cdp=await page.context().newCDPSession(page)
    const relax=page.locator('.relax')
    // A real finger often stays down for several frames after the first
    // tick commits the seat. A single tap() can miss this capture loss.
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[point]})
    try {
      await expect(hand).toHaveCount(0)
      await frames(page,8)
      await expect(relax).toBeAttached()
    } finally {
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await cdp.detach()
    }
    await frames(page,6)
    await expect(relax).toBeAttached()
    await expect(page.locator('footer')).toHaveCount(0)
    await page.screenshot({path:info.outputPath('seated-after-touch.png')})
    // Follow the rendered camera on a drag and reversal, including frames
    // after release. Coalesced moves must not apply the same delta twice.
    const before=await screen(page)
    expect(before.z).toBeCloseTo(windowEye.z,3)
    expect(before.x).toBeCloseTo(windowEye.x,3)
    await expect(page.locator('.relax-actions > button, .seat-group > button')).toHaveCount(4)
    const pan=await page.context().newCDPSession(page)
    await pan.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:300,y:160}]})
    try {
      for (const dx of [30,60,30,0]) {
        await pan.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:300+dx,y:160}]})
        await frames(page,2)
        expect((await screen(page)).yaw).toBeCloseTo(before.yaw-dx*.003,3)
      }
    } finally {
      await pan.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await pan.detach()
    }
    await frames(page,2)
    expect((await screen(page)).yaw).toBeCloseTo(before.yaw,3)
    await expect(relax).toBeAttached()
    // Turn toward the tray, then rotate the device while looking at it.
    const turn=await page.context().newCDPSession(page)
    try {
      await turn.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:225,y:105}]})
      await turn.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:544,y:195}]})
      await turn.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    } finally { await turn.detach() }
    for(const [width,height] of [[720,400],[390,844],[720,400]] as const) {
      await page.setViewportSize({width,height})
      await frames(page,3)
      const turned=await screen(page)
      expect(turned.yaw).toBeCloseTo(before.yaw-.957,3)
      expect(turned.pitch).toBeCloseTo(before.pitch-.27,3)
      expect(turned.z).toBeCloseTo(before.z,3)
      expect(turned.x).toBeCloseTo(before.x,3)
      if (width===390) await page.screenshot({path:info.outputPath('radio-portrait.png')})
    }
    const tilt=await page.context().newCDPSession(page)
    try {
      for(let i=0;i<2;i++){
        await tilt.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:360,y:65}]})
        await tilt.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:360,y:320}]})
        await tilt.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      }
    } finally { await tilt.detach() }
    await frames(page,3)
    const down=await screen(page)
    expect(down.pitch).toBeLessThan(-1.25)
    expect(down.z).toBeCloseTo(before.z,3)
    expect(down.x).toBeCloseTo(before.x,3)
    await page.screenshot({path:info.outputPath('cushion.png')})
    if (await relax.evaluate(el=>el.hasAttribute('inert'))) await page.touchscreen.tap(260,160)
    await hitButton(page,'Radio ven hồ',true)
    await expect(page.locator('dialog.radio')).toContainText('playlist.json')
    await hitButton(page,'Đóng',true)
    await hitButton(page,'Đứng lên',true)
    await expect(prompt).toContainText('Ngồi · Ghế cửa sổ')
    await hand.tap()
    await frames(page,8)
    await expect(relax).toBeAttached()
    expect(errors).toEqual([])
  })
})

// Exercise the actual player on the real Web Audio implementation, independently
// of the hardware-dependent trip through the cabin.
test.describe('11.7 panel',()=>{
  test.use({hasTouch:true})
  async function fixture(page:Page, showSeat=false, bindings=defaultControls.bindings) {
    const root=fileURLToPath(new URL('../../',import.meta.url))
    const entry=`
      import React from 'react'
      import { createRoot } from 'react-dom/client'
      import { FarmAudio } from '/src/audio/farm.ts'
      import { Cabin } from '/src/ui/Cabin.tsx'
      import { Player,Relax } from '/src/ui/Radio.tsx'
      import { Input } from '/src/input/input.ts'
      import { bindInput } from '/src/input/browser.ts'
      import { PointerLook } from '/src/input/pointerLock.ts'
      import { useViewport } from '/src/ui/viewport.ts'
      import { initialize } from '/src/ui/i18n/locale.ts'
      import { load } from '/src/ui/i18n/catalogues.ts'
      import '/src/ui/style.css'
      import '/src/ui/hud.css'
      import '/src/ui/mobile.css'
      await initialize(load)
      const farm=new FarmAudio()
      const mix={master:80,ambient:70,sfx:80,muted:false}
      const radio=farm.radio
      const view=createRoot(document.querySelector('#root'))
      function Seat(){
        const [dialog,set]=React.useState(false)
        // Relax renders the labels before layout effects register input handlers.
        const [input]=React.useState(()=>{
          const input=new Input()
          input.controls={...input.controls,mouseLook:true,bindings:${JSON.stringify(bindings)}}
          return input
        })
        const area=React.useRef(null)
        React.useLayoutEffect(()=>{
          if (dialog) return
          const scene=area.current
          input.aimId='relax'
          const look=new PointerLook(scene,()=>{})
          const release=bindInput(scene,scene.querySelector('i'),input,look)
          window.command=()=>input.sample(true,false).command
          return ()=>{release(); look.dispose()}
        },[input,dialog])
        return React.createElement('main',null,
          React.createElement('div',{className:'scene',ref:area},React.createElement('span',null,React.createElement('i'))),
          React.createElement(Relax,{radio,input,dialog,sipping:false,open:()=>set(true),
            read:()=>{},camera:()=>{}}),
          dialog && React.createElement(Player,{radio,low:true,close:()=>set(false)}))
      }
      window.bedTest=()=>{
        window.keys=[]
        window.addEventListener('keydown',e=>window.keys.push(e.code))
        const furniture={rest:{body:{id:'bed'}}}
        view.render(React.createElement('main',null,React.createElement(Cabin,{f:furniture,sound:farm,aim:'',hidden:false})))
      }
      function Screen(){
        const compact=useViewport()
        return React.createElement('main',null,React.createElement(Player,{radio,low:compact,close:()=>view.unmount()}))
      }
      window.mute=muted=>farm.configure({...mix,muted})
      const create=AudioContext.prototype.createMediaElementSource
      window.streams=[]
      AudioContext.prototype.createMediaElementSource=function(audio){
        const node=create.call(this,audio)
        window.streams.push(node)
        const analyser=this.createAnalyser()
        farm.bus.master.connect(analyser)
        const data=new Float32Array(2048)
        window.peak=()=>{
          analyser.getFloatTimeDomainData(data)
          return Math.max(...data.map(Math.abs))
        }
        return node
      }
      view.render(React.createElement(${showSeat?"Seat":"Screen"}))
    `
    const server=await createServer({root,configFile:false,
      server:{host:'127.0.0.1',port:0,hmr:false,ws:false},
      optimizeDeps:{include:['react','react-dom/client','react/jsx-runtime','react/jsx-dev-runtime']},
      plugins:[{name:'radio-review',resolveId(id){if(id==='/fixture.js')return root+'fixture.js'},
        load(id){if(id===root+'fixture.js')return entry}}]})
    try {
      await server.listen()
      const failures:string[]=[]
      page.on('pageerror',e=>failures.push(e.message))
      await page.route('**/panel',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><div id="root"></div><script type="module" src="/fixture.js"></script>'}))
      const tracks=Array.from({length:16},(_,i)=>({
        id:'test-'+i,title:i===0?'Gió qua đồi':i===1?'Mưa lất phất':'Đêm trên hồ '+i,duration:30,
        src:'/music/'+(i===2?'bad':i%2+1)+'.wav',cover:'/music/bad.webp',
      }))
      let empty=!showSeat
      await page.route('**/music/playlist.json',r=>r.fulfill({json:empty?[]:tracks}))
      await page.route('**/music/bad.*',r=>r.fulfill({body:'unreadable'}))
      for(const i of [1,2])await page.route('**/music/'+i+'.wav',r=>stream(r,i))
      const panel=page.locator('dialog.radio')
      const button=(name:string)=>page.getByRole('button',{name,exact:true})
      await page.goto(server.resolvedUrls!.local[0]+'panel')
      return {failures,panel,button,populate:()=>{empty=false},close:()=>server.close()}
    } catch (error) {
      await server.close()
      throw error
    }
  }

  test('14 bed keeps keys on wake and restores focus after the alarm',async({page})=>{
    const {button,failures,close}=await fixture(page,true)
    try {
      await expect(button('Đồ uống')).toBeVisible({timeout:30000})
      await page.clock.install()
      await page.evaluate(()=>(window as unknown as {bedTest:()=>void}).bedTest())
      await button('Báo thức').click()
      const rest=button('Nhắm mắt'), wake=button('Thức dậy')
      await rest.click()
      await expect(wake).toBeFocused()
      for(const key of ['Shift+Tab','Tab','h','7']) {
        await page.keyboard.press(key)
        await expect(wake).toBeFocused()
      }
      await page.keyboard.press('Enter')
      await expect(rest).toBeFocused()
      expect(await page.evaluate(()=>(window as unknown as {keys:string[]}).keys)).toEqual([])
      await rest.click()
      await page.clock.fastForward(60_100)
      await expect(wake).toHaveCount(0)
      await expect(rest).toBeFocused()
      await expect(page.getByRole('status')).toHaveText('Đã đến giờ')
      await expect(button('Báo thức')).toHaveAttribute('aria-pressed','false')
      expect(failures).toEqual([])
    } finally {await close()}
  })

  test('14 seat keeps reverse traversal when Tab opens the camera',async({page})=>{
    const {button,close}=await fixture(page,true,{...defaultControls.bindings,slot7:'Tab',journal:'Digit7'})
    try {
      await button('Radio ven hồ').focus()
      await page.keyboard.press('Shift+Tab')
      await expect(button('Đứng lên')).toBeFocused()
    } finally {await close()}
  })

  test('14 seat actions stay on one row with only the drinks list',async({page})=>{
    const {button,failures,close}=await fixture(page,true)
    const command=()=>page.evaluate(()=>(window as unknown as {command:()=>string|undefined}).command())
    try {
      await expect(button('Đồ uống')).toBeVisible({timeout:30000})
      await page.evaluate(()=>document.fonts.ready)
      const actions=page.locator('.relax-actions > button, .seat-group > button')
      await expect(actions).toHaveCount(4)
      await expect(button('Cửa sổ')).toHaveCount(0)
      await expect(page.locator('.relax [data-curtain], .relax [data-pane]')).toHaveCount(0)
      for(const [width,height] of [[568,320],[667,375],[844,390],[932,430],[1024,512]] as const) {
        await page.setViewportSize({width,height})
        expect(await actions.evaluateAll(list=>new Set(list.map(el=>el.getBoundingClientRect().top)).size)).toBe(1)
        await button('Đồ uống').tap()
        await expect(button('Uống trà')).toBeVisible()
        const hit=await page.locator('.relax button:visible').evaluateAll(buttons=>buttons.map(el=>{
          const {x,y,width:w,height:h}=el.getBoundingClientRect()
          return {x,y,w,h,clear:el.contains(document.elementFromPoint(x+w/2,y+h/2))}
        }))
        expect(hit).toHaveLength(8)
        for(const [i,r] of hit.entries()) {
          expect(r.clear).toBe(true)
          expect(Math.min(r.w,r.h)).toBeGreaterThanOrEqual(44)
          expect(r.y+r.h).toBeLessThanOrEqual(height)
          expect(r.x+r.w).toBeLessThanOrEqual(width)
          for(const q of hit.slice(i+1)) {
            expect(r.x+r.w<=q.x || q.x+q.w<=r.x || r.y+r.h<=q.y || q.y+q.h<=r.y).toBe(true)
          }
        }
        await page.keyboard.press('Escape')
        await expect(button('Đồ uống')).toBeFocused()
        await expect(button('Uống trà')).toBeHidden()
        for(const label of ['Đọc sách','Máy ảnh','Đứng lên','Radio ven hồ','Đồ uống']) {
          await page.keyboard.press('Tab')
          await expect(button(label)).toBeFocused()
        }
      }
      for(const [label,action] of [['Uống trà','tea'],['Cà phê','coffee'],['Cacao','cocoa']] as const) {
        await button('Đồ uống').tap()
        await button(label).tap()
        await expect(button('Cacao')).toBeHidden()
        expect(await command()).toBe(action)
        expect(await command()).toBeUndefined()
      }
      await button('Đồ uống').tap()
      await page.touchscreen.tap(220,200)
      await expect(button('Cacao')).toBeHidden()
      expect(failures).toEqual([])
    } finally { await close() }
  })

  test('Mouse Look releases the cursor, focus returns and first input only wakes',async({page})=>{
    const {button,failures,close,panel}=await fixture(page,true)
    const command=()=>page.evaluate(()=>(window as unknown as {command:()=>string|undefined}).command())
    const locked=()=>page.evaluate(()=>!!document.pointerLockElement)
    const bar=page.locator('.relax')
    try {
      await expect(bar).toBeAttached({timeout:30000})
      await page.mouse.click(420,220)
      await expect.poll(locked).toBe(true)
      await page.keyboard.press('1')
      await expect(panel).toBeVisible()
      await expect.poll(locked).toBe(false)
      await expect(button('Đóng')).toBeFocused()
      await button('Phát').tap()
      await page.keyboard.press('Escape')
      await expect(panel).toHaveCount(0)
      await expect(button('Radio ven hồ')).toBeFocused()
      await expect(button('Tạm dừng')).toBeVisible()
      await page.keyboard.press('Tab')
      await page.waitForTimeout(4700)
      await expect(bar).not.toHaveAttribute('inert','')
      await button('Tạm dừng').tap()
      await expect(bar).toHaveAttribute('inert','',{timeout:12000})
      await page.keyboard.press('e')
      await expect(bar).not.toHaveAttribute('inert','')
      expect(await command()).toBeUndefined()
      await page.keyboard.press('2')
      expect(await command()).toBe('tea')
      await button('Đứng lên').tap()
      expect(await command()).toBe('stand')
      expect(await command()).toBeUndefined()
      expect(failures).toEqual([])
    } finally { await close() }
  })

  test.describe('desktop keycaps', () => {
    test.use({hasTouch:false})
    test('remapped keys fit the window seat shortcuts', async ({page},info) => {
      await page.setViewportSize({width:1366,height:768})
      const bindings = {...defaultControls.bindings,act:'Space',jump:'KeyE',slot7:'ShiftLeft',run:'Digit7'}
      const {close,failures} = await fixture(page,true,bindings)
      try {
        await page.getByRole('button',{name:'Đồ uống'}).click()
        const keys = page.locator('.relax kbd')
        await expect(keys).toHaveText(['1','2','Shift','Space'])
        await page.evaluate(() => document.fonts.ready)
        for (const key of await keys.all()) {
          await expect(key).toBeVisible()
          expect(await key.evaluate(k => k.scrollWidth <= k.clientWidth && k.scrollHeight <= k.clientHeight)).toBe(true)
        }
        await page.locator('.relax-actions').screenshot({path:info.outputPath('seat-keys.png')})
        expect(failures).toEqual([])
      } finally { await close() }
    })
  })

  test('remapped Space and Tab take priority only at the window seat',async({page})=>{
    const bindings={...defaultControls.bindings,act:'Space',cancel:'Tab',jump:'KeyE',journal:'KeyX'}
    const {button,failures,close,panel}=await fixture(page,true,bindings)
    const command=()=>page.evaluate(()=>(window as unknown as {command:()=>string|undefined}).command())
    try {
      const opener=button('Radio ven hồ')
      await expect(opener).toBeVisible({timeout:30000})
      for (const key of ['Space','Tab']) {
        await opener.focus()
        await page.keyboard.down(key)
        await page.keyboard.down(key) // OS repeat
        await page.keyboard.up(key)
        expect(await command()).toBe('stand')
        expect(await command()).toBeUndefined()
        await expect(panel).toHaveCount(0)
        await expect(opener).toBeFocused()
      }
      await page.keyboard.press('Shift+Tab')
      await expect(button('Đứng lên')).toBeFocused()
      await page.keyboard.press('1')
      await expect(panel).toBeVisible()
      await expect(button('Đóng')).toBeFocused()
      await page.keyboard.press('Tab')
      await expect(button('Đóng')).not.toBeFocused()
      await page.keyboard.press('Shift+Tab')
      await page.keyboard.press('Space')
      await expect(panel).toHaveCount(0)
      expect(await command()).toBeUndefined()
      await expect(page.locator('.relax button').first()).toBeFocused()
      expect(failures).toEqual([])
    } finally { await close() }
  })

  test('streaming, keyboard, touch, errors, mute and persistence',async({page},info)=>{
    test.setTimeout(150000)
    const {panel,button,failures,populate,close}=await fixture(page)
    try {
      const peak=()=>page.evaluate(()=>(window as unknown as {peak:()=>number}).peak())
      const mute=(on:boolean)=>page.evaluate(on=>(window as unknown as {mute:(on:boolean)=>void}).mute(on),on)
      await expect(panel).toContainText('playlist.json',{timeout:30000})
      await expect(button('Đóng')).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(panel).toHaveCount(0)
      populate()
      await page.reload()
      await button('Phát').tap()
      await expect.poll(peak).toBeGreaterThan(.001)
      await mute(true)
      await expect.poll(peak).toBeLessThan(.00001)
      await mute(false)
      await expect.poll(peak).toBeGreaterThan(.001)
      await button('Bài sau').tap()
      await expect(panel.locator('[aria-current=true]')).toContainText('Mưa lất phất')
      const seek=page.getByRole('slider',{name:'Tua'})
      await expect(seek).toBeEnabled()
      await seek.press('Home')
      await seek.press('PageUp')
      await expect.poll(()=>page.evaluate(()=>(window as unknown as Probe).streams[0]!.mediaElement.currentTime)).toBeGreaterThan(2.9)
      await button('Tạm dừng').tap()
      expect(Number(await seek.inputValue())).toBeGreaterThan(2.9)
      await button('Bài sau').tap()
      await expect(panel).toContainText('Không phát được bài này.')
      await button('Bài trước').tap()
      await expect.poll(peak).toBeGreaterThan(.001)
      await page.getByRole('slider',{name:'Âm lượng'}).press('ArrowRight')
      await panel.locator('select').selectOption('15')
      await panel.locator('select').selectOption('0')
      for(const [width,height] of [[844,390],[390,844],[360,640],[740,360]] as const){
        await page.setViewportSize({width,height})
        await page.screenshot({path:info.outputPath('radio-'+width+'.png')})
        const bounds=await panel.evaluate(el=>{
          const rect=el.getBoundingClientRect()
          return [...el.querySelectorAll('.radio-head button,.transport-row button,input,select,.radio-volume,.radio-sleep')].filter(node=>{
            const b=node.getBoundingClientRect()
            return b.left<rect.left-1 || b.right>rect.right+1 || b.bottom>rect.bottom+1 || b.top<rect.top-1
          }).map(node=>node.outerHTML.slice(0,100))
        })
        expect(bounds).toEqual([])
        await button('Ngẫu nhiên').tap()
      }
      expect(await page.evaluate(()=>(window as unknown as Probe).streams.length)).toBe(1)
      await page.reload()
      await expect(panel.locator('[aria-current=true]')).toContainText('Mưa lất phất')
      await expect(page.getByRole('slider',{name:'Âm lượng'})).toHaveValue('66')
      expect(await page.evaluate(()=>(window as unknown as Probe).streams.length)).toBe(0)
      expect(failures).toEqual([])
    } finally { await close() }
  })
})
