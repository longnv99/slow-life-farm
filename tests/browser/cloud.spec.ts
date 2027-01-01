import { expect, test, type Browser, type Page } from '@playwright/test'
import { makeHandler } from '../../server/cloud.mjs'
import { storage } from '../../src/config'
import { createFarm } from '../../src/farm/farm'
import { importWorld } from '../../src/persistence/world'
import { boot, snapshot } from './support'

const tap = (page:Page,name:string)=>page.getByRole('button',{name,exact:true}).tap()
async function panel(page:Page) {
  await tap(page,'Chế độ chơi game')
  await tap(page,'Liên kết nông trại')
}

// Keep the real API and browser code on both sides. Only Blob is in memory.
async function pair(browser:Browser,baseURL:string,existing=false) {
  const records = new Map<string,{data:unknown;etag:string}>()
  let writes=0, requests=0
  const offline = new Set<Page>()
  const handler = makeHandler({
    async read(id) { return structuredClone(records.get(id) ?? null) },
    async write(id,data,etag) {
      if (records.get(id)?.etag !== (etag ?? undefined)) return false
      records.set(id,{data:structuredClone(data),etag:String(++writes)})
      return true
    }
  })
  const mobile = {baseURL,locale:'vi-VN',isMobile:true,hasTouch:true,viewport:{width:844,height:390},
    userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) AppleWebKit/605.1.15 Version/18.2 Mobile Safari/604.1'}
  const source=await browser.newPage(mobile)
  const app=await browser.newPage(mobile)
  const close=async()=>{ await source.context().close(); await app.context().close() }
  try {
    for (const page of [source,app]) {
      await page.addInitScript(standalone=>{
        Object.defineProperty(navigator,'standalone',{value:standalone})
        Object.defineProperty(document,'fullscreenEnabled',{value:false})
      },page===app)
      await page.context().route('**/api/cloud', async route=>{
        requests++
        if (offline.has(page)) return route.abort('internetdisconnected')
        const request=route.request()
        const headers:Record<string,string>={}
        let body=''
        const response={statusCode:200,setHeader:(k:string,v:string)=>{headers[k]=v},end:(text:string)=>{body=text}}
        await handler({method:request.method(),headers:{...await request.allHeaders(),host:new URL(request.url()).host},
          body:request.postData()},response)
        await route.fulfill({status:response.statusCode,headers,body})
      })
    }
    const farm=createFarm()
    farm.money=781
    farm.storage.egg=13
    const sourceErrors=await boot(source,farm)
    const other = {...createFarm(),money:305}
    const appErrors=await boot(app,existing ? other : undefined)
    await panel(source)
    await panel(app)
    expect(requests).toBe(0)
    const original=await snapshot(source)
    await tap(source,'Tạo mã liên kết')
    const code=(await source.locator('.cloud-code').innerText()).replace(/[\s-]/g,'')
    expect(code).toMatch(/^[A-F0-9]{24}$/)
    await tap(app,'Nhập mã liên kết')
    await app.locator('.cloud-panel input').fill(code)
    await tap(app,'Liên kết')
    if (existing) await expect(app.locator('.cloud-panel .save-diff')).toBeVisible()
    else await expect.poll(async()=> (await snapshot(app))?.data).toEqual(original!.data)
    expect(await snapshot(source)).toEqual(original)
    expect([...sourceErrors,...appErrors]).toEqual([])
    function remoteMoney() {
      const {save}=records.get(code.slice(0,10).toLowerCase())!.data as {save:string}
      return importWorld(save).data.money
    }
    return {source,app,offline,remoteMoney,close,code}
  } catch (error) {
    await close()
    throw error
  }
}

// Simulate the next committed gameplay save without starting a 3D scene.
async function advance(page:Page,money:number) {
  await page.evaluate(async ({key,money})=>{
    const db=await new Promise<IDBDatabase>((resolve,reject)=>{
      const open=indexedDB.open(key)
      open.onsuccess=()=>resolve(open.result)
      open.onerror=()=>reject(open.error)
    })
    const tx=db.transaction('snapshots','readwrite')
    const store=tx.objectStore('snapshots')
    const current=store.get('current')
    current.onsuccess=()=>{
      const save=current.result
      save.albumId ??= 'legacy-'+save.savedAt+'-'+save.revision
      save.data.money=money
      save.revision++
      save.savedAt=Date.now()
      store.put(save,'current')
    }
    await new Promise<void>((resolve,reject)=>{
      tx.oncomplete=()=>resolve()
      tx.onabort=()=>reject(tx.error)
    })
    db.close()
  },{key:storage.world,money})
  await page.reload()
  await expect(page.locator('.landing')).toBeVisible()
}

test('Phase 16 SAVE-04 pair once and sync on reconnect and launch', {tag:'@cloud'}, async ({browser,baseURL})=>{
  const {source,app,code,offline,remoteMoney,close}=await pair(browser,baseURL!)
  try {
    const replay=await app.evaluate(async code=>(await fetch('/api/cloud',{method:'POST',
      headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'join',code})})).status,code)
    expect(replay).toBe(404)
    offline.add(app)
    const failed=app.waitForEvent('requestfailed',r=>r.url().endsWith('/api/cloud'))
    await advance(app,622)
    await failed
    expect(remoteMoney()).toBe(781)
    expect((await snapshot(app))?.data.money).toBe(622)
    offline.delete(app)
    await app.evaluate(()=>window.dispatchEvent(new Event('online')))
    await expect.poll(remoteMoney).toBe(622)
    await source.reload()
    await expect.poll(async()=> (await snapshot(source))?.data).toEqual((await snapshot(app))!.data)
    await expect(source.locator('.landing .primary')).toHaveAccessibleName('Tiếp tục')
  } finally { await close() }
})

test('Phase 16 SAVE-04 existing PWA must confirm before replacing the linked farm', {tag:'@cloud'}, async ({browser,baseURL})=>{
  const {source,app,remoteMoney,close}=await pair(browser,baseURL!,true)
  try {
    await tap(app,'Dùng bản trên máy')
    expect(remoteMoney()).toBe(781)
    expect((await snapshot(app))?.data.money).toBe(305)
    await tap(app,'Xác nhận thay thế')
    await expect.poll(remoteMoney).toBe(305)
    await expect.poll(async()=> (await snapshot(app,undefined,'beforeCloud'))?.data.money).toBe(781)
    await source.reload()
    await expect.poll(async()=> (await snapshot(source))?.data.money).toBe(305)
  } finally { await close() }
})

test('Phase 16 SAVE-04 divergent offline saves retain both versions until a decision', {tag:'@cloud'}, async ({browser,baseURL})=>{
  const {source,app,offline,remoteMoney,close}=await pair(browser,baseURL!)
  try {
    offline.add(app)
    const failed=app.waitForEvent('requestfailed',r=>r.url().endsWith('/api/cloud'))
    await advance(app,260)
    await failed
    await advance(source,438)
    await expect.poll(remoteMoney).toBe(438)
    offline.delete(app)
    await app.evaluate(()=>window.dispatchEvent(new Event('online')))
    await panel(app)
    const diff=app.locator('.cloud-panel .save-diff')
    await expect(diff).toContainText('260 xu')
    await expect(diff).toContainText('438 xu')
    await tap(app,'Dùng bản đám mây')
    expect((await snapshot(app))?.data.money).toBe(260)
    expect(remoteMoney()).toBe(438)
    await tap(app,'Xác nhận thay thế')
    await expect.poll(async()=> (await snapshot(app))?.data.money).toBe(438)
    expect((await snapshot(app,undefined,'beforeCloud'))?.data.money).toBe(260)
    expect(remoteMoney()).toBe(438)
  } finally { await close() }
})

test('Phase 16 SAVE-04 protects the previous backup on a failed write and allows unlink', {tag:'@cloud'}, async ({browser,baseURL})=>{
  const {app,remoteMoney,close}=await pair(browser,baseURL!,true)
  try {
    const previous=createFarm()
    previous.money=511
    await snapshot(app,previous,'beforeCloud')
    await app.route('**/api/cloud',route=>route.fulfill({status:409,json:{}}),{times:1})
    await tap(app,'Dùng bản trên máy')
    await tap(app,'Xác nhận thay thế')
    await expect(app.locator('.cloud-panel')).toContainText('Bản đám mây đã thay đổi')
    expect((await snapshot(app,undefined,'beforeCloud'))?.data.money).toBe(511)
    expect(remoteMoney()).toBe(781)
    await tap(app,'Ngắt liên kết')
    await tap(app,'Ngắt liên kết')
    await expect(app.getByRole('button',{name:'Tạo mã liên kết'})).toBeVisible()
    expect(await snapshot(app,undefined,'cloudLink')).toBeUndefined()
    expect((await snapshot(app))?.data.money).toBe(305)
    expect(remoteMoney()).toBe(781)
  } finally { await close() }
})
