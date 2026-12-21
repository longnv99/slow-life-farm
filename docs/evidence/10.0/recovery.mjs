// Run with C. Private profiles only, all fixtures validate before opening.
// Failure injection and browser state changes are confined to these profiles.
import {open,close,createFarm} from '../09.9/studio.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
const faults=process.argv[3]==='faults'
const results=[],save=()=>writeFileSync('docs/evidence/10.0/measurements/'+(faults?'faults':'recovery')+'.json',JSON.stringify(results,null,1))
try{
 const farm=createFarm()
 farm.storage.lettuce=48*99
 const {page:p,step,ready,errors}=await open('V2','low',{farm})
 const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
 const button=name=>p.getByRole('button',{name,exact:true})
 const click=async name=>{await button(name).click();await settle()}
 const press=k=>p.keyboard.press(k)
 const observe=async(label,shot=false,q=p)=>{
  const info=await q.evaluate(async()=>{
   const state=await new Promise(resolve=>{
    const r=indexedDB.open('slow-life-farm:world')
    r.onsuccess=()=>{
     const t=r.result.transaction('snapshots'),s=t.objectStore('snapshots'),values={}
     for(const k of ['current','previous','beforeReplace']){
      const g=s.get(k)
      g.onsuccess=()=>{const d=g.result;values[k]=d?[d.revision,d.data?.money,d.data?.inventory?.['seed-lettuce']]:null}
     }
     t.oncomplete=()=>{r.result.close();resolve(values)}
    }
   })
   const a=document.activeElement,d=document.querySelector('dialog[open]')
   return {focus:a===document.body?'body':a.innerText?.slice(0,34),text:(d||document.body).innerText,disabled:[...document.querySelectorAll('dialog[open] button:disabled')].map(e=>e.innerText),state}
  })
  console.log(label,info.focus,info.text.slice(-82),info.state.current)
  results.push({label,...info});save()
  if(shot)await q.screenshot({path:'test-results/ui100/'+label+'.png'})
 }
 const panel=async()=>{await press('Escape');await click('Lưu & khôi phục')}
 const confirm=async()=>{
  await Promise.all([p.waitForEvent('load'),button('Xác nhận thay thế').click()])
  await ready();await step(0);await settle()
 }
 await settle();await step(0)
 results.push({gpu:await p.evaluate(()=>audit.metrics().gpu),errors})
 if(!faults){
 await press('i');await settle();await observe('storage-full',true)
 await press('Escape');await settle();await panel()
 const start=performance.now()
 await click('Lưu ngay');await p.getByText('Đã lưu nông trại.').waitFor()
 results.push({manualMs:performance.now()-start})
 await observe('manual',true)
 const [download]=await Promise.all([p.waitForEvent('download'),click('Xuất bản lưu')])
 const raw=readFileSync(await download.path()),file=JSON.parse(raw)
 results.push({exportSize:raw.length,version:file.snapshot.schemaVersion,revision:file.snapshot.revision})
 const supply=async buffer=>{
  const [chooser]=await Promise.all([p.waitForEvent('filechooser'),click('Nhập bản lưu')])
  await chooser.setFiles(buffer?[{name:'fixture.json',mimeType:'application/json',buffer}]:[])
  await settle()
 }
 await supply(null);await observe('empty-file-list')
 await supply(Buffer.from('{'));await observe('invalid-file',true)
 await supply(raw);await observe('import-preview',true);await click('Hủy');await observe('cancel-import')
 await supply(raw);await confirm();await observe('imported')
 await panel();await click('Bản trước khi thay thế');await observe('restore-preview',true)
 await confirm();await observe('restored')
 }else{
 const context=await p.context().browser().newContext({baseURL:'http://127.0.0.1:4173',viewport:{width:1366,height:768}})
 const owner=await context.newPage()
 await owner.addInitScript(()=>{
  localStorage.setItem('slow-life-farm:settings','{')
  window.AudioContext=class {constructor(){throw new DOMException('denied','NotAllowedError')}}
 })
 await owner.goto('/?quality=low&env=V2')
 await owner.locator('footer').waitFor({timeout:120000})
 await owner.keyboard.press('Escape');await owner.locator('dialog[open]').waitFor()
 await observe('settings-invalid',false,owner)
 const other=await context.newPage()
 await other.goto(p.url());await other.locator('.save-error').waitFor({timeout:120000});await observe('locked',true,other);await context.close()
 await p.bringToFront()
 if(await p.locator('dialog[open]').count())await click('Tiếp tục')
 await panel()
 await p.evaluate(()=>{
  const put=IDBObjectStore.prototype.put
  IDBObjectStore.prototype.put=function(value,key){
   const r=put.call(this,value,key)
   if(key==='current')this.transaction.abort()
   return r
  }
 })
 await click('Lưu ngay');await observe('abort',true)
 await p.goto('/fixture')
 await p.evaluate(()=>new Promise(resolve=>{
  const r=indexedDB.open('slow-life-farm:world')
  r.onsuccess=()=>{
   const t=r.result.transaction('snapshots','readwrite')
   t.objectStore('snapshots').put({revision:77,data:{invalid:true}},'current')
   t.oncomplete=()=>{r.result.close();resolve()}
  }
 }))
 await p.goto('/?quality=low&env=V2')
 await p.locator('.save-error').waitFor({timeout:120000});await observe('damaged',true)
 await click('Lưu & khôi phục');await observe('salvage',true)
 await click('Bản lưu liền trước');await observe('salvage-preview')
 }
 await p.close()
}catch(e){console.error(e);results.push({error:e.message});process.exitCode=1}finally{save();await close()}
