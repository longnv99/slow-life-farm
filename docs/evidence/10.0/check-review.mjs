import {chromium} from 'playwright'
import {preview} from 'vite'
const server=await preview({build:{outDir:'docs/evidence/10.0'},preview:{host:'127.0.0.1',port:4173,strictPort:true}})
import assert from 'node:assert/strict'
const b=await chromium.launch()
try{
const p=await b.newPage({viewport:{width:1366,height:768}})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
await p.goto('http://127.0.0.1:4173/review.html')
console.log(errors)
const count=async(sel,n)=>assert.equal(await p.locator(sel).count(),n,sel)
await count('#inventory details',44);await count('#runs details',14);await count('#problems details',20)
for(const [i,n] of [20,0,1,16,3,20].entries()){
 await p.locator('#filter button').nth(i%5).click();await count('#problems details',n)
}
await p.locator('#query').fill('S44');await count('#inventory details',1);await p.locator('#query').fill('')
await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:'test-results/ui100/report.png'})
for(const [width,height] of [[1920,1080],[1366,768],[1024,768],[844,390],[667,375],[390,844]]){
 await p.setViewportSize({width,height})
 await p.selectOption('#size',width+'x'+height)
 await p.selectOption('#kind','-float')
 await count('figure',1)
 await p.locator('figure button').first().click()
 await p.locator('dialog img').evaluate(img=>img.decode())
 assert.equal(await p.locator('dialog img').evaluate(img=>img.naturalWidth),width)
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width)
}
await p.selectOption('#size','');await p.selectOption('#kind','')
while(await p.locator('#more').isVisible())await p.locator('#more').click()
await count('figure',83)
await p.evaluate(async()=>{for(const i of document.querySelectorAll('figure img')){i.loading='eager';await i.decode()}})
await p.locator('figure button').first().click();await p.keyboard.press('ArrowRight');assert.equal(await p.locator('#big').evaluate(i=>i.naturalWidth),1366)
await p.locator('#close').click();await p.evaluate(()=>scrollTo(0,0));await p.screenshot({path:'test-results/ui100/report-touch.png'})
assert.deepEqual(errors,[])
console.log('6 layouts, 83 images, 20 issues, 44 surfaces, 14 journeys, filters, search, keyboard and modal OK')
}finally{await b.close();await server.close()}
