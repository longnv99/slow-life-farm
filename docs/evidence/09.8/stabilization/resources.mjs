/* global console */
import { createServer } from 'vite'
import { BufferGeometry, Material, Texture } from 'three'
import { performance } from 'node:perf_hooks'
const vite = await createServer({configFile:false,server:{middlewareMode:true,hmr:false},optimizeDeps:{noDiscovery:true}})
try {
  const {extensions} = await vite.ssrLoadModule('/src/render/structures.ts')
  const {traces} = await vite.ssrLoadModule('/src/render/traces.ts')
  const {Surroundings} = await vite.ssrLoadModule('/src/world/surroundings.ts')
  const {disposeScene} = await vite.ssrLoadModule('/src/render/graphics.ts')
  globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},strokeRect(){},fillText(){}})})}
  const map=new Texture()
  function inspect(name,factory){
    const geometry=new BufferGeometry().id, material=new Material().id
    const start=performance.now()
    const groups=factory()
    const ms=performance.now()-start
    const allocated=[new BufferGeometry().id-geometry-1,new Material().id-material-1]
    const gs=new Set(),msSet=new Set(),instances=new Set(),buffers=new Set()
    let retired=0
    for(const g of groups) g.traverse(o=>{
      if(!o.geometry)return
      gs.add(o.geometry)
      msSet.add(o.material)
      if(o.isInstancedMesh)instances.add(o)
      for(const a of [o.geometry.index,...Object.values(o.geometry.attributes),o.instanceMatrix,o.instanceColor]){
        if(a)buffers.add(a.array.buffer)
      }
    })
    const resources=[...gs,...msSet,...instances]
    for(const r of resources)r.addEventListener('dispose',()=>retired++)
    disposeScene(...groups)
    const bytes=[...buffers].reduce((n,b)=>n+b.byteLength,0)
    console.log(JSON.stringify({name,ms,allocated,attached:[gs.size,msSet.size],bytes,resources:resources.length,retired}))
  }
  for(const low of [true,false]){
    const air=new Surroundings(low)
    inspect(low?'Low':'Medium',()=>[traces(air).group])
  }
  inspect('extensions',()=>{
    const {parts,barns,valve,entry}=extensions({wood:map,soil:map,pine:map},{value:0})
    return [...parts,...barns,valve,entry]
  })
} finally { await vite.close() }
