import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { digest, json } from './test-runtime.mjs'
import { browserProjects } from './test-environment.mjs'
import { performancePlan } from './test-policy.mjs'

// Even receipts.pending() evicts real passes. An explicit diagnostic has
// neither a persistent receipt file nor permission to replace a checkpoint.
export function runStorage(options) {
  return {
    receiptFile: options.diagnostic ? null : 'test-results/pass.json',
    resumable: !options.local && !options.baseline && !options.diagnostic,
  }
}

export function validateMode(options) {
  const { mode, session, name, suite } = options
  if (!['dev','targeted','final','delta','report'].includes(mode)) throw Error('Unknown --mode')
  if (session !== undefined && !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(session)) throw Error('Invalid --session')
  if (['delta','report'].includes(mode) && !session) throw Error('Supply --session <task-id>')
  const local = mode === 'dev' || mode === 'targeted'
  if (options.resume && (mode !== 'final' || options.baseline || options.diagnostic))
    throw Error('--resume needs the original final or hardware run')
  if (options.hardwareOnly && mode !== 'final') throw Error('Use test:hardware for a hardware run')
  if (options.project && mode !== 'targeted') throw Error('--project requires test:targeted with a browser suite')
  if (!local && (name !== undefined || suite)) throw Error('--suite and --name are local only')
  if (name !== undefined && (!name.trim() || suite?.length !== 1)) throw Error('--name needs exactly one --suite and a nonempty name')
  if (mode !== 'final' && options.baseline) throw Error('Baseline requires the standard runner')
  if (mode !== 'final' && ['task','scope','tier','perf','route','conditions','base'].some(k => options[k] !== undefined))
    throw Error('Final selection flags only apply to final validation. Delta inherits its original selection.')
  return local
}

export function localPlan({ mode, suite = [], project }, catalog) {
  const paths = [...new Set(suite)]
  if (mode === 'targeted' && !paths.length) throw Error('Supply --suite tests/unit/...test.ts or tests/browser/...spec.ts')
  for (const path of paths) if (!catalog.includes(path)) throw Error('Not a registered test path: ' + path)
  const unit = paths.filter(f => f.startsWith('tests/unit/'))
  const browser = paths.filter(f => f.startsWith('tests/browser/'))
  if (project && !browser.length) throw Error('--project needs a browser suite')
  const projects = project ? browserProjects(project.flatMap(p => p.split(','))) : ['chromium']
  return { tier:'T1', functional:'T1', performance:performancePlan({files:[]}),
    reasons:['Local diagnostic only. No acceptance or snapshot.'], unit, browser, smoke:[],
    projects:browser.length ? projects : [] }
}

export function selectCases(cases, name) {
  const selected = name ? cases.filter(t => t.titles.join(' ').includes(name)) : cases
  if (!selected.length) throw Error('No browser cases collected for this filter')
  return selected
}

// Keep diagnostic receipts separate from final validation. The shared ID
// still invalidates the last result before a fresh attempt, even on failure.
export function testKey(path, shared, options) {
  return digest([path],options.local ? [shared,'diagnostic',options.name ?? null] : shared)
}

export function verifyUnits(report, paths, filtered) {
  if (!report.success || (!filtered && report.numPassedTests !== report.numTotalTests) ||
    !paths.every(path => report.testResults.some(t => resolve(t.name) === resolve(path) &&
      t.assertionResults.some(a => a.status === 'passed')))) {
    throw Error('Missing, skipped or unsuccessful Vitest cases. Inspect vitest.json.')
  }
}

export function fileHashes(paths) {
  return Object.fromEntries([...new Set(paths)].sort().map(path => [path, existsSync(path) ? digest([path]) : null]))
}

export function diffFiles(before, after) {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])]
    .filter(path => before[path] !== after[path]).sort()
}

// A T0 handover checks only the documentation. It never renews old receipts.
// Everything else is reselected from the cumulative base with normal cache keys.
export function deltaPlan(previous, files, hashes, dist, options) {
  const changed = diffFiles(previous.files, files)
  const inputsMatch = previous.hashes.tests === hashes.tests && (!previous.dist || previous.dist === dist)
  const staticOnly = !previous.failedSince && !options.fresh && inputsMatch &&
    changed.every(path => /^(docs\/|phases\/|[^/]+\.md$)/.test(path))
  return { changed, inputsMatch, staticOnly, failedSince:previous.failedSince }
}

export function summarize(runs) {
  const sum = key => runs.reduce((n,r) => n + (r[key] ?? 0), 0)
  return { attempts:runs.length, failures:runs.filter(r => r.status === 'failed').length,
    regressions:runs.filter(r => r.regression).length, ms:sum('ms'),
    ...Object.fromEntries(['measurements','samples','samplesReused','browserExecuted','browserReused',
      'unitPassed','unitFilesReused','stepsReused'].map(key => [key,sum(key)])) }
}

const journal = session => 'test-results/lifecycle-' + session + '.jsonl'

export function history(session) {
  const path = journal(session)
  if (!existsSync(path)) return []
  return readFileSync(path,'utf8').trim().split('\n').filter(Boolean).map(line => JSON.parse(line))
}

export function previousSnapshot(runs) {
  const index = runs.findLastIndex(r => r.snapshot)
  const last = runs[index]
  if (!last || !existsSync(last.snapshot) || digest([last.snapshot]) !== last.checksum)
    throw Error('Missing or damaged final snapshot. Use test:final with the cumulative base.')
  const failedSince = runs.slice(index+1).some(r => r.status === 'failed' && !r.staticOnly)
  return { ...json(last.snapshot), failedSince }
}

export function finishRun(record, snapshot) {
  if (snapshot) {
    record.snapshot = resolve(record.run,'snapshot.json')
    writeFileSync(record.snapshot,JSON.stringify(snapshot,null,2),{flag:'wx'})
    record.checksum = digest([record.snapshot])
  }
  appendFileSync(journal(record.session), JSON.stringify(record) + '\n')
  console.log('[lifecycle]', JSON.stringify(record))
}
