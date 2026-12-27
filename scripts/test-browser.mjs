import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { chromium } from '@playwright/test'
import { browserFilter } from './test-strategy.mjs'
import { selectCases, testKey } from './test-lifecycle.mjs'
import { browserKey, description, digest, exclusive, json, run, verifyCases, verifyCoverage } from './test-runtime.mjs'
import { allocate, classify, counts, failureGroup, forecast, repeatWalk, stopWalk } from './test-hybrid.mjs'
import { resolveCases, store } from './test-handoff.mjs'
import { walkControl } from './test-environment.mjs'

const reporter = resolve('scripts/test-reporter.mjs')
const args = [createRequire(import.meta.url).resolve('@playwright/test/cli'), 'test', '--config', resolve('playwright.config.ts')]

export function discover(plan, options = {}, cwd) {
  if (!cwd) {
    mkdirSync('test-results',{recursive:true})
    cwd = mkdtempSync(resolve('test-results/list-'))
  }
  const filters = options.queuePlan ? [] : browserFilter(plan)
  const projects = plan.projects.map(project => '--project=' + project)
  execFileSync(process.execPath, [...args,'--reporter=' + reporter,'--list',...projects,...filters],
    { cwd, timeout:300000, stdio:['ignore','pipe','inherit'] })
  const cases = selectCases(json(resolve(cwd,'cases.json')).cases, options.name)
  if (new Set(cases.map(t => t.id)).size !== cases.length) throw Error('Duplicate browser IDs')
  if (options.queuePlan) return resolveCases(cases,options.queuePlan)
  for (const file of plan.browser === 'all' ? [] : plan.browser) {
    if (!cases.some(t => 'tests/browser/' + t.file === file)) throw Error('Not collected: ' + file)
  }
  for (const [spec,title] of plan.smoke ?? []) {
    if (!cases.some(t => t.file === spec + '.spec.ts' && t.titles.join(' ').includes(title)))
      throw Error('Missing smoke: ' + title)
  }
  for (const name of plan.projects) if (!cases.some(t => t.project === name)) throw Error('Missing project: ' + name)
  return cases
}

export function prepare(cases, options, key, cache) {
  const rows = allocate(cases,options.machine,options)
  // A change to another channel must neither grant nor invalidate this
  // project's receipt. Only bundled Chromium uses chromium.executablePath().
  // Cases in one spec share the same content fingerprint for this allocation.
  // Keep receipts per ID and never carry file digests into a later invocation.
  const specs = new Map()
  const keys = new Map(rows.map(t => {
    const workers = t.verified && !exclusive(t) ? options.functionalWorkers ?? 1 : 1
    const context = digest([], [key, resolve('.'), t.project, options.machine.host,
      options.machine.browsers[t.project], t.verified, workers])
    const projectKey = t.project === 'chromium' ? browserKey(chromium,context,workers) : context
    const spec = projectKey + ':' + t.file
    if (!specs.has(spec)) specs.set(spec,testKey('tests/browser/' + t.file,projectKey,options))
    return [t.id,specs.get(spec)]
  }))
  const reuse = rows.filter(t => t.run && cache?.reusable(t.id,keys.get(t.id))).length
  const info = forecast(rows)
  return { rows, keys, preview:{ ...info, new:info.now-reuse,reusable:reuse } }
}

// Split *before* launching workers. Never cancel a test or change its budget.
export function batches(rows) {
  const groups = []
  const split = (group, size, stage) => {
    for (let i = 0; i < group.length; i += size) groups.push({ stage, batch:group.slice(i,i+size) })
  }
  const pending = rows.filter(t => t.run && t.result === 'UNVERIFIED')
  for (const project of new Set(pending.map(t => t.project))) {
    const selected = pending.filter(t => t.project === project)
    split(selected.filter(t => t.pilot),3,'pilot')
    for (const isolated of [false,true]) {
      const group = selected.filter(t => !t.pilot && exclusive(t) === isolated)
      if (!selected[0].verified) {
        split(group.filter(t => t.group === 'walk'),1,'followup')
        split(group.filter(t => t.group === 'integrity'),4,'integrity')
        split(group.filter(t => !['walk','integrity'].includes(t.group)),5,'independent')
      } else split(group,isolated ? 4 : 12, isolated ? 'exclusive' : 'functional')
    }
  }
  return groups
}

export async function browserRuns(options, prepared, workerCount, cache, perf, checkpoint) {
  for (const name of ['FISH_EVIDENCE', 'DEPTH_EVIDENCE', 'INVENTORY_EVIDENCE']) {
    if (process.env[name]) throw Error('Unset ' + name + ' to protect historical evidence.')
  }
  if (Object.keys(process.env).some(k => /^(?:FARM_ROUTE|FARM_SAMPLE_MS|.*_VIDEO)$/.test(k) && process.env[k]))
    throw Error('Run recording separately from the selector and measurements.')
  const { cost, machine, attempts } = options
  const { rows, keys } = prepared
  const seen = []
  for (const t of rows.filter(t => t.run)) {
    const key = keys.get(t.id)
    if (attempts.blocked(t.id,key)) {
      t.result = 'FAIL'
      const previous = attempts.previous(t.id,key)
      t.previous = previous.run
      t.failure = previous.failure
      t.reason = 'Unchanged failure. Supply a new --reason after investigation (maximum two retries).'
      t.run = false
    } else if (!cache.pending([t.id],key).length) t.result = 'CACHED_PASS'
  }
  // Identical probes can refer to an existing control, never to two
  // unrelated failures on different builds or renderers.
  const prior = rows.filter(t => t.group === 'walk' && t.failure === 'walk-timeout').map(t => t.previous)
  if (repeatWalk(rows) && prior.every(p => p && p === prior[0])) {
    const path = resolve(prior[0],'control.json')
    if (existsSync(path)) cost.stopWalk = stopWalk(rows,json(path),machine.browsers.chromium?.renderer)
  }
  cost.browserReused = counts(rows).CACHED_PASS
  checkpoint()
  for (const {stage,batch} of batches(rows)) {
    const group = batch.filter(t => t.run)
    if (!group.length) continue
    const project = group[0].project
    const isolated = exclusive(group[0])
    const folder = resolve(cost.run, project + '-' + stage + '-' + (seen.length + 1))
    const count = isolated || !group[0].verified ? 1 : Math.min(workerCount,group.length)
    mkdirSync(folder)
    const list = resolve(folder,'selected.txt')
    writeFileSync(list,group.map(description).join('\n'))
    const output = resolve(folder,'cases.json')
    const capture = isolated && project === 'chromium' && perf?.capture &&
      group.some(t => t.file === 'depth.spec.ts' && t.titles.at(-1).includes(perf.capture))
    const batchKey = digest([],group.map(t => [t.id,keys.get(t.id)]))
    console.log(folder, group.length, 'tests, workers:', count)
    let report
    try {
      await attempts.check('playwright-group',batchKey,cost.run,async () => {
        try {
          await run([...args, '--project=' + project, '--output', resolve(folder,'artifacts'), '--reporter=list,' + reporter,
            '--workers=' + count, '--test-list',list],folder,120000 + group.length * 420000,capture ? perf.env : options.review ? { ...process.env, FARM_REVIEW:'1' } : process.env)
          report = json(output)
          verifyCases(group,report)
        } catch (error) {
          // Only an exact, completed batch with genuine case failures can
          // contribute independent receipts. A skip or protocol error cannot.
          if (!existsSync(output)) throw error
          const failed = json(output)
          if (failed.status !== 'failed' || !failed.finished.some(t => ['failed','timedOut'].includes(t.status)) ||
            failed.finished.some(t => !['passed','failed','timedOut'].includes(t.status))) throw error
          verifyCoverage(group,failed)
          report = failed
        }
      })
    } catch (error) {
      cost.incomplete = true
      cost.browserError = error.message
      for (const t of group) {
        t.reason = error.message
        const file = resolve(folder,'progress.json')
        const result = existsSync(file) && json(file).find(r => r.id === t.id)
        if (result && classify(result.status) === 'FAIL') t.result = 'FAIL'
      }
      checkpoint()
      // A failed preview/collection is shared by all remaining browser groups.
      break
    }
    seen.push(folder)
    cost.browserExecuted += report.finished.length
    for (const t of group) {
      const result = report.finished.find(item => item.id === t.id)
      t.result = classify(result.status,options.diagnostic)
      t.duration = result.duration
      t.evidence = folder
      if (t.result === 'FAIL') t.failure = failureGroup(result)
      if (t.result === 'PASS') cache.passed([t.id],keys.get(t.id))
      if (!options.diagnostic) attempts.record(t.id,keys.get(t.id),t.result === 'FAIL',cost.run,t.failure)
    }
    if (capture && report.status === 'passed') perf.captured = resolve(folder,'measurement.json')
    checkpoint()
    if (await checkWalkGroup(rows,machine,cost,stage)) checkpoint()
    for (const t of report.finished.sort((a,b) => b.duration-a.duration).slice(0,3))
      console.log('[slowest]',t.duration + 'ms',description(group.find(item => item.id === t.id)))
  }
}

// A second matching timeout may arrive only in the extra sample, after
// a different failure (e.g. touchEnd). Probe once per unchanged launch.
export async function checkWalkGroup(rows,machine,cost,stage,control = walkControl) {
  if (!['pilot','followup'].includes(stage) || machine.browsers.chromium?.type !== 'software' ||
    cost.stopWalk !== undefined || !repeatWalk(rows)) return false
  let trace
  try { trace = await control() }
  catch (error) { trace = { diagnostic:true,errors:[error.message] } }
  store(resolve(cost.run,'control.json'),trace)
  cost.stopWalk = stopWalk(rows,trace,machine.browsers.chromium?.renderer)
  console.log('[walk control]',cost.stopWalk ? 'shared prerequisite blocked' : 'inconclusive')
  return true
}
