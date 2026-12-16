// Diagnostic build of a disposable snapshot, separate from the shipping build.
// Keep the two spellings where the PA-02 and optimized trees differ.
import { build } from 'vite'
import { resolve } from 'node:path'
import process from 'node:process'

const root = resolve(process.argv[2])
const sections = {
  batch: 'new Batch(maps)',
  base: 'new Batch()',
  maps: 'createMaps()',
  structures: 'structures(b)',
  deck: 'deck(b)',
  nature: 'nature(b, low)',
  finish: 'b.finish()',
  terrain: 'terrain()',
  terrainLocal: 'terrain(air)',
  shore: 'createShore()',
  shoreShared: 'createShore(maps.pine)',
  garden: 'garden(maps)',
  sync: 'beds.sync(session.farm, pose.current)',
  actors: 'flock.update(session, pose.current, sound)',
  mirror: 'gl.render(scene, mirror)',
}
const helper = `
const measured = new Set()
function bench(name, fn) {
  if (measured.has(name)) return fn()
  measured.add(name)
  const start = performance.now()
  const result = fn()
  performance.measure('load-' + name, { start })
  return result
}
`
await build({
  root,
  build: { outDir: 'profile', emptyOutDir: false },
  plugins: [
    {
      enforce: 'pre',
      name: 'profile',
      transform(text, id) {
        if (!id.endsWith('/render/Lake.tsx')) return
        for (const [name, expression] of Object.entries(sections)) {
          text = text.replace(expression, 'bench("' + name + '",()=>' + expression + ')')
        }
        for (const name of ['garden', 'chickens', 'tackle']) {
          text = text.replace('useMemo(' + name + ',', 'useMemo(()=>bench("' + name + '",' + name + '),')
        }
        return text + helper
      },
    },
  ],
})
