import { caseExclusions, functional, performancePlan } from './test-policy.mjs'

// Browser journeys exercise the built game through the DOM. Imports alone miss
// dependencies such as a catch becoming inventory and surviving a reload.
// [minimum tier, direct unit suites, direct browser specs, dependent journeys]
export const modules = {
  environment: [2, 'environment weather animals farm-session expansion', 'environment weather', 'scene farm animals depth fishing inventory surroundings'],
  decor:     [2, 'decor fixtures migration cooking farm animals fishing', 'decor', 'fixtures inventory cooking fishing farm animals'],
  cooking:   [2, 'cooking migration inventory fixtures', 'cooking', 'fixtures inventory fishing'],
  cabin:     [2, 'fixtures cat-navigation', 'fixtures', 'lakeside memory-album memory-mobile memory-loading weather'],
  aquarium:  [2, 'swim fishing', 'fixtures', 'inventory scene'],
  living:    [2, 'moments lakesideNature birds butterflies graphics audio memories', 'scene', 'environment surroundings audio memory-album memory-mobile'],
  memories:  [2, 'memories album-profile', 'memory-album memory-mobile memory-quota memory-loading memory-retry memory-capacity', 'controls lakeside'],
  companion: [2, 'cat-navigation cat-bond cat-interaction cat-model', 'companion', 'lakeside'],
  animals:   [1, 'animals bonding expansion', 'animals', 'depth inventory fixtures'],
  farm:      [1, 'farm plants expansion gardening', 'farm gardening', 'depth animals inventory controls target contact'],
  fishing:   [1, 'fishing', 'fishing', 'inventory camera movement'],
  inventory: [2, 'inventory', 'inventory', 'farm animals depth fishing contact'],
  camera:    [2, 'camera', 'camera', 'scene movement controls fishing target fixtures'],
  movement:  [2, 'movement world', 'movement', 'scene camera controls fishing animals target fixtures'],
  input:     [2, 'input controls', 'controls', 'scene movement camera fishing animals target contact fixtures inventory farm'],
  world:     [2, 'world target contact fixtures surroundings', 'scene target contact fixtures surroundings', 'movement camera controls farm animals depth fishing'],
  settings:  [2, 'controls camera', 'controls', 'scene camera movement inventory target'],
  audio:     [1, 'controls audio', 'controls audio', 'loading scene fishing contact fixtures'],
  hands:     [2, 'hands', 'hands', 'scene camera movement farm fishing contact fixtures'],
  scene:     [2, 'graphics', 'scene', 'loading camera movement animals target contact fixtures'],
  ui:        [2, 'i18n', 'scene i18n', 'controls inventory farm fishing animals depth camera movement target contact fixtures'],
  loading:   [2, '', 'loading', 'scene animals inventory'],
  infra:     [2, '', 'loading', 'movement'],
  save:      [2, 'save farm-session inventory migration', 'inventory cloud', 'farm animals depth fishing contact controls'],
  clock:     [2, 'replay loop farm-session movement', 'movement', 'farm animals depth fishing controls camera contact'],
  session:   [2, 'replay farm-session contact', 'farm inventory', 'animals depth fishing contact target hands controls fixtures'],
  shell:     [2, 'input controls camera graphics', 'scene loading', 'controls camera inventory movement target contact hands farm fishing animals depth fixtures'],
  depth:     [2, 'expansion', 'depth', ''],
  gardenTool:[2, 'hands gardening contact', 'hands gardening contact target', ''],
  rod:       [2, 'hands fishing', 'hands fishing', ''],
  water:     [2, 'graphics surroundings hands fishing', 'scene surroundings fishing hands', ''],
  artwork:   [2, 'graphics surroundings', 'scene surroundings', ''],
  landscape: [2, 'world graphics', 'scene', ''],
  bagView:   [2, 'inventory', 'inventory', 'scene'],
  architecture: [3],
}

const rules = [
  [/^src\/(world\/moments\.ts$|render\/living\/)/, 'living'],
  [/^src\/(memories\/|ui\/memories\/|render\/(instant\w+\.ts|photoLine\w*\.ts|Camera\.glb)$)/, 'memories'],
  [/^src\/(companion\/|render\/(cat\/|companion\.ts$)|audio\/purr\.ts$|ui\/(Companion\.tsx|companion\.css)$)/, 'companion'],
  [/^vercel\.json$/, 'infra'],
  [/^src\/render\/adaptive\.ts$/, 'shell'],
  [/^(src\/(render|assets)\/|public\/).*\.(webp|jpe?g|png|avif|ktx2)$/i, 'artwork'],
  [/^src\/(core\/(environment|weather|meteo)\.ts|ui\/(Weather\.tsx|weather\.css))$/, 'environment'],
  [/^src\/(world\/decor\.ts|render\/decor\.ts|ui\/(Homestead\.tsx|homestead\.css))$/, 'decor'],
  [/^src\/(farm\/cooking\.ts|ui\/(Kitchen\.tsx|kitchen\.css)|render\/kitchen\.ts)$/, 'cooking'],
  [/^src\/render\/(gardenRig|wateringRig|hoeRig|harvestBasket)\.ts$/, 'gardenTool'],
  [/^src\/render\/(fishingRig|landingRig|rodModel)\.ts$/, 'rod'],
  [/^src\/render\/water\.ts$/, 'water'],
  [/^src\/render\/(nature|sky|shore)\.ts$/, 'landscape'],
  [/^src\/ui\/inventory\.css$/, 'bagView'],
  [/^tests\/performance\/(route|playwright.config|sample)\.ts$/, 'infra'],
  [/^src\/(config\.ts|main\.tsx|render\/Lake\.tsx|ui\/App\.tsx)$/, 'shell'],
  [/^src\/farm\/session\.ts$/, 'session'],
  [/^src\/farm\/homestead\.ts$/, 'save'],
  [/^(?:api\/cloud\.mjs|server\/cloud\.(?:mjs|d\.mts)|tests\/cloud-api\.test\.mjs|src\/ui\/(?:CloudPanel\.tsx|cloud\.css))$/, 'save'],
  [/^src\/persistence\/(save|world|cloud)\.ts$/, 'save'],
  [/^src\/core\/loop\.ts$/, 'clock'],
  [/^src\/persistence\/settings\.ts$/, 'settings'],
  [/^src\/core\/camera\.ts$/, 'camera'],
  [/^src\/(core\/preview\.ts|world\/(ground|navigation)\.ts)/, 'movement'],
  [/^src\/(input\/|ui\/Controls\.)/, 'input'],
  [/^src\/world\//, 'world'],
  [/^src\/(animals\/|render\/(animalBatch|animalCoat|animalMotion|chickens|livestock|response)\.)/, 'animals'],
  [/^src\/(farm\/|render\/(garden|plants)\.|ui\/Garden\.)/, 'farm'],
  [/^src\/(fishing\/|render\/tackle\.|ui\/Fishing\.)/, 'fishing'],
  [/^src\/(inventory\/|ui\/(Inventory|inventory|stock|Saves)\.)/, 'inventory'],
  [/^src\/audio\//, 'audio'],
  [/^src\/ui\//, 'ui'],
  [/^src\/render\/(hands|handModel|handMotion|handContact|harvestBasket|gardenRig|careRig|wateringRig|hoeRig|fishingRig|implements|loft)\.ts$/, 'hands'],
  [/^(src\/render\/|public\/|index\.html$)/, 'scene'],
  [/^tests\/(camera|turns)\.mjs$/, 'camera'],
  [/^tests\/movement\.mjs$/, 'movement'],
  [/^tests\/(hands|garden-actions|hand-cost)\.mjs$/, 'hands'],
  [/^tests\/controls\.mjs$/, 'input'],
  [/^tests\/(loading(-profile)?|capture)\.mjs$/, 'loading'],
  [/^(package\.json|playwright\.config\.ts|eslint\.config\.js|scripts\/test-(changes|strategy|strategy\.test|impact|runtime|reporter|policy|performance|history|lifecycle|hybrid|environment|probe|handoff|browser|simulation|hybrid\.test)\.mjs)$/, 'infra'],
]

const tasks = { auto: 0, fix: 1, 'sub-phase': 2, phase: 2, milestone: 2, release: 3, architecture: 3, unknown: 3, 'render-architecture': 3, phase11: 2 }
const words = value => value.split(' ').filter(Boolean)
const sorted = set => [...set].sort()

// Keep cross-domain checks small unless the entire spec is already in scope.
const probes = [
  ['fishing', 'FISH-05'],
  ['farm', 'ripe crops', ['gardenTool']],
  ['depth', 'full garden', ['gardenTool']],
  ['inventory', 'SAVE-01'],
  ['inventory', 'LIFE-01', ['world', 'input', 'movement']],
  ['farm', 'touch tools', ['input', 'movement', 'gardenTool']],
  ['farm', '1366x768 guards', ['input', 'movement', 'gardenTool']],
  ['depth', 'interrupt and hold', ['input', 'movement']],
]

export function browserFilter({ browser, smoke, exclude = [] }) {
  if (browser === 'all') return []
  const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replaceAll('/', '[/\\\\]')
  const patterns = browser.map(path => escape(path.slice('tests/browser/'.length)) + ' ')
  for (const [spec, title] of smoke) patterns.push(escape(spec + '.spec.ts') + ' .*' + escape(title))
  const args = ['--grep', '(^| )(' + patterns.join('|') + ')']
  if (exclude.length) args.push('--grep-invert', '(^| )(' + exclude.map(([spec, title]) =>
    escape(spec + '.spec.ts') + ' .*' + escape(title)).join('|') + ')')
  return args
}

export function selectTests({ files, scope = [], task = 'auto', tier = 'T0', packageRisk = true,
  related = [], helpers = [], catalog = [], patches, perf, route }) {
  const performance = performancePlan({ files, scope, task, perf, route, patches })
  if (!Object.hasOwn(tasks, task) || !/^T[0-3]$/.test(tier)) throw Error('Invalid --task or --tier')
  const docsOnly = !scope.length && files.length && files.every(f =>
    /^(docs\/|phases\/|[^/]+\.md$|\.gitignore$|\.editorconfig$)/.test(f))
  const floor = docsOnly && ['fix','sub-phase'].includes(task) ? 0 : tasks[task]
  let level = Math.max(floor, Number(tier[1]))
  const reasons = ['task=' + task + ', minimum=' + tier]
  const fullReasons = []
  if (tier === 'T3') fullReasons.push('explicit full regression request')
  if (task === 'release') fullReasons.push('official release preparation')
  if (task === 'architecture' || task === 'render-architecture') fullReasons.push('high-risk core architecture change')
  if (task === 'unknown') fullReasons.push('impact cannot be bounded')
  const affected = new Set()
  const unit = new Set()
  const browser = new Set()
  const add = (name, source) => {
    if (!Object.hasOwn(modules, name)) throw Error('Unknown --scope: ' + name)
    affected.add(name)
    if (name === 'architecture') fullReasons.push('high-risk core architecture change')
    level = Math.max(level, modules[name][0], task === 'fix' ? 1 : 2)
    reasons.push(source + ' -> ' + name)
  }
  for (const name of scope) add(name, 'scope')
  for (const file of files) {
    if (/^(docs\/|phases\/|[^/]+\.md$|\.gitignore$|\.editorconfig$)/.test(file)) continue
    if (/^tests\/(unit\/.+\.test|browser\/.+\.(spec|test))\.ts$/.test(file)) {
      level = Math.max(level, 1)
      const target = file.startsWith('tests/unit/') ? unit : browser
      target.add(file)
      reasons.push(file + ' -> direct')
      continue
    }
    if (helpers.includes(file)) {
      level = Math.max(level, 2)
      reasons.push(file + ' -> importing suites')
      continue
    }
    const name = rules.find(([pattern]) => pattern.test(file))?.[1]
    if (!name || (file === 'package.json' && packageRisk)) {
      level = 3
      fullReasons.push('unbounded impact: ' + file)
      continue
    }
    add(name, file)
    // Keep the existing UI, world and renderer checks alongside cabin journeys.
    if (/^src\/((world|render)\/comfort\.ts|ui\/(Cabin\.tsx|cabin\.css))$/.test(file)) add('cabin', file)
    if (/^src\/(render\/aquatics\/|ui\/(Aquarium\.tsx|aquarium\.css)$|fishing\/aquarium\.ts$)/.test(file)) add('aquarium', file)
    // Even a quick view change needs its real browser journey.
    if (/^src\/(ui|render|audio)\//.test(file) && modules[name][2]) {
      for (const spec of words(modules[name][2])) browser.add('tests/browser/' + spec + '.spec.ts')
    }
  }
  if (affected.size > 1 && level < 2) {
    level = 2
    reasons.push('Multiple modules -> T2')
  }
  if (level === 3) return { tier: 'T3', performance, ...functional('T3', affected, task, browser), reasons, fullReasons, unit: 'all', browser: 'all', projects: ['chromium', 'chrome', 'edge'] }
  for (const file of related) {
    const target = file.startsWith('tests/unit/') ? unit : browser
    if (!target.has(file)) reasons.push('import chain -> ' + file)
    target.add(file)
  }
  if (level > 0 && !affected.size && !unit.size && !browser.size) {
    throw Error('No target. Supply --scope or --base for this task.')
  }
  if (level === 2 && [...affected].some(name => ['world','hands','scene','input','shell','ui','farm','save','session','clock','inventory','animals','fishing','cooking','movement','camera'].includes(name))) {
    unit.add('tests/unit/decor.test.ts')
    browser.add('tests/browser/decor.spec.ts')
  }
  for (const name of affected) {
    if (level === 2 && ['world','hands','audio','ui','shell','inventory','save','session','clock','input','camera','scene','movement','farm','fishing'].includes(name)) {
      unit.add('tests/unit/cooking.test.ts')
      browser.add('tests/browser/cooking.spec.ts')
    }
    if (level === 2 && ['farm', 'fishing', 'inventory', 'session'].includes(name))
      unit.add('tests/unit/migration.test.ts')
    if (level === 2 && ['world','hands','scene','camera','input','movement','ui','audio','shell','session','clock'].includes(name)) {
      unit.add('tests/unit/fixtures.test.ts')
      browser.add('tests/browser/fixtures.spec.ts')
    }
    if (level === 2 && ['hands','session','shell','world','input','movement','camera','ui','scene','inventory','save','audio','clock'].includes(name)) {
      unit.add('tests/unit/gardening.test.ts')
      browser.add('tests/browser/gardening.spec.ts')
      unit.add('tests/unit/bonding.test.ts')
      browser.add('tests/browser/animals.spec.ts')
      browser.add('tests/browser/depth.spec.ts')
    }
    if (level === 2 && ['environment','landscape','scene','movement','audio','shell','input','clock','settings'].includes(name)) {
      unit.add('tests/unit/surroundings.test.ts')
      browser.add('tests/browser/surroundings.spec.ts')
    }
    if (level === 2 && ['environment','settings','world','shell','scene','input','ui','clock','movement'].includes(name)) {
      unit.add('tests/unit/audio.test.ts')
      browser.add('tests/browser/audio.spec.ts')
    }
    const [, units, direct, dependent] = modules[name]
    for (const suite of words(units)) unit.add('tests/unit/' + suite + '.test.ts')
    if (level === 2) {
      for (const spec of words(direct + ' ' + dependent)) browser.add('tests/browser/' + spec + '.spec.ts')
    }
  }
  if (files.some(path => /^src\/render\/(animalBatch|animalCoat|animalMotion|garden|plants|chickens|livestock)\.ts$/.test(path)))
    unit.add('tests/unit/graphics.test.ts')
  if (files.includes('src/render/tackle.ts')) unit.add('tests/unit/hands.test.ts')
  if (level === 2) {
    // validFarm reconciles every fish ID across both stocks and the journal.
    if ([...affected].some(name => ['clock','session','shell','farm','animals','fishing','save','world'].includes(name))) {
      unit.add('tests/unit/environment.test.ts')
      browser.add('tests/browser/environment.spec.ts')
      unit.add('tests/unit/weather.test.ts')
      browser.add('tests/browser/weather.spec.ts')
    }
    if (files.includes('src/farm/farm.ts')) browser.add('tests/browser/fishing.spec.ts')
    for (const name of ['save', 'farm-session', 'farm', 'loop', 'fishing']) unit.add('tests/unit/' + name + '.test.ts')
    browser.add('tests/browser/loading.spec.ts')

  }
  // DOM-only suites cannot be inferred from imports. Keep new suites in scope
  // until their domain is registered, including nested suites.
  if ([...affected].some(name => name !== 'infra')) {
    for (const [kind, target, index, suffix] of [['unit', unit, 1, '.test.ts'], ['browser', browser, 2, '.spec.ts']]) {
      const registered = new Set(Object.values(modules).flatMap(row => words(row[index] ?? ''))
        .map(name => 'tests/' + kind + '/' + name + suffix))
      for (const path of catalog) {
        if (path.startsWith('tests/' + kind + '/') && !registered.has(path)) {
          reasons.push('unregistered suite -> ' + path)
          target.add(path)
        }
      }
    }
  }
  const smoke = level === 2 ? probes
    .filter(([spec, , consumers]) => !browser.has('tests/browser/' + spec + '.spec.ts') &&
      (!consumers || consumers.some(name => affected.has(name))))
    .map(([spec, title]) => [spec, title]) : []
  return {
    tier: 'T' + level, ...functional('T' + level, affected, task, browser), performance, reasons, smoke,
    exclude: caseExclusions({ files, patches, task, scope, helpers }, browser, affected),
    unit: sorted(unit),
    browser: sorted(browser), projects: browser.size ? ['chromium'] : [],
  }
}
