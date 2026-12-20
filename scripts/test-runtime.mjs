import { spawn, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { availableParallelism, cpus, freemem, hostname, release, totalmem } from 'node:os'
import { resolve } from 'node:path'
import { tree } from './test-impact.mjs'

export const json = path => JSON.parse(readFileSync(path, 'utf8'))
const seconds = start => Math.round((Date.now() - start) / 100) / 10

// Sample load, never machine lifetime averages. Missing GPU telemetry is
// conservative on headless hosts and when Windows counters are disabled.
export async function loadSample() {
  const before = cpus()
  let gpu = null
  if (process.platform === 'win32') {
    const sample = spawnSync('powershell.exe', ['-NoProfile','-NonInteractive','-Command',
      "(Get-CimInstance Win32_PerfFormattedData_GPUPerformanceCounters_GPUEngine -Filter \"Name LIKE '%engtype_3D%'\" | Measure-Object -Property UtilizationPercentage -Sum).Sum"],
      { timeout: 2500, windowsHide: true, encoding: 'utf8' })
    if (sample.status === 0 && /^\d+$/.test(sample.stdout.trim())) gpu = Number(sample.stdout.trim())
  } else if (existsSync('/sys/class/drm/card0/device/gpu_busy_percent')) {
    gpu = Number(readFileSync('/sys/class/drm/card0/device/gpu_busy_percent','utf8'))
  }
  await new Promise(resolve => setTimeout(resolve, 150))
  let idle = 0, total = 0
  for (const [i, core] of cpus().entries()) {
    if (!before[i]) continue
    for (const key in core.times) total += core.times[key] - before[i].times[key]
    idle += core.times.idle - before[i].times.idle
  }
  return { cpu: total > 0 ? Math.round(100 * (1 - idle / total)) : null, gpu,
    freeGiB: Math.round(freemem() / 2 ** 30 * 10) / 10 }
}

export function workers(available = availableParallelism(), ram = totalmem(), free = freemem(), load) {
  if (load && (!(load.cpu >= 0 && load.cpu < 65) || load.cpu === null ||
    !(load.gpu >= 0 && load.gpu < 50) || load.gpu === null || free < 3 * 2 ** 30)) return 1
  return available >= 8 && ram >= 12 * 2 ** 30 && free >= 1.5 * 2 ** 30 ? 2 : 1
}

// Existing mixed journeys include profiling intervals. New measurements use
// @performance or *.perf.spec.ts so renaming the title does not move the test.
export function exclusive({ tags, file, titles }) {
  return tags.includes('@performance') || /\.perf\.(spec|test)\.ts$/.test(file) ||
    /^(chicken care, feed, water|G05 complete fishing cycle|garden overview with all twelve beds)/.test(titles.at(-1))
}

export function description({ project, file, titles }) {
  return ['[' + project + ']', file, ...titles].join(' › ')
}

export function verifyCoverage(expected,report) {
  const ids = new Set(expected.map(t => t.id))
  if (!ids.size || ids.size !== expected.length || ids.size !== report.cases.length ||
      new Set(report.cases.map(t => t.id)).size !== ids.size ||
      !report.cases.every(t => ids.has(t.id)) ||
      !report.finished.every(t => ids.delete(t.id)) || ids.size)
    throw Error('Missing, extra or retried Playwright cases. Inspect cases.json.')
}

export function verifyCases(expected, report) {
  verifyCoverage(expected,report)
  if (report.status !== 'passed' || !report.finished.every(t => t.status === 'passed')) {
    throw Error('Missing, extra, skipped, retried or unsuccessful Playwright cases. Inspect cases.json.')
  }
}

export function digest(files, context = '') {
  const hash = createHash('sha256').update(JSON.stringify(context))
  for (const file of files) {
    const bytes = readFileSync(file)
    hash.update(JSON.stringify([file, bytes.length])).update(bytes)
  }
  return hash.digest('hex')
}

// Invocation identifiers change on every terminal call, even for the same
// checkout, machine, browser and environment.
export function environmentInputs(env) {
  return Object.entries(env)
    .filter(([k]) => !/^(npm_|CODEX_(TOOL_CALL|THREAD|SESSION)_ID$|INIT_CWD$|OLDPWD$|SHLVL$|_$)/i.test(k)).sort()
}

export function fingerprint() {
  const environment = environmentInputs(process.env)
  const common = [process.version, process.arch, process.platform, hostname(), release(),
    Intl.DateTimeFormat().resolvedOptions().timeZone, environment,
    statSync('node_modules').mtimeMs, existsSync('node_modules/.package-lock.json') && digest(['node_modules/.package-lock.json'])]
  const source = [...tree('src'), ...tree('public'), 'index.html', 'package.json', 'package-lock.json',
    'tsconfig.json', 'vite.config.ts', ...readdirSync('.').filter(f => /^\.env($|\.)/.test(f))]
  const build = digest(source, common)
  const paths = tree('tests')
  const tools = [...tree('scripts'), 'playwright.config.ts', 'eslint.config.js']
  const shared = digest([...tools, ...paths.filter(f => !/\.(test|spec)\.ts$/.test(f))], build)
  const tests = digest(paths, shared)
  return { build, tests, shared, inputs:[...source,...tools,...paths], environment:digest([],common) }
}

export const distHash = () => existsSync('dist/index.html') ? digest(tree('dist')) : null

// A single latest receipt per step/case. Evict BEFORE attempting a rerun so
// a failure, a kill or a partial report can never expose a stale green result.
export function receipts(file, fresh, run, sources = {}) {
  let records = {}
  if (file && existsSync(file)) {
    try {
      const saved = json(file)
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) records = saved
    } catch { console.warn('Unreadable cache, running fresh.') }
  }
  const staged = new Map()
  const reusable = (id, key) => {
    const record = records?.[id]
    return !fresh && record?.key === key && record.status === 'passed' &&
      Number.isFinite(record.time) && Date.now() >= record.time && Date.now() - record.time < 86400000 &&
      typeof record.run === 'string' && existsSync(record.run)
  }
  const persist = () => file && writeFileSync(file, JSON.stringify(records, null, 2))
  return {
    reusable,
    pending(ids, key) {
      const pending = []
      for (const id of ids) {
        const record = records[id]
        if (reusable(id, key)) {
          console.log('[reuse PASS]', id, record.run)
          sources[id] = record.run
        } else {
          delete records[id]
          pending.push(id)
        }
      }
      if (pending.length) persist()
      return pending
    },
    passed(ids, key) {
      for (const id of ids) staged.set(id, { status: 'passed', key, time: Date.now(), run })
    },
    commit() {
      for (const [id, result] of staged) records[id] = result
      if (staged.size) persist()
      staged.clear()
    },
  }
}

export async function run(args, cwd = process.cwd(), limit = 300000, env = process.env) {
  console.log('> node', ...args)
  const start = Date.now()
  const child = spawn(process.execPath, args, { cwd, env, stdio: 'inherit', detached: process.platform !== 'win32' })
  const step = args[1] === 'test' ? 'playwright' : args[2] ?? args[0]
  const heartbeat = setInterval(() => console.log('[running]', step, seconds(start) + 's'), 30000)
  // Playwright also enforces per-case, assertion and web-server deadlines.
  let timedOut = false
  const deadline = setTimeout(() => {
    timedOut = true
    console.error('Watchdog: exceeded', limit / 1000, 'seconds')
    if (process.platform === 'win32') spawnSync('taskkill', ['/pid', String(child.pid), '/T', '/F'])
    else process.kill(-child.pid, 'SIGKILL')
  }, limit)
  try {
    const code = await new Promise((accept, reject) => {
      child.once('error', reject)
      child.once('exit', (code, signal) => accept(code ?? signal))
    })
    console.log('[exit]', code, seconds(start) + 's')
    if (timedOut) throw Error('Watchdog timeout')
    if (code !== 0) throw Error('Failed: ' + code)
  } finally {
    clearInterval(heartbeat)
    clearTimeout(deadline)
  }
}

export function browserKey(chromium, hash, workers) {
  const path = chromium.executablePath()
  return digest([], [hash, path, existsSync(path) && statSync(path).mtimeMs, workers, resolve('.')])
}
