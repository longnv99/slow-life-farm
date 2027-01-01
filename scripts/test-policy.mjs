// A case filter is an additional precision step after selecting candidate specs.
// Only known journeys can be excluded. New titles, changed specs, fixture consumers,
// explicit domain changes and unbounded shared edits keep their full coverage.
const journeys = [
  ['farm', 'touch lettuce from bare ground', /^(farm\/(farm|config|expansion)|core\/loop|persistence\/|config\.)/],
  ['farm', 'garden overview with all twelve beds', /^(farm\/|render\/(garden|plants|terrain|batch|nature)|core\/camera)/],
  ['farm', 'stage ', /^(farm\/|render\/(garden|plants)|ui\/Garden)/],
  ['depth', 'walk the four stages', /^(farm\/|render\/(garden|plants)|ui\/Garden)/],
  ['depth', 'duck eggs and yard at capacity', /^(animals\/|render\/(careRig|livestock|response|chickens)|inventory\/|farm\/expansion)/],
  ['depth', 'full meadow with three herds', /^(animals\/|render\/(terrain|batch|livestock|response|chickens)|world\/(navigation|layout)|core\/camera)/],
  ['depth', 'PB-05A feed', /^(animals\/|render\/(careRig|livestock|response|chickens)|audio\/)/],
  ['animals', 'chicken care, feed', /^(animals\/|render\/(careRig|livestock|response|chickens)|audio\/|inventory\/)/],
  ['animals', 'garden migration, joystick', /^(animals\/|world\/(fixtures|navigation|layout)|render\/(fixtures|chickens)|core\/preview)/],
  ['fishing', 'G05 complete fishing cycle', /^(fishing\/|render\/(fishingRig|landingRig|rodModel|tackle|water\.|Deck)|ui\/Fishing|core\/camera|audio\/)/],
  ['fishing', 'G02 locked movement', /^(fishing\/|world\/(layout|navigation)|render\/(fishingRig|landingRig|rodModel|tackle|water\.|Deck)|ui\/Fishing|core\/(camera|preview))/],
]

// Edits to timing, persistence or shared orchestration outside a known view or
// interaction contract retain the complete module set. Inspect both sides.
const contracts = {
  'render/Lake.tsx': /^(?:import |const (?:cabin|id) |useEffect\(\(\) => \(\) => dispose\(cabin|interaction\.(interrupt|collecting)|if \(line.locked|if \(session.fixtures.rest|pose.current = move\(|pose.current,|frame,|seconds,|1,|!session.farm.unlocks.greenhouse|\? (?:glassDoor|undefined)|: session.farm.herd.open|: session.gate|\)|cabin.update|session.fixtures.view|rig.update|<primitive object=\{cabin|if \(beds.sync|beds.animate|input.canSweep|\(interaction.slot)/,
  'ui/App.tsx': /^(?:placing:|last\.placing |[{]hud.placing |<button className="stop-tool"|\)})/,
  'farm/session.ts': /^(?:import |before\?: Plot|intent\?: Intent|id, action, crop: previous\.cropId|(?:private )?readonly (?:gates|fixtures)|get (?:gate|obstacles)\(|return this\.(?:gates|fixtures)|this\.fixtures\.|out\.push\(this.gate|if \(!this.farm.unlocks.greenhouse|for \(const b of this.obstacles|for \(const agent of this.agents\) herd = agent.step|if \(id === 'gate'|this.contacts.cancel|return '|})/,
}

export function caseExclusions({ files, patches, task, scope, helpers }, browser, affected) {
  const source = files.filter(f => f.startsWith('src/')).map(f => f.slice(4))
  if (!patches || !source.length || helpers.length || ['phase','milestone'].includes(task) ||
      scope.some(s => ['clock','save','shell','fishing'].includes(s)) ||
      source.some(f => /^(config\.|main\.|persistence\/|core\/loop|inventory\/|farm\/(farm|expansion|config)|fishing\/|ui\/(Saves|Inventory|style))/.test(f))) return []
  for (const f of source) {
    const lines = patches['src/' + f]
    if (!lines?.length || (contracts[f] && !lines.every(line => contracts[f].test(line)))) return []
    if (lines.some(line => !line.startsWith('import ') &&
      /\b(farmClock|tickRate|savingCatch|writeSave|persist|activeSeconds|advance|growthMinutes|requestAnimationFrame)\b|pendingCatch\s*=[^=]/.test(line))) return []
  }
  const excluded = []
  for (const [spec, title, trigger] of journeys) {
    const path = 'tests/browser/' + spec + '.spec.ts'
    if (!browser.has(path) || files.includes(path) || source.some(f => trigger.test(f))) continue
    if (spec === 'animals' && (affected.has('animals') || excluded.some(([s]) => s === spec))) continue
    if (spec === 'depth' && scope.includes('animals')) continue
    if (spec === 'farm' && scope.includes('clock')) continue
    excluded.push([spec, title])
  }
  return excluded
}

export function category(file) {
  if (/^public\/|^src\/.*\/config\.ts$/.test(file)) return 'data'
  if (/^src\/render\/.*(Rig|Motion|hands|Basket|response)\./.test(file)) return 'animation'
  if (/^src\/render\/|^index.html$/.test(file)) return 'visual'
  if (/^src\/(ui|audio)\//.test(file)) return 'presentation'
  if (/^src\/config\./.test(file)) return 'configuration'
  if (file.startsWith('src/')) return 'logic'
  return 'non-runtime'
}

const targets = { T0: '<15s', T1: '<2m', Fast: '3–7m', Standard: '7–15m', Extended: '15–30m', T3: 'full' }
export function functional(tier, affected, task, browser) {
  const domains = [...affected].filter(name => name !== 'infra')
  const wide = domains.length >= 3 || domains.some(name => ['session','shell','clock','save'].includes(name))
  const local = domains.length === 1 && browser.size <= 5 && !['phase','milestone'].includes(task)
  const band = tier !== 'T2' ? tier : wide ? 'Extended' : local ? 'Fast' : 'Standard'
  return { functional: tier === 'T2' ? 'T2 ' + band : tier, target: targets[band] }
}

export const routes = ['porch','garden','full-garden','dock','meadow','interior','cabin','inventory']
export function performancePlan({ files, scope = [], task = 'auto', perf = 'P0', route, patches = {} }) {
  if (!/^P[0-3]$/.test(perf) || (route && !routes.includes(route))) throw Error('Invalid --perf or --route')
  let level = Number(perf[1])
  const reasons = level ? ['requested floor ' + perf] : []
  if (['release','render-architecture','phase11'].includes(task)) {
    level = 3
    reasons.push({ release: 'release', phase11: 'Phase 11 performance acceptance',
      'render-architecture': 'major rendering architecture' }[task])
  }
  const runtime = files.filter(f => category(f) !== 'non-runtime')
  const kinds = [...new Set(runtime.map(category))]
  const major = runtime.filter(f => /^(src\/(core\/(camera|loop)|animals\/ai|render\/(batch|parts|sky|water|terrain|handModel|handMotion|lighting|shader))\.|.*\.(glsl|frag|vert|glb|gltf)$)/i.test(f) ||
    (patches[f] ?? []).some(l => /\b(ShaderMaterial|useFrame|shadowMap|WebGLRenderer|requestAnimationFrame|DirectionalLight)\b/.test(l)))
  const local = runtime.filter(f => /^(src\/(render|assets|ui|audio|input|world)\/|src\/(core\/preview|animals\/gesture|config)\.|public\/|index\.html)/.test(f))
  if (major.length || scope.includes('camera') || scope.includes('clock')) {
    level = Math.max(2, level)
    reasons.push('rendering, camera, AI or loop: ' + (major.join(', ') || scope.join(', ')))
  } else if (local.length || scope.some(s => ['hands','scene','input','movement','world','ui','audio','shell','cabin','aquarium'].includes(s))) {
    level = Math.max(1, level)
    reasons.push('local view, interaction or animation')
  } else if (task === 'unknown' || files.some(f => /^(src\/(?!farm\/|animals\/|inventory\/|persistence\/|fishing\/)|vite.config|package-lock)/.test(f))) {
    level = Math.max(2, level)
    reasons.push('runtime cost uncertain')
  }
  const hints = runtime.join(' ') + ' ' + scope.join(' ')
  const area = route ?? (/fixtures|cabin|comfort\.ts|Bookshelf\.|photoLineWall\.|aquarium|aquatics\//i.test(hints) ? 'cabin'
    : /animals\/|careRig|livestock|chickens|meadow/.test(hints) ? 'meadow'
    : /garden|hoeRig|wateringRig|harvestBasket|plants|farm\/farm|ui\/Garden/.test(hints) ? 'garden'
    : /fishing|landingRig|rodModel|tackle|water\.ts|Deck|shore/.test(hints) ? 'dock'
    : /[Ii]nventory|Saves/.test(hints) ? 'inventory' : 'porch')
  return { tier: 'P' + level, kinds, reasons: reasons.length ? reasons : ['no render or loop impact'],
    route: level === 3 ? 'all + stress, memory, endurance, devices' : level ? area : null,
    runs: [0,1,3,null][level], seconds: [0,30,60,null][level], target: ['skip','1–3m','5–12m per route','full'][level] }
}
