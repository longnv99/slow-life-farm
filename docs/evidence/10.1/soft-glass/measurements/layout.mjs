// Independent, single-browser diagnostic. Run from soft-glass/, server rooted at docs/evidence.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export const base='http://127.0.0.1:4411/10.1/soft-glass/review.html?clean&'
const sizes=[[1920,1080],[1366,768],[1024,768],[844,390],[667,375],[390,844]]
const screens=process.env.CASES?.split(',')||['menu','hud','pause','bag','action','settings','fish','journal','kit','hud-seeds','fish-full','action-edge','menu-broken','bag-long','settings-defaults','settings-reduce']
const browser=await chromium.launch()
const out={browser:browser.version(),checks:0,errors:[],hud:{},issues:[],min:[Infinity,Infinity]}
function measure(){
  const w=innerWidth,h=innerHeight,issues=[]
  const rect=el=>el.getBoundingClientRect()
  const controls=[...document.querySelectorAll('#app button,#app input,#app select')].filter(x=>x.offsetWidth)
  const boxes=controls.map(rect)
  const min=[Math.min(...boxes.map(b=>b.width)),Math.min(...boxes.map(b=>b.height))]
  if(!app.childElementCount||!controls.length)issues.push('blank')
  for(const n of [document.documentElement,...document.querySelectorAll('#view,.inside,.grid,.categories,.detail')]){
    if(n.scrollWidth>n.clientWidth+1)issues.push('wide '+n.className+' '+n.scrollWidth+'/'+n.clientWidth)
  }
  const vis=b=>b.left>=0&&b.top>=0&&b.right<=w+.1&&b.bottom<=h+.1
  const intersects=(a,b)=>a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y
  controls.forEach((el,i)=>{
    const b=boxes[i],id=el.dataset.act||el.tagName
    if(b.width<44||b.height<44)issues.push('small '+id)
    if(el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+1)issues.push('text '+id)
    if(['keep','release','resume'].includes(id)&&!vis(b))issues.push('hidden '+id)
    if(!el.innerText.trim()&&!el.getAttribute('aria-label')&&!el.labels?.length)issues.push('name '+id)
    for(let j=0;j<i;j++)if(intersects(b,boxes[j]))issues.push('overlap '+id+'/'+controls[j].dataset.act)
  })
  const masks=[...document.querySelectorAll('.hud [data-hud]')].filter(x=>x.offsetWidth)
  const rects=masks.map(rect)
  let center=0,hit=0
  for(const [i,a] of rects.entries()){
    if(!vis(a))issues.push('outside '+masks[i].className)
    for(let j=0;j<i;j++)if(intersects(a,rects[j]))issues.push('collision '+masks[i].className+'/'+masks[j].className)
  }
  // Same sample grid and center box as 10.0/measure.mjs. Crosshair excluded.
  if(masks.length)for(let x=2;x<w;x+=4)for(let y=2;y<h;y+=4){
    if(rects.some(b=>x>=b.x&&x<b.right&&y>=b.y&&y<b.bottom)){
      hit++
      if(Math.abs(x-w/2)<22&&Math.abs(y-h/2)<22)center+=16
    }
  }
  if(center)issues.push('center '+center)
  const grip=['.stick','.belt'].map(k=>document.querySelector(k)?.getBoundingClientRect().toJSON())
  return {issues,min,hud:hit?{pct:+(1600*hit/(w*h)).toFixed(2),center,grip}:null}
}
try{
 for(const [width,height] of sizes){
  const p=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900})
  p.on('pageerror',e=>out.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')out.errors.push(m.text())})
  const cdp=await p.context().newCDPSession(p)
  const row=out.hud[width]={}
  await p.goto(base)
  for(const scenario of screens){
    const [screen,state='default']=scenario.split('-')
    for(const scale of [1,2]){
      await p.evaluate(async cfg=>{reset(cfg);await document.fonts.ready},{screen,state,scale})
      const {issues,min,hud}=await p.evaluate(measure)
      out.checks++
      out.min=out.min.map((x,i)=>Math.min(x,min[i]))
      if(issues.length)out.issues.push([width,scenario,scale,...issues])
      if(hud&&scale===1&&screen==='hud')row[state]=hud
    }
    if(width===667&&screen==='hud'){
      await p.evaluate(()=>root.dataset.scale='1')
      await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:44,right:44,bottom:21}})
      const {issues,hud}=await p.evaluate(measure)
      const safe=await p.evaluate(()=>[...document.querySelectorAll('[data-hud]')].every(el=>{
        const r=el.getBoundingClientRect();return !r.width||r.x>=44&&r.right<=623&&r.bottom<=354
      }))
      if(!safe||issues.length)out.issues.push([width,scenario,'safe',safe,...issues])
      row[state+'Inset']=hud
      await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{}})
    }
  }
  assert.deepEqual(row.default.grip,row.seeds.grip)
  await p.close()
 }
}finally{await browser.close()}
console.log(out.checks,out.min,out.errors,out.issues.length)
writeFileSync(process.argv[2]||'measurements/layout.json',JSON.stringify(out,null,2)+'\n')
if(out.errors.length||out.issues.length)process.exitCode=1
