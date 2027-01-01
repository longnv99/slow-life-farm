# Phép đo chẩn đoán cabin trên Cloud

Phần đo tách từ kịch bản Playwright ngoài game. Dùng Node 24 và Playwright hiện có. Bản chính dựng bằng `npm run build -- --outDir ../before14` trên `27636e7`. Bản PR dựng bằng `npm run build -- --outDir ../after14 --emptyOutDir`. Phục vụ thư mục tĩnh tương ứng tại cổng 4174 và 4175 trên localhost. Trong phiên này dùng Vite preview cho bản đầu và Python http.server cho bản sau. Chỉ lấy mẫu sau khi vào game. Không đo tải trang.

Để đối chiếu lại, chép đoạn dưới vào `test-results/sample-cabin.mjs` ở thư mục game rồi chạy `node test-results/sample-cabin.mjs before` và `node test-results/sample-cabin.mjs after` tuần tự. Thư mục đích có thể bị ghi đè nếu dùng lại tên lượt đo. Bộ đo đọc trạng thái của React trong hai build nêu trên để đặt đúng vị trí, không phải API cho gameplay. Không chạy song song với test browser. Các draw call không đi qua bốn phương thức WebGL2 này, số vertex thực chạy sau clipping và bộ nhớ GPU nằm ngoài phép đo.

```js
import {chromium} from 'playwright'
import fs from 'node:fs'
const [ver='before']=process.argv.slice(2)
const env='V2'
const dir='test-results/cabin-'+ver
fs.mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--enable-precise-memory-info']})
for(const mobile of [true,false]){
 const id=mobile?'mobile':'desktop'
 const viewport=mobile?{width:844,height:390}:{width:1280,height:720}
 const context=await browser.newContext({locale:'vi-VN',viewport,isMobile:mobile,hasTouch:mobile})
 const page=await context.newPage()
 page.on('pageerror',e=>console.error('ERROR',e))
 page.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(-1800))})
 await page.addInitScript(()=>{
  let calls=0,tri=0,previous=0
  window.stats=[]
  for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
   const proto=WebGL2RenderingContext.prototype,method=proto[k]
   proto[k]=function(...args){calls++; if(args[0]===4)tri+=args[k.includes('Arrays')?2:1]/3*(k.includes('Instanced')?args.at(-1):1);return method.apply(this,args)}
  }
  function frame(t){if(calls)stats.push({ms:t-previous,calls,tri,heap:performance.memory.usedJSHeapSize});calls=tri=0;previous=t;requestAnimationFrame(frame)}
  requestAnimationFrame(frame)
 })
 await page.goto('http://localhost:'+(ver==='before'?4174:4175)+'/?env='+env+'&quality=low')
 await page.locator('.landing .primary').click()
 await page.waitForSelector('.wake-skip,footer',{timeout:90000})
 await page.keyboard.press('Space')
 await page.waitForSelector('footer',{timeout:90000})
 await page.evaluate(()=>{
  let el=document.querySelector('main'),node=el[Object.keys(el).find(k=>k.startsWith('__reactFiber'))]
  while(node&&!node.memoizedProps?.play?.wake)node=node.return
  window.play=node.memoizedProps.play
  window.frames=(n)=>new Promise(resolve=>{function tick(){if(--n<=0)resolve();else requestAnimationFrame(tick)}requestAnimationFrame(tick)})
 })
 const pose=async(x,z,yaw,pitch=-.23,n=4)=>page.evaluate(async([x,z,yaw,pitch,n])=>{Object.assign(play.wake.pose.current,{x,z,yaw,pitch,vx:0,vz:0});await frames(n)},[x,z,yaw,pitch,n])
 const shot=async(name)=>{console.log(name,await page.evaluate(()=>document.querySelector('.feedback')?.textContent));await page.screenshot({path:dir+'/'+id+'-'+name+'.jpg',quality:92})}
  for(const [name,x,z,yaw] of [['room',1.35,8.51,.29],['window',-.31,4.4,.51],['fire',2.14,4.58,-1.34]]){
   await pose(x,z,yaw,-.27,9)
   const rows=await page.evaluate(async()=>{stats.length=0;await frames(31);return stats.slice(-30)})
   console.log(id,name,rows.length,rows.at(-1))
   fs.writeFileSync(dir+'/'+id+'-'+name+'.json',JSON.stringify(rows))
   await shot(name)
  }
 await context.close()
}
await browser.close()
```
