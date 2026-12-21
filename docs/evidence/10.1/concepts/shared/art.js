// Slow Life · original vector artwork. The same item illustrations identify each sample.
function vector(view, body, cls='art'){
  return `<svg class="${cls}" aria-hidden="true" viewBox="0 0 ${view}" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
}
function vista(theme){
  const pine=(x,y,h,c)=>`<g transform="translate(${x} ${y}) scale(${h/60})" fill="${c}" stroke="none"><path d="M-1 0V-8L-18 -8L-8 -18H-15L-6 -30H-12L-5 -41H-8L0 -60L8 -41H5L12 -30H6L15 -18H8L18 -8H1V0Z"/></g>`
  const trees=[[45,87,26],[58,86,49],[76,85,75],[92,84,49],[108,83,30],[226,82,32],[239,83,53],[258,85,38],[273,87,23]]
  const lake='<path d="M25 87Q62 83 105 87T204 86T295 87M60 92L116 94M182 94L252 91M111 99L166 100M142 106L202 103M150 110H176"/>'
  if(theme==='c')return vector('320 120',`<path d="M8 62H98L160 2L222 62H312M97 62L160 118L223 62M116 71L150 35L173 56L182 46L205 70M133 77H187M147 84H173M157 91H163M145 60L160 45M166 63L181 48M122 38H64M198 38H256"/><circle cx="177" cy="29" r="7"/><path fill="currentColor" d="M37 62L44 58L51 62L44 66ZM269 62L276 58L283 62L276 66Z"/>`,'vista')
  const b=theme==='b'
  return vector('320 120',`<circle cx="163" cy="45" r="26" stroke="none" fill="${b?'#d99063':'#e5ae60'}"/>
    <path fill="${b?'#c2bd8b':'#a9bda5'}" stroke="none" d="M40 86L115 35L155 65L193 41L282 87Z"/>
    <path fill="${b?'#858c56':'#6a9079'}" stroke="none" d="M43 85Q78 53 125 76L154 63Q187 33 224 63L280 87Z"/>
    ${trees.map(t=>pine(...t,b?'#495e41':'#28483d')).join('')}
    ${b?'<g stroke="#573b2b" stroke-width="2"><path fill="#d4a06b" d="M123 85V65L145 47L168 65V85ZM168 65H209V85H168"/><path fill="#944c35" d="M145 47H193L215 66H165ZM117 68L145 43L170 67H164L145 51L125 68Z"/><path fill="#f9dda5" d="M138 86V69H152V86M176 71H199V80H176ZM187 71V80"/><path d="M130 70H135M127 77H135M155 70H162M155 77H163M194 46V38H185V46M189 32Q182 28 191 22T190 11"/></g>':''}
    ${lake}<path d="M98 23Q103 22 107 27Q110 21 116 21M123 14Q128 13 130 17Q132 12 136 12" stroke-width="1.7"/>`,'vista')
}
function botanical(){
  return vector('140 120',`<path d="M5 115Q80 86 111 7M22 107L65 40M51 88Q82 87 124 51" stroke-width="2"/>
  ${[[28,95,-30],[56,78,52],[43,72,-22],[64,68,10],[79,54,-21],[94,35,40],[93,71,67],[75,84,85],[44,98,80]].map(([x,y,a],i)=>`<g transform="translate(${x} ${y}) rotate(${a})"><path fill="${i%2?'#89a06c':'#537653'}" d="M0 0Q-17 -15 0 -34Q12 -12 0 0Z"/><path stroke="#ebdcad" d="M0 -25V-2"/></g>`).join('')}
  ${[[44,40],[60,31],[66,48],[118,35],[120,18],[104,19]].map(([x,y],i)=>`<g transform="translate(${x} ${y}) rotate(${i*23})" stroke="#725b57" fill="${i%2?'#c4afcc':'#aca3c4'}"><path d="M0 -5C13 -24 22 -2 7 0C22 10 2 22 0 6C-8 22 -23 3 -7 0C-23 -6 -4 -22 0 -5Z"/><circle r="3" fill="#f3d984"/></g>`).join('')}`,'branch')
}
const drawings={
  strawberry:'<path fill="#df5140" d="M12 26Q11 10 32 16Q52 10 53 26Q53 43 33 56Q16 49 12 26Z"/><path fill="#609047" d="M32 15L21 6L23 14L9 16L23 20L19 28L32 22L39 27L39 20L54 17L39 14L45 6Z"/><path stroke="#ffdc99" d="M20 31L21 33M30 29V31M39 34V36M46 26V28M27 40V42M34 46V48"/>',
  carrot:'<path d="M38 22Q31 3 40 6L43 15Q55 1 55 11L49 18Q66 13 55 24L41 27Z" fill="#649444"/><path fill="#f3933e" d="M7 57Q10 45 26 22C35 9 56 27 43 37Q26 51 7 57Z"/><path d="M23 28L30 34M16 39L21 43M32 43L29 40"/>',
  lettuce:'<path fill="#88aa54" d="M30 55Q9 54 7 39Q-3 23 14 22Q11 8 24 11Q34 -1 42 13Q58 10 55 26Q66 35 50 45Q46 55 30 55Z"/><path fill="#b6cc64" d="M32 55Q9 35 20 26L27 29Q30 13 39 23Q50 23 44 36Q44 48 32 55Z"/><path d="M32 52L34 32M14 34L24 43M44 44L52 33"/>',
  tomato:'<path fill="#df5e39" d="M6 33C7 14 22 13 32 17C50 10 59 22 58 36C57 60 7 64 6 33Z"/><path fill="#64873d" d="M30 17L28 6L34 5L33 17L51 15L40 21L48 28L33 24L22 30L24 23L14 18Z"/><path stroke="#ffd99c" d="M15 28L13 34"/>',
  egg:'<path fill="#e9bc87" d="M12 37C12 22 26 5 32 6C46 8 54 28 52 40C47 64 11 61 12 37Z"/><path stroke="#fff6df" stroke-width="5" d="M21 33Q22 24 29 18"/>',
  seed:'<path fill="#e7bd7d" d="M14 6H50V57H14Z"/><path fill="#fff3ce" d="M14 13H50V48H14Z"/><path fill="#759950" d="M31 40Q14 20 43 19Q45 34 31 40Z"/><path d="M26 44L37 27"/>',
  carrotSeed:'<path fill="#f7db9a" d="M14 6H50V57H14Z"/><path fill="#fdeccb" d="M14 13H50V48H14Z"/><path fill="#78a345" d="M33 26L32 16L38 21L45 19L39 28Z"/><path fill="#df802f" d="M21 44L31 24Q39 21 40 30Z"/>',
  fertilizer:'<path fill="#966742" d="M23 19L15 8L31 12L48 9L40 19Q69 55 37 55H23Q-1 54 23 19Z"/><path fill="#f9d294" d="M21 17H42V22H21ZM19 30H45V47H19Z"/><path fill="#5f8548" d="M28 42Q23 33 38 32Q38 44 28 42Z"/>',
  hen:'<path fill="#e3a554" d="M12 26Q10 10 24 12Q34 12 35 31Q49 34 56 21Q62 52 32 53Q11 51 12 26Z"/><path fill="#b44633" d="M18 12Q14 3 23 8Q33 1 29 14Z"/><path fill="#fff2ce" d="M14 24L3 28L14 31ZM26 32Q33 26 47 38Q32 52 26 32Z"/><circle cx="20" cy="22" r="2"/>',
  salad:'<path fill="#8daf5b" d="M10 31Q6 14 21 19Q29 4 35 15Q53 7 54 30Z"/><circle cx="24" cy="25" r="8" fill="#e46a48"/><path fill="#e1b87a" d="M4 29H60Q55 52 32 52Q9 52 4 29Z"/><path d="M10 37H54M20 53H44"/>'
}
function itemArt(id){
  if(id==='fish')return vector('300 140',`<g stroke="#49382c" stroke-width="2.2">
  <path fill="#779584" d="M103 45L136 15Q160 22 166 45M108 95L123 125L140 99M177 94L194 115L193 91M233 65Q290 14 285 36L275 70L286 109Q287 118 231 81Z"/>
  <path fill="#739984" d="M10 69Q78 2 202 54Q239 68 260 62L260 83Q225 78 202 89Q80 132 10 79Z"/>
  <path fill="#f3d9ad" stroke="none" d="M14 78Q141 72 209 80Q130 116 64 97Q39 91 14 78"/>
  <path stroke="#d68c73" stroke-width="9" d="M68 71Q153 59 245 74"/>
  <path d="M16 75L43 73M60 43Q84 74 55 94M82 82L125 89L105 74M253 68L275 47M253 77L273 92M258 73L272 72"/>
  <circle fill="#f7deae" cx="41" cy="62" r="8"/><circle fill="#283630" cx="40" cy="62" r="4"/>
  ${Array.from({length:42},(_,i)=>`<circle fill="#334742" stroke="none" cx="${75+(i*29%119)}" cy="${43+i*37%21+(i*29%119)/13}" r="${1+i%3*.45}"/>`).join('')}</g>`)
  return vector('64 64','<g stroke="#49382c" stroke-width="2.2">'+(drawings[id]||drawings.seed)+'</g>')
}
