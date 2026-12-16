import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { browserFilter, selectTests } from './test-strategy.mjs'

import { impact } from './test-impact.mjs'
import { browserKey, description, distHash, exclusive, fingerprint, json, receipts, run, verifyCases, workers, loadSample } from './test-runtime.mjs'

import { changedLines, estimate } from './test-history.mjs'
import { measure, perfContext } from './test-performance.mjs'
import { deltaPlan, fileHashes, finishRun, history, localPlan, previousSnapshot,
  selectCases, summarize, testKey, validateMode, verifyUnits } from './test-lifecycle.mjs'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 16 * 1024 ** 2 })
const read = path => readFileSync(path, 'utf8')
const names = (...args) => git(...args).split('\0').filter(Boolean)
const require = createRequire(import.meta.url)

// Only additions to the test command surface stay at infra risk.
function packageChanged(base) {
  const previous = JSON.parse(git('show', base + ':package.json'))
  return [git('show', ':package.json'), read('package.json')].some(raw => {
    const current = JSON.parse(raw)
    for (const key of Object.keys(current.scripts ?? {})) {
      if (key.startsWith('test:') && !Object.hasOwn(previous.scripts, key)) delete current.scripts[key]
    }
    return JSON.stringify(previous) !== JSON.stringify(current)
  })
}

function changes(ref) {
  const base = ref ? git('merge-base', 'HEAD', '--', ref).trim() : git('rev-parse','HEAD').trim()
  const diff = ['diff', '--no-renames', '--name-only', '-z']
  const untracked = names('ls-files', '--others', '--exclude-standard', '-z')
  const files = [...new Set([
    ...names(...diff, base, '--'), ...names(...diff, '--cached', 'HEAD', '--'),
    ...names(...diff, '--'), ...untracked,
  ])].sort()
  const packageRisk = files.includes('package.json') && packageChanged(base)
  const patches = files.some(f => f.startsWith('src/'))
    ? changedLines(git('diff','-U0','--no-renames',base,'--','src')) : {}
  return { base, files, untracked, packageRisk, patches, ...impact(files) }
}

function checkStatic({ base, files, untracked }) {
  for (const args of [[base], ['--cached'], []]) git('diff', '--check', ...args, '--')
  for (const path of files) {
    if (!existsSync(path)) continue
    if (path.endsWith('.json')) JSON.parse(read(path))
    if (untracked.includes(path) && /\.(md|mjs|ts|tsx|css|json)$/.test(path) && /[ \t]+$/m.test(read(path))) {
      throw Error('Trailing whitespace: ' + path)
    }
    if (!path.endsWith('.md')) continue
    for (const [, link] of read(path).matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(?:[a-z][\w+.-]*:|#|\/\/)/i.test(link)) continue
      const target = resolve(dirname(path), decodeURIComponent(link.split(/[?#]/)[0]))
      if (!existsSync(target)) throw Error('Broken link in ' + path + ': ' + link)
    }
  }
  console.log('Static checks passed.')
}

async function browserRuns(plan, options, cwd, workerCount, cache, key, perf) {
  for (const name of ['FISH_EVIDENCE', 'DEPTH_EVIDENCE', 'INVENTORY_EVIDENCE']) {
    if (process.env[name]) throw Error('Unset ' + name + ' to protect historical evidence.')
  }
  if (Object.keys(process.env).some(k => /^(?:FARM_ROUTE|FARM_SAMPLE_MS|.*_VIDEO)$/.test(k) && process.env[k]))
    throw Error('Run recording separately from the selector and measurements.')
  const reporter = resolve('scripts/test-reporter.mjs')
  const args = [require.resolve('@playwright/test/cli'), 'test', '--config', resolve('playwright.config.ts')]
  const full = plan.tier === 'T3'
  await run([...args, '--reporter=list,' + reporter, '--list',
    ...(full ? [] : ['--project=chromium']), ...browserFilter(plan)], cwd)
  const cases = selectCases(json(resolve(cwd, 'cases.json')).cases, options.name)
  for (const file of full ? [] : plan.browser) {
    if (!cases.some(t => 'tests/browser/' + t.file === file)) throw Error('Not collected: ' + file)
  }
  for (const [spec, title] of plan.smoke ?? []) {
    if (!cases.some(t => t.file === spec + '.spec.ts' && t.titles.join(' ').includes(title))) {
      throw Error('Missing smoke: ' + title)
    }
  }
  for (const name of plan.projects) {
    if (!cases.some(t => t.project === name)) throw Error('Missing project: ' + name)
  }
  console.log('Selected:', cases.length, 'including', cases.filter(exclusive).length, 'exclusive')
  const keys = new Map(cases.map(t => [t.id, testKey('tests/browser/' + t.file,key,options)]))
  const reusable = cases.filter(t => cache.reusable(t.id, keys.get(t.id))).length
  console.log('[browser forecast]', cases.length - reusable, 'new,', reusable, 'reusable')
  if (options.list) return
  const pending = new Set(cases.flatMap(t => cache.pending([t.id], keys.get(t.id))))
  options.cost.browserReused = cases.length - pending.size
  for (const project of new Set(cases.map(t => t.project))) {
    for (const isolated of [false, true]) {
      const group = cases.filter(t => t.project === project && pending.has(t.id) && exclusive(t) === isolated)
      if (!group.length) continue
      const folder = resolve(cwd, project + (isolated ? '-exclusive' : '-functional'))
      mkdirSync(folder)
      const list = resolve(folder, 'selected.txt')
      writeFileSync(list, group.map(description).join('\n'))
      const count = isolated ? 1 : Math.min(workerCount, group.length)
      console.log(folder, group.length, 'tests, workers:', count)
      const output = resolve(folder, 'cases.json')
      const capture = isolated && project === 'chromium' && perf?.capture &&
        group.some(t => t.file === 'depth.spec.ts' && t.titles.at(-1).includes(perf.capture))
      const save = t => cache.passed([t.id], keys.get(t.id))
      try {
        await run([...args, '--output', resolve(folder, 'artifacts'), '--reporter=list,' + reporter,
          '--workers=' + count, '--test-list', list], folder, 120000 + group.length * 420000, capture ? perf.env : process.env)
      } catch (error) {
        // Preserve independent passes only for a reported case failure. Never
        // convert a runner error, timeout, skip or partial group to success.
        if (existsSync(output)) {
          const { finished, status } = json(output)
          if (status === 'failed' && finished.some(t => ['failed', 'timedOut'].includes(t.status))) {
            for (const item of group) {
              const results = finished.filter(t => t.id === item.id)
              if (results.length === 1 && results[0].status === 'passed') save(item)
            }
          }
        }
        throw error
      } finally {
        if (existsSync(output)) options.cost.browserExecuted += json(output).finished.length
        else options.cost.incomplete = true
      }
      const report = json(output)
      verifyCases(group, report)
      if (capture) perf.captured = resolve(folder, 'measurement.json')
      group.forEach(save)
      for (const t of report.finished.sort((a, b) => b.duration - a.duration).slice(0, 3)) {
        console.log('[slowest]', t.duration + 'ms', description(group.find(item => item.id === t.id)))
      }
    }
  }
  console.log('Playwright PASS:', pending.size, 'executed,', cases.length - pending.size, 'reused')
}

async function execute(plan, options, diff) {
  const full = plan.tier === 'T3'
  const regression = full || plan.tier === 'T2'
  const load = !options.workers && plan.projects.length ? await loadSample() : undefined
  const count = options.workers ?? String(workers(undefined, undefined, undefined, load))
  if (!['1', '2'].includes(count)) throw Error('Use --workers 1 or 2')
  const specs = full ? [] : plan.browser
  const units = full ? [] : plan.unit
  const benchmark = plan.performance.tier !== 'P0'
  const build = plan.projects.length > 0 || benchmark
  if (options.baseline && (!['P1','P2'].includes(plan.performance.tier) || diff.files.length ||
    diff.base !== git('rev-parse','HEAD').trim())) throw Error('--baseline requires clean HEAD and P1 or P2')
  if (options.baseline && !options.conditions) throw Error('Provide --conditions for a reusable performance baseline')
  const steps = ['static']
  const checks = regression ? ['test:strategy', 'typecheck', 'lint'] : options.mode === 'dev' ? ['typecheck','lint'] : []
  steps.push(...checks)
  if (plan.unit.length) steps.push('vitest')
  if (build) steps.push('build')
  if (plan.projects.length) steps.push('playwright')
  if (benchmark) steps.push(plan.performance.tier)
  const fresh = full || !!options.fresh || !!process.env.CI
  const reuse = []
  if (options.plan && !fresh && (build || units.length || checks.length)) {
    const hash = fingerprint(), dist = distHash()
    const cache = receipts('test-results/pass.json', false)
    for (const step of checks) if (cache.reusable(step, hash.tests)) reuse.push(step)
    if (build && dist && cache.reusable('build',hash.build + dist)) {
      reuse.push('build')
      const perf = perfContext(plan.performance, options, diff, hash.build, dist)
      if (perf?.current) reuse.push('measurement')
      if (perf?.previous) reuse.push('baseline')
    }
    for (const path of units) if (existsSync(path) && cache.reusable(path, testKey(path,hash.shared,options))) reuse.push(path)
  }
  const forecast = options.name ? null : estimate(plan)
  const prior = regression && history(options.session).findLast(r => r.regression)
  console.log(JSON.stringify({ stage:options.stage, mode:options.mode, session:options.session,
    previousRegression:prior ? {run:prior.run,status:prior.status,ms:prior.ms,
      browserExecuted:prior.browserExecuted,browserReused:prior.browserReused,unitPassed:prior.unitPassed} : undefined,
    delta:options.delta, name:options.name, ...plan, estimateFromPB05A: forecast, reuse, load, base: diff.base, files: diff.files, steps, fresh,
    workers: { functional: Number(count), exclusive: 1 } }, null, 2))
  if (options.plan) return
  const changedSuites = diff.files.filter(f => /^tests\/.+\.(test|spec)\.ts$/.test(f))
  for (const file of [...changedSuites, ...specs, ...units]) {
    if (!existsSync(file)) throw Error('Missing suite: ' + file + '. Review mappings and removed tests.')
  }
  if (plan.performance.tier === 'P3' && !options.list) console.log('FULL PERFORMANCE —', plan.performance.reasons.join(' / '))
  if (full && !options.list) console.log('FULL TEST —', plan.fullReasons.join(' / '))
  const cwd = options.cost.run
  console.log('Test output:', cwd)
  if (options.list) {
    if (!plan.projects.length) throw Error('No browser tests in this plan')
    const hash = fingerprint(), dist = distHash()
    const cache = receipts('test-results/pass.json', fresh)
    const ready = dist && cache.reusable('build',hash.build + dist)
    const key = browserKey(require('@playwright/test').chromium, hash.shared + dist, count)
    return browserRuns(plan, options, cwd, Number(count), ready ? cache : receipts('test-results/pass.json',true), key)
  }
  const { cost } = options
  Object.assign(cost, { functional:plan.functional, performance:plan.performance.tier,
    workers:Number(count), regression, forecast, staticOnly:options.delta?.staticOnly })
  if (!benchmark && !diff.files.length && plan.tier === 'T0' && !options.delta) throw Error('Empty diff. Supply --base or --scope.')
  checkStatic(diff)
  if (plan.tier === 'T0' && !benchmark) return
  let cache, hash, expectedDist, perf, browserHash
  let changed, inputs
  try {
    hash = fingerprint()
    if (!options.local && !options.baseline) inputs = fileHashes([...hash.inputs,...diff.files])
    cache = receipts('test-results/pass.json', fresh, cwd, cost.sources)
    const npm = (...args) => run([process.env.npm_execpath, 'run', ...args])
    for (const step of checks) {
      if (cache.pending([step], hash.tests).length) {
        await npm(step)
        cache.passed([step], hash.tests)
      }
    }
    if (plan.unit.length) {
      const selected = full ? diff.catalog.filter(path => path.startsWith('tests/unit/')) : units
      const pending = selected.filter(path => cache.pending([path],testKey(path,hash.shared,options)).length)
      cost.unitFilesReused = selected.length - pending.length
      if (pending.length || full) {
        const out = resolve(cwd, 'vitest.json')
        const filter = options.name ? ['-t',options.name.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')] : []
        try {
          await npm('test', '--', ...(full ? [] : pending), ...filter, '--allowOnly=false', '--reporter=default', '--reporter=json', '--outputFile=' + out)
        } finally {
          if (existsSync(out)) cost.unitPassed = json(out).numPassedTests
          else cost.incomplete = true
        }
        verifyUnits(json(out),pending,!!options.name)
        for (const path of pending) cache.passed([path],testKey(path,hash.shared,options))
      }
    }
    if (build) {
      let dist = distHash()
      if (cache.pending(['build'], hash.build + dist).length) {
        await npm('build')
        dist = distHash()
        if (!dist) throw Error('Missing dist/index.html')
        cache.passed(['build'], hash.build + dist)
      }
      expectedDist = dist
      browserHash = browserKey(require('@playwright/test').chromium, hash.shared + dist, count)
      perf = perfContext(plan.performance, options, diff, hash.build, dist)
      if (plan.projects.length) await browserRuns(plan, options, cwd, Number(count), cache, browserHash, perf)
      await measure(plan.performance, options, diff, hash.build, dist, cwd, perf)
    }
  } finally {
    changed = (expectedDist && distHash() !== expectedDist) || (hash && hash.tests !== fingerprint().tests)
    if (!changed) cache?.commit()
  }
  if (changed) throw Error('Inputs or dist changed during the run. Recompute the plan.')
  perf?.publish?.()
  if (inputs) return { base:diff.base, head:git('rev-parse','HEAD').trim(), intent:options.intent,
    browserCases:plan.projects.length ? json(resolve(cwd,'cases.json')).cases.map(t => t.id) : [],
    files:inputs, hashes:hash, dist:expectedDist, browserHash, plan, related:diff.related, helpers:diff.helpers,
    evidence:cwd, sources:cost.sources, reviewOpen:cost.reviewOpen, routes:cost.routes }
}

async function main(started) {
  const string = { type: 'string' }
  const flag = { type: 'boolean' }
  const { values, tokens } = parseArgs({ tokens:true, options: {
    mode:string, session:string, reason:string, name:string, suite:{ type:'string', multiple:true },
    baseline: flag, perf: string, route: string, conditions: string,
    fresh: flag, plan: flag, list: flag, base: string, tier: string, task: string, workers: string,
    scope: { type: 'string', multiple: true },
  } })
  if (tokens.filter(t => t.name === 'mode').length > 1) throw Error('Use one lifecycle mode')
  values.mode ??= 'final'
  values.local = validateMode(values)
  if (values.mode === 'report') {
    const runs = history(values.session)
    if (!runs.length) throw Error('No runs for this session')
    console.log(JSON.stringify({ session:values.session, totals:summarize(runs), runs },null,2))
    return
  }
  if (!values.plan && !values.list) {
    mkdirSync('test-results',{recursive:true})
    writeFileSync(lock, String(process.pid), { flag:'wx' })
    locked = true
  }
  const previous = values.mode === 'delta' ? previousSnapshot(history(values.session)) : null
  if (previous) Object.assign(values,previous.intent,{base:previous.base})
  if (['phase', 'milestone'].includes(values.task) && !values.base) {
    throw Error('Closing a phase or milestone requires --base <commit before the first step>.')
  }
  const diff = changes(values.base)
  values.session ??= diff.base.slice(0,12)
  values.intent = Object.fromEntries(['scope','task','tier','perf','route','conditions','workers']
    .filter(k => values[k] !== undefined).map(k => [k,values[k]]))
  if (previous) {
    if (previous.base !== diff.base) throw Error('Base changed. Plan a new final validation.')
    const hash = fingerprint()
    const files = fileHashes([...hash.inputs,...diff.files])
    values.delta = deltaPlan(previous,files,hash,distHash(),values)
    if (values.delta.staticOnly) {
      diff.files = values.delta.changed
      values.stage = 'E'
      console.log('Documentation only. No new runtime acceptance or extension of previous results.')
    } else {
      // Include reverted paths, even when the current content matches Git base.
      diff.files = [...new Set([...diff.files,...values.delta.changed])].sort()
      Object.assign(diff,impact(diff.files))
    }
  }
  values.stage ??= values.baseline ? 'A' : ({dev:'B',targeted:'C'})[values.mode] ?? 'D'
  const scope = values.scope?.flatMap(value => value.split(','))
  const plan = values.local ? localPlan(values,diff.catalog)
    : values.delta?.staticOnly ? selectTests({files:diff.files})
    : selectTests({ ...diff, task: values.task, tier: values.tier, perf: values.perf, route: values.route, scope })
  if (values.plan) return execute(plan,values,diff)
  mkdirSync('test-results', { recursive:true })
  const cost = values.cost = { session:values.session, mode:values.mode, stage:values.stage, base:diff.base,
    reason:values.reason, fresh:!!(values.fresh || process.env.CI || plan.tier === 'T3'),
    run:mkdtempSync(resolve('test-results/run-')), started, status:'failed', sources:{}, routes:[],
    measurements:0, samples:0, samplesReused:0, browserExecuted:0, delta:values.delta?.changed,
    selection:values.local ? {suite:values.suite,name:values.name} : values.intent }
  if (values.list) return execute(plan,values,diff)
  let snapshot
  try {
    snapshot = await execute(plan,values,diff)
    cost.status = values.local ? 'diagnostic' : values.baseline ? 'baseline' :
      plan.tier === 'T0' ? 'static' : cost.reviewOpen ? 'review-open' : 'automated'
  } finally {
    cost.ms = Date.now()-started
    cost.stepsReused = Object.keys(cost.sources).filter(id => ['test:strategy','lint','typecheck','build'].includes(id)).length
    finishRun(cost,snapshot)
  }
}

const started = Date.now()
const lock = 'test-results/runner.lock'
let locked = false
try {
  await main(started)
} catch (error) {
  console.error(error.message)
  process.exitCode ||= 1
} finally {
  if (locked) unlinkSync(lock)
  console.log('[elapsed]', ((Date.now() - started)/1000).toFixed(2) + 's')
}
