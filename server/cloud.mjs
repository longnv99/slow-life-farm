import { Buffer } from 'node:buffer'
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'

const hex = bytes => randomBytes(bytes).toString('hex')
const hash = text => createHash('sha256').update(text).digest('hex')
const minutes = 60_000
const deviceLimit = 8
const positive = n => Number.isSafeInteger(n) && n > 0
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value)
const allowed = (value, keys) => record(value) && Object.keys(value).every(key => keys.includes(key))

class Failure extends Error {
  constructor(status) {
    super()
    this.status = status
  }
}

function check(condition, status = 400) {
  if (!condition) throw new Failure(status)
}

// The client's importWorld performs the full game validation before use.
// Accept only the v8 export envelope. Never upload settings or the photo library.
const fields = ('cat homestead unlocks journal pendingCatch specimens fishHistory ' +
  'herd plots inventory storage money farmClock activeSeconds speed').split(' ')

function validateSave(save) {
  check(typeof save === 'string')
  check(Buffer.byteLength(save) <= 4 * 1024 * 1024 && Buffer.byteLength(JSON.stringify(save)) <= 4_480_000, 413)
  let file
  try { file = JSON.parse(save) } catch { throw new Failure(400) }
  check(allowed(file, ['game', 'snapshot']) && file.game === 'slow-life-farm:world')
  const s = file.snapshot
  check(allowed(s, ['schemaVersion', 'revision', 'albumId', 'savedAt', 'data']) && s.schemaVersion === 8)
  check(positive(s.revision) && Number.isSafeInteger(s.savedAt) && s.savedAt >= 0 && s.savedAt <= 8.64e15)
  check(s.albumId === undefined || (typeof s.albumId === 'string' && /^(?:[a-f0-9]{32}|legacy-\d{1,16}-\d{1,16})$/.test(s.albumId)))
  check(allowed(s.data, fields) && Object.keys(s.data).length === fields.length &&
    Number.isSafeInteger(s.data.money) && s.data.money >= 0 && record(s.data.plots) && record(s.data.herd))
}

function matches(digest, secret) {
  return /^[a-f0-9]{64}$/.test(digest) && timingSafeEqual(Buffer.from(digest, 'hex'), Buffer.from(hash(secret), 'hex'))
}

function issue(farm, id, issuer, time) {
  check(farm.devices.length < deviceLimit, 429)
  const code = (id + hex(7)).toUpperCase()
  farm.invite = { digest: hash(code), issuer, expires: time + 10 * minutes }
  return code
}

// The outer storage ETag serializes ALL changes, including code consumption
// and credential revocation. Only game progress advances the inner version.
async function commit(store, id, data, etag) {
  check(await store.write(id, data, etag) !== false, 409)
}

// Bound the number of new farms even across cold starts. Keep one rolling
// counter, without raw IPs. Normal sync never writes to this shared key.
async function reserve(store, ip, time) {
  const current = await store.read('quota')
  const day = Math.floor(time / 86_400_000)
  const quota = current?.data.day === day ? current.data : { day, salt: hex(16), total: 0, clients: {} }
  const key = hash(quota.salt + ip)
  const used = quota.clients[key] ?? 0
  check(used < 6 && quota.total < 32, 429)
  quota.clients[key] = used + 1
  quota.total++
  await commit(store, 'quota', quota, current?.etag)
}

async function processRequest(store, body, ip, now) {
  const { action, save, token, code, version } = body
  if (action === 'create') {
    validateSave(save)
    await reserve(store, ip, now())
    const id = hex(5)
    const device = id + hex(32)
    const digest = hash(device)
    const farm = { version: 1, save, devices: [digest] }
    const invitation = issue(farm, id, digest, now())
    await commit(store, id, farm)
    return { token: device, version: 1, code: invitation }
  }

  const joining = action === 'join'
  if (joining) check(typeof code === 'string' && /^[A-F0-9]{24}$/.test(code), 404)
  else check(typeof token === 'string' && /^[a-f0-9]{74}$/.test(token), 401)
  const id = (joining ? code : token).slice(0, 10).toLowerCase()
  const current = await store.read(id)
  check(current, joining ? 404 : 401)
  const { data: farm, etag } = current
  check(etag && Array.isArray(farm.devices), 503)
  if (joining) {
    check(farm.invite && farm.invite.expires > now() && matches(farm.invite.digest, code), 404)
    check(farm.devices.length < deviceLimit, 429)
    const device = id + hex(32)
    farm.devices.push(hash(device))
    delete farm.invite
    await commit(store, id, farm, etag)
    return { token: device, version: farm.version, save: farm.save }
  }

  const digest = farm.devices.find(value => matches(value, token))
  check(digest, 401)
  if (action === 'unlink') {
    farm.devices = farm.devices.filter(value => value !== digest)
    if (farm.invite?.issuer === digest) delete farm.invite
    // Keep an empty tombstone so a stale writer cannot recreate the farm.
    await commit(store, id, farm.devices.length ? farm : { devices: [] }, etag)
    return {}
  }
  if (action === 'invite') {
    const invitation = issue(farm, id, digest, now())
    await commit(store, id, farm, etag)
    return { code: invitation }
  }

  // An interrupted first pull has credentials but no accepted cloud version.
  check(positive(version) || (version === 0 && save === undefined))
  check(positive(farm.version) && typeof farm.save === 'string', 503)
  if (version !== farm.version) return { version: farm.version, save: farm.save }
  if (save !== undefined) {
    validateSave(save)
    check(positive(version + 1), 409)
    farm.save = save
    farm.version++
    await commit(store, id, farm, etag)
  }
  return { version: farm.version }
}

const shapes = {
  create: ['action', 'save'],
  join: ['action', 'code'],
  invite: ['action', 'token'],
  unlink: ['action', 'token'],
  sync: ['action', 'token', 'version', 'save'],
}

export function makeHandler(store, now = Date.now) {
  // Best-effort local burst limiter complements the durable creation quota.
  const bursts = new Map()
  return async function cloud(req, res) {
    res.setHeader('Cache-Control', 'private, no-store')
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    res.setHeader('X-Content-Type-Options', 'nosniff')
    try {
      check(req.method === 'POST', 405)
      const { host, origin } = req.headers
      const local = /^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)
      check(host && (origin === 'https://' + host || (local && origin === 'http://' + host)), 403)
      check(/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']), 415)
      check(!(Number(req.headers['content-length']) > 4_500_000), 413)
      const ip = req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'local'
      const minute = Math.floor(now() / minutes)
      if (bursts.get(ip)?.minute !== minute) {
        if (bursts.size >= 2048) bursts.delete(bursts.keys().next().value)
        bursts.set(ip, { minute, total: 0, anonymous: 0 })
      }
      const rate = bursts.get(ip)
      check(++rate.total <= 120, 429)
      let body
      try {
        body = req.body
        if (typeof body === 'string') body = JSON.parse(body)
      } catch { throw new Failure(400) }
      check(typeof body?.action === 'string' && Object.hasOwn(shapes, body.action) && allowed(body, shapes[body.action]))
      if (body.action === 'create' || body.action === 'join') check(++rate.anonymous <= 12, 429)
      const result = await processRequest(store, body, ip, now)
      res.statusCode = 200
      res.end(JSON.stringify(result))
    } catch (error) {
      // Never log or forward tokens, invite codes, failed saves or storage errors.
      res.statusCode = error instanceof Failure ? error.status : 503
      res.end('{}')
    }
  }
}
