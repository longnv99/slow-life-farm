import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
function lum(hex){
  const rgb=hex.match(/[\da-f]{2}/gi)
  return rgb.reduce((sum,c,i)=>{
    const n=parseInt(c,16)/255
    return sum+[.2126,.7152,.0722][i]*(n<=.04045?n/12.92:((n+.055)/1.055)**2.4)
  },0)
}
const contrast={}
for(const theme of 'abc'){
  const css=readFileSync('concept-'+theme+'/theme.css','utf8')
  const vars=Object.fromEntries([...css.matchAll(/--([\w-]+):([^;\n}]+)/g)].map(m=>m.slice(1)))
  function resolve(id){
    if(id.startsWith('#'))return id
    const v=vars[id]
    if(v==='white')return '#ffffff'
    return v.startsWith('var')?resolve(v.slice(6,-1)):v
  }
  const pairs=contrast[theme]={}
  for(const type of ['text','control']){
    const list=type==='text'?[
      'ink paper','ink surface','ink tint','ink hover-bg','on main','onbad bad','muted off','muted paper','muted tint',
      'hud-ink hud','hud-line hud','accent paper'
    ]:['line surface','line tint','line paper','main paper','main tint','hud-line hud','#ffffff #102921']
    if(theme==='c'&&type==='text')list.push('ink c1','main c1','ink #233b34','main #233b34')
    if(theme==='b'&&type==='text')list.push('main paper','main tint')
    for(const pair of list){
      const colors=pair.split(' ').map(resolve)
      const [a,b]=colors.map(lum).sort((x,y)=>y-x)
      const ratio=(a+.05)/(b+.05)
      pairs[type+' '+pair]={colors,ratio:+ratio.toFixed(3)}
      assert(ratio>=(type==='text'?4.5:3),theme+pair+ratio)
    }
    console.log(theme,type,Math.min(...Object.entries(pairs).filter(([k])=>k.startsWith(type)).map(([,v])=>v.ratio)))
  }
}
writeFileSync('measurements/contrast.json',JSON.stringify(contrast,null,2)+'\n')
