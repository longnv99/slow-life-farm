import assert from 'node:assert/strict'
import { existsSync, readFileSync, mkdtempSync, unlinkSync, rmdirSync } from 'node:fs'
import { test } from 'node:test'
import { browserFilter, modules, selectTests } from './test-strategy.mjs'

import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { impact } from './test-impact.mjs'
import { environmentInputs, exclusive, receipts, verifyCases, workers } from './test-runtime.mjs'
import { spawnSync } from 'node:child_process'

const core = ['save', 'loop', 'farm', 'farm-session', 'fishing']
const checkUnits = (result, names) => {
  for (const name of names) assert.ok(result.unit.includes('tests/unit/' + name + '.test.ts'), name)
}
const plan = (files, options) => selectTests({ files, ...options })
const includes = (result, spec) => assert.ok(result.browser.includes('tests/browser/' + spec + '.spec.ts'), spec)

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
  assert.equal(result.browser.length, 8)
  assert.deepEqual(result.smoke, [])
  assert.deepEqual(result.projects, ['chromium'])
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

test('PA-04 rig changes exercise grip, farm actions and the existing rod', () => {
  for (const path of ['src/render/hands.ts', 'src/render/handModel.ts', 'src/render/fishingRig.ts', 'src/render/hoeRig.ts', 'src/render/wateringRig.ts', 'src/render/harvestBasket.ts', 'tests/garden-actions.mjs', 'tests/hands.mjs', 'tests/hand-cost.mjs']) {
    const result = plan([path])
    assert.equal(result.tier, 'T2')
    for (const name of ['hands', 'camera', 'movement', 'farm', 'fishing']) includes(result, name)
    assert.equal(plan([path, 'src/render/Lake.tsx']).tier, 'T2')
  }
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
