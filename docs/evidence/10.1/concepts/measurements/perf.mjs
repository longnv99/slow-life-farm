import {chromium} from 'playwright'
import {readFileSync,writeFileSync,readdirSync,statSync} from 'node:fs'
import {gzipSync} from 'node:zlib'
const b=await chromium.launch()
const url='http://127.0.0.1:4411/10.1/concepts/'
const read=f=>readFileSync(f,'utf8')
function weight(...files){
  const sum=files.reduce(([raw,gzip],f)=>[raw+Buffer.byteLength(f),gzip+gzipSync(f).length],[0,0])
  return {raw:sum[0],gzip:sum[1]}
}
const photos=[...readdirSync('shared').filter(f=>f.endsWith('.webp')).map(f=>'shared/'+f),...['path','night','wet'].map(f=>'../../09.8B/refinement/'+f+'.webp')]
const report={browser:b.version(),backgrounds:Object.fromEntries(photos.map(f=>[f,statSync(f).size]))}
const median=a=>[...a].sort((x,y)=>x-y)[Math.floor(a.length/2)]
try{
 for(const k of 'abc'){
  const dir='concept-'+k+'/',html=read(dir+'index.html')
  const fonts=readdirSync('shared/fonts').filter(f=>f.endsWith('.woff2')&&(f.startsWith('nunito')||f.startsWith({b:'fraunces',c:'lora'}[k]||'!')))
  const r=report[k]={
    css:weight(read('shared/base.css'),read(dir+'theme.css')),
    js:weight(read('shared/game.js'),read('shared/art.js')),
    sprite:weight(html.match(/<svg[\s\S]*<\/svg>/)[0]),artIncludedInJS:weight(read('shared/art.js')),
    font:weight(...fonts.map(f=>readFileSync('shared/fonts/'+f))),html:weight(html)
  }
  for(const motion of ['off','on']){
    const p=await b.newPage({viewport:{width:1366,height:768}})
    const c=await p.context().newCDPSession(p)
    await p.goto(url+dir+'index.html?screen=hud&motion='+motion)
    await p.evaluate(()=>document.fonts.ready)
    await p.evaluate(()=>Promise.all(document.getAnimations().map(a=>a.finished)))
    if(motion==='on'){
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
        el(open?'bag':'back').click()
        const dom=performance.now()-start
        const raf=(await frame())-start
        if(!el(open?'transfer':'bag')?.offsetWidth)throw Error('No interactive control')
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
    r[motion]={layout:trace('Layout'),paint:trace('Paint'),style:trace('UpdateLayoutTree'),samples}
    for(const key of ['dom','raf','settled'])r[motion][key]=[true,false].map(x=>median(samples.filter(v=>v.open===x).map(v=>v[key])))
    await p.close()
  }
 }
}finally{await b.close()}
writeFileSync('measurements/performance.json',JSON.stringify(report,(_,v)=>typeof v==='number'?+v.toFixed(3):v,2)+'\n')
