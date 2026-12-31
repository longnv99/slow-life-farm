import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {Buffer} from 'node:buffer'
import {markings} from './studio/markings.mjs'
import {lagoon} from './studio/lagoon.mjs'
import {ornamental} from './studio/ornamental.mjs'
import {stream} from './studio/stream.mjs'
import {river} from './studio/river.mjs'

// Tile order is independent of spawn data and localised names.
export const forms = [...readFileSync('src/render/aquatics/tiles.ts','utf8').matchAll(/'(\d\d\.\d+)'/g)].map(m=>m[1])
function painter(id) {
  const species = Number(id.slice(0,2))
  if (species === 7 || id === '10.5' || id === '17.8') return markings
  if (species <= 6 || species === 14 || species === 15) return stream
  if ([9,10,17,18,24].includes(species)) return ornamental
  if ([11,12,13,16,19,20].includes(species)) return lagoon
  return river
}

const w=188,h=112,cols=10,rows=9
export const data=Buffer.alloc(w*h*cols*rows*3)
const clamp = x => Math.max(0,Math.min(1,x))
if (new Set(forms).size !== cols*rows) throw Error('Unexpected fish atlas size')
for (const [i,id] of forms.entries()) {
  const paint = painter(id)
  for (let y=0;y<h;y++) for (let x=0;x<w;x++) {
    // Each tile reserves a separate strip for the fin membranes. Extend edge
    // colours into the gutter to avoid bleeding on the smaller mip levels.
    const fin=y>=76
    const u=clamp((x-5)/178), v=clamp(fin?(y-81)/26:(y-5)/66)
    const c=paint(id,u,v,fin)
    if (c.length!==3 || !c.every(Number.isFinite)) throw Error('Invalid pigment '+id)
    const off=((y+Math.floor(i/cols)*h)*w*cols+i%cols*w+x)*3
    for (let j=0;j<3;j++) data[off+j]=Math.round(clamp(c[j]/255)*255)
  }
}
execFileSync('convert',['-size',w*cols+'x'+h*rows,'-depth','8','rgb:-','-quality','87','src/render/aquatics/scales.webp'],{input:data})
