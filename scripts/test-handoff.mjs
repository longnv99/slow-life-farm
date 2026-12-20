import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs'
import { relative } from 'node:path'
import { createHash } from 'node:crypto'
import { digest, json } from './test-runtime.mjs'
import { routes } from './test-policy.mjs'

export function store(path, value) {
  const tmp = path + '.' + process.pid + '.tmp'
  writeFileSync(tmp,JSON.stringify(value,null,2))
  renameSync(tmp,path)
}

// Transfer requirements only. Never use this portable hash for a PASS.
// Git can convert text line endings between Linux and Windows.
export function portableSource(paths) {
  const hash = createHash('sha256')
  for (const path of [...paths].sort()) {
    const bytes = readFileSync(path)
    const content = /\.(ts|tsx|js|mjs|json|css|html|svg|glsl)$/.test(path)
      ? Buffer.from(bytes.toString('utf8').replaceAll('\r\n','\n')) : bytes
    hash.update(JSON.stringify([path,content.length])).update(content)
  }
  return hash.digest('hex')
}

export function handoff(rows, meta) {
  const cases = rows.filter(t => t.requireHardware || !['PASS','CACHED_PASS'].includes(t.result))
    .map(({id,project,file,titles,urgent,result,reason,failure,requireHardware}) => ({
      id,project,file,titles,urgent:urgent || result === 'FAIL', result,
      reason:failure ?? reason ?? (requireHardware ? 'needs local timing/input' : 'missing evidence'),
    })).sort((a,b) => Number(b.urgent) - Number(a.urgent))
  const data = { version:1, ...meta, cases }
  return { ...data, checksum:digest([],data) }
}

export function combine(queues, source) {
  const cases = new Map(), sessions = new Set()
  let measurement, full = false
  for (const {checksum,...q} of queues) {
    if (q.version !== 1 || q.source !== source || digest([],q) !== checksum)
      throw Error('Stale or corrupt hardware queue. Regenerate on this revision.')
    if (q.diagnostic) throw Error('Diagnostic results cannot supply hardware acceptance.')
    sessions.add(q.session)
    full ||= q.tier === 'T3'
    for (const item of q.cases) {
      const other = cases.get(item.id)
      if (other && (other.project !== item.project || other.file !== item.file ||
         JSON.stringify(other.titles) !== JSON.stringify(item.titles))) throw Error('Incompatible case identities')
      if (!other || item.urgent) cases.set(item.id,item)
    }
    if (!q.measurement) continue
    const { tier,route,base,conditions } = q.measurement
    if (!/^[0-9a-f]{40}$/.test(base) || !['P1','P2','P3'].includes(tier) ||
      (tier !== 'P3' && !routes.includes(route)) || (conditions && typeof conditions !== 'string'))
      throw Error('Invalid performance request')
    if (measurement && digest([],measurement) !== digest([],q.measurement))
      throw Error('Different baselines, tiers, conditions or routes. Run these queues separately.')
    measurement = q.measurement
  }
  if (!cases.size && !measurement) throw Error('No pending hardware checks')
  return { cases:[...cases.values()], sessions:[...sessions], full, measurement }
}

// A queue never supplies commands, paths to test files or Playwright filters.
// Rediscover locally and require an exact project + title + ID match.
export function resolveCases(discovered, queue) {
  const byId = new Map(discovered.map(t => [t.id,t]))
  return queue.cases.map(item => {
    const t = byId.get(item.id)
    if (!t || item.file !== t.file || item.project !== t.project ||
      JSON.stringify(item.titles) !== JSON.stringify(t.titles)) throw Error('Hardware case missing or changed: ' + item.id)
    // Preserve priority, never transfer an earlier result or receipt.
    return item.urgent || item.result === 'FAIL' ? { ...t,urgent:true } : t
  })
}

export function writeQueue(path, rows, meta) {
  const queue = handoff(rows,meta)
  store(path,queue)
  if (!queue.cases.length && !queue.measurement) return
  const command = 'npm run test:hardware -- --queue "' + relative('.',path).replaceAll('\\','/') + '" --workers 1'
  return { path, command, cases:queue.cases.length, urgent:queue.cases.filter(c => c.urgent).length,
    measurement:queue.measurement }
}

// Queue follow-ups can resume their own work but cannot become acceptance
// snapshots. Verify the observed project set, source, request and dist.
export function checkResume(previous, { resume, fresh, key, dist, queue }) {
  if (previous) {
    const {checksum,...data} = previous
    if (digest([],data) !== checksum) throw Error('Damaged checkpoint. Inspect and use a new session.')
    if (!!previous.queue !== queue) throw Error('Keep hardware queues and final validation in separate sessions.')
  }
  if (resume && fresh) throw Error('Fresh runs cannot resume from receipts. Inspect the checkpoint before replanning.')
  if (resume && (!previous || previous.key !== key || (previous.state.dist && previous.state.dist !== dist)))
    throw Error('Missing or incompatible checkpoint. Replan with the original inputs and renderer.')
  if (previous?.active && !resume) throw Error('Interrupted run. Inspect the checkpoint, then use --resume with matching inputs.')
}

// Never auto-retry. A new hypothesis is a manual, bounded retry of one
// unchanged failing check. Changing session, --fresh or --resume is not one.
export function retryAllowed(record, reason, now = Date.now()) {
  if (!record || now - record.time >= 86400000) return true
  return !!reason?.trim() && record.attempts.length < 3 && !record.attempts.includes(reason.trim())
}

export function guard(file, reason) {
  const ledger = existsSync(file) ? json(file) : {}
  const now = Date.now()
  for (const [key,record] of Object.entries(ledger)) if (now - record.time >= 86400000) delete ledger[key]
  const key = (step,inputs) => digest([], [step,inputs])
  const blocked = (step,inputs) => !retryAllowed(ledger[key(step,inputs)],reason)
  function record(step,inputs,failed,run,failure) {
    const id = key(step,inputs)
    if (failed) {
      const previous = ledger[id]?.attempts ?? []
      ledger[id] = { step, failure, time:Date.now(), attempts:[...previous,reason?.trim() || ''], run }
    } else if (ledger[id]) delete ledger[id]
    else return
    store(file,ledger)
  }
  async function check(step,inputs,run,fn) {
    if (blocked(step,inputs)) throw Error('Retry blocked for ' + step + '. Change affected inputs or provide a new --reason (two manual retries maximum).')
    try {
      const value = await fn()
      record(step,inputs,false,run)
      return value
    } catch (error) {
      record(step,inputs,true,run)
      throw error
    }
  }
  return { blocked, record, check, previous:(step,inputs) => ledger[key(step,inputs)] }
}
