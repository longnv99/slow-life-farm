// Produce a portable single HTML file outside the git tree. One copy per font and photo.
import {readFileSync,writeFileSync,readdirSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
const data=(path,mime)=>'data:'+mime+';base64,'+readFileSync(path).toString('base64')
const fonts={},photos={},templates={}
for(const file of readdirSync('shared/fonts').filter(f=>f.endsWith('woff2')))fonts[file]=data('shared/fonts/'+file,'font/woff2')
for(const f of ['path','night','wet'])photos['../../../09.8B/refinement/'+f+'.webp']=data('../../09.8B/refinement/'+f+'.webp','image/webp')
for(const f of readdirSync('shared').filter(f=>f.endsWith('.webp')))photos['../shared/'+f]=data('shared/'+f,'image/webp')
for(const key of 'ABC'){
  const dir='concept-'+key.toLowerCase()
  templates[key]=[read(dir+'/index.html'),read(dir+'/theme.css')]
}
const resources={fonts,photos,templates,base:read('shared/base.css'),code:read('shared/art.js')+'\n'+read('shared/game.js')}
function boot({fonts,photos,templates,base,code}){
  const sheet=css=>css.replace(/(?:\.\.\/shared\/)?fonts\/([\w.-]+\.woff2)/g,(_,id)=>fonts[id])
  document.querySelector('style').textContent=sheet(document.querySelector('style').textContent)
  for(const [k,value] of Object.entries(photos)){
    const bytes=Uint8Array.from(atob(value.split(',')[1]),x=>x.charCodeAt(0))
    photos[k]=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}))
  }
  window.offline=(key,query)=>{
    const [html,css]=templates[key]
    return html.replace(/<link[^>]*>/g,'').replace('<body>',()=>'<style>'+sheet(base+css)+'</style><body>')
      .replace(/<script src=[\s\S]*<\/script>/,()=>'<script>window.fixtureQuery='+JSON.stringify(query)+';window.photos='+JSON.stringify(photos)+';\n'+code+'<\/script>')
  }
}
const license=['nunito','fraunces','lora'].map(f=>read('shared/fonts/'+f+'-OFL.txt')).join('\n')
const script='('+boot.toString()+')('+JSON.stringify(resources).replaceAll('<','\\u003c')+')\n'+read('shared/review.js')
const html=read('review.html').replace(/<link rel="stylesheet"[^>]*>/,()=>'<style>'+read('shared/review.css')+'</style>')
  .replace(/<script src=.*<\/script>/,()=>'<script>'+script+'</script><template id="font-licenses">'+license+'</template>')
writeFileSync(process.argv[2]||'../../../../test-results/ui101/Slow-Life-10.1.html',html)
