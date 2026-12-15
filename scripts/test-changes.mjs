import { execFileSync, spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import { browserFilter, selectTests } from './test-strategy.mjs'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 16 * 1024 ** 2 })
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
  const base = ref ? git('merge-base', 'HEAD', '--', ref).trim() : 'HEAD'
  const diff = ['diff', '--no-renames', '--name-only', '-z']
  const untracked = names('ls-files', '--others', '--exclude-standard', '-z')
  const files = [...new Set([
    ...names(...diff, base, '--'), ...names(...diff, '--cached', 'HEAD', '--'),
    ...names(...diff, '--'), ...untracked,
  ])].sort()
  const packageRisk = files.includes('package.json') && packageChanged(base)
  return { base, files, untracked, packageRisk }
}

// Pick up direct imports even when the suite lives under another domain name.
function addDirectImports(plan, files) {
  const changed = new Set(files.filter(f => f.startsWith('src/')).map(f => resolve(f).replace(/\.tsx?$/, '')))
  if (plan.tier !== 'T1' || !changed.size) return
  const { preProcessFile } = require('typescript')
  for (const name of readdirSync('tests/unit')) {
    const path = 'tests/unit/' + name
    if (!name.endsWith('.test.ts') || plan.unit.includes(path)) continue
    const { importedFiles } = preProcessFile(read(path))
    if (importedFiles.some(item => changed.has(resolve(dirname(path), item.fileName).replace(/\.tsx?$/, '')))) {
      plan.unit.push(path)
      plan.reasons.push('direct import -> ' + path)
    }
  }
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

function run(args, cwd = process.cwd()) {
  console.log('> node', ...args)
  const result = spawnSync(process.execPath, args, { cwd, stdio: 'inherit' })
  if (result.error) throw result.error
  if (result.status !== 0) {
    process.exitCode = result.status ?? 1
    throw Error('Failed: ' + (result.signal ?? result.status))
  }
}

function execute(plan, options, diff) {
  const full = plan.tier === 'T3'
  const regression = full || plan.tier === 'T2'
  const workers = options.workers ?? '1'
  if (!['1', '2'].includes(workers) || (workers === '2' && (full || !plan.projects.length))) {
    throw Error('Use --workers 2 only with targeted Chromium.')
  }
  const specs = full ? [] : plan.browser
  const units = plan.unit === 'all' ? [] : plan.unit
  const build = plan.projects.length > 0
  const steps = ['static']
  if (regression) steps.push('test:strategy', 'typecheck', 'lint')
  if (plan.unit.length) steps.push('vitest')
  if (build) steps.push('build', 'playwright')
  console.log(JSON.stringify({ ...plan, base: diff.base, files: diff.files, steps, workers }, null, 2))
  if (options.plan) return
  for (const file of [...specs, ...units]) {
    if (!existsSync(file)) throw Error('Missing suite: ' + file + '. Review mappings and removed tests.')
  }
  if (!options.list) {
    if (!diff.files.length && plan.tier === 'T0') throw Error('Empty diff. Supply --base or --scope.')
    checkStatic(diff)
    const npm = (...args) => run([process.env.npm_execpath, 'run', ...args])
    if (regression) {
      npm('test:strategy')
      npm('typecheck')
      npm('lint')
    }
    if (plan.unit.length) npm('test', '--', ...units)
    if (build) npm('build')
  }
  if (!build) {
    if (options.list) throw Error('No browser tests in this plan')
    return
  }
  for (const key of ['FISH_EVIDENCE', 'DEPTH_EVIDENCE', 'INVENTORY_EVIDENCE']) {
    if (process.env[key]) throw Error('Unset ' + key + ' to protect historical evidence.')
  }
  mkdirSync('test-results', { recursive: true })
  const cwd = mkdtempSync(resolve('test-results/run-'))
  console.log('Playwright output:', cwd)
  // The specs also write screenshots relative to cwd, independently of --output.
  const args = [require.resolve('@playwright/test/cli'), 'test', '--config', resolve('playwright.config.ts'),
    '--output', resolve(cwd, 'artifacts'), '--reporter=list', '--workers=' + workers,
    ...(full ? [] : ['--project=chromium']), ...browserFilter(plan)]
  if (!full || options.list) {
    const list = execFileSync(process.execPath, [...args, '--list'], { cwd, encoding: 'utf8' })
    if (options.list) console.log(list)
    const lines = list.split('\n')
    for (const [spec, title] of [...specs.map(path => [path.split('/').pop(), '']),
      ...(plan.smoke ?? []).map(([name, title]) => [name + '.spec.ts', title])]) {
      if (!lines.some(line => line.includes(spec + ':') && line.includes(title))) {
        throw Error('Playwright did not collect ' + spec + ' ' + title)
      }
    }
  }
  if (!options.list) run(args, cwd)
}

try {
  const string = { type: 'string' }
  const flag = { type: 'boolean' }
  const { values } = parseArgs({ options: {
    plan: flag, list: flag, base: string, tier: string, task: string, workers: string,
    scope: { type: 'string', multiple: true },
  } })
  const diff = changes(values.base)
  const scope = values.scope?.flatMap(value => value.split(','))
  const plan = selectTests({ ...diff, task: values.task, tier: values.tier, scope })
  addDirectImports(plan, diff.files)
  execute(plan, values, diff)
} catch (error) {
  console.error(error.message)
  process.exitCode ||= 1
}
