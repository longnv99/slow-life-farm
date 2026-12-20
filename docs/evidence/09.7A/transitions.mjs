/* global performance, console */
import { lighting as before } from '../../../test-results/priorLight.ts'
import { lighting as after } from '../../../src/render/lighting.ts'
import { Atmosphere } from '../../../src/world/atmosphere.ts'
import { setTimeout as delay } from 'node:timers/promises'
import { writeFileSync } from 'node:fs'
const day={rise:330,set:1095,localMinute:720,rain:false,fog:false,windMps:1}
const night={...day,localMinute:1260,rain:true}
const create=()=> {
  const air={time:0,sky:new Atmosphere()}
  const panel={progress:0}
  const fixtures={door:panel,window:{progress:0},store:[{progress:0},{progress:0}],warmth:0,brightness:()=>air.sky.value.lamps}
  return {air,panel,fixtures}
}
const results={requests:[],realtime:[]}
for(const [label,setup] of Object.entries({before,after}))for(const low of [true,false]){
 const light=setup(),{air,panel,fixtures}=create()
 function trace(n,s,part=()=>0){
  let shadows=0,mirror=0
  for(let i=1;i<=n;i++){
   air.time+=1/60;air.sky.advance(s,1/60);air.rain=air.sky.value.rain;panel.progress=part(i/n)
   const refresh=light.update(air,low,fixtures)
   shadows+=Number(refresh.shadows)
   mirror+=Number(refresh.mirror)
  }
  return [shadows,mirror]
 }
 results.requests.push({label,low,first:trace(1,day),idle:trace(600,day),door:trace(44,day,t=>t),close:trace(44,day,t=>1-t),rain:trace(840,{...day,rain:true}),night:trace(840,night),nightIdle:trace(600,night)})
}
for (const [start,end] of [[310,350],[1075,1115]]){
 const {air,fixtures}=create()
 const light=after(),samples=[],target={...day,localMinute:end}
 air.sky.advance({...day,localMinute:start},0)
 const t0=performance.now()
 let t=0,updates=0,maxDt=0,maxDelta=0,last
 while(air.time<14){
   const now=(performance.now()-t0)/1000
   const dt=Math.min(14,now)-t
   t+=dt
   maxDt=Math.max(maxDt,dt)
   air.time=t
   air.sky.advance(target,dt)
   air.rain=air.sky.value.rain
   light.update(air,false,fixtures)
   const u=light.uniforms
   const values=[...u.sun.value.toArray(),...u.celestial.value.toArray(),...u.horizon.value.toArray(),light.sun.intensity,air.sky.value.lamps]
   if (last)for (let i=0;i<values.length;i++)maxDelta=Math.max(maxDelta,Math.abs(last[i]-values[i]))
   if (samples.length<=Math.floor(t))samples.push([t,...values].map(v=>+v.toFixed(5)))
   last=values;updates++
   if(t<14)await delay(16)
 }
 results.realtime.push({start,end,wallMs:performance.now()-t0,updates,maxDt,maxDelta,samples})
}
writeFileSync('test-results/transitions097a.json',JSON.stringify(results,null,2)+'\n')
console.log(results.requests)
