// Run from repo root on either source revision. No WebGL context required.
import console from 'node:console'
import { createServer } from 'vite'

const vite = await createServer({
  configFile:false, server:{middlewareMode:true,hmr:false}, optimizeDeps:{noDiscovery:true},
})
try {
  const {furniture} = await vite.ssrLoadModule('/src/render/fixtures.ts')
  const {group} = furniture()
  const names = ['rug','quilt','wood','cloth','paint','fittings','bulbs']
  let total = 0
  group.traverse(m=>{
    if(!m.geometry || !(m.name==='cabin stone' || m.parent.name==='cabin interior'))return
    const g=m.geometry
    const attrs=Object.entries({...g.attributes,index:g.index}).filter(([,attr])=>attr)
    const bytes=attrs.reduce((n,[,attr])=>n+attr.array.byteLength,0)
    const parts=attrs.map(([key,attr])=>[key,attr.array.byteLength,attr.array.constructor.name])
    console.log(m.name || names[m.parent.children.indexOf(m)],g.attributes.position.count,g.index.count/3,bytes,parts)
    total+=bytes
  })
  console.log('bytes',total)
} finally { await vite.close() }
