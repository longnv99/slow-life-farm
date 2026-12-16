// Browser journeys exercise the built game through the DOM. Imports alone miss
// dependencies such as a catch becoming inventory and surviving a reload.
// [minimum tier, direct unit suites, direct browser specs, dependent journeys]
export const modules = {
  animals:   [1, 'animals', 'animals', 'depth inventory'],
  farm:      [1, 'farm plants expansion', 'farm', 'depth animals inventory controls target contact'],
  fishing:   [1, 'fishing', 'fishing', 'inventory camera movement'],
  inventory: [2, 'inventory', 'inventory', 'farm animals depth fishing contact'],
  camera:    [2, 'camera', 'camera', 'scene movement controls fishing target'],
  movement:  [2, 'movement world', 'movement', 'scene camera controls fishing animals target'],
  input:     [2, 'input controls', 'controls', 'scene movement camera fishing animals target contact'],
  world:     [2, 'world target contact', 'scene target contact', 'movement camera controls farm animals depth fishing'],
  settings:  [2, 'controls camera', 'controls', 'scene camera movement inventory target'],
  audio:     [1, 'controls', 'controls', 'loading scene fishing contact'],
  hands:     [2, 'hands', 'hands', 'scene camera movement farm fishing contact'],
  scene:     [2, '', 'scene', 'loading camera movement animals target contact'],
  ui:        [2, '', 'scene', 'controls inventory farm fishing animals depth camera movement target contact'],
  loading:   [2, '', 'loading', 'scene animals inventory'],
  infra:     [2, '', 'loading', 'movement'],
  save:      [3], clock: [3], architecture: [3],
}

const rules = [
  [/^src\/(config\.ts|main\.tsx|farm\/session\.ts|render\/Lake\.tsx|ui\/App\.tsx)$/, 'architecture'],
  [/^src\/persistence\/(save|world)\.ts$/, 'save'],
  [/^src\/core\/loop\.ts$/, 'clock'],
  [/^src\/persistence\/settings\.ts$/, 'settings'],
  [/^src\/core\/camera\.ts$/, 'camera'],
  [/^src\/(core\/preview\.ts|world\/(ground|navigation)\.ts)/, 'movement'],
  [/^src\/(input\/|ui\/Controls\.)/, 'input'],
  [/^src\/world\//, 'world'],
  [/^src\/(animals\/|render\/(chickens|livestock)\.)/, 'animals'],
  [/^src\/(farm\/|render\/(garden|plants)\.|ui\/Garden\.)/, 'farm'],
  [/^src\/(fishing\/|render\/tackle\.|ui\/Fishing\.)/, 'fishing'],
  [/^src\/(inventory\/|ui\/(Inventory|inventory|Saves)\.)/, 'inventory'],
  [/^src\/audio\//, 'audio'],
  [/^src\/ui\//, 'ui'],
  [/^src\/render\/(hands|handModel|handMotion|harvestBasket|wateringRig|hoeRig|fishingRig|implements|loft)\.ts$/, 'hands'],
  [/^(src\/render\/|public\/|index\.html$)/, 'scene'],
  [/^tests\/(camera|turns)\.mjs$/, 'camera'],
  [/^tests\/movement\.mjs$/, 'movement'],
  [/^tests\/(hands|garden-actions|hand-cost)\.mjs$/, 'hands'],
  [/^tests\/controls\.mjs$/, 'input'],
  [/^tests\/(loading(-profile)?|capture)\.mjs$/, 'loading'],
  [/^(package\.json|playwright\.config\.ts|eslint\.config\.js|scripts\/test-(changes|strategy|strategy\.test)\.mjs)$/, 'infra'],
]

const tasks = { auto: 0, fix: 1, 'sub-phase': 2, phase: 3, milestone: 3, release: 3, architecture: 3 }
const words = value => value.split(' ').filter(Boolean)
const sorted = set => [...set].sort()

// Keep cross-domain checks small unless the entire spec is already in scope.
const probes = [
  ['fishing', 'FISH-05'],
  ['inventory', 'SAVE-01'],
  ['inventory', 'LIFE-01', ['world', 'input', 'movement']],
  ['farm', 'touch tools', ['input', 'movement']],
  ['farm', '1366x768 guards', ['input', 'movement']],
  ['depth', 'interrupt and hold', ['input', 'movement']],
]

export function browserFilter({ browser, smoke }) {
  if (browser === 'all') return []
  const patterns = browser.map(path => path.split('/').pop().replaceAll('.', '\\.') + ' ')
  for (const [spec, title] of smoke) patterns.push(spec + '\\.spec\\.ts .*' + title)
  return ['--grep', '(^|[ /\\\\])(' + patterns.join('|') + ')']
}

export function selectTests({ files, scope = [], task = 'auto', tier = 'T0', packageRisk = true }) {
  if (!Object.hasOwn(tasks, task) || !/^T[0-3]$/.test(tier)) throw Error('Invalid --task or --tier')
  let level = Math.max(tasks[task], Number(tier[1]))
  const reasons = ['task=' + task + ', minimum=' + tier]
  const affected = new Set()
  const unit = new Set()
  const browser = new Set()
  const add = (name, source) => {
    if (!Object.hasOwn(modules, name)) throw Error('Unknown --scope: ' + name)
    affected.add(name)
    level = Math.max(level, modules[name][0], task === 'fix' ? 1 : 2)
    reasons.push(source + ' -> ' + name)
  }
  for (const name of scope) add(name, 'scope')
  for (const file of files) {
    if (/^(docs\/|phases\/|[^/]+\.md$|\.gitignore$|\.editorconfig$)/.test(file)) continue
    const test = /^tests\/(unit\/[\w-]+\.test|browser\/[\w-]+\.spec)\.ts$/.exec(file)
    if (test) {
      level = Math.max(level, 1)
      const target = file.startsWith('tests/unit/') ? unit : browser
      target.add(file)
      reasons.push(file + ' -> direct')
      continue
    }
    const name = rules.find(([pattern]) => pattern.test(file))?.[1]
    if (!name || (file === 'package.json' && packageRisk)) {
      level = 3
      reasons.push(file + ' -> shared or unmapped, T3')
      continue
    }
    add(name, file)
    // Even a quick view change needs its real browser journey.
    if (/^src\/(ui|render|audio)\//.test(file) && modules[name][2]) {
      for (const spec of words(modules[name][2])) browser.add('tests/browser/' + spec + '.spec.ts')
    }
  }
  if (affected.size > 1 && level < 2) {
    level = 2
    reasons.push('Multiple modules -> T2')
  }
  if (level === 3) return { tier: 'T3', reasons, unit: 'all', browser: 'all', projects: ['chromium', 'chrome', 'edge'] }
  if (level > 0 && !affected.size && !unit.size && !browser.size) {
    throw Error('No target. Supply --scope or --base for this task.')
  }
  for (const name of affected) {
    const [, units, direct, dependent] = modules[name]
    for (const suite of words(units)) unit.add('tests/unit/' + suite + '.test.ts')
    if (level === 2) {
      for (const spec of words(direct + ' ' + dependent)) browser.add('tests/browser/' + spec + '.spec.ts')
    }
  }
  if (level === 2) browser.add('tests/browser/loading.spec.ts')
  const smoke = level === 2 ? probes
    .filter(([spec, , consumers]) => !browser.has('tests/browser/' + spec + '.spec.ts') &&
      (!consumers || consumers.some(name => affected.has(name))))
    .map(([spec, title]) => [spec, title]) : []
  return {
    tier: 'T' + level, reasons, smoke,
    unit: level === 2 ? 'all' : sorted(unit),
    browser: sorted(browser), projects: browser.size ? ['chromium'] : [],
  }
}
