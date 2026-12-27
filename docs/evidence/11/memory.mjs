/* global process, console, global */
import { createServer } from 'vite'
import { CanvasTexture } from 'three'
if (!global.gc || !process.argv.includes('--diagnostic')) throw Error('use --expose-gc --diagnostic')
const server=await createServer({server:{middlewareMode:true,watch:null,hmr:false,ws:false},optimizeDeps:{noDiscovery:true}})
try {
  const { Batch }=await server.ssrLoadModule('/src/render/batch.ts')
  const { groundCover, wildflowers }=await server.ssrLoadModule('/src/render/nature.ts')
  const { disposeScene, Reflection, graphics }=await server.ssrLoadModule('/src/render/graphics.ts')
  const rows=[]
  function cycle() {
    const map=new CanvasTexture()
    const batch=new Batch({pine:map,wood:map,soil:map})
    groundCover(batch,false)
    wildflowers(batch,false)
    const world=batch.finish()
    const target=new Reflection(graphics('')).target
    let instances=0, retired=0
    world.traverse(mesh=>{
      if (!mesh.isInstancedMesh) return
      instances+=mesh.count
      mesh.addEventListener('dispose',()=>retired++)
    })
    const scratch=[...batch.buckets.values()].reduce((n,a)=>n+a.length,0)
    const draws=world.children.length
    global.gc()
    const live=process.memoryUsage().heapUsed
    disposeScene(world)
    target.dispose()
    if(retired!==draws) throw Error('batch not retired')
    return {instances,scratch,draws,retired,live}
  }
  for(let i=0;i<10;i++){
    const row=cycle()
    global.gc()
    rows.push({...row,after:process.memoryUsage().heapUsed})
  }
  console.log(JSON.stringify(rows,null,2))
} finally { await server.close() }
