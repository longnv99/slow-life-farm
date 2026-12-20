import { exclusive } from './test-runtime.mjs'
import { slowTicks, verifiedProject } from './test-environment.mjs'

export const statuses = ['PASS','FAIL','BLOCKED_ENVIRONMENT','DEFERRED_HARDWARE','UNVERIFIED','CACHED_PASS']
export const counts = rows => Object.fromEntries(statuses.map(s => [s,rows.filter(r => r.result === s).length]))
const title = t => t.titles.join(' ')
export const critical = t => /SAVE-0|FISH-05|LIFE-0[12]|corrupt|reward|transaction|double pick/i.test(title(t))

// Explicit non-timing contracts. Unknown titles stay required on hardware.
// Mixed profiling journeys stay exclusive even when selected individually.
export function family(t) {
  const name = title(t)
  if (exclusive(t)) return 'timing'
  if (t.tags.includes('@cloud')) return 'independent'
  if (t.file === 'loading.spec.ts') return 'startup'
  if (/SAVE-0|FISH-05|rejects corrupt farm|LIFE-02/.test(name)) return 'integrity'
  if (/missing WebGL2|invalid local settings|vertical clearance|W10 denied/.test(name)) return 'independent'
  if (/^(1366x768|667x375) renders WebGL2/.test(name)) return 'shader'
  if (/^(movement|contact|depth|gardening|fixtures|farm)\.spec\.ts$/.test(t.file) ||
    /P08 C01|G02 locked|G06 switch|LIFE-01 sell|PB-06 W01|harvest basket|footsteps|PB-05A/.test(name)) return 'walk'
  return 'realtime'
}

const rank = t => {
  const i = ['P08 C01','mouse PB-02','keyboard PA-01','stick PA-01','G02 locked'].findIndex(s => title(t).includes(s))
  return i < 0 ? 10 : i
}

export function allocate(cases, environment, options = {}) {
  const candidates = cases.filter(t => t.project === 'chromium' && family(t) === 'walk')
    .sort((a,b) => rank(a) - rank(b))
  const probes = new Set(candidates.slice(0,2).map(t => t.id))
  const focused = options.local && options.name && cases.length <= 2
  return cases.map(t => {
    const group = family(t)
    const browser = environment.browsers[t.project]
    const verified = verifiedProject(environment,t.project)
    const localOnly = t.project !== 'chromium' || ['walk','timing','realtime','startup'].includes(group)
    const pilot = probes.has(t.id) || group === 'startup'
    const unavailable = !browser || browser.unavailable
    const run = verified || (!unavailable && !options.hardwareOnly && t.project === 'chromium' &&
      (!localOnly || pilot || focused || candidates[2]?.id === t.id))
    const unknown = unavailable || browser.type === 'unknown'
    const reason = unavailable ? 'Browser probe failed' : unknown ? 'Renderer not verified' :
      browser?.type === 'software' ? 'Software renderer' : 'Local hardware verification required'
    return { ...t, group, verified, pilot:!!(run && !verified && pilot), run, urgent:!!t.urgent || critical(t),
      requireHardware:!verified && (!run || localOnly || !!options.hardwareOnly),
      result:run || unknown ? 'UNVERIFIED' : 'DEFERRED_HARDWARE',
      ...(!run ? { reason } : {}) }
  })
}

// Only failures *inside* the shared movement wait qualify. Neither a slow
// launch, a product assertion nor a save error is evidence of a walk stall.
export function failureGroup(result) {
  const error = result.error ?? ''
  if (/waitForFunction: Timeout 12000ms/i.test(error) && /\bwalk\b/.test(error) &&
    /support\.ts/.test(error)) return 'walk-timeout'
  if (/waitForWorld|\bat open \(.*support\.ts/.test(error) && /timeout/i.test(error)) return 'readiness-timeout'
  if (/footer/.test(error) && /timed out|timeout/i.test(error)) return 'hud-timeout'
  if (/Timeout|timed out/i.test(error)) return 'other-timeout'
  return 'assertion-or-runner'
}

export function repeatWalk(rows) {
  return new Set(rows.filter(r => r.project === 'chromium' && r.group === 'walk' && r.result === 'FAIL' &&
    r.failure === 'walk-timeout').map(r => r.id)).size >= 2
}

export function stopWalk(rows, trace, observed) {
  if (!repeatWalk(rows) || !slowTicks(trace, observed)) return false
  for (const row of rows) {
    if (row.group !== 'walk' || row.project !== 'chromium' || row.pilot ||
      !['DEFERRED_HARDWARE','UNVERIFIED'].includes(row.result)) continue
    row.run = false
    row.result = 'BLOCKED_ENVIRONMENT'
    row.reason = 'Two walk timeouts + independent W control with slow active ticks'
  }
  return true
}

export function classify(status, diagnostic = false) {
  if (['failed','timedOut'].includes(status)) return 'FAIL'
  return !diagnostic && status === 'passed' ? 'PASS' : 'UNVERIFIED'
}

export function forecast(rows) {
  const groups = {}
  for (const row of rows) {
    const group = groups[row.group] ??= { required:0, now:0, hardware:0 }
    group.required++
    if (row.run) group.now++
    if (row.requireHardware) group.hardware++
  }
  const projects = [...new Set(rows.map(t => t.project))].map(project => {
    const selected = rows.filter(t => t.project === project)
    return [project,{ required:selected.length, now:selected.filter(t => t.run).length,
      hardware:selected.filter(t => t.requireHardware).length }]
  })
  return { projects:Object.fromEntries(projects), required:rows.length, now:rows.filter(t => t.run).length,
    hardware:rows.filter(t => t.requireHardware).length, groups,
    probes:rows.filter(t => t.run && t.pilot).map(title) }
}
