import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { selectTests } from './test-strategy.mjs'

import { impact, unitDependencies } from './test-impact.mjs'
import { description, distHash, exclusive, fingerprint, json, receipts, run, digest, workers, loadSample } from './test-runtime.mjs'

import { changedLines, estimate, softwareEstimate } from './test-history.mjs'
import { measure, perfContext } from './test-performance.mjs'
import { deltaPlan, fileHashes, finishRun, history, localPlan, previousSnapshot,
  runStorage, summarize, testKey, validateMode, verifyUnits } from './test-lifecycle.mjs'

import { browserRuns, discover, prepare } from './test-browser.mjs'
import { detect, verifiedProject } from './test-environment.mjs'
import { counts } from './test-hybrid.mjs'
import { checkResume, combine, guard, portableSource, store, writeQueue } from './test-handoff.mjs'
import { performancePlan } from './test-policy.mjs'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 16 * 1024 ** 2 })
const read = path => readFileSync(path, 'utf8')
const names = (...args) => git(...args).split('\0').filter(Boolean)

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

function queuePlan({ cases, measurement, full }) {
  const performance = performancePlan({files:[], perf:measurement?.tier,
    route:measurement?.tier === 'P3' ? undefined : measurement?.route})
  return { tier:full ? 'T3' : 'T1', functional:'Hardware follow-up only', performance,
    reasons:['Pending IDs only. No transfer of Cloud PASS receipts.'],
    fullReasons:full ? ['Pending T3 checks from the original request'] : [],
    projects:[...new Set(cases.map(t => t.project))], browser:[], unit:[], smoke:[] }
}

const pendingPath = session => 'test-results/checkpoint-' + session + '.json'
const noPass = status => !['PASS','CACHED_PASS'].includes(status)

async function execute(plan, options, diff) {
  const full = plan.tier === 'T3'
  const regression = full || plan.tier === 'T2'
  const benchmark = plan.performance.tier !== 'P0'
  const build = plan.projects.length > 0 || benchmark
  const machine = options.machine = await detect(options,plan.projects,benchmark)
  const canMeasure = benchmark && verifiedProject(machine,'chromium')
  const capable = plan.projects.some(p => verifiedProject(machine,p))
  const load = !options.workers && capable ? await loadSample() : undefined
  if (options.workers && !['1','2'].includes(options.workers)) throw Error('Use --workers 1 or 2')
  const count = options.functionalWorkers = capable ?
    Number(options.workers ?? workers(undefined,undefined,undefined,load)) : 1
  const units = full && !options.queuePlan ? diff.catalog.filter(path => path.startsWith('tests/unit/')) : plan.unit
  const specs = full ? [] : plan.browser
  if (options.baseline && (!['P1','P2'].includes(plan.performance.tier) || diff.files.length ||
    diff.base !== git('rev-parse','HEAD').trim())) throw Error('--baseline requires clean HEAD and P1 or P2')
  if (options.baseline && !options.conditions) throw Error('Provide --conditions for a reusable performance baseline')
  const steps = ['static']
  const checks = regression && !options.queuePlan ? ['test:strategy','typecheck','lint'] : options.mode === 'dev' ? ['typecheck','lint'] : []
  steps.push(...checks)
  if (units.length) steps.push('vitest')
  if (build) steps.push('build')
  if (plan.projects.length) steps.push('playwright')
  if (benchmark) steps.push(plan.performance.tier)
  const fresh = full || !!options.fresh || !!process.env.CI || !!options.diagnostic
  const reuse = []
  const {cost} = options
  const cwd = cost?.run
  const hash = (build || units.length || checks.length) ? fingerprint() : null
  const dependencies = units.length ? unitDependencies(units.filter(existsSync),hash.inputs) : new Map()
  const unitCommon = units.length && digest(hash.inputs.filter(f =>
    !/^src\/.*\.tsx?$/.test(f) && !/\.(test|spec)\.ts$/.test(f)),hash.environment)
  // Hash once for plan, pending and receipt. stable() still independently
  // checks the entire input set before publishing receipts.
  const unitKeys = new Map()
  function unitKey(path) {
    if (!unitKeys.has(path)) unitKeys.set(path,testKey(path,dependencies.get(path) ?
      digest(dependencies.get(path),unitCommon) : hash.shared,options))
    return unitKeys.get(path)
  }
  const initialDist = build && distHash()
  const {receiptFile,resumable} = runStorage(options)
  const cache = receipts(receiptFile,fresh,cwd,cost?.sources)
  const ready = initialDist && cache.reusable('build',hash.build + initialDist)
  if (!fresh && hash) {
    for (const step of checks) if (cache.reusable(step, hash.tests)) reuse.push(step)
    if (ready) {
      reuse.push('build')
      const perf = perfContext(plan.performance,options,diff,hash.build,initialDist)
      if (perf?.current) reuse.push('measurement')
      if (perf?.previous) reuse.push('baseline')
    }
    for (const path of units) if (existsSync(path) && cache.reusable(path,unitKey(path))) reuse.push(path)
  }
  const forecast = options.name || options.queuePlan ? null : estimate(plan)
  const prior = regression && history(options.session).findLast(r => r.regression)
  const key = digest([], [hash?.tests,machine,options.intent,options.name,options.suite,options.queuePlan,
    diff.base,plan.tier,plan.unit,plan.browser,plan.projects,plan.smoke,plan.exclude,plan.performance,
    count,options.baseline,options.diagnostic,!!options.hardwareOnly])
  if (cost) Object.assign(cost, { functional:plan.functional, performance:plan.performance.tier,
    workers:Number(count), regression, forecast, staticOnly:options.delta?.staticOnly, machine,
    diagnostic:!!options.diagnostic, checks:{}, queueSessions:options.queuePlan?.sessions })
  const attempts = options.attempts = guard('test-results/failures.json',options.reason)
  let cases = [], discoveryError
  if (plan.projects.length) {
    try {
      cases = options.plan || options.list ? discover(plan,options,cwd) :
        await attempts.check('discovery',key,cwd,() => discover(plan,options,cwd))
    } catch (error) {
      if (options.plan || options.list) throw error
      discoveryError = error
      cost.incomplete = true
    }
  }
  if (options.review && cases.length > 2) throw Error('Narrow --name to one or two review cases')
  const selected = prepare(cases,options,build && digest([],[hash.shared,initialDist]),ready ? cache : null)
  const allocation = { ...selected.preview,
    estimateFromD107:machine.browsers.chromium?.type === 'software' ? softwareEstimate(selected.rows.filter(t => t.run && t.project === 'chromium')) : undefined,
    measurement:!benchmark ? 'none' : canMeasure ? 'local' : 'DEFERRED_HARDWARE' }
  console.log(JSON.stringify({stage:options.stage, mode:options.mode, session:options.session,
    previousRegression:prior ? {run:prior.run,status:prior.status,ms:prior.ms,
      browserExecuted:prior.browserExecuted,browserReused:prior.browserReused,unitPassed:prior.unitPassed} : undefined,
    delta:options.delta, name:options.name, ...plan, estimateFromPB05A:forecast, reuse, load, base:diff.base, files:diff.files, steps, fresh,
    workers:{ functional:count, exclusive:1 }, machine, allocation },null,2))
  if (options.plan) return
  const changedSuites = diff.files.filter(f => /^tests\/.+\.(test|spec)\.ts$/.test(f))
  for (const file of [...changedSuites,...specs,...units]) {
    if (!existsSync(file)) throw Error('Missing suite: ' + file + '. Review mappings and removed tests.')
  }
  if (plan.performance.tier === 'P3' && !options.list) console.log('FULL PERFORMANCE —',plan.performance.reasons.join(' / '))
  if (full && !options.list) console.log('FULL TEST —',plan.fullReasons.join(' / '))
  console.log('Test output:',cwd)
  if (plan.projects.length) {
    console.log('Selected:',cases.length,'including',cases.filter(exclusive).length,'exclusive')
    console.log('[browser forecast]',allocation.new,'new,',allocation.reusable,'reusable,',allocation.hardware,'require hardware')
  }
  if (options.list) {
    if (!plan.projects.length && !benchmark) throw Error('No browser tests in this plan')
    for (const t of selected.rows) console.log(t.run ? '[run]' : '[hardware]',description(t))
    return
  }
  if (!benchmark && !diff.files.length && plan.tier === 'T0' && !options.delta) throw Error('Empty diff. Supply --base or --scope.')
  const step = async (name,inputs,fn) => {
    cost.checks[name] = 'FAIL'
    await attempts.check(name,inputs,cwd,fn)
    cost.checks[name] = 'PASS'
  }
  await step('static',digest([], [diff.base,fileHashes(diff.files)]),() => checkStatic(diff))
  if (!hash) {
    if (options.delta?.openCheckpoint) {
      cost.partial = true
      process.exitCode = 2
      console.warn('Static delta verified. Prior checkpoint is still open.')
    }
    return
  }
  const progress = pendingPath(options.session)
  if (resumable) checkResume(existsSync(progress) && json(progress),{
    resume:options.resume, fresh, key, dist:initialDist, queue:!!options.queuePlan,
  })
  const head = git('rev-parse','HEAD').trim()
  const inputs = fileHashes([...hash.inputs,...diff.files])
  // Never mutate an input queue. A partial follow-up gets a new file
  // containing only its outstanding IDs and measurement.
  const queuePath = options.queuePlan ? resolve(cwd,'remaining.json') :
    resolve('test-results','hardware-' + options.session + '.json')
  const state = { base:diff.base,head,intent:options.intent,files:inputs,hashes:hash,plan,related:diff.related,
    helpers:diff.helpers,evidence:cwd,sources:cost.sources,browserCases:cases.map(t => t.id) }
  const meta = { session:options.session,base:diff.base,head,source:portableSource(hash.inputs),tier:plan.tier,
    measurement:benchmark ? {tier:plan.performance.tier,route:plan.performance.route,base:diff.base,conditions:options.conditions} : undefined }
  const reportPath = cost.results = resolve(cwd,'results.json')
  let expectedDist, perf, runKey, changed, completed = false
  const stable = () => (!expectedDist || distHash() === expectedDist) && hash.tests === fingerprint().tests
  const checkpoint = (active = true) => {
    const rows = selected.rows
    cost.classification = counts(rows)
    cost.failuresByGroup = Object.fromEntries([...new Set(rows.filter(t => t.result === 'FAIL').map(t => t.failure ?? 'previous'))]
      .map(g => [g,rows.filter(t => t.result === 'FAIL' && (t.failure ?? 'previous') === g).length]))
    store(reportPath,{ machine,allocation,checks:cost.checks,counts:cost.classification,cases:rows })
    if (resumable) {
      if (build && !discoveryError) cost.hardware = writeQueue(queuePath,rows,meta)
      const data = { active, key, queue:!!options.queuePlan, run:cwd, results:reportPath, hardware:cost.hardware, completed,
        state:{...state,dist:expectedDist,partial:!completed} }
      store(progress,{ ...data,checksum:digest([],data) })
    }
    if (active && !options.diagnostic && stable()) cache.commit()
  }
  try {
    checkpoint()
    const npm = (...args) => run([process.env.npm_execpath,'run',...args])
    for (const name of checks) {
      if (cache.pending([name],hash.tests).length) {
        await step(name,hash.tests,() => npm(name))
        cache.passed([name],hash.tests)
      } else cost.checks[name] = 'CACHED_PASS'
    }
    if (units.length) {
      const pending = units.filter(path => cache.pending([path],unitKey(path)).length)
      cost.unitFilesReused = units.length - pending.length
      if (pending.length) {
        const out = resolve(cwd,'vitest.json')
        const filter = options.name ? ['-t',options.name.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&')] : []
        await step('vitest',digest(pending,[hash.shared,filter]),async () => {
          try {
            await npm('test','--',...(full ? [] : pending),...filter,'--allowOnly=false','--reporter=default','--reporter=json','--outputFile=' + out)
          } finally {
            if (existsSync(out)) cost.unitPassed = json(out).numPassedTests
            else cost.incomplete = true
          }
          verifyUnits(json(out),pending,!!options.name)
        })
        for (const path of pending) cache.passed([path],unitKey(path))
      } else cost.checks.vitest = 'CACHED_PASS'
    }
    if (build && options.hardwareOnly && !capable && !canMeasure && !discoveryError) {
      // No eligible project. Preserve the queue and return incomplete, not
      // a build failure or an empty success.
      if (benchmark) cost.checks.measurement = 'DEFERRED_HARDWARE'
    } else if (build) {
      let dist = distHash()
      if (cache.pending(['build'],hash.build + dist).length) {
        await step('build',hash.build,async () => {
          await npm('build')
          dist = distHash()
          if (!dist) throw Error('Missing dist/index.html')
        })
        cache.passed(['build'],hash.build + dist)
      } else cost.checks.build = 'CACHED_PASS'
      expectedDist = dist
      runKey = digest([],[hash.shared,dist])
      perf = perfContext(plan.performance,options,diff,hash.build,dist)
      if (discoveryError) throw discoveryError
      if (cases.length) {
        selected.keys = prepare(cases,options,runKey).keys
        await browserRuns(options,selected,Number(count),cache,perf,checkpoint)
      }
      if (benchmark) {
        if (!canMeasure) cost.checks.measurement = 'DEFERRED_HARDWARE'
        else if (cost.incomplete || selected.rows.some(t => noPass(t.result))) cost.checks.measurement = 'UNVERIFIED'
        else {
          await step('measurement',digest([], [runKey,machine.browsers.chromium,plan.performance,diff.base,options.conditions,options.baseline]),() =>
            measure(plan.performance,options,diff,hash.build,dist,cwd,perf))
          if (cost.reviewOpen) cost.checks.measurement = 'UNVERIFIED'
          else if (perf?.current && !cost.samples) cost.checks.measurement = 'CACHED_PASS'
          meta.measurement = undefined
        }
      }
    }
    completed = !cost.incomplete && !options.diagnostic && !selected.rows.some(t => noPass(t.result) ||
      (!options.local && t.requireHardware)) && (!benchmark || canMeasure)
  } finally {
    changed = !stable()
    if (changed) {
      completed = false
      cost.incomplete = true
      for (const t of selected.rows) if (!noPass(t.result)) t.result = 'UNVERIFIED'
    } else if (!options.diagnostic) cache.commit()
    checkpoint(false)
    if (cost.hardware) console.log('[hardware]',JSON.stringify(cost.hardware))
  }
  if (changed) throw Error('Inputs or dist changed during the run. Recompute the plan.')
  if (!completed) {
    cost.partial = true
    const failed = cost.incomplete || cost.classification.FAIL
    process.exitCode = failed ? 1 : 2
    console.error(cost.browserError || 'Incomplete coverage. Inspect ' + reportPath)
    return
  }
  perf?.publish?.()
  if (resumable && !options.queuePlan) return { ...state,dist:expectedDist,browserHash:digest([],[runKey,machine.browsers,count]),reviewOpen:cost.reviewOpen,routes:cost.routes }
}

async function main(started) {
  const string = { type: 'string' }
  const flag = { type: 'boolean' }
  const { values, tokens } = parseArgs({ tokens:true, options: {
    review:flag, environment:string, renderer:string, diagnostic:flag, resume:flag, hardwareOnly:flag,
    project:{type:'string',multiple:true}, queue:{type:'string',multiple:true}, mode:string, session:string, reason:string, name:string, suite:{ type:'string', multiple:true },
    baseline: flag, perf: string, route: string, conditions: string,
    fresh: flag, plan: flag, list: flag, base: string, tier: string, task: string, workers: string,
    scope: { type: 'string', multiple: true },
  } })
  if (tokens.filter(t => t.name === 'mode').length > 1) throw Error('Use one lifecycle mode')
  values.mode ??= 'final'
  values.local = validateMode(values)
  if (process.env.FARM_REVIEW) throw Error('Use test:targeted --review instead of setting FARM_REVIEW')
  if (values.review) {
    if (values.mode !== 'targeted' || !values.name || !values.suite?.[0].startsWith('tests/browser/'))
      throw Error('--review needs one targeted browser suite and --name')
    values.diagnostic = true
  }
  if (values.mode === 'report') {
    const runs = history(values.session)
    const path = pendingPath(values.session)
    const checkpoint = existsSync(path) ? json(path) : null
    if (!runs.length && !checkpoint) throw Error('No runs for this session')
    const pending = checkpoint && !checkpoint.completed ? {active:checkpoint.active,results:checkpoint.results,hardware:checkpoint.hardware} : null
    const attempts = counts(runs)
    const browserAttempts = Object.fromEntries(Object.keys(attempts).map(status =>
      [status,runs.reduce((n,r) => n + (r.classification?.[status] ?? 0),0)]))
    console.log(JSON.stringify({ session:values.session, totals:summarize(runs), attempts, browserAttempts, pending, runs },null,2))
    return
  }
  if (!values.plan && !values.list) {
    mkdirSync('test-results',{recursive:true})
    writeFileSync(lock, String(process.pid), { flag:'wx' })
    locked = true
  }
  if (values.queue) {
    if (!values.hardwareOnly || values.mode !== 'final' || values.diagnostic || values.baseline ||
        ['scope','tier','task','base','route','perf'].some(k => values[k])) throw Error('Use test:hardware -- --queue <file> without selection flags')
    const queue = values.queuePlan = combine(values.queue.map(json),portableSource(fingerprint().inputs))
    if (queue.measurement) {
      values.base = queue.measurement.base
      values.conditions ??= queue.measurement.conditions
      if (queue.measurement.conditions && values.conditions !== queue.measurement.conditions) throw Error('Hardware conditions differ from queue')
    }
    values.session ??= 'hardware-' + digest([],queue).slice(0,12)
  }
  let previous
  if (values.mode === 'delta') {
    const path = pendingPath(values.session)
    if (existsSync(path)) {
      const {checksum,...last} = json(path)
      if (digest([],last) !== checksum || last.active) throw Error('Interrupted or damaged checkpoint. Inspect before resuming.')
      if (last.queue) throw Error('Queue checkpoints require test:hardware with the original --queue, not delta.')
      if (!last.completed) previous = last.state
    }
    previous ??= previousSnapshot(history(values.session))
  }
  if (previous) Object.assign(values,previous.intent,{base:previous.base})
  if (['phase', 'milestone'].includes(values.task) && !values.base) {
    throw Error('Closing a phase or milestone requires --base <commit before the first step>.')
  }
  const diff = changes(values.base)
  if (values.queuePlan?.measurement && values.base !== diff.base) throw Error('Hardware baseline is not an ancestor')
  values.session ??= diff.base.slice(0,12)
  values.intent = Object.fromEntries(['scope','task','tier','perf','route','conditions','workers','hardwareOnly']
    .filter(k => values[k] !== undefined).map(k => [k,values[k]]))
  if (previous) {
    if (previous.base !== diff.base) throw Error('Base changed. Plan a new final validation.')
    const hash = fingerprint()
    const files = fileHashes([...hash.inputs,...diff.files])
    values.delta = deltaPlan(previous,files,hash,distHash(),values)
    if (previous.partial && values.delta.staticOnly) values.delta.openCheckpoint = true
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
  const plan = values.queuePlan ? queuePlan(values.queuePlan) : values.local ? localPlan(values,diff.catalog)
    : values.delta?.staticOnly ? selectTests({files:diff.files})
    : selectTests({ ...diff, task: values.task, tier: values.tier, perf: values.perf, route: values.route, scope })
  if (values.plan) return execute(plan,values,diff)
  mkdirSync('test-results', { recursive:true })
  const cost = values.cost = { session:values.session, mode:values.mode, stage:values.stage, base:diff.base,
    reason:values.reason, fresh:!!(values.fresh || process.env.CI || plan.tier === 'T3'),
    run:mkdtempSync(resolve('test-results/run-')), started, status:'failed', sources:{}, routes:[],
    measurements:0, samples:0, samplesReused:0, browserExecuted:0, delta:values.delta?.changed,
    selection:values.local ? {suite:values.suite,name:values.name,projects:plan.projects} : values.intent }
  if (values.list) return execute(plan,values,diff)
  let snapshot
  try {
    snapshot = await execute(plan,values,diff)
    cost.status = cost.partial ? process.exitCode === 1 ? 'failed' : 'partial' : values.queuePlan ? 'hardware-follow-up' : values.local ? 'diagnostic' : values.baseline ? 'baseline' :
      plan.tier === 'T0' ? 'static' : cost.reviewOpen ? 'review-open' : 'automated'
  } finally {
    const cached = (Object.keys(cost.sources).length || cost.browserReused || cost.unitFilesReused) &&
      !cost.browserExecuted && !cost.unitPassed && !cost.samples &&
      !Object.entries(cost.checks ?? {}).some(([k,v]) => k !== 'static' && v === 'PASS')
    cost.result = cost.status === 'failed' ? 'FAIL' :
      cost.partial || cost.reviewOpen || values.diagnostic || values.delta?.openCheckpoint ? 'UNVERIFIED' :
      cached ? 'CACHED_PASS' : 'PASS'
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
