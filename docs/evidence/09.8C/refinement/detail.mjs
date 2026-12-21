/* global process, console */
import {build} from 'vite'
import {resolve} from 'node:path'
for(const rev of process.argv.slice(2)){
const root=resolve(rev==='C'?'.':'test-results/'+rev)
const mark=name=>"performance.mark('"+name+"');"
await build({root,build:{outDir:resolve('test-results/'+rev+'-detail/dist')},plugins:[{
 name:'boot-marks',enforce:'pre',transform(code,id){
 if(!id.startsWith(root+'/src/'))return
 const before=(key,name)=>{if(!code.includes(key))throw Error(key);code=code.replace(key,mark(name)+key)}
 if(id.endsWith('/main.tsx')){
 before('const probe','main:ready')
 before('createRoot(document','React:init')
 code+=mark('React:scheduled')
 }else if(id.endsWith('/App.tsx')){
 before('const [input','App:render')
 code=code.replace('const [input',"useLayoutEffect(()=>{"+mark('App:commit')+"});const [input")
 }else if(id.endsWith('/session.ts')&&id.includes('/farm/')){
 before('this.status = this.repository.readOnly','session:read')
 }else if(id.endsWith('/Lake.tsx')){
 before('function build(profile','Lake:evaluated')
 before('const maps = createMaps','world:begin')
 before('const b = new Batch','geometry:begin')
 before('const foliage = breeze','batch:end')
 before('const water = useRef','world:end')
 before('const rig = useMemo','rig:begin')
 before('const splashTime','interior:end')
 before('for (const paint of pending','paint:begin')
 before('if (!warm) return','paint:end')
 before('const sceneRoot =','View:render')
 code=code.replace('const sceneRoot =',"useLayoutEffect(()=>{"+mark('View:commit')+"});const sceneRoot =")
 }else return
 console.log('marked',id)
 return code
 }
}]})
}
