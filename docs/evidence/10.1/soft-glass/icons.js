'use strict'
// Intrinsic glyph bounds on the three 1254 px transparent sheets.
const sheets={
  tools: {"home":[39,36,278,268],"sprout":[381,62,193,244],"gear":[664,59,240,233],"book":[953,66,257,238],"bag":[58,345,245,256],"coin":[364,366,214,222],"sun":[650,355,248,236],"chest":[969,367,240,219],"hand":[47,650,245,255],"hoe":[341,646,241,255],"seed":[647,644,224,258],"water":[932,641,287,250],"basket":[42,945,251,263],"rod":[328,941,257,269],"inspect":[641,949,253,263],"fertilizer":[949,941,260,261]},
  produce: {"strawberry":[81,54,201,250],"cabbage":[345,59,253,241],"tomato":[666,56,228,243],"carrot":[973,45,238,261],"sunflower":[52,353,258,256],"egg":[381,372,186,235],"milk":[702,349,154,262],"lettuce":[945,351,277,257],"potato":[43,680,252,215],"pumpkin":[341,659,253,242],"hen":[665,645,228,262],"fish":[940,700,305,152],"graphics":[38,969,260,223],"sound":[364,938,234,282],"controls":[635,991,280,192],"feather":[973,960,238,240]},
  details: {"flowers":[69,104,522,473],"berries":[658,62,560,532],"leaves":[54,795,521,320],"flower":[644,747,555,404]},
}
const art = {}
for (const [sheet,entries] of Object.entries(sheets)) {
  for (const [key,[x,y,w,h]] of Object.entries(entries)){
    const pc=n=>+(100*n).toFixed(4)+'%'
    art[key]=`<i class="art ${key}" aria-hidden="true"><i class="${sheet}" style="width:${pc(w/Math.max(w,h))};height:${pc(h/Math.max(w,h))};background-size:${pc(1254/w)} auto;background-position:${pc(x/(1254-w))} ${pc(y/(1254-h))}"></i></i>`
  }
}
const marks={
 close:'M6 6l12 12M6 18 18 6',back:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',down:'M5 9l7 7 7-7',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',pause:'M7 4v16M17 4v16',play:'M5 3v18l15-9Z',
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',rain:'M6 14a4 4 0 0 1 0-8 6 6 0 0 1 11 2 3 3 0 1 1 1 6ZM7 18l-1 3m6-3-1 3m6-3-1 3',
 warn:'M12 2 1 22H23ZM12 9v5m0 4v.1',check:'M3 13l6 6L21 5',eye:'M2 12Q12-3 22 12Q12 27 2 12ZM15 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0'
}
const icon=id=>art[id]||`<svg class="mark ${id}" viewBox="0 0 24 24" aria-hidden="true"><path d="${marks[id]}"/></svg>`
function crest(){
 const trees=[[-98,1],[-73,1.35],[-51,.82],[54,.9],[73,1.24],[93,.91]]
 return `<svg class="crest" viewBox="-125 0 250 104" aria-hidden="true" fill="currentColor">
 <g stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none">
 ${Array.from({length:7},(_,i)=>`<path transform="rotate(${(i-3)*24} 0 51)" d="M0 4v15"/>`).join('')}
 <path d="M-63 50l22-11 25 13 14-5 12 5 28-13 30 15m-99 6L-2 47l25 12m-5-4 19-16-5 11 6-2-9 9M-42 40l9 11-1-6"/>
 </g><path d="M-22 49a22 22 0 0 1 44 0l-10 3-14-7-14 5Z"/>
 ${trees.map(([x,k])=>`<g transform="translate(${x} 78) scale(${k})"><path d="M0-48Q-1-39-6-38l5-1q-2 5-8 6l7 1q-3 4-10 5l10 1q-2 5-11 6l11 1q-2 5-14 7 6 2 15-1V0h2v-13q9 3 15 1-12-2-14-7l11-1q-9-1-11-6l10-1q-7-1-10-5l7-1q-6-1-8-6l5 1q-5-1-6-10Z"/></g>`).join('')}
 <path d="M-123 76q44-4 78 0l-40 2ZM47 76q32-3 76 0l-42 2Zm-98-9q53-2 102 0-48 3-102 0m10 6q35-2 84 0-42 3-84 0m7 7q32-2 68 0-34 3-68 0m11 6q17-2 45 0-20 3-45 0m9 6q15-2 29 0-13 3-29 0m9 6h11q-5 3-11 0"/></svg>`
}
function logo(){
 return `<div class="logo">${crest()}<div>Slow Life${icon('leaves')}</div><strong>Lakeside Farm Retreat</strong></div>`
}
