import { execFileSync } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { browserFilter, selectTests } from './test-strategy.mjs'
import { impact } from './test-impact.mjs'

export function changedLines(diff) {
  const patches = {}
  let file
  for (const line of diff.split(/\r?\n/)) {
    if (line.startsWith('diff --git ')) file = undefined
    else if (line.startsWith('+++ b/src/')) {
      file = line.slice(6)
      patches[file] = []
    } else if (file && /^[+-]/.test(line) && line.slice(1).trim()) patches[file].push(line.slice(1).trim())
  }
  return patches
}

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 32 * 1024 ** 2 })
const logs = [
  ['PB-02','3df2ffa','0fc56e1','t3'],
  ['PB-03','4c56694','3d1d40b','t2'],
  ['PB-04','3d1d40b','a9a3035','t2'],
  ['PB-05A','a9a3035','51ae466','t2'],
]
function history(id, file) {
  const path = 'docs/evidence/06B/' + id + '/' + file + '.txt'
  if (!existsSync(path)) return { cases: [] }
  const log = readFileSync(path, 'utf8')
  const cases = []
  for (const [, spec, title, value, unit] of log.matchAll(/^\s*ok\s+\d+ \[chromium\] › .*?browser[\\/](.+?\.spec.ts):\d+:\d+ › (.+) \(([\d.]+)(ms|s|m)\)\s*$/gm)) {
    cases.push({ title: 'chromium ' + spec + ' ' + title.replaceAll(' › ', ' '),
      seconds: Number(value) * { ms: 0.001, s: 1, m: 60 }[unit] })
  }
  return { cases, scope: log.match(/--scope ([\w,]+)/)?.[1].split(',') }
}
export function estimate(plan, cases = history('PB-05A','t2').cases) {
  if (!plan.projects.length || plan.tier === 'T3' || !cases.length) return null
  const [, allow, , omit] = browserFilter(plan)
  const selected = cases.filter(t => new RegExp(allow).test(t.title) && !(omit && new RegExp(omit).test(t.title)))
  return { matched: selected.length, serialBrowserSeconds: Math.round(selected.reduce((n, t) => n + t.seconds, 0)) }
}

// Replay on each historical tree and its own catalog. Never change the checkout,
// seed PASS receipts, or count projects that weren't in that historical build.
export function replay() {
  return logs.slice(0,3).map(([id, base, head, log]) => {
    const { cases, scope } = history(id, log)
    const paths = git('ls-tree','-r','--name-only',head,'--','src','tests').trim().split('\n')
    const files = git('diff','--name-only','--no-renames',base,head).trim().split('\n')
    const patches = changedLines(git('diff','-U0',base,head,'--','src'))
    const ts = paths.filter(f => /\.tsx?$/.test(f))
    const raw = execFileSync('git', ['cat-file','--batch'], { input: ts.map(f => head + ':' + f + '\n').join(''), maxBuffer: 32 * 1024 ** 2 })
    let pos = 0
    const blobs = new Map()
    for (const path of ts) {
      const end = raw.indexOf(10, pos)
      const length = Number(raw.toString('ascii', pos, end).split(' ').at(-1))
      if (!Number.isInteger(length)) throw Error('Missing historical blob ' + path)
      blobs.set(path, raw.toString('utf8', end + 1, end + 1 + length))
      pos = end + length + 2
    }
    const plan = selectTests({ files, patches, scope, task: 'sub-phase', ...impact(files, paths, f => blobs.get(f)) })
    return { id, base, head, scope, historicalChromium: cases.length, functional: plan.functional,
      performance: plan.performance, excluded: plan.exclude, estimate: estimate(plan, cases) }
  })
}
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) console.log(JSON.stringify(replay(), null, 2))

// Wall time in the archived one-worker software run, not a hardware forecast.
// Match exact names only. Leave new cases and startup overhead unpriced.
export function softwareEstimate(rows) {
  const path = 'docs/evidence/09.4/TESTS.md'
  if (!existsSync(path)) return null
  const entries = readFileSync(path,'utf8').split('\n').filter(line => /^\| \d+ \|/.test(line))
    .map(line => line.split('|').map(t => t.trim()))
  const known = new Map(entries.map(([, ,spec,title,,seconds]) => [spec + '.spec.ts ' + title,Number(seconds)]))
  const durations = rows.filter(t => t.project === 'chromium').map(t => known.get(t.file + ' ' + t.titles.join(' · '))).filter(Number.isFinite)
  return { matched:durations.length, serialSeconds:Math.round(durations.reduce((a,b) => a+b,0)) }
}
