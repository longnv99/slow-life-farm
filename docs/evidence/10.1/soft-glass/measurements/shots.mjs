import {chromium} from 'playwright'
const b=await chromium.launch()
const p=await b.newPage({hasTouch:process.argv.includes("--touch")})
p.on('pageerror',e=>console.error(e))
p.on('response',r=>{if(r.status()>=400)console.error(r.url())})
const folder=process.argv[2]||'screenshots'
const ids=['menu','hud','bag','pause','settings','action']
const names=['01-main-menu','02-hud','03-inventory','04-pause-menu','05-settings','06-action-menu']
const sizes=[[1672,940],[844,390],[667,375],[390,844],[1024,768]]
for(const j of (process.argv[3]||'0').split('').map(Number)){
 const [width,height]=sizes[j]
 await p.setViewportSize({width,height})
 for(const [i,screen] of ids.entries()){
   if(process.argv[4]&&!process.argv[4].includes(String(i+1)))continue
   await p.goto('http://127.0.0.1:4411/10.1/soft-glass/review.html?clean&screen='+screen)
   await p.evaluate(()=>document.fonts.ready)
   await p.screenshot({path:folder+'/'+(j?width+'-':'')+names[i]+'.png'})
 }
}
await b.close()
