/* global console,process */
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,copyFileSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const tmp='test-results/va099/',dir='docs/evidence/09.9/clips/'
mkdirSync(dir,{recursive:true})
const selected=process.argv.slice(2)
const hash=path=>createHash('sha256').update(readFileSync(path)).digest('hex')
const encode=(...args)=>execFileSync('ffmpeg',['-nostdin','-hide_banner','-loglevel','error','-threads','1','-filter_threads','1','-y',...args])
const clips=['J01','J02','J03','J04','J05','J06','J07','J08','J09','J10','live']
const poster=['H17 158','A06 meal','C02 charge','H05 sit','H08 fire','P07','dock to cabin','meadow','night float','H10 mix']
const report=[]
for(const [i,name] of clips.entries()){
 if(selected.length&&!selected.includes(name))continue
 const live=name==='live',out=dir+name
 const src=tmp+(live?'live':'C/'+name)
 const {frames,events,errors}=JSON.parse(readFileSync(src+'.json','utf8'))
 let image
 if(!live){
   assert.equal(errors.length,0)
   assert.ok(name==='J06'?events.at(-1).label==='tap skip':events.at(-1).label==='end')
   for(const [n,row] of frames.entries())assert.equal(row.sha,hash(src+'/'+n+'.png'))
   const index=frames.findIndex(r=>r.label===poster[i])
   assert.ok(index>=0,name+' poster')
   image=src+'/'+index+'.png'
 }else{
   image=tmp+'live-poster.png'
   encode('-sseof','-1','-i',src+'.webm','-frames:v','1',image)
 }
 const input=live?['-i',src+'.webm']:['-framerate','2','-i',src+'/%d.png','-frames:v',String(frames.length)]
 encode(...input,'-an','-c:v','libx264','-threads','2','-preset','fast','-crf','19','-pix_fmt','yuv420p','-movflags','+faststart',out+'.mp4')
 encode('-i',out+'.mp4','-xerror','-f','null','-')
 execFileSync('magick',[image,'-strip','-quality','80',out+'.webp'])
 copyFileSync(src+'.json',out+'.json')
 const data=JSON.parse(execFileSync('ffprobe',['-v','error','-of','json','-show_entries','stream=codec_name,nb_frames,width,height,duration',out+'.mp4']))
 const stream=data.streams[0]
 if(!live)assert.equal(Number(stream.nb_frames),frames.length)
 const row={name,...stream,bytes:statSync(out+'.mp4').size,sha256:hash(out+'.mp4')}
 console.log(row)
 report.push(row)
}
if(!selected.length)writeFileSync(dir+'index.json',JSON.stringify(report,null,2)+'\n')
