import { fork } from 'node:child_process'

// Location and rendering are independent. A hint can restrict execution, never
// promote a masked, missing or software context to a physical GPU.

export const args = ['--enable-gpu', '--enable-unsafe-swiftshader']

export function location(env, platform, requested = 'auto') {
  if (!['auto','cloud','local','unknown'].includes(requested)) throw Error('Invalid --environment')
  const marker = ['CODEX_ENVIRONMENT_ID','CODEX_CAAS_SESSION_ID','CODESPACES','GITHUB_ACTIONS',
    'GITLAB_CI','BUILDKITE','CIRCLECI','CI'].find(k => env[k] && !/^(false|0)$/i.test(env[k]))
  if (requested !== 'auto') return { host:requested, reason:'--environment ' + requested }
  if (marker) return { host:'cloud', reason:marker }
  if (['win32','darwin'].includes(platform) || env.DISPLAY || env.WAYLAND_DISPLAY)
    return { host:'local', reason:'desktop OS or display' }
  return { host:'unknown', reason:'no Cloud marker or desktop signal' }
}

export function rendererType(value) {
  if (!value || typeof value !== 'string') return 'unknown'
  if (/swiftshader|llvmpipe|softpipe|software|lavapipe|basic render|microsoft warp|virtualbox|virtio|vmware/i.test(value)) return 'software'
  if (/\b(intel|nvidia|radeon|geforce|adreno|mali|apple (?:m\d|a\d|gpu)|amd (?:radeon|graphics)|iris xe)\b/i.test(value)) return 'hardware'
  return 'unknown'
}

export const channels = { chromium:undefined, chrome:'chrome', edge:'msedge' }

export function browserProjects(names) {
  for (const name of names) if (!Object.hasOwn(channels,name)) throw Error('Unknown browser project: ' + name)
  return [...new Set(names)]
}

// Accept only a clean exit with a report. In particular a killed probe must
// never release a partial trace or leak arbitrary child output into the log.
export function isolatedProbe(args, { signal, module = new URL('./test-probe.mjs',import.meta.url) } = {}) {
  return new Promise((resolve,reject) => {
    const child = fork(module,args,{ execArgv:[], stdio:['ignore','ignore','ignore','ipc'], signal, timeout:120000 })
    let report
    const stop = () => child.kill()
    process.once('exit',stop)
    child.once('message',value => { report = value })
    child.once('error',reject)
    child.once('close',code => {
      process.off('exit',stop)
      if (code === 0 && report) resolve(report)
      else reject(Error('Browser probe failed or interrupted: ' + args[0]))
    })
  })
}

const contextProbe = project => isolatedProbe(['context',project])
export const walkControl = () => isolatedProbe(['walk'])

export async function detect(options, projects, needsTiming, probe = contextProbe,
  env = process.env, platform = process.platform) {
  const { host, reason } = location(env, platform, options.environment)
  const requested = options.renderer ?? 'auto'
  if (!['auto','hardware','software','unknown'].includes(requested)) throw Error('Invalid --renderer')
  const browsers = {}
  const reasons = [reason]
  if (options.diagnostic) reasons.push('diagnostic only, no acceptance or reuse')
  const needed = browserProjects([...projects, ...(needsTiming ? ['chromium'] : [])])
  const permitted = host === 'local' && !options.diagnostic && ['auto','hardware'].includes(requested)
  for (const project of needed) {
    let observed
    try { observed = await probe(project) }
    catch (error) { observed = { error:String(error?.message ?? error).split('\n')[0] || 'Browser probe failed' } }
    const unavailable = !observed || !!observed.error || !!observed.unavailable
    const type = unavailable || observed.webgl2 === false ? 'unknown' : rendererType(observed.renderer)
    const hardware = permitted && type === 'hardware'
    browsers[project] = { ...observed, type, unavailable, hardware }
    reasons.push(project + ': ' + (observed?.error || (observed?.webgl2 !== false && observed?.renderer) || 'WebGL2 unavailable or renderer masked'))
  }
  const types = new Set(needed.map(p => browsers[p].type))
  const renderer = types.size > 1 ? 'mixed' : types.values().next().value ?? 'unknown'
  // Summary for display only. Eligibility belongs to
  // each individual project, including the benchmark's Chromium probe.
  const hardware = needed.some(p => browsers[p].hardware)
  const all = hardware && needed.every(p => browsers[p].hardware)
  if (!needed.length) reasons.push('No browser or measurement required. Probe omitted.')
  else if (requested !== 'auto') reasons.push(requested === 'hardware' && !all ?
    'Hardware request not verified for all projects. Unverified projects remain guarded.' : '--renderer ' + requested)
  return { host, renderer, requested, browsers, hardware, reasons,
    profile:!needed.length ? 'static/unit' : all ? 'local-hardware' : hardware ? 'mixed' : 'guarded' }
}

export function verifiedProject(machine,project) {
  const info = machine?.browsers?.[project]
  return machine?.host === 'local' && info?.hardware === true && info.type === 'hardware' &&
    !info.unavailable && !info.error && info.webgl2 !== false && rendererType(info.renderer) === 'hardware'
}

export function slowTicks(trace, observed) {
  if (rendererType(observed) !== 'software' || !trace || trace.errors?.length !== 0 ||
      !/waitForFunction: Timeout 12000ms/.test(trace.outcome)) return false
  const log = trace.events
  const first = log.find(t => t.event === 'keydown')
  if (log.find(t => t.event === 'ready')?.renderer !== observed ||
      !log.some(t => t.event === 'HUD' && t.ms < first?.ms) || first?.status !== 'ready') return false
  const frames = log.filter(t => t.event === 'frame' && t.ms > first.ms && t.status === 'ready')
  const last = frames.find(t => t.ms - first.ms >= 10000)
  if (!last) return false
  const elapsed = last.ms - first.ms
  const count = frames.indexOf(last) + 1
  const distance = first.z - last.z
  const steps = last.tick - first.tick
  return count >= 2 && elapsed / count >= 500 && steps > 0 && steps <= 5 * count &&
    distance > 0 && distance < 5 && steps * 1000 / elapsed < 12
}
