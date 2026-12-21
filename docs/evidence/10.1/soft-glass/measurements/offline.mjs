// Usage from soft-glass/: node measurements/offline.mjs /path/to/review.html
import {readFileSync,writeFileSync} from 'node:fs'
const read=f=>readFileSync(f,'utf8')
const css=read('glass.css').replace(/url\((assets\/[^)]+)\)/g,(_,f)=>{
 const mime=f.endsWith('webp')?'image/webp':'font/woff2'
 return 'url(data:'+mime+';base64,'+readFileSync(f).toString('base64')+')'
})
// Distribute the OFL texts with each offline copy.
const notices=['Be-Vietnam-Pro','Lobster-Two'].map(n=>read('assets/fonts/'+n+'.txt')).join('\n')
const html=read('review.html')
 .replace('<link rel="stylesheet" href="glass.css">',()=>'<style>'+css+'</style>')
 .replace(/<script src="([\w.]+)"><\/script>/g,(_,f)=>'<script>\n'+read(f)+'\n</script>')
 .replace('../concepts/review.html','Slow-Life-10.1.html')
 .replace('</body>',()=>'<template id="licenses">'+notices.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</template></body>')
writeFileSync(process.argv[2],html)
console.log(Buffer.byteLength(html),'bytes')
