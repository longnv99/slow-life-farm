// Independent, single-browser diagnostic. Run from concepts/, server rooted at docs/evidence.
import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
export const base='http://127.0.0.1:4411/10.1/concepts/'
const sizes=[[1920,1080],[1366,768],[1024,768],[844,390],[667,375],[390,844]]
const screens=['menu','hud','pause','bag','action','settings','fish','journal','kit','hud-seed','fish-full','action-radial','menu-broken']
const browser=await chromium.launch()
const out={browser:browser.version(),checks:0,errors:[],hud:{},issues:[],min:[Infinity,Infinity]}
function measure(){
  const w=innerWidth,h=innerHeight,issues=[]
  const rect=el=>el.getBoundingClientRect()
  const controls=[...document.querySelectorAll('button,input,select,summary')].filter(x=>x.offsetWidth)
  const boxes=controls.map(rect)
  const min=[Math.min(...boxes.map(b=>b.width)),Math.min(...boxes.map(b=>b.height))]
  if(!app.childElementCount||!controls.length)issues.push('blank')
  for(const n of [document.documentElement,...document.querySelectorAll('.paper,.menuitems,.grid,aside,.catch,.spread,.stock,.categories')]){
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
  const masks=[...document.querySelectorAll('.hud .mask')].filter(x=>x.offsetWidth)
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
  const grip=['.stick','.actionkey'].map(k=>document.querySelector(k)?.getBoundingClientRect().toJSON())
  return {issues,min,hud:hit?{pct:+(1600*hit/(w*h)).toFixed(2),center,grip}:null}
}
try{
 for(const theme of process.env.THEMES||'abc')for(const [width,height] of sizes){
  if(process.env.WIDTHS&&!process.env.WIDTHS.split(',').includes(String(width)))continue
  const p=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900})
  p.on('pageerror',e=>out.errors.push(e.message))
  p.on('console',m=>{if(m.type()==='error')out.errors.push(m.text())})
  const cdp=await p.context().newCDPSession(p)
  const key=theme+width
  for(const scenario of process.env.CASES?.split(',')||screens){
    const [screen,state='default']=scenario.split('-')
    await p.goto(base+'concept-'+theme+'/index.html?motion=off&screen='+screen+'&state='+state)
    await p.evaluate(()=>document.fonts.ready)
    for(const zoom of [1,2]){
      await p.evaluate(z=>{document.documentElement.style.fontSize=z*100+'%'},zoom)
      const {issues,min,hud}=await p.evaluate(measure)
      out.checks++
      out.min=out.min.map((x,i)=>Math.min(x,min[i]))
      if(issues.length)out.issues.push([key,scenario,zoom,...issues])
      if(hud&&zoom===1){
        const row=out.hud[key]??={}
        row[state]=hud
        if(row.default&&row.seed)assert.deepEqual(row.default.grip,row.seed.grip)
      }
    }
    if(width===667&&screen==='hud'){
      await p.evaluate(()=>document.documentElement.style.fontSize='100%')
      await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:44,right:44,bottom:21}})
      const {issues,hud}=await p.evaluate(measure)
      const safe=await p.evaluate(()=>[...document.querySelectorAll('.mask')].every(el=>{
        const r=el.getBoundingClientRect();return r.x>=44&&r.right<=623&&r.bottom<=354
      }))
      if(!safe||issues.length)out.issues.push([key,scenario,'safe',safe,...issues])
      out.hud[key][state+'Inset']=hud
      await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{}})
    }
    if(process.argv.includes('--shots')&&width===1366&&screens.indexOf(scenario)<8&&screens.includes(scenario)){
      await p.evaluate(()=>document.documentElement.style.fontSize='100%')
      await p.screenshot({path:'../../../../test-results/ui101/'+theme+'-'+scenario+'.png'})
    }
  }
  console.log(key,out.issues.filter(x=>x[0]===key).length)
  await p.close()
 }
}finally{
 await browser.close()
 writeFileSync(process.env.OUT||'measurements/responsive.json',JSON.stringify(out,null,2)+'\n')
}
console.log(out.checks,out.min,out.errors.slice(0,3),out.issues.slice(0,4))
assert.equal(out.errors.length+out.issues.length,0)
