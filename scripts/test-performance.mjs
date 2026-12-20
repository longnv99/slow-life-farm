import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createRequire } from 'node:module'
import { browserKey, digest, environmentInputs, json, run, verifyCases } from './test-runtime.mjs'
import { verifiedProject } from './test-environment.mjs'
import { routes } from './test-policy.mjs'
import { tree } from './test-impact.mjs'
import { hostname, release } from 'node:os'

const require = createRequire(import.meta.url)
const depth = { 'full-garden': 'full garden', interior: 'full garden', meadow: 'full meadow' }
const median = values => [...values].sort((a,b) => a-b)[Math.floor(values.length/2)]
const signature = m => JSON.stringify([m.route, m.duration, m.gpu, m.browser, m.width, m.height, m.dpr])

export function validateSamples(samples, plan, expectedGPU) {
  if (samples.length !== plan.runs || samples.some(m => !m?.browser || !m.gpu || (expectedGPU && m.gpu !== expectedGPU) ||
    m.route !== plan.route || m.duration !== plan.seconds * 1000 || m.ms < m.duration ||
    m.width !== 1366 || m.height !== 768 || m.dpr !== 1 || signature(m) !== signature(samples[0]) ||
    !['ms','fps','mean','p95','p99','maxFrameMs','medianDraws','maxDraws'].every(k => Number.isFinite(m[k]) && m[k] > 0) ||
    !Array.isArray(m.deltas) || m.deltas.length !== m.frames || !m.frames ||
    m.deltas.some(d => !Number.isFinite(d) || d <= 0) ||
    Math.abs(m.deltas.reduce((a,b) => a+b,0) - m.ms) > 0.01 ||
    m.deltas.filter(d => d > 100).length !== m.longFrames100ms ||
    m.deltas.filter(d => d > 50).length !== m.longFrames50ms)) throw Error('Invalid or incomplete performance sample')
}

export function assess(before, after) {
  const flags = [], warnings = []
  const spikes = after.reduce((n,m) => n + m.longFrames100ms, 0)
  if (spikes > 1) flags.push('repeated >100ms frames')
  else if (spikes) warnings.push('single >100ms frame: check repeatability and input')
  if (after.some(m => m.maxDraws > 350)) flags.push('above High draw ceiling')
  if (!before?.length || before.length !== after.length || signature(before[0]) !== signature(after[0]))
    return { flags, warnings, comparison: 'UNVERIFIED: missing or incompatible baseline' }
  const delta = {}
  for (const key of ['mean','fps','maxDraws','p95','p99','longFrames50ms','longFrames100ms','inputP95']) {
    if (![...before,...after].every(m => Number.isFinite(m[key]))) continue
    const a = median(before.map(m => m[key])), b = median(after.map(m => m[key]))
    delta[key] = { before: a, after: b, percent: a ? 100 * (b - a) / a : null }
    const change = delta[key].percent
    if (['fps','mean'].includes(key) && change <= -5) (change < -10 ? flags : warnings).push(key + ' drop')
    if (key === 'maxDraws' && change >= 10) (change > 20 ? flags : warnings).push('draw increase')
    if (['p95','p99','inputP95'].includes(key) && change > 5) flags.push(key + ' increase')
    if (key === 'longFrames50ms' && b > a) warnings.push('more long frames')
  }
  return { flags, warnings, delta, comparison: 'review against AC and preset budget' }
}

export function compatible(record, key, now = Date.now()) {
  return !!key && record?.key === key && record.status === 'measured' &&
    Number.isFinite(record.time) && now >= record.time && now - record.time < 86400000 &&
    Array.isArray(record.samples) && record.digest === digest([], record.samples)
}

export function perfContext(plan, options, diff, build, dist) {
  if (plan.tier === 'P0' || plan.tier === 'P3' || !verifiedProject(options.machine,'chromium')) return null
  const conditions = options.conditions
  const protocol = browserKey(require('@playwright/test').chromium, digest([
    ...tree('tests/performance'), 'tests/browser/depth.spec.ts', 'tests/browser/support.ts',
    'tests/fullFarm.ts', 'playwright.config.ts','package-lock.json','scripts/test-performance.mjs',
  ], [environmentInputs(process.env), process.version, process.arch, hostname(), release(),
    Intl.DateTimeFormat().resolvedOptions().timeZone, conditions, plan.route, plan.seconds, options.machine.browsers.chromium]), 1)
  const key = digest([], [protocol, build, dist])
  const index = 'test-results/performance-' + protocol
  function read(suffix, expected) {
    if (!conditions || options.fresh || process.env.CI || !existsSync(index + suffix)) return
    try {
      const record = json(index + suffix)
      if (!compatible(record, expected) || !record.run || !existsSync(record.run)) return
      validateSamples(record.samples, plan, options.machine.browsers.chromium.renderer)
      return record
    } catch { return undefined }
  }
  const previous = read('-before.json', digest([], [diff.base,protocol]))
  const current = read('-current.json',key)
  return { key, index, protocol, previous, current, capture: !current && depth[plan.route],
    env: { ...process.env, FARM_EXPECTED_GPU: options.machine.browsers.chromium.renderer, FARM_ROUTE: plan.route, FARM_SAMPLE_MS: String(plan.seconds * 1000) } }
}

export async function measure(plan, options, diff, build, dist, cwd, ctx) {
  if (plan.tier === 'P0') return
  if (!verifiedProject(options.machine,'chromium')) throw Error('Measurement requires a verified local Chromium hardware renderer')
  if (plan.tier === 'P3') {
    console.log('P3:', ...plan.reasons)
    for (const route of routes) {
      const part = { ...plan, tier: 'P2', route, seconds: 60, runs: 3 }
      const fresh = { ...options, fresh: true }
      await measure(part, fresh, diff, build, dist, cwd, perfContext(part, fresh, diff, build, dist))
    }
    throw Error('P3 PARTIAL: verify stress, 60-minute retained memory, stability, presets and target devices per PERFORMANCE_BUDGET before acceptance.')
  }
  const cost = options.cost
  const samples = [...(ctx.current?.samples ?? [])]
  if (cost) {
    cost.samplesReused += samples.length
    if (!ctx.current) cost.measurements++
    cost.routes.push({ tier:plan.tier,route:plan.route,baseline:ctx.previous?.run,
      reused:ctx.current?.run,captured:ctx.captured })
  }
  if (ctx.current) console.log('[reuse measurement]', ctx.current.run)
  if (ctx.captured) {
    samples.push(json(ctx.captured))
    if (cost) cost.samples++
    console.log('[reuse exclusive E2E sample]', ctx.captured)
  }
  while (samples.length < plan.runs) {
    const folder = resolve(cwd, plan.route + '-' + plan.tier + '-' + (samples.length + 1))
    mkdirSync(folder)
    const title = depth[plan.route]
    const config = resolve(title ? 'playwright.config.ts' : 'tests/performance/playwright.config.ts')
    await run([require.resolve('@playwright/test/cli'), 'test', '--config', config, '--project=chromium',
      '--reporter=list,' + resolve('scripts/test-reporter.mjs'), '--workers=1', '--output', resolve(folder,'artifacts'),
      ...(title ? ['depth.spec.ts', '-g', title] : [])], folder, title ? 480000 : 240000, ctx.env)
    const report = json(resolve(folder,'cases.json'))
    verifyCases(report.cases, report)
    if (report.cases.length !== 1) throw Error('Unexpected benchmark collection')
    samples.push(json(resolve(folder,'measurement.json')))
    if (cost) cost.samples++
  }
  validateSamples(samples, plan, options.machine.browsers.chromium.renderer)
  const result = assess(options.baseline ? null : ctx.previous?.samples, samples)
  const report = { ...result, samples, status: 'measured', run: ctx.current?.run ?? cwd, build, dist,
    key: ctx.key, digest: digest([],samples), time: ctx.current?.time ?? Date.now() }
  console.log(plan.tier, plan.route, result)
  writeFileSync(resolve(cwd, plan.route + '-' + plan.tier + '.json'), JSON.stringify(report))
  // Defer publication until the runner rechecks the source and dist.
  ctx.publish = () => {
    if (!options.conditions || process.env.CI) return
    writeFileSync(ctx.index + '-current.json', JSON.stringify(report))
    if (options.baseline) writeFileSync(ctx.index + '-before.json',
      JSON.stringify({ ...report, key: digest([], [diff.base,ctx.protocol]) }))
  }
  if (result.flags.length && plan.tier === 'P1' && !options.baseline) {
    const next = { ...plan, tier: 'P2', runs: 3, seconds: 60 }
    console.log('Escalating to P2 for', result.flags, 'same route only, target 5–12m')
    const follow = perfContext(next, options, diff, build, dist)
    await measure(next, options, diff, build, dist, cwd, follow)
    const publish = ctx.publish
    ctx.publish = () => { publish(); follow.publish() }
  }
  if (!options.baseline && (result.flags.length || !result.delta))
    console.warn('Performance review OPEN. No automatic acceptance. See', cwd)
  if (cost && !options.baseline && (result.flags.length || !result.delta)) cost.reviewOpen = true
}
