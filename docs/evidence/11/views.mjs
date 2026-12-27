/* global process */
// Reuse D128 angles and assertions. Adapt the menu entry as in D145.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
if(process.argv[2]!=='C'||!process.argv.includes('--diagnostic')) throw Error('use C low 123456 --diagnostic')
const out='test-results/views11/'
mkdirSync(out,{recursive:true})
const source=name=>readFileSync('docs/evidence/09.9/'+name+'.mjs','utf8')
writeFileSync(out+'studio.mjs',source('studio').replace('test-results/va099/',out)
  .replace('if(!farm.pendingCatch)await ready()',`if(!farm.pendingCatch){
    await page.locator('.landing .primary').click()
    await ready()
  }`))
writeFileSync(out+'matrix.mjs',source('matrix').replace("if(version!=='A'&&!touch){","if(process.argv.includes('--weather')&&version!=='A'&&!touch){"))
await import(pathToFileURL(out+'matrix.mjs'))
