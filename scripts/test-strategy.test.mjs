import './test-hybrid.test.mjs'
import assert from 'node:assert/strict'
import { existsSync, readFileSync, mkdtempSync, unlinkSync, rmdirSync } from 'node:fs'
import { test } from 'node:test'
import { browserFilter, modules, selectTests } from './test-strategy.mjs'

import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { assess, compatible, validateSamples } from './test-performance.mjs'
import { changedLines, estimate } from './test-history.mjs'
import { digest } from './test-runtime.mjs'
import { impact } from './test-impact.mjs'
import { environmentInputs, exclusive, receipts, verifyCases, workers } from './test-runtime.mjs'
import { spawnSync } from 'node:child_process'
import { localPlan, deltaPlan, diffFiles, summarize, validateMode, selectCases, verifyUnits,
  fileHashes, previousSnapshot, testKey } from './test-lifecycle.mjs'

const core = ['save', 'loop', 'farm', 'farm-session', 'fishing']
const checkUnits = (result, names) => {
  for (const name of names) assert.ok(result.unit.includes('tests/unit/' + name + '.test.ts'), name)
}
const plan = (files, options) => selectTests({ files, ...options })
const includes = (result, spec) => assert.ok(result.browser.includes('tests/browser/' + spec + '.spec.ts'), spec)

test('14 cabin keeps seat, cat, camera and folded HUD journeys alongside the original module', () => {
  for (const file of ['world/comfort.ts','render/comfort.ts','ui/Cabin.tsx','ui/cabin.css']) {
    const result = plan(['src/' + file])
    assert.equal(result.tier, 'T2')
    assert.equal(result.performance.route, 'cabin')
    checkUnits(result, ['fixtures','cat-navigation','cooking'])
    for (const spec of ['fixtures','lakeside','memory-album','memory-loading','memory-mobile','weather']) includes(result, spec)
  }
})

test('14 cabin aquarium controls and rendering select swim even without the unregistered-suite fallback', () => {
  for (const file of ['ui/Aquarium.tsx','ui/aquarium.css','render/aquatics/aquarium.ts','render/aquatics/swim.ts','render/aquatics/cove.ts']) {
    const result = plan(['src/' + file])
    assert.equal(result.performance.route, 'cabin')
    checkUnits(result, ['swim','fishing'])
    for (const spec of ['fixtures','inventory','scene']) includes(result, spec)
  }
})

test('13.3 natural events include outdoor audio, environment, scene and both camera journeys', () => {
  for (const file of ['world/moments.ts','render/living/index.ts','render/living/birds.ts']) {
    const result = plan(['src/' + file])
    checkUnits(result, ['moments','birds','butterflies','lakesideNature','graphics','audio','memories'])
    for (const name of ['environment','surroundings','scene','audio','memory-album','memory-mobile']) includes(result, name)
  }
})

test('13.2 camera and photo files select album, touch and seat journeys', () => {
  for (const file of ['memories/store.ts','ui/memories/Album.tsx','render/Camera.glb','render/instantRig.ts','render/photoLine.ts',
    'ui/memories/Bookshelf.tsx','ui/memories/Bookshelf.css','render/photoLineWall.ts']) {
    const result = plan(['src/' + file])
    checkUnits(result, ['memories','album-profile'])
    for (const name of ['memory-album','memory-mobile','memory-quota','memory-loading','memory-retry','memory-capacity','lakeside']) includes(result, name)
  }
})

test('13.1 cat logic, model and panel select companion and window seat journeys', () => {
  for (const path of ['companion/bond.ts','companion/ai.ts','render/cat/index.ts','render/companion.ts','audio/purr.ts','ui/Companion.tsx','ui/companion.css']) {
    const result = plan(['src/' + path])
    assert.equal(result.tier, 'T2')
    checkUnits(result, ['cat-navigation','cat-bond','cat-interaction','cat-model'])
    includes(result, 'companion')
    includes(result, 'lakeside')
  }
})

test('PF-04 and REL-01 cover quality controls, hosting startup and save journeys', () => {
  const adaptive = plan(['src/render/adaptive.ts'])
  checkUnits(adaptive, ['graphics'])
  includes(adaptive, 'controls')
  const hosting = plan(['vercel.json'])
  assert.equal(hosting.tier, 'T2')
  includes(hosting, 'loading')
  includes(plan(['src/persistence/world.ts']), 'inventory')
  includes(plan(['src/core/weather.ts']), 'weather')
})

test('VA-00A covers the renderer, LOD, animal shadows and shared resources', () => {
  for (const file of ['Lake.tsx','graphics.ts','animalBatch.ts','garden.ts','chickens.ts','livestock.ts','breeze.ts','batch.ts','lighting.ts','Deck.tsx','fixtures.ts','hearth.ts','terrainDetail.ts','terrain.ts','flowers.ts']) {
    const p = plan(['src/render/'+file], { task: 'sub-phase' })
    assert.equal(p.tier, 'T2')
    checkUnits(p, [...core, 'graphics'])
    includes(p, 'loading')
  }
})

test('08D audio follows listener, weather, mixer, settings and shelter', () => {
  for (const path of ['audio/farm.ts','audio/mixer.ts','audio/soundscape.ts','world/shelter.ts',
    'world/surroundings.ts','core/environment.ts','persistence/settings.ts','ui/App.tsx','render/Lake.tsx']) {
    const p = plan(['src/'+path],{task:'sub-phase'})
    assert.equal(p.tier,'T2')
    checkUnits(p,[...core,'audio'])
    includes(p,'audio')
  }
  includes(plan(['src/audio/farm.ts'],{task:'fix'}),'audio')
})

test('08B source, UI, cache and clock keep the weather journeys and regressions', () => {
  for (const path of ['core/weather.ts','core/meteo.ts','ui/Weather.tsx','ui/weather.css','ui/App.tsx','core/loop.ts']) {
    const result = plan(['src/'+path], { task:'sub-phase' })
    assert.equal(result.tier,'T2')
    checkUnits(result,[...core,'environment','weather'])
    includes(result,'weather')
    includes(result,'environment')
  }
})

test('08A mock snapshots cover clock, farm, herd, water, persistence and the shared frame', () => {
  for (const path of ['core/environment.ts','core/loop.ts','farm/session.ts','farm/farm.ts',
    'animals/ai.ts','fishing/fishing.ts','world/interaction.ts','render/Lake.tsx','persistence/world.ts']) {
    const result = plan(['src/'+path], { task:'sub-phase' })
    assert.equal(result.tier,'T2')
    checkUnits(result,[...core,'environment'])
    includes(result,'environment')
  }
  const result = plan(['src/core/environment.ts'])
  for (const spec of ['farm','animals','fishing','inventory','surroundings','scene']) includes(result,spec)
})

test('07D decor and journal keep real journeys and shared sources', () => {
  for (const file of ['src/world/decor.ts','src/render/decor.ts','src/ui/Homestead.tsx','src/ui/homestead.css']) {
    const p = plan([file])
    assert.equal(p.tier,'T2')
    checkUnits(p,['decor','fixtures','migration',...core])
    for (const spec of ['decor','fixtures','inventory','cooking','fishing','farm','animals']) includes(p,spec)
  }
  for (const scope of ['save','farm','animals','cooking','fishing','hands','session','world','input'])
    includes(plan([],{task:'sub-phase',scope:[scope]}),'decor')
})

test('T0 only for static files, combined changes take the higher risk', () => {
  assert.deepEqual(plan(['docs/ghi chú.md', 'README.md', '.editorconfig']).unit, [])
  assert.equal(plan(['phases/06a-player.md', '.gitignore']).tier, 'T0')
  assert.equal(plan(['docs/QA.md', 'src/fishing/cast.ts']).tier, 'T2')
})

test('a local fix gets direct tests, view changes also require a browser', () => {
  const quick = plan(['src/fishing/cast.ts'], { task: 'fix' })
  assert.equal(quick.tier, 'T1')
  assert.deepEqual(quick.unit, ['tests/unit/fishing.test.ts'])
  assert.deepEqual(quick.projects, [])
  includes(plan(['src/render/tackle.ts'], { task: 'fix' }), 'fishing')
  assert.equal(plan(['src/fishing/cast.ts', 'src/animals/ai.ts'], { task: 'fix' }).tier, 'T2')
})

test('new, directly changed suites are kept, even outside the domain table', () => {
  const files = ['tests/unit/new.test.ts', 'tests/browser/new.spec.ts']
  const result = plan(files)
  assert.equal(result.tier, 'T1')
  assert.deepEqual(result.unit, files.slice(0, 1))
  assert.deepEqual(result.browser, files.slice(1))
  includes(plan([...files, 'src/core/camera.ts']), 'new')
})

test('scope adds to the diff, deduplicates and selects downstream journeys', () => {
  const result = plan(['src/animals/herd.ts'], { scope: ['fishing', 'animals'], task: 'sub-phase' })
  assert.equal(result.tier, 'T2')
  checkUnits(result, [...core, 'animals'])
  for (const name of ['animals', 'depth', 'inventory', 'fishing', 'movement', 'camera', 'loading', 'fixtures']) includes(result, name)
  includes(result, 'cooking')
  includes(result, 'decor')
  includes(result, 'environment')
  includes(result, 'weather')
  assert.equal(result.browser.length, 12)
  assert.deepEqual(result.smoke, [])
  assert.deepEqual(result.projects, ['chromium'])
})

test('07C keeps meals linked to inventory, fish, clock, input, rig and save', () => {
  for (const path of ['farm/cooking.ts','ui/Kitchen.tsx','ui/kitchen.css','render/kitchen.ts',
    'inventory/items.ts','farm/session.ts','fishing/journal.ts','world/interaction.ts','core/loop.ts',
    'render/hands.ts','audio/farm.ts','persistence/world.ts']) {
    const result = plan(['src/'+path], { task:'sub-phase' })
    assert.equal(result.tier, 'T2')
    checkUnits(result,[...core,'cooking'])
    includes(result,'cooking')
  }
})

test('07B covers migration, stock, journal, JSON and pending recovery together', () => {
  for (const file of ['src/persistence/world.ts', 'src/farm/homestead.ts', 'src/farm/farm.ts',
    'src/inventory/trade.ts', 'src/fishing/journal.ts', 'src/farm/session.ts']) {
    const result = plan([file], { task: 'sub-phase' })
    checkUnits(result, [...core, 'migration'])
    includes(result, 'inventory')
    includes(result, 'fishing')
  }
})

test('T2 covers farm clock via unit, pending save and fishing via smoke', () => {
  const result = plan([], { scope: ['infra'] })
  assert.deepEqual(result.unit, core.map(name => 'tests/unit/' + name + '.test.ts').sort())
  const match = new RegExp(browserFilter(result)[1])
  assert.ok(match.test('chromium inventory.spec.ts SAVE-01 deposit'))
  assert.ok(match.test('chromium fishing.spec.ts FISH-05 full bag'))
  assert.ok(match.test('chromium movement.spec.ts stick PA-01'))
  assert.ok(!match.test('chromium inventory.spec.ts SAVE-02'))
  assert.ok(!match.test('chromium othermovement.spec.ts stick PA-01'))
})

test('PB-01 targeting follows pose, input, settings, plots and visible focus', () => {
  for (const file of ['src/world/target.ts', 'src/world/interaction.ts', 'src/world/navigation.ts',
    'src/input/browser.ts', 'src/persistence/settings.ts', 'src/core/camera.ts', 'src/farm/farm.ts',
    'src/render/focus.ts', 'src/ui/Garden.tsx']) {
    const result = plan([file])
    assert.equal(result.tier, 'T2', file)
    includes(result, 'target')
    assert.equal(plan([file, 'src/farm/session.ts']).tier, 'T2')
  }
  const fix = plan(['src/world/target.ts'], { task: 'fix' })
  assert.equal(fix.tier, 'T2')
  checkUnits(fix, [...core, 'target', 'world', 'contact'])
  includes(fix, 'target')
})

test('PB-02 contact tests follow the input, presentation and inventory paths', () => {
  for (const path of ['src/world/contact.ts', 'src/render/contact.ts', 'src/render/hands.ts',
    'src/audio/farm.ts', 'src/world/interaction.ts', 'src/input/input.ts', 'src/ui/Inventory.tsx', 'src/farm/farm.ts']) {
    const planForFile = plan([path])
    assert.equal(planForFile.tier, 'T2')
    includes(planForFile, 'contact')
    assert.equal(plan([path, 'src/render/Lake.tsx']).tier, 'T2')
  }
})

test('PB-05A covers care gestures, species, holds, save receipts and audio', () => {
  for (const file of ['src/render/careRig.ts','src/render/response.ts','src/animals/gesture.ts',
    'src/world/contact.ts','src/render/Lake.tsx','src/audio/farm.ts','src/farm/session.ts',
    'src/input/input.ts','src/inventory/items.ts','src/persistence/save.ts','src/core/loop.ts']) {
    const result = plan([file], { task: 'sub-phase' })
    assert.equal(result.tier,'T2')
    includes(result,'animals')
    includes(result,'depth')
    checkUnits(result,['bonding'])
  }
})

test('VA-05 covers crop models and the shared garden renderer', () => {
  for (const file of ['plants','garden']) {
    const p = plan(['src/render/'+file+'.ts'], { task: 'sub-phase' })
    checkUnits(p, [...core, 'plants','gardening','graphics'])
    includes(p,'farm')
    includes(p,'gardening')
  }
})

test('PB-04 covers row gestures, growth, save receipts and visible tool contacts', () => {
  for (const file of ['src/render/gardenRig.ts','src/render/garden.ts','src/render/harvestBasket.ts',
      'src/world/interaction.ts','src/farm/session.ts','src/input/browser.ts','src/ui/Garden.tsx',
      'src/render/Lake.tsx','src/persistence/save.ts','src/inventory/items.ts','src/core/loop.ts']) {
    const result = plan([file])
    assert.equal(result.tier,'T2')
    includes(result,'gardening')
    checkUnits(result,['gardening'])
  }
})

test('PB-03 shares object guards with targeting, locomotion, AI, camera, hands, UI and audio', () => {
  for (const name of ['world','movement','session','input','animals','camera','scene','hands','ui','shell','audio']) {
    const result = plan([], { task: 'sub-phase', scope: [name] })
    includes(result, 'fixtures')
    if (name === 'world') checkUnits(result, ['fixtures', 'target', 'contact'])
  }
})

test('07A H01–08 keep fixture timing, proxy and both input journeys', () => {
  for (const path of ['render/tea.ts','render/hearth.ts','render/hands.ts','world/fixtures.ts',
    'input/input.ts','render/Lake.tsx','core/loop.ts','audio/footsteps.ts','ui/App.tsx']) {
    const result = plan(['src/'+path], { task:'sub-phase' })
    includes(result,'fixtures')
    checkUnits(result,['fixtures', ...core])
  }
})

test('P08 and C01–03 keep the quick rod selection journey on input and rig changes', () => {
  for (const file of ['src/input/input.ts','src/input/browser.ts','src/render/Lake.tsx','src/render/tackle.ts']) {
    const result = plan([file], { task: 'sub-phase' })
    includes(result, 'fishing')
    checkUnits(result, core)
    if (file.endsWith('tackle.ts')) checkUnits(result, ['hands'])
  }
})

test('PA-04 rig changes exercise grip, farm actions and the existing rod', () => {
  for (const path of ['src/render/hands.ts', 'src/render/handModel.ts', 'src/render/handContact.ts', 'src/render/handMotion.ts', 'src/render/fishingRig.ts', 'src/render/hoeRig.ts', 'src/render/wateringRig.ts', 'src/render/harvestBasket.ts', 'tests/garden-actions.mjs', 'tests/hands.mjs', 'tests/hand-cost.mjs']) {
    const result = plan([path], { scope: ['hands'] })
    assert.equal(result.tier, 'T2')
    for (const name of ['hands', 'camera', 'movement', 'farm', 'fishing']) includes(result, name)
    assert.equal(plan([path, 'src/render/Lake.tsx']).tier, 'T2')
  }
})

test('PB-05B landing includes both G05 decisions, pending saves and the two-hand rig', () => {
  const file = 'src/render/landingRig.ts'
  const result = plan([file], { patches: { [file]: ['left.solve(0, .46)'] } })
  assert.equal(result.tier, 'T2')
  assert.equal(result.performance.route, 'dock')
  checkUnits(result, [...core, 'hands'])
  includes(result, 'hands')
  includes(result, 'fishing')
  assert.ok(!result.exclude.some(([, title]) => title.startsWith('G05')))
})

test('known shared paths and phase closure select their consumers without automatic full testing', () => {
  for (const file of ['src/persistence/world.ts', 'src/persistence/save.ts', 'src/core/loop.ts',
    'src/farm/session.ts', 'src/render/Lake.tsx', 'src/config.ts', 'src/main.tsx', 'src/ui/App.tsx']) {
    for (const task of ['phase', 'milestone', 'sub-phase', 'fix']) {
      const result = plan([file], { task })
      assert.equal(result.tier, 'T2', file)
      checkUnits(result, core)
      includes(result, 'contact')
      includes(result, 'fishing')
    }
  }
})

test('unbounded impact, explicit request, release and high-risk architecture cannot be downgraded', () => {
  for (const file of ['src/new/module.ts', 'tests/browser/orphan.ts', 'package.json',
    'package-lock.json', 'vite.config.ts']) {
    const result = plan([file], { task: 'fix', tier: 'T0' })
    assert.equal(result.tier, 'T3', file)
    assert.ok(result.fullReasons[0].includes(file))
  }
  assert.equal(plan(['README.md'], { tier: 'T3' }).tier, 'T3')
  assert.equal(plan(['package.json'], { packageRisk: false }).tier, 'T2')
  for (const task of ['unknown', 'release', 'architecture']) {
    const result = plan(['README.md'], { task })
    assert.equal(result.tier, 'T3')
    assert.ok(result.fullReasons.length)
    assert.equal(result.unit, 'all')
    assert.equal(result.browser, 'all')
    assert.deepEqual(browserFilter(result), [])
    assert.deepEqual(result.projects, ['chromium', 'chrome', 'edge'])
  }
})

test('invalid intent or missing targets do not silently pass', () => {
  for (const options of [{ task: 'typo' }, { tier: 'T9' }, { scope: ['unknown'] }, { task: 'sub-phase' }]) {
    assert.throws(() => plan([], options))
  }
})

test('module suites and smoke titles still exist on disk', () => {
  for (const name of Object.keys(modules)) {
    for (const task of ['fix', 'sub-phase']) {
      const result = plan([], { task, scope: [name] })
      if (result.tier === 'T3') continue
      for (const path of result.browser) assert.ok(existsSync(path), path)
      if (result.unit !== 'all') for (const path of result.unit) assert.ok(existsSync(path), path)
      for (const [spec, title] of result.smoke) {
        assert.ok(readFileSync('tests/browser/' + spec + '.spec.ts', 'utf8').includes(title), title)
      }
    }
  }
})

test('phase and milestone CLI refuse a missing cumulative base', () => {
  for (const task of ['phase', 'milestone']) {
    const child = spawnSync(process.execPath, ['scripts/test-changes.mjs', '--plan', '--task', task], { encoding: 'utf8' })
    assert.equal(child.status, 1)
    assert.match(child.stderr, /requires --base/)
  }
})

test('reverse imports cross fixtures, cycles, dynamic imports and nested suites', () => {
  const source = {
    'src/core/camera.ts': '',
    'tests/helpers/a.ts': "export * from './b'; import '../../src/core/camera'",
    'tests/helpers/b.ts': "import './a'",
    'tests/unit/sub/look.test.ts': "import '../../helpers/b'",
    'tests/browser/sub/look.spec.ts': "void import('../../helpers/a')",
    'tests/unit/farm.test.ts': '',
  }
  for (const path of ['src/core/camera.ts', 'tests/helpers/b.ts']) {
    const data = impact([path], Object.keys(source), f => source[f])
    assert.deepEqual(data.related, ['tests/unit/sub/look.test.ts', 'tests/browser/sub/look.spec.ts'])
    const result = plan([path], data)
    assert.equal(result.tier, 'T2')
    includes(result, 'sub/look')
    checkUnits(result, ['sub/look'])
    assert.match('chromium sub/look.spec.ts case', new RegExp(browserFilter(result)[1]))
  }
  const real = ['tests/browser/support.ts']
  const result = plan(real, impact(real))
  assert.equal(result.tier, 'T2')
  includes(result, 'contact')
  includes(result, 'hands')
})

test('future DOM-only journeys stay covered until mapped', () => {
  const result = plan(['src/world/target.ts'], { catalog: ['tests/browser/sub/extra.spec.ts'] })
  includes(result, 'sub/extra')
  assert.ok(!result.browser.includes('tests/browser/ui.spec.ts'))
})

test('resource limits and exclusive journeys', () => {
  const gb = 2 ** 30
  assert.equal(workers(8, 16 * gb, 3 * gb), 2)
  assert.equal(workers(4, 16 * gb, 3 * gb), 1)
  assert.equal(workers(8, 16 * gb, gb), 1)
  const sample = { file: 'new.spec.ts', titles: ['check'], tags: [] }
  assert.equal(exclusive(sample), false)
  assert.equal(exclusive({ ...sample, tags: ['@performance'] }), true)
  assert.equal(exclusive({ ...sample, file: 'x.perf.spec.ts' }), true)
  for (const title of ['G05 complete fishing cycle', 'garden overview with all twelve beds', 'chicken care, feed, water']) {
    assert.equal(exclusive({ ...sample, titles: [title] }), true)
  }
})

test('skips, failure, unexpected IDs and incomplete runs do not certify a batch', () => {
  const cases = [{ id: 'a' }]
  const result = { status: 'passed', cases, finished: [{ id: 'a', status: 'passed' }] }
  verifyCases(cases, result)
  for (const finished of [[], [...result.finished, ...result.finished], [{ id: 'b', status: 'passed' }],
    [{ id: 'a', status: 'skipped' }], [{ id: 'a', status: 'failed' }]]) {
    assert.throws(() => verifyCases(cases, { ...result, finished }))
  }
})

test('reuse requires matching inputs, a fresh run invalidates stale green even if interrupted', () => {
  const dir = mkdtempSync(join(tmpdir(), 'farm-qa-'))
  const file = join(dir, 'cache.json')
  try {
    const cache = receipts(file, false, dir)
    cache.passed(['a', 'b'], 'v1')
    assert.ok(!existsSync(file))
    cache.commit()
    assert.deepEqual(cache.pending(['a', 'b', 'c'], 'v1'), ['c'])
    assert.deepEqual(cache.pending(['a'], 'v2'), ['a'])
    assert.deepEqual(receipts(file, true, dir).pending(['b'], 'v1'), ['b'])
    assert.deepEqual(receipts(file, false, dir).pending(['a', 'b'], 'v1'), ['a', 'b'])
  } finally {
    if (existsSync(file)) unlinkSync(file)
    rmdirSync(dir)
  }
})

test('cache ignores invocation IDs but includes test, browser and build environment', () => {
  const env = { VITE_SCENE: 'v1', DEPTH_MS: '2000', PLAYWRIGHT_BROWSERS_PATH: 'a' }
  const inputs = environmentInputs(env)
  for (const key of ['CODEX_TOOL_CALL_ID', 'CODEX_THREAD_ID', 'CODEX_SESSION_ID', 'npm_lifecycle_event']) {
    assert.deepEqual(environmentInputs({ ...env, [key]: 'new' }), inputs)
  }
  for (const key of Object.keys(env)) {
    assert.notDeepEqual(environmentInputs({ ...env, [key]: 'new' }), inputs)
  }
})

test('independent functional and performance tiers, explicit floors and route selection', () => {
  for (const [files, options, tier, perf] of [
    [['README.md'], {}, 'T0','P0'],
    [['src/fishing/journal.ts'], { task:'fix' }, 'T1','P0'],
    [['src/render/hoeRig.ts'], {}, 'T2 Fast','P1'],
    [['src/render/nature.ts'], { task:'sub-phase' }, 'T2 Fast','P1'],
    [['src/ui/inventory.css'], {}, 'T2 Fast','P1'],
    [['scripts/test-policy.mjs'], {}, 'T2 Standard','P0'],
    [['src/core/camera.ts'], { perf:'P0' }, 'T2 Standard','P2'],
    [['src/animals/ai.ts','src/render/Lake.tsx'], {}, 'T2 Extended','P2'],
    [['src/farm/session.ts'], {}, 'T2 Extended','P0'],
    [['src/render/Lake.tsx'], { task:'architecture' }, 'T3','P1'],
    [['README.md'], { tier:'T3' }, 'T3','P0'],
    [['README.md'], { task:'release' }, 'T3','P3'],
    [['README.md'], { task:'render-architecture' }, 'T3','P3'],
    [[], { task:'phase11', scope:['infra'] }, 'T2 Standard','P3'],
  ]) {
    const result = plan(files, options)
    assert.equal(result.functional, tier, String(files))
    assert.equal(result.performance.tier, perf, String(files))
  }
  assert.throws(() => plan([], { perf: 'P9' }))
  assert.throws(() => plan([], { route: 'missing' }))
})

test('tool leaf, shared grip, view and directly modified specs have distinct paths', () => {
  for (const file of ['hoeRig','wateringRig','gardenRig','harvestBasket']) {
    const local = plan(['src/render/' + file + '.ts'])
    for (const name of ['hands','gardening','target','contact']) includes(local,name)
    checkUnits(local,[...core,'hands','contact','gardening'])
    assert.equal(local.performance.route, 'garden')
    const pattern = new RegExp(browserFilter(local)[1])
    for (const title of ['farm.spec.ts touch tools','farm.spec.ts 1366x768 guards',
      'fishing.spec.ts FISH-05','inventory.spec.ts SAVE-01','depth.spec.ts full garden']) assert.match(title,pattern)
    for (const title of ['animals.spec.ts chicken care','fishing.spec.ts G05',
      'inventory.spec.ts LIFE-01','depth.spec.ts duck eggs']) assert.doesNotMatch(title,pattern)
  }
  const rod = plan(['src/render/fishingRig.ts'])
  includes(rod,'hands')
  includes(rod,'fishing')
  assert.equal(rod.performance.route,'dock')
  const mixed = plan(['src/render/fishingRig.ts','tests/browser/animals.spec.ts'])
  includes(mixed,'animals')
  assert.ok(!mixed.exclude.length)
  const landscape = plan(['src/render/nature.ts'], { catalog: ['tests/browser/depth.spec.ts'] })
  assert.deepEqual(landscape.browser,[
    'tests/browser/loading.spec.ts','tests/browser/scene.spec.ts','tests/browser/surroundings.spec.ts',
  ])
})

test('VA-07 checks celestial occlusion and ridge disposal on landscape changes', () => {
  for (const file of ['sky','shore','lighting','water']) {
    const result = plan(['src/render/'+file+'.ts'],{task:'sub-phase'})
    checkUnits(result,['graphics','surroundings'])
    includes(result,'scene')
  }
})

test('08C keeps W05–08 W11 across weather, lamp, roof, material and shader changes', () => {
  for (const file of ['core/environment.ts','world/fixtures.ts','world/atmosphere.ts','world/shelter.ts',
    'render/lighting.ts','render/sky.ts','render/Deck.tsx','render/batch.ts','render/breeze.ts','render/traces.ts']) {
    const result = plan(['src/'+file],{task:'sub-phase'})
    checkUnits(result,[...core,'surroundings'])
    includes(result,'surroundings')
  }
})

test('PB-06 follows ground, shelter, vegetation, motion, audio and the shared frame', () => {
  for (const file of ['world/ground.ts','world/shelter.ts','world/surroundings.ts','render/breeze.ts',
    'render/nature.ts','render/grass.ts','render/foliage.ts','render/pine.ts','render/flowers.ts',
    'render/traces.ts','render/terrain.ts','render/Lake.tsx','audio/footsteps.ts',
    'audio/farm.ts','core/preview.ts','input/input.ts','core/loop.ts']) {
    const result = plan(['src/'+file],{task:'sub-phase'})
    checkUnits(result,[...core,'surroundings'])
    includes(result,'surroundings')
    if (['render/grass.ts','render/foliage.ts','render/pine.ts','render/flowers.ts'].includes(file))
      checkUnits(result,['graphics'])
    assert.equal(result.tier,'T2')
  }
})

test('only known indirect cases may be pruned, direct, helper, closure and timing changes retain coverage', () => {
  const file = 'src/world/interaction.ts'
  const patches = changedLines('diff --git a/'+file+' b/'+file+'\n+++ b/'+file+'\n-this.row = null\n+delete this.row')
  assert.equal(patches[file].length,2)
  const narrow = plan([file], { patches })
  const skip = new RegExp(browserFilter(narrow)[3])
  assert.match('chromium farm.spec.ts live farm touch lettuce from bare ground',skip)
  assert.doesNotMatch('chromium farm.spec.ts unregistered scenario',skip)
  for (const opt of [{task:'phase'}, {scope:['save']}, {helpers:['tests/browser/support.ts']},
    {patches:{[file]:['this.farmClock = 8']}}, {patches:{}}])
    assert.deepEqual(plan([file], {patches,...opt}).exclude,[])
  assert.ok(!plan([file,'tests/browser/farm.spec.ts'],{patches}).exclude.some(([spec])=>spec==='farm'))
  assert.equal(estimate(narrow,[{ title:'chromium farm.spec.ts live farm touch lettuce from bare ground',seconds:114 },
    { title:'chromium inventory.spec.ts SAVE-01',seconds:6 }]).serialBrowserSeconds,6)
})

test('type-only imports are erased while executable dependencies survive', () => {
  const paths = ['src/x.ts','tests/browser/types.spec.ts','tests/browser/run.spec.ts']
  const data = impact([paths[0]], paths, path => path === paths[0] ? '' :
    path === paths[1] ? "import type { X } from '../../src/x'" : "import '../../src/x'")
  assert.deepEqual(data.related,[paths[2]])
})

test('performance integrity, conditions, expiration and investigation boundaries', () => {
  const m = { route:'dock',gpu:'iris',browser:'chromium',width:1366,height:768,dpr:1,
    duration:30000,ms:30000,mean:100,fps:100,p95:10,p99:10,maxFrameMs:10,medianDraws:50,
    maxDraws:100,longFrames100ms:0,longFrames50ms:0,frames:3000,deltas:Array(3000).fill(10) }
  const samples = [m]
  const spec = { runs:1, seconds:30, route:'dock' }
  validateSamples(samples,spec)
  validateSamples(samples,spec,'iris')
  assert.throws(()=>validateSamples([{...m,gpu:'SwiftShader'}],spec,'iris'))
  for (const change of [{ms:10000},{gpu:null},{p99:null},{dpr:2},{route:'garden'},{frames:1}])
    assert.throws(()=>validateSamples([{...m,...change}],spec))
  assert.throws(()=>validateSamples(samples,{...spec,runs:3,seconds:60}))
  const record = { key:'k',status:'measured',time:100,samples,digest:digest([],samples) }
  assert.ok(compatible(record,'k',101))
  for (const [key,time] of [['k',99],['k',86400100],['changed',101]]) assert.ok(!compatible(record,key,time))
  assert.ok(!compatible({...record,samples:[]},'k',101))
  const check = changes => assess(samples,[{...m,...changes}])
  assert.equal(check({mean:96,maxDraws:109}).warnings.length,0)
  assert.equal(check({mean:95,maxDraws:110}).warnings.length,2)
  assert.equal(check({mean:90,maxDraws:120}).warnings.length,2)
  assert.equal(check({mean:89,maxDraws:121}).flags.length,2)
  assert.equal(check({longFrames100ms:1}).warnings.length,1)
  assert.equal(check({longFrames100ms:2,p99:11}).flags.length,2)
  assert.match(check({gpu:'other'}).comparison,/UNVERIFIED/)
})

test('load limits parallelism when telemetry is unavailable, busy or short on memory', () => {
  const gb = 2 ** 30
  for (const load of [{cpu:90,gpu:0},{cpu:10,gpu:70},{cpu:10,gpu:null}])
    assert.equal(workers(8,16*gb,4*gb,load),1)
  assert.equal(workers(8,16*gb,4*gb,{cpu:15,gpu:10}),2)
})

test('local lifecycle is explicit, scoped and never a final or benchmark', () => {
  const catalog = ['tests/unit/loop.test.ts','tests/browser/loading.spec.ts']
  const opts = { mode:'targeted', suite:[catalog[1]], name:'spawn waits' }
  const local = localPlan(opts, catalog)
  assert.deepEqual(local.browser, [catalog[1]])
  assert.deepEqual(local.unit, [])
  assert.equal(local.performance.tier, 'P0')
  assert.equal(localPlan({mode:'dev'}, catalog).projects.length, 0)
  assert.throws(() => localPlan({mode:'targeted'}, catalog))
  assert.throws(() => localPlan({...opts, suite:['../other']}, catalog))
  for (const bad of [{mode:'final',name:'a'}, {mode:'typo'}, {...opts,task:'phase'},
    {...opts,perf:'P2'}, {mode:'delta'}, {mode:'report',session:'../old'}]) assert.throws(() => validateMode(bad))
  const cases = [{id:'one',titles:['spawn waits']},{id:'two',titles:['other']}]
  assert.deepEqual(selectCases(cases,opts.name),[cases[0]])
  assert.throws(() => selectCases(cases,'missing'))
  assert.equal(plan(['scripts/test-lifecycle.mjs']).functional,'T2 Standard')
})

test('filtered unit results cannot certify an entire suite or an empty filter', () => {
  const name = 'tests/unit/loop.test.ts'
  const report = { success:true, numTotalTests:2, numPassedTests:1, testResults:[
    {name, assertionResults:[{status:'passed'},{status:'pending'}]}] }
  verifyUnits(report,[name],true)
  assert.throws(() => verifyUnits(report,[name],false))
  report.testResults[0].assertionResults[0].status = 'pending'
  assert.throws(() => verifyUnits(report,[name],true))
})

test('delta detects edits, additions, deletions and reversions in an uncommitted tree', () => {
  const before = {'src/core/loop.ts':'a','removed':'b','same':'c'}
  const after = {'src/core/loop.ts':'b','added':'a','same':'c'}
  assert.deepEqual(diffFiles(before,after),['added','removed','src/core/loop.ts'])
  const old = {files:before, hashes:{tests:'abc'}, dist:'d'}
  const docs = {...before,'docs/note.md':'1'}
  const check = (files, hash='abc', dist='d', opts={}) => deltaPlan(old,files,{tests:hash},dist,opts)
  assert.equal(check(docs).staticOnly,true)
  assert.equal(check(before).staticOnly,true)
  assert.equal(deltaPlan({...old,failedSince:true},docs,old.hashes,'d',{}).staticOnly,false)
  for (const change of [check(after),check(docs,'abcd'),check(docs,'abc','new'),
    check(docs,'abc','d',{fresh:true}),check({...docs,'tests/browser/support.ts':'1'})])
    assert.equal(change.staticOnly,false)
})

test('session costs distinguish attempts, cache hits, samples and local checks', () => {
  const runs = [
    {mode:'dev',ms:200},
    {mode:'final',regression:true,ms:700,status:'failed',browserExecuted:2},
    {mode:'delta',regression:true,ms:600,browserExecuted:1,browserReused:2,samples:3,measurements:1},
    {mode:'delta',ms:10,staticOnly:true},
  ]
  const result = summarize(runs)
  assert.equal(result.ms,1510)
  assert.equal(result.regressions,2)
  assert.equal(result.measurements,1)
  assert.equal(result.samples,3)
  assert.equal(result.browserReused,2)
  assert.equal(result.browserExecuted,3)
  assert.equal(result.failures,1)
})

test('a diagnostic receipt only matches the same suite, filter and inputs', () => {
  const dir = mkdtempSync(join(tmpdir(),'farm-local-'))
  const file = join(dir,'pass.json')
  const path = 'tests/unit/loop.test.ts'
  const options = {local:true,name:'retains'}
  const key = testKey(path,'build',options)
  try {
    const cache = receipts(file,false,dir)
    cache.passed([path],key)
    cache.commit()
    const sources = {}
    const reload = receipts(file,false,dir,sources)
    assert.deepEqual(reload.pending([path],testKey(path,'build',options)),[])
    assert.equal(sources[path],dir)
    for (const other of [testKey(path,'build',{}),testKey(path,'build',{local:true}),
      testKey(path,'build',{...options,name:'other'}),testKey(path,'new',options)])
      assert.ok(!reload.reusable(path,other))
    assert.ok(!receipts(file,true,dir).reusable(path,key))
  } finally {
    if (existsSync(file)) unlinkSync(file)
    rmdirSync(dir)
  }
})

test('snapshot integrity and runtime edits preserve the cumulative gate', () => {
  const snapshot = 'package.json'
  const checksum = digest([snapshot])
  assert.throws(() => previousSnapshot([]))
  assert.throws(() => previousSnapshot([{snapshot,checksum:'invalid'}]))
  assert.equal(previousSnapshot([{snapshot,checksum},{mode:'dev'}]).name,'slow-life-farm')
  const docs = 'docs/TEST_STRATEGY.md'
  const change = 'src/core/loop.ts'
  const before = fileHashes([docs,change])
  const delta = deltaPlan({files:before,hashes:{tests:'old'}},{...before,[change]:'modified'},{tests:'new'},null,{})
  assert.deepEqual(delta.changed,[change])
  const result = plan(['scripts/test-lifecycle.mjs',...delta.changed],{task:'phase',scope:['infra']})
  assert.equal(result.functional,'T2 Extended')
  assert.equal(result.performance.tier,'P2')
  checkUnits(result,core)
  includes(result,'movement')
  assert.ok(result.smoke.some(([,id]) => id === 'SAVE-01'))
})

test('VA-03A keeps live contact, tea and fishing coverage for shared hands', () => {
  const selected = plan(['src/render/hands.ts','src/render/tea.ts','src/render/careRig.ts',
    'src/render/fishingRig.ts'], { task:'sub-phase', scope:['hands','animals','world','fishing'] })
  assert.equal(selected.tier,'T2')
  checkUnits(selected,[...core,'hands','bonding','fixtures'])
  for (const suite of ['hands','animals','fixtures','fishing']) includes(selected,suite)
})

test('VA-04 keeps the dock, both G05 decisions, two-hand rig and mirror tests', () => {
  for (const file of ['water', 'rodModel']) {
    const path = 'src/render/' + file + '.ts'
    const result = plan([path], { patches: { [path]: ['const x = 1'] } })
    assert.equal(result.tier, 'T2')
    assert.equal(result.performance.route, 'dock')
    for (const journey of ['fishing','hands']) includes(result,journey)
    checkUnits(result,[...core,'hands'])
    assert.ok(!result.exclude.some(([, title]) => /G05|G02 locked/.test(title)))
    if (file === 'water') {
      assert.equal(result.performance.tier, 'P2')
      checkUnits(result,['graphics','surroundings'])
      for (const journey of ['scene','surroundings']) includes(result,journey)
    }
  }
})

test('VA-06 animal surface and motion affect care and herd journeys', () => {
  for (const file of ['animalCoat','animalMotion']) {
    const result = plan(['src/render/' + file + '.ts'], { task:'sub-phase' })
    for (const spec of ['animals','depth']) includes(result,spec)
    checkUnits(result,['expansion','graphics','bonding'])
  }
})

test('VA-08 keeps rain and ambient changes on W06/W07 and the scene smoke', () => {
  for (const name of ['ambient.ts','traces.ts','water.ts','batch.ts','terrain.ts','Lake.tsx']) {
    const result = plan(['src/render/'+name],{task:'sub-phase'})
    checkUnits(result,['surroundings','graphics'])
    includes(result,'scene')
    includes(result,'surroundings')
  }
})

test('VA-08A layout, panel, decorations and kitchen retain the cabin journeys',()=>{
  const p=plan(['src/world/cabin.ts','src/render/interior.ts','src/world/decor.ts','src/render/kitchen.ts'],
    {task:'sub-phase',perf:'P2',route:'cabin'})
  assert.equal(p.tier,'T2')
  assert.equal(p.performance.route,'cabin')
  checkUnits(p,[...core,'fixtures','world','decor','cooking'])
  for(const suite of ['fixtures','decor','cooking','target','loading']) includes(p,suite)
})

test('UI-01 cozy panel and local artwork retain inventory, controls and save coverage', () => {
  for (const file of ['Entrance.tsx', 'Settings.tsx', 'hud.css', 'mobile.css', 'viewport.ts', 'cozy/mobile.css', 'cozy/sprint.webp', 'play.ts', 'cozy/Cozy.tsx', 'cozy/theme.css', 'cozy/bag.webp', 'cozy/fonts/be-vietnam-pro-latin-500-normal.woff2']) {
    const result = plan(['src/ui/' + file], { task: 'sub-phase' })
    assert.equal(result.tier, 'T2')
    checkUnits(result, core)
    includes(result, 'inventory')
    includes(result, 'controls')
  }
})

test('P10 plot actions retain gardening, input targeting and inventory journeys', () => {
  const p = plan(['src/farm/plotActions.ts', 'src/ui/Garden.tsx', 'src/input/input.ts', 'src/world/interaction.ts'])
  checkUnits(p, ['farm', 'gardening', 'target', 'input'])
  for (const suite of ['gardening', 'target', 'inventory']) includes(p, suite)
})

test('UI-04 compact layout fixes select the small landscape regression', () => {
  for (const file of ['mobile.css', 'cozy/mobile.css', 'inventory.css']) {
    const result = plan(['src/ui/' + file], {task:'fix'})
    includes(result, 'inventory')
    assert.match('chromium inventory.spec.ts Mobile V3.3 UI-04 small landscape', new RegExp(browserFilter(result)[1]))
  }
})

test('UI-01A keeps the controls contracts and gameplay guards for pointer lock edits', () => {
  const p = plan(['src/input/pointerLock.ts'], {task:'sub-phase'})
  checkUnits(p, [...core,'input','controls'])
  for (const spec of ['controls','fishing','inventory','farm','contact']) includes(p,spec)
})

test('UI-02 shell, wheel, tutorial and motion include controls, loading and persistence', () => {
  const result = plan(['src/ui/App.tsx','src/ui/ContextActions.tsx','src/ui/Tutorial.tsx',
    'src/ui/viewport.ts','src/ui/Saves.tsx','src/ui/Garden.tsx','src/input/pointerLock.ts',
    'src/input/browser.ts','src/persistence/settings.ts'], { task:'sub-phase' })
  assert.equal(result.tier,'T2')
  for (const name of ['loading','controls','inventory','farm','fishing']) includes(result,name)
  checkUnits(result,[...core,'input','controls','camera'])
})

test('UI-03 previews and hold bars include stock, save, fishing and the shared UI journeys', () => {
  const p = plan(['src/ui/stock.ts','src/ui/Progress.tsx'], {task:'sub-phase'})
  checkUnits(p,[...core,'inventory'])
  for (const suite of ['inventory','controls','farm','animals','fishing']) includes(p,suite)
  assert.match('chromium inventory.spec.ts Touch UI-03 C12 I05', new RegExp(browserFilter(p)[1]))
})

test('UI-03 stock and kitchen changes retain both panel inputs and the pending catch', () => {
  const p = plan(['src/ui/Inventory.tsx','src/ui/Fishing.tsx','src/ui/Kitchen.tsx',
    'src/ui/mobile.css','tests/browser/inventory.spec.ts'], {task:'sub-phase'})
  includes(p,'inventory')
  const filter = new RegExp(browserFilter(p)[1])
  for (const name of ['Mouse UI-03 panels', 'Touch UI-03 panels', 'UI-03 C12 I05 one matching','UI-03 H09 complete ingredients'])
    assert.match('chromium inventory.spec.ts ' + name,filter)
})

test('UI-04 keeps touch, hybrid, settings and inventory coverage on the shared HUD', () => {
  const result = plan(['src/input/controls.ts','src/input/browser.ts','src/ui/mobile.css',
    'src/ui/Settings.tsx','src/ui/viewport.ts'], {task:'sub-phase'})
  checkUnits(result,['controls','input'])
  for (const name of ['controls','inventory','fishing','movement']) includes(result,name)
  const filter = new RegExp(browserFilter(result)[1])
  assert.match('chromium controls.spec.ts UI-04 mobile U06 portrait layout', filter)
  assert.match('chromium controls.spec.ts UI-04 mobile P03 three finger', filter)
  for (const name of ['animal care','field checks plot actions','field checks rod and cancel'])
    assert.match('chromium controls.spec.ts UI-04 landscape cards '+name,filter)
})

test('UI-05 keeps keyboard, accessibility settings and save layers on the UI route', () => {
  const result = plan(['src/ui/App.tsx', 'src/ui/Controls.tsx', 'src/persistence/settings.ts'], {task:'sub-phase'})
  checkUnits(result,['controls','camera'])
  for (const name of ['inventory','controls','fishing']) includes(result,name)
  assert.match('chromium inventory.spec.ts UI-05 SaveAlert remapped Tab',new RegExp(browserFilter(result)[1]))
  for (const name of [
    'U06 U07 keyboard layers', 'U03 U04 I01 S03 remapped Tab', 'touch zoom U06 U07',
    'U03 U04 wide HUD and portrait handoff', 'U03 U04 responsive desktop', 'U03 U04 responsive compact',
    'U03 U04 zoom 200% desktop', 'U03 U04 zoom 200% compact',
  ])
    assert.match('chromium controls.spec.ts UI-05 '+name,new RegExp(browserFilter(result)[1]))
})

test('PF-01 replay follows the loop, session and shared peak fixture without duplicate suites', () => {
  for (const file of ['src/core/loop.ts','src/farm/session.ts','tests/fullFarm.ts']) {
    const result = plan([file],impact([file]))
    assert.equal(result.unit.filter(s => s === 'tests/unit/replay.test.ts').length,1)
    if (file === 'tests/fullFarm.ts') includes(result,'depth')
  }
})

test('LANG-03 follows UI and catalogue edits', () => {
  const result = plan(['src/ui/i18n/en.json'])
  includes(result,'i18n')
  checkUnits(result,['i18n'])
})

test('Phase 16 cloud storage and pairing select both local and linked save journeys', () => {
  for (const file of ['src/persistence/world.ts','src/persistence/cloud.ts','src/ui/CloudPanel.tsx',
    'api/cloud.mjs','server/cloud.mjs','tests/cloud-api.test.mjs']) {
    const result = plan([file])
    includes(result,'cloud')
    includes(result,'inventory')
  }
})
