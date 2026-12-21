import {chromium} from 'playwright'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const b=await chromium.launch()
const log={checks:[],errors:[]}
try{
  for(const theme of 'abc'){
    const p=await b.newPage({viewport:{width:667,height:375},isMobile:true,hasTouch:true})
    p.setDefaultTimeout(4000)
    p.on('pageerror',e=>log.errors.push(e.message))
    p.on('console',m=>{if(m.type()==='error')log.errors.push(m.text())})
    const open=async (screen,state,sky='day')=>{
      await p.goto('http://127.0.0.1:4411/10.1/concepts/concept-'+theme+'/index.html?screen='+screen+'&state='+state+'&sky='+sky+'&motion=off')
      const {ok,rect}=await p.evaluate(async()=>{
        await document.fonts.ready
        const image=new Image()
        image.src=document.body.style.backgroundImage.slice(5,-2)
        await image.decode()
        const rect=[...app.querySelectorAll('button,input,select,summary')].filter(n=>n.offsetWidth).every(n=>n.offsetWidth>=44&&n.offsetHeight>=44&&n.scrollHeight<=n.clientHeight+1)
        return {rect,ok:app.scrollWidth<=innerWidth&&image.naturalWidth===1366}
      })
      assert(ok&&rect,theme+screen+state)
      log.checks.push([theme,screen,state,sky])
    }
    const tap=id=>p.locator('[data-act="'+id+'"]').tap()
    await open('action','hen')
    await p.keyboard.press('e')
    assert.match(await p.locator('#toast').innerText(),/Mè/)
    await open('action','flowers')
    await tap('lift');await tap('rotate')
    assert.equal(await p.evaluate(()=>s.angle),90)
    await tap('place')
    assert.equal(await p.evaluate(()=>s.screen),'hud')
    await open('action','prompt')
    await tap('expand');await tap('feed')
    assert(await p.evaluate(()=>s.fed))
    await open('fish','error')
    await tap('keep');await p.waitForFunction(()=>s.screen==='hud')
    await open('fish','saving')
    assert(await p.locator('[data-act=keep]').isDisabled())
    await open('bag','empty')
    await tap('source1');await tap('transfer');await p.waitForFunction(()=>s.stocks[0][0]===1)
    await open('menu','loading')
    assert.equal(await p.locator('button').count(),0)
    await open('journal','cook')
    await tap('entry3')
    assert.match(await p.locator('.entry').innerText(),/Không đủ/)
    for(const sky of ['day','rain','night'])for(const screen of ['menu','hud','fish']){
      await open(screen,'default',sky)
      await p.screenshot({path:'../../../../test-results/ui101/check-'+screen+'-'+sky+theme+'.jpg',quality:85})
    }
    await p.close()
  }
  assert.deepEqual(log.errors,[])
}finally{await b.close()}
console.log(log.checks.length)
writeFileSync('measurements/states.json',JSON.stringify(log,null,2)+'\n')
