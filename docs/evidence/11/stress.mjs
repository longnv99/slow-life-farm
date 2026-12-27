/* global process, console */
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
if (!process.argv.includes('--diagnostic')) throw Error('diagnostic only')
const server=await createServer({server:{middlewareMode:true,watch:null,hmr:false,ws:false},optimizeDeps:{noDiscovery:true}})
try {
  const load = name=>server.ssrLoadModule('/'+name+'.ts')
  const { ripeFarm }=await load('tests/fullFarm')
  const { worldVersion, exportWorld, importWorld }=await load('src/persistence/world')
  const { FarmSession }=await load('src/farm/session')
  const { homePose }=await load('src/core/preview')
  const { FixedLoop }=await load('src/core/loop')
  const { trade }=await load('src/inventory/trade')
  const { act, stage }=await load('src/farm/farm')
  const seed=ripeFarm()
  assert.equal(Object.values(seed.plots).filter(p=>stage(p)==='mature').length,60)
  assert.equal(seed.herd.animals.length,16)
  let current={schemaVersion:worldVersion,revision:1,savedAt:1,data:seed}
  const repo={load:async()=>current,commit:async(data,revision)=>{
    assert.equal(revision,current.revision)
    return current={...current,revision:revision+1,data}
  }}
  const samples=[]
  const pose=homePose()
  for(let minute=1;minute<=60;minute++) {
    const session=new FarmSession(()=>{})
    await session.load(async()=>repo)
    const loop=new FixedLoop(), rate=[30,60,90,144][(minute-1)%4]
    for(let second=0;second<60;second++){
      for(let frame=0;frame<rate;frame++){
        const {dropped}=loop.advance(1/rate,(dt,_,pulse)=>session.step(dt,pulse,minute%2?'rain':'normal',pose))
        assert.equal(dropped,0)
      }
      await session.flush()
      assert.equal(session.status,'ready')
    }
    const exported=exportWorld(current)
    const restored=importWorld(exported)
    assert.deepEqual(restored,current)
    assert.equal(restored.data.activeSeconds,seed.activeSeconds+minute*60)
    assert.equal(restored.data.herd.animals.length,16)
    current=restored
    if(minute%10===0) samples.push({minute,revision:current.revision,hash:createHash('sha256').update(exported).digest('hex')})
  }
  const plot=current.data.plots['plot-1']
  const picked=act(current.data,plot.id,'pick',plot.cropId,current.data.activeSeconds)
  assert.ok(picked.ok)
  const sold=trade(picked.farm,{kind:'sell',id:plot.cropId,quantity:1})
  assert.ok(sold.ok)
  assert.ok(sold.farm.money>current.data.money)
  assert.deepEqual(importWorld(exportWorld({...current,data:sold.farm})).data,sold.farm)
  console.log(JSON.stringify({samples,money:[current.data.money,sold.farm.money]},null,2))
} finally { await server.close() }
