import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { browserFilter, modules, selectTests } from './test-strategy.mjs'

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
  assert.equal(result.unit, 'all')
  for (const name of ['animals', 'depth', 'inventory', 'fishing', 'movement', 'camera', 'loading']) includes(result, name)
  assert.equal(result.browser.length, 7)
  assert.deepEqual(result.smoke, [])
  assert.deepEqual(result.projects, ['chromium'])
})

test('T2 covers farm clock via unit, pending save and fishing via smoke', () => {
  const result = plan([], { scope: ['infra'] })
  assert.equal(result.unit, 'all')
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
    assert.equal(plan([file, 'src/farm/session.ts']).tier, 'T3')
  }
  const fix = plan(['src/world/target.ts'], { task: 'fix' })
  assert.equal(fix.tier, 'T2')
  assert.equal(fix.unit, 'all')
  includes(fix, 'target')
})

test('PB-02 contact tests follow the input, presentation and inventory paths', () => {
  for (const path of ['src/world/contact.ts', 'src/render/contact.ts', 'src/render/hands.ts',
    'src/audio/farm.ts', 'src/world/interaction.ts', 'src/input/input.ts', 'src/ui/Inventory.tsx', 'src/farm/farm.ts']) {
    const planForFile = plan([path])
    assert.equal(planForFile.tier, 'T2')
    includes(planForFile, 'contact')
    assert.equal(plan([path, 'src/render/Lake.tsx']).tier, 'T3')
  }
})

test('PA-04 rig changes exercise grip, farm actions and the existing rod', () => {
  for (const path of ['src/render/hands.ts', 'src/render/handModel.ts', 'src/render/fishingRig.ts', 'src/render/hoeRig.ts', 'src/render/wateringRig.ts', 'src/render/harvestBasket.ts', 'tests/garden-actions.mjs', 'tests/hands.mjs', 'tests/hand-cost.mjs']) {
    const result = plan([path])
    assert.equal(result.tier, 'T2')
    for (const name of ['hands', 'camera', 'movement', 'farm', 'fishing']) includes(result, name)
    assert.equal(plan([path, 'src/render/Lake.tsx']).tier, 'T3')
  }
})

test('high-risk paths, unknown code and gates cannot be downgraded', () => {
  for (const file of ['src/persistence/world.ts', 'src/persistence/save.ts', 'src/core/loop.ts',
    'src/farm/session.ts', 'src/render/Lake.tsx', 'src/ui/App.tsx', 'src/new/module.ts',
    'tests/browser/support.ts', 'package.json', 'package-lock.json', 'vite.config.ts']) {
    assert.equal(plan([file], { task: 'fix', tier: 'T0' }).tier, 'T3', file)
  }
  assert.equal(plan(['package.json'], { packageRisk: false }).tier, 'T2')
  for (const task of ['phase', 'milestone', 'release', 'architecture']) {
    const result = plan(['README.md'], { task })
    assert.equal(result.tier, 'T3')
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
