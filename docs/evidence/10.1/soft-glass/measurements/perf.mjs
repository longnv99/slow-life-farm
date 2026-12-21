import {chromium} from 'playwright'
import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const b=await chromium.launch()
const url='http://127.0.0.1:4411/10.1/soft-glass/'
const read=f=>readFileSync(f,'utf8')
function weight(...files){
  const sum=files.reduce(([raw,gzip],f)=>[raw+Buffer.byteLength(f),gzip+gzipSync(f).length],[0,0])
  return {raw:sum[0],gzip:sum[1]}
}
const photos=[...readdirSync("assets").filter(f=>/^(lake|garden|landing)-/.test(f)).map(f=>"assets/"+f)]
const report={browser:b.version(),backgrounds:Object.fromEntries(photos.map(f=>[f,statSync(f).size]))}
const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)]
try{
 {
  const html=read('review.html')
  const fonts=readdirSync('assets/fonts').filter(f=>f.endsWith('.woff2'))
  const r=report.glass={
    css:weight(read('glass.css')),js:weight(read('prototype.js'),read('icons.js'),read('review.js')),
    atlas:weight(...['tools','produce','details'].map(f=>readFileSync('assets/'+f+'.webp'))),
    font:weight(...fonts.map(f=>readFileSync('assets/fonts/'+f))),html:weight(html)
  }
  for(const blur of ['off','on']){
    const p=await b.newPage({viewport:{width:1366,height:768}})
    const c=await p.context().newCDPSession(p)
    await p.goto(url+'review.html?clean&screen=hud&blur='+blur)
    await p.evaluate(()=>document.fonts.ready)
    await p.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished)))
    if(blur==='on'){
      const btn=p.locator('[data-act=bag]')
      await p.evaluate(()=>{
        window.mutations=0
        new MutationObserver(records=>window.mutations+=records.length).observe(app,{childList:true,subtree:true})
      })
      await btn.hover()
      await p.mouse.down()
      await p.mouse.move(10,200)
      await p.mouse.up()
      r.hoverPressChildChanges=await p.evaluate(()=>window.mutations)
    }
    const events=[]
    c.on('Tracing.dataCollected',({value})=>events.push(...value))
    await c.send('Tracing.start',{categories:'devtools.timeline,blink.user_timing',transferMode:'ReportEvents'})
    const samples=await p.evaluate(async()=>{
      const result=[]
      const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
      for(let i=0;i<6;i++){
        await frame()
        const start=performance.now()
        const open=i%2===0
        get(open?'bag':'back').click()
        const dom=performance.now()-start
        const raf=(await frame())-start
        if(!get(open?'transfer':'bag')?.offsetWidth)throw Error('No interactive control')
        await Promise.all(document.getAnimations().map(a=>a.finished))
        result.push({open,dom,raf,settled:performance.now()-start,elements:document.querySelectorAll('*').length})
        await frame()
      }
      return result
    })
    const end=new Promise(resolve=>c.once('Tracing.tracingComplete',resolve))
    await c.send('Tracing.end')
    await end
    const trace=name=>events.filter(e=>e.name===name&&e.ph==='X').reduce((a,e)=>a+e.dur/1000,0)
    r[blur]={layout:trace('Layout'),paint:trace('Paint'),style:trace('UpdateLayoutTree'),samples}
    for(const key of ['dom','raf','settled'])r[blur][key]=[true,false].map(x=>median(samples.filter(v=>v.open===x).map(v=>v[key])))
    {
      await p.locator('[data-act=bag]').click()
      r[blur].quantity=await p.evaluate(()=>{
        const panel=app.querySelector('.bag'),grid=app.querySelector('.grid'),output=app.querySelector('output')
        const t=performance.now()
        for(let i=0;i<10;i++)get(i%2?'minus':'plus').click()
        return {dom:performance.now()-t,retained:[panel,grid,output].every(n=>n.isConnected),qty:s.qty}
      })
    }
    await p.close()
  }
 }
}finally{await b.close()}
writeFileSync('measurements/performance.json',JSON.stringify(report,(_,v)=>typeof v==='number'?+v.toFixed(3):v,2)+'\n')
