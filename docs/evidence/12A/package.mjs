/* global process, console, fetch */
import {readFileSync, writeFileSync, statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {tree} from '../../../scripts/test-impact.mjs'
import {distHash} from '../../../scripts/test-runtime.mjs'

const read = file=>readFileSync(file,'utf8')
const sha = file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const lock = JSON.parse(read('package-lock.json'))
const packages = Object.entries(lock.packages).filter(([name,p])=>name&&!p.dev)
const notices = [`Slow Life · Lakeside Farm Retreat
Personal build · Game, procedural graphics, generated sounds and scene renders by Slow Life.
Cozy Soft Glass illustrations created for the project using ImageGen.
Mobile V3.3 A icons supplied by the project owner for this game.
Be Vietnam Pro and Lobster Two via Fontsource (SIL OFL 1.1)
See /Be-Vietnam-Pro.txt and /Lobster-Two.txt
Da Lat and optional local forecast data by Open-Meteo https://open-meteo.com/
Adapted for the game, licensed under CC BY 4.0 https://creativecommons.org/licenses/by/4.0/

Third-party notices for non-development lockfile entries, including types.
These licenses cover their respective components only.`]
for (const [path,p] of packages) {
  const meta=JSON.parse(read(path+'/package.json'))
  assert.equal(meta.version,p.version)
  assert.equal(meta.license,p.license)
  let license
  if (meta.name==='@react-three/fiber') {
    assert.equal(meta.license,'MIT')
    assert.equal(meta.version,'9.8.2')
    const terms=read('node_modules/three/LICENSE')
    assert.ok(terms.includes('Permission is hereby granted'))
    license=`Author listed by the package: ${meta.author}
https://github.com/pmndrs/react-three-fiber
MIT terms below. This installation did not include an upstream notice.
Verify the original copyright notice before redistribution.

`+terms.slice(terms.indexOf('Permission is hereby granted'))
  } else license=read(path+'/LICENSE')
  notices.push(meta.name+' '+meta.version+' · '+p.license+'\n'+license.replaceAll('\r\n','\n').trim().replace(/[ \t]+$/gm,''))
}
const text=notices.join('\n\n--------------------\n\n')+'\n'
if (process.argv.includes('--notices')) {
  writeFileSync('public/credits.txt',text)
} else {
  assert.equal(read('dist/credits.txt'),text)
  const config=JSON.parse(read('vercel.json'))
  assert.equal(config.outputDirectory,'dist')
  assert.equal(config.buildCommand,'npm run build')
  assert.equal(config.framework,'vite')
  assert.equal(config.installCommand,'npm ci')
  const immutable=config.headers.filter(rule=>rule.headers.some(h=>h.value.includes('immutable')))
  assert.deepEqual(immutable.map(rule=>rule.source),['/assets/(.*)'])
  const source=new Map(tree('src').filter(f=>/\.(webp|woff2|svg)$/.test(f)).map(f=>[sha(f),f]))
  const files=tree('dist').map(file=>{
    const path=file.slice(5)
    assert.ok(statSync(file).isFile())
    assert.match(path,/^(index\.html|lake\.svg|Be-Vietnam-Pro\.txt|Lobster-Two\.txt|credits\.txt|assets\/[\w-]+-[\w-]{8}\.(js|css|webp|woff2|svg))$/)
    const hash=sha(file)
    const origin=path.startsWith('assets/')?source.get(hash):path==='index.html'?undefined:'public/'+path
    if (!/\.(html|css|js)$/.test(path)) {
      assert.ok(origin,path)
      assert.equal(sha(origin),hash)
    } else assert.doesNotMatch(read(file),/BEGIN (?:RSA |EC )?PRIVATE KEY|gh[pousr]_[a-zA-Z0-9]{36}|docs\/evidence\/|test-results\//)
    return {path,origin,hash,bytes:statSync(file).size,gzip:gzipSync(readFileSync(file)).length}
  })
  const mobile=JSON.parse(read('docs/evidence/10.1/mobile-v33/icons.json'))
  assert.equal(mobile.length,13)
  for (const {name,sha256} of mobile) {
    assert.equal(sha('src/ui/cozy/'+name),sha256)
    assert.ok(files.some(f=>f.hash===sha256),name)
  }
  if (process.argv.includes('--preview')) {
    const {preview}=await import('vite')
    const server=await preview({preview:{host:'127.0.0.1',port:4173,strictPort:true}})
    try {
      for (const {path,hash} of files) {
        const url='http://127.0.0.1:4173/'+(path==='index.html'?'':path)
        const response=await fetch(url,{redirect:'error'})
        assert.equal(response.status,200,url)
        assert.equal(createHash('sha256').update(new Uint8Array(await response.arrayBuffer())).digest('hex'),hash,url)
      }
    } finally { await server.close() }
  }
  const bytes=files.reduce((n,f)=>n+f.bytes,0)
  // Conservatively account for every file even if the startup does not fetch it.
  assert.ok(bytes<=20000000)
  for (const path of ['index.html','lake.svg','Be-Vietnam-Pro.txt','Lobster-Two.txt','credits.txt'])
    assert.ok(files.some(f=>f.path===path))
  console.log(JSON.stringify({dist:distHash(),bytes,packages:packages.length,files},null,2))
}
