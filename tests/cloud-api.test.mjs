/* global structuredClone */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeHandler } from '../server/cloud.mjs'

// CAS mock is only used by tests. Snapshot reads isolate competing requests.
function fixture() {
  let now = 1_800_000_000_000
  const docs = new Map()
  const store = {
    async read(id) { return structuredClone(docs.get(id)) ?? null },
    async write(id, data, etag) {
      if (docs.get(id)?.etag !== etag) return false
      docs.set(id, { data: structuredClone(data), etag: String(Number(etag ?? 0) + 1) })
      return true
    },
  }
  const handler = makeHandler(store, () => now)
  async function post(body, status = 200, headers = {}, method = 'POST') {
    const response = {
      headers: {},
      setHeader(key, value) { this.headers[key] = value },
      end(value) { this.body = JSON.parse(value) },
    }
    await handler({ method, body, headers: {
      origin: 'https://farm.test', host: 'farm.test', 'content-type': 'application/json', ...headers,
    } }, response)
    assert.equal(response.headers['Cache-Control'], 'private, no-store')
    if (status) assert.equal(response.statusCode, status)
    if (response.statusCode !== 200) assert.deepEqual(response.body, {})
    return { ...response.body, status: response.statusCode }
  }
  return { post, docs, store, advance: ms => { now += ms } }
}

// Only the wire shape is required here. Browser tests exercise full importWorld.
const save = money => JSON.stringify({
  game: 'slow-life-farm:world',
  snapshot: {
    schemaVersion: 8, savedAt: 1000, revision: 1, albumId: '0'.repeat(32),
    data: { cat: {}, homestead: {}, unlocks: {}, journal: {}, pendingCatch: null, specimens: [],
      fishHistory: [], herd: {}, plots: {}, inventory: {}, storage: {}, money, farmClock: 0, activeSeconds: 0, speed: 1 },
  },
})
const create = { action: 'create', save: save(10) }

test('pairing succeeds once, codes expire and reissue invalidates the older invitation', async () => {
  const { post, docs, advance } = fixture()
  const { code, token, version } = await post(JSON.stringify(create))
  assert.match(code, /^[0-9A-F]{24}$/)
  assert.match(token, /^[0-9a-f]{74}$/)
  assert.equal(version, 1)
  const stored = JSON.stringify([...docs])
  assert.ok(!stored.includes(code) && !stored.includes(token))
  const second = await post({ action: 'invite', token })
  await post({ action: 'join', code }, 404)
  advance(600_000)
  await post({ action: 'join', code: second.code }, 404)
  const third = await post({ action: 'invite', token })
  const join = { action: 'join', code: third.code }
  const joined = await post(join)
  assert.notEqual(joined.token, token)
  assert.equal(joined.save, create.save)
  assert.equal(joined.version, version)
  await post(join, 404)
  const resume = { action: 'sync', token: joined.token, version: 0 }
  assert.deepEqual(await post(resume), { status: 200, save: create.save, version })
  await post({ ...resume, save: save(35) }, 400)
})

test('only one concurrent claim succeeds and only one competing push commits', async () => {
  const { post } = fixture()
  const { code, token, version } = await post(create)
  const join = { action: 'join', code }
  const claims = await Promise.all([post(join, 0), post(join, 0)])
  assert.deepEqual(claims.map(x => x.status).sort(), [200, 409])
  const peer = claims.find(x => x.status === 200)
  const pushes = [token, peer.token].map((credential, i) =>
    ({ action: 'sync', version, token: credential, save: save(i + 20) }))
  const results = await Promise.all(pushes.map(push => post(push, 0)))
  assert.deepEqual(results.map(x => x.status).sort(), [200, 409])
  const winner = results.findIndex(x => x.status === 200)
  const stale = await post(pushes[1 - winner])
  assert.equal(stale.version, 2)
  assert.equal(stale.save, pushes[winner].save)
  assert.deepEqual(await post({ action: 'sync', version: 2, token }), { version: 2, status: 200 })
})

test('unlink revokes the device, its issued code and any write still using a stale ETag', async () => {
  const { post, docs } = fixture()
  const { token, code } = await post(create)
  const peer = await post({ action: 'join', code })
  const next = await post({ action: 'invite', token })
  const push = { action: 'sync', token, version: 1, save: save(50) }
  await Promise.all([post({ action: 'unlink', token }), post(push, 409)])
  await post(push, 401)
  await post({ action: 'join', code: next.code }, 404)
  await post({ action: 'sync', token: peer.token, version: 1 })
  await post({ action: 'unlink', token: peer.token })
  assert.deepEqual(docs.get(token.slice(0, 10)).data, { devices: [] })
  await post({ ...push, token: peer.token }, 401)
})

test('cross-origin, invalid credentials and invalid saves never modify the stored document', async () => {
  const { post, docs, store } = fixture()
  await post(create, 405, {}, 'GET')
  await post(create, 403, { origin: 'https://wrong.test' })
  await post(create, 415, { 'content-type': 'text/plain' })
  await post(create, 413, { 'content-length': '4500001' })
  await post({ ...create, save: 'a'.repeat(4194305) }, 413)
  await post('{', 400)
  await post({ ...create, photos: [] }, 400)
  await post({ action: '__proto__' }, 400)
  assert.equal(docs.size, 0)
  const { token } = await post(create)
  const before = structuredClone(docs)
  const push = { action: 'sync', token, version: 1, save: save(30) }
  await post({ ...push, token: token.slice(0, 10) + '0'.repeat(64) }, 401)
  await post({ ...push, save: 'null' }, 400)
  await post({ ...push, save: save(10).replace('world', 'foreign') }, 400)
  await post({ ...push, save: save(10).replace('"money"', '"settings"') }, 400)
  await post({ ...push, version: 1.5 }, 400)
  store.write = async () => { throw Error('private storage unavailable') }
  await post(push, 503)
  assert.deepEqual(docs, before)
})

test('throttles registration across minutes and limits anonymous attempts per minute', async () => {
  const { post, advance } = fixture()
  for (let i = 0; i < 6; i++) await post(create)
  advance(60_000)
  await post(create, 429)
  for (let i = 0; i < 11; i++) await post({ action: 'join', code: 'expired' }, 404)
  await post({ action: 'join', code: 'expired' }, 429)
  advance(86_400_000)
  await post(create)
})

test('private Blob reads use identity encoding and refuse a weak storage revision', async t => {
  const { env } = await import('node:process')
  const { default: api } = await import('../api/cloud.mjs')
  const before = env.BLOB_READ_WRITE_TOKEN
  env.BLOB_READ_WRITE_TOKEN = ['vercel','blob','rw','teststore','fixture'].join('_')
  t.after(() => {
    if (before === undefined) delete env.BLOB_READ_WRITE_TOKEN
    else env.BLOB_READ_WRITE_TOKEN = before
  })
  const {MockAgent,getGlobalDispatcher,setGlobalDispatcher} = await import('undici')
  const dispatcher = getGlobalDispatcher()
  const mock = new MockAgent()
  mock.disableNetConnect()
  setGlobalDispatcher(mock)
  t.after(async()=>{ setGlobalDispatcher(dispatcher); await mock.close() })
  mock.get(/\.private\.blob\.vercel-storage\.com$/).intercept({
    method:'GET', path:/\?cache=0$/, headers:{'accept-encoding':'identity'},
  }).reply(200, '{"devices":[]}', {headers:{etag:'W/"compressed"'}})
  const res = {setHeader(){}, end(){}}
  await api({ method:'POST', headers:{
    origin:'https://farm.test', host:'farm.test', 'content-type':'application/json',
  }, body:{action:'sync',version:1,token:'a'.repeat(74)} }, res)
  mock.assertNoPendingInterceptors()
  assert.equal(res.statusCode,503)
})
