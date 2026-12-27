/* global structuredClone, process, performance, console */
import { createServer } from 'vite'
import { createHash } from 'node:crypto'
import { PerspectiveCamera } from 'three'

if (!process.argv.includes('--diagnostic')) throw Error('diagnostic only')
const vite=await createServer({server:{middlewareMode:true,watch:null,hmr:false,ws:false},optimizeDeps:{noDiscovery:true}})
try {
  const load = path=>vite.ssrLoadModule('/'+path+'.ts')
  const {ripeFarm}=await load('tests/fullFarm')
  const {FarmSession}=await load('src/farm/session')
  const {Agent}=await load('src/animals/ai')
  const {Interaction}=await load('src/world/interaction')
  const {homePose,move}=await load('src/core/preview')
  const {graphics,Reflection}=await load('src/render/graphics')
  const {worldVersion}=await load('src/persistence/world')
  const seed=ripeFarm()
  const summaries=[]
  for (let run=0;run<5;run++) {
    const s=new FarmSession(()=>{})
    let snapshot={schemaVersion:worldVersion,revision:1,savedAt:1,data:structuredClone(seed)}
    await s.load(async()=>({load:async()=>snapshot,commit:async data=>snapshot={...snapshot,data,revision:snapshot.revision+1}}))
    const interaction=new Interaction(s)
    let pose=homePose(), agentMs=0, hypot=0
    const times={movement:[],simulation:[],interaction:[],hud:[]}
    const step=Agent.prototype.step, distance=Math.hypot
    Agent.prototype.step=function(...args){
      const start=performance.now()
      const result=step.apply(this,args)
      agentMs+=performance.now()-start
      return result
    }
    // Count distance calls separately from the timing samples.
    if (!run) Math.hypot=(...args)=>{hypot++;return distance(...args)}
    for(let tick=0;tick<3600;tick++){
      const start=performance.now()
      pose=move(pose,{forward:tick<420?1:0,right:0,lookX:0,lookY:0},1/60,1,s.obstacles)
      const t=performance.now()
      s.step(1/60,tick%60===59,'rain',pose)
      const a=performance.now()
      interaction.update(pose,undefined,1/60)
      const b=performance.now()
      if(tick%8===0) interaction.hud(pose)
      const end=performance.now()
      times.movement.push(t-start)
      times.simulation.push(a-t)
      times.interaction.push(b-a)
      if(tick%8===0) times.hud.push(end-b)
    }
    Agent.prototype.step=step
    Math.hypot=distance
    await s.flush()
    if(s.status!=='ready'||snapshot.data.activeSeconds!==seed.activeSeconds+60) throw Error('invalid replay')
    const stats={}
    for(const [name,samples] of Object.entries(times)){
      samples.sort((a,b)=>a-b)
      stats[name]=[samples.reduce((a,b)=>a+b),samples[Math.ceil(samples.length*.95)-1],samples.at(-1)]
    }
    const hash=createHash('sha256').update(JSON.stringify([snapshot,pose,s.agents])).digest('hex')
    summaries.push({run,hypot,agentMs,stats,hash})
  }
  const mirror=[]
  for (const [x,z] of [[0,0],[0,-18],[11,-3],[0,8],[34,-37]]) {
    const camera=new PerspectiveCamera(70,16/9,.04,420)
    camera.position.set(x,2,z)
    const pass=new Reflection(graphics('?quality=medium'))
    let visible=0
    for(let i=0;i<360;i++){
      camera.rotation.set(-.1,i*Math.PI/180,0,'YXZ')
      if(pass.needsPass(camera,false)) visible++
    }
    pass.target.dispose()
    mirror.push({x,z,visible})
  }
  console.log(JSON.stringify({node:process.version,summaries,mirror},null,2))
} finally { await vite.close() }
