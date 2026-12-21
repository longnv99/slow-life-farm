/* global document,window,console,gallery,Image */
import {URL} from 'node:url'
import {fileURLToPath} from 'node:url'
import {preview} from 'vite'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch()
const sizes=[[1366,900],[390,844],[320,620],[800,1024]]
const server=await preview({build:{outDir:fileURLToPath(new URL('./',import.meta.url))},preview:{host:'127.0.0.1',port:4173,strictPort:true}})
const file=new URL('http://127.0.0.1:4173/review.html')
try{
 for(const [width,height] of sizes){
   const p=await browser.newPage({viewport:{width,height},hasTouch:width<800,isMobile:width<800})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.on('requestfailed',r=>{if(!r.failure().errorText.includes('ABORTED'))errors.push(r.url())})
   await p.goto(file.href)
   await p.waitForFunction(()=>document.querySelector('#after').naturalWidth===1366)
   const total=await p.evaluate(()=>Object.keys(gallery).length)
   assert.equal(total,132)
   const overflow=()=>p.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)
   assert.equal(await overflow(),0)
   if(width>1000)await p.evaluate(async()=>{
     for(const key of Object.keys(gallery)){
       const img=new Image()
       img.src='shots/'+gallery[key].file+'.webp';await img.decode()
       if(img.naturalWidth!==(key.includes('touch')?844:1366))throw Error(key)
     }
   })
   await p.screenshot({path:'test-results/va099/review-'+width+'.jpg',quality:88})
   const select=(id,value)=>p.locator('#'+id+' [data-key="'+value+'"]').click()
   const current=id=>p.locator('#'+id).getAttribute('src')
   for(let i=1;i<=6;i++){
     await select('angles',i)
     assert.equal(await current('before'),'shots/A-V'+i+'-native-d91.webp')
   }
   await select('pair','BC')
   assert.equal(await current('before'),'shots/B-V6-low-d91.webp')
   await p.locator('#split').press('ArrowRight')
   assert.equal(await p.locator('#split').inputValue(),'83')
   await p.locator('#zoom').click();await p.locator('#fit').click()
   assert.equal(await p.locator('#stage').evaluate(s=>s.offsetWidth),1366)
   await p.locator('#close').click()
   await p.waitForFunction(()=>document.querySelector('.viewer #stage'))
   for(const quality of ['medium','high','low']){
     await select('level',quality)
     for(const mode of ['day','night','rain','storm','d91']){
       await select('time',mode)
       assert.equal(await current('after'),'shots/C-V6-'+quality+'-'+mode+'.webp')
     }
   }
   await select('level','touch')
   assert.equal(await current('after'),'shots/C-V6-touch-d91.webp')
   await select('pair','A');await select('pair','B');await select('pair','C')
   await p.locator('#proof summary').click()
   await p.locator('#tray').click()
   assert.equal(await current('before'),'shots/B-V6-low-d91.webp')
   assert.equal(await overflow(),0)
   const count=await p.locator('#chapters button').count()
   for(let n=0;n<count;n++){
     await select('chapters',n)
     await p.waitForFunction(()=>document.querySelector('video').readyState>=1||document.querySelector('video').error)
     const playable=await p.locator('video').evaluate(async v=>{
       if(v.error)return v.error.message
       await v.play();v.pause()
       return v.duration>0&&v.videoWidth>0
     })
     assert.equal(playable,true)
   }
   assert.deepEqual(errors,[])
   console.log(width,height,total,count,'OK')
   await p.close()
 }
}finally{await browser.close();await server.close()}
