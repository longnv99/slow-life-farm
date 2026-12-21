/* global process,console */
import {copyFileSync,readFileSync,writeFileSync,mkdirSync,existsSync,statSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
const folder='docs/evidence/09.9/',tmp='test-results/va099/'
const read=file=>JSON.parse(readFileSync(file,'utf8'))
const write=(f,data)=>writeFileSync(folder+f,JSON.stringify(data,null,2)+'\n')
const sha=file=>createHash('sha256').update(readFileSync(file)).digest('hex')
const output=folder+'shots/'
mkdirSync(output,{recursive:true})
const rows={},gallery={},builds={},png={},review={}
mkdirSync(folder+'originals',{recursive:true})
const core=['tick','sky','farm','hen','view','projection','viewport','phase','light','door','fire','distance','elapsed','steady','pending','status','clock','moisture','glass','aim']
const same=(a,b)=>core.filter(k=>JSON.stringify(a[k])!==JSON.stringify(b[k]))
const list=['d91','day','night','rain','storm']
const tones={A:['native'],B:['low'],C:['low','medium','high','touch']}
function size([w,h,levels,fmt]){
 const px=({32856:4,35907:4,33321:1,34836:16,34842:8,33327:4,33190:4,35056:4,33189:2})[fmt]
 if(!px)throw Error('Unknown internal format '+fmt)
 let total=0
 for(let n=0;n<Math.trunc(levels);n++)total+=Math.max(1,w>>n)*Math.max(1,h>>n)*px
 return total
}
for(const [letter,presets] of Object.entries(tones)){
 const base=tmp+letter+'/',build=read(base+'build.json'),dist=letter==='C'?'dist/':base+'dist/'
 builds[letter]=build
 build.sizes={}
 for(const [f,digest] of Object.entries(build.files)){
   assert.equal(sha(dist+f),digest)
   const data=readFileSync(dist+f)
   build.sizes[f]=[data.length,gzipSync(data).length]
 }
 for(const p of presets)for(let i=1;i<=6;i++)for(const mode of (letter==='A'||p==='touch'?['d91']:list)){
   const name='V'+i+'-'+p+'-'+mode,k=letter+'-'+name,source=base+name
   if(!existsSync(source+'.json')&&process.argv.includes('--partial'))continue
   const r=read(source+'.json')
   assert.equal(r.clean,sha(source+'.png'))
   if(mode==='d91')assert.equal(r.hud,sha(source+'-hud.png'))
   assert.ok(r.m<=.05&&r.deg<=.5&&!r.errors.length&&r.steady)
   assert.deepEqual(r.viewport,p==='touch'?[844,390,1]:[1366,768,1])
   // Alias identical source captures only. Keep the C filename for identical B/C pairs.
   const alias=letter==='B'&&existsSync(tmp+'C/'+name+'.json')&&r.clean===read(tmp+'C/'+name+'.json').clean?'C-'+name:k
   const key=review[r.clean]??=alias
   const file=output+key+'.webp'
   if(!existsSync(file)||statSync(source+'.png').mtimeMs>statSync(file).mtimeMs)
     execFileSync('magick',[source+'.png','-strip','-quality','83',file])
   r.webp=sha(file)
   r.file=key
   if(mode==='d91'){
     for(const state of ['clean','hud']){
       const suffix=letter==='C'?'after':'before'
       const path=png[r[state]]??='originals/'+k+'-'+state+'-'+suffix+'.png'
       if(!existsSync(folder+path))copyFileSync(source+(state==='hud'?'-hud':'')+'.png',folder+path)
       assert.equal(sha(folder+path),r[state])
       r[state+'Path']=path
     }
   }
   const total=field=>r.passes.reduce((s,t)=>s+t[field],0)
   gallery[k]={file:key,minute:r.sky.localMinute,tick:r.tick,calls:total('calls'),triangles:total('triangles'),mb:Number((r.bufferBytes/1048576).toFixed(5))}
   rows[k]={...r,textureBytes:r.tex.reduce((s,t)=>s+size(t),0),...gallery[k]}
   if(letter==='C'&&p==='low'){
     assert.deepEqual(same(r,rows['B-'+name]),[],k)
     if(mode==='d91'&&rows['A-V'+i+'-native-d91'])console.log('A/C',k,same(r,rows['A-V'+i+'-native-d91']))
   }
 }
}
console.log(Object.keys(rows).length,'images checked')
if(!process.argv.includes('--partial')){
 assert.equal(Object.keys(rows).length,132)
 write('builds.json',builds)
 writeFileSync(folder+'measurements.json',JSON.stringify(rows)+'\n')
 writeFileSync(folder+'gallery.js','/* global window */\nwindow.gallery='+JSON.stringify(gallery)+'\n')
}
