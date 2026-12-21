import assert from 'node:assert/strict'
import { Buffer } from 'node:buffer'
import { spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import process from 'node:process'
import test from 'node:test'
import { fileURLToPath, URL } from 'node:url'
import { build, publish } from '../scripts/catalog.mjs'

const root = new URL('../', import.meta.url)
const read = name => readFileSync(new URL(name, root), 'utf8')
const selection = JSON.parse(read('references/selection.json'))
const rows = read('references/slow-life-cases.jsonl').trim().split(/\r?\n/).map(JSON.parse)
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')
const blockNetwork = `
  import { Socket } from 'node:net'
  globalThis.fetch = Socket.prototype.connect = () => { throw Error('offline') }
`

function cli(...args) {
  return spawnSync(process.execPath, [
    '--import', 'data:text/javascript,' + encodeURIComponent(blockNetwork),
    fileURLToPath(new URL('scripts/search.mjs', root)), ...args,
  ], { encoding: 'utf8', cwd: tmpdir() })
}

function search(...args) {
  const result = cli('--json', ...args)
  assert.equal(result.status, 0, result.stderr)
  return JSON.parse(result.stdout)
}

test('AC-01 · frontmatter YAML đơn giản với tên khớp thư mục và mô tả', () => {
  const match = read('SKILL.md').match(/^---\r?\nname: ([a-z0-9-]+)\r?\ndescription: (".+")\r?\n---\r?\n/)
  assert.equal(match[1], 'gpt-6-3-astra-cases')
  assert.ok(root.pathname.endsWith('/' + match[1] + '/'))
  assert.ok(JSON.parse(match[2]).trim())
})

test('AC-02 · nguồn, ID, URL gốc, ghi chú recipe và mẫu đối chiếu', () => {
  assert.match(selection.commit, /^[a-f0-9]{40}$/)
  assert.match(selection.sha256, /^[a-f0-9]{64}$/)
  for (const field of [selection.commit, selection.sha256, 'CC0']) assert.ok(read('SOURCE.md').includes(field))
  assert.equal(new Set(rows.map(r => r.post)).size, rows.length)
  assert.deepEqual(rows.map(r => r.id), Object.values(selection.groups).flatMap(Object.keys).sort())
  for (const row of rows) {
    assert.equal(row.tags.join(' '), selection.groups[row.group][row.id])
    assert.match(row.post, /^https:\/\/x\.com\/\w+\/status\/\d+$/)
    assert.ok(row.author.handle && row.title && row.description)
    if (row.recipe) {
      assert.ok(row.recipe.includes(selection.commit))
      assert.ok(read('recipes/' + row.id + '.md').includes(row.post))
    }
  }
  assert.equal(rows.find(r => r.id === 'itsmeajaykv-456556').post,
    'https://x.com/ItsmeAjayKV/status/2131581467738456556')
})

test('AC-03 · CLI offline, độc lập thư mục, nhiều từ, hoa thường, kết quả rỗng', () => {
  assert.match(cli('--query', 'THREE.js Mountain Lake Cabin').stdout, /@ItsmeAjayKV/)
  assert.deepEqual(search('--query', 'Three.js mountain lake cabin').map(r => r.id), ['itsmeajaykv-456556'])
  assert.deepEqual(search('--query', 'cozy game ui'), [])
  assert.deepEqual(search('--query', 'vegetation optimization'), [])
})

test('AC-04 · giới hạn mặc định, tùy chọn và đầu vào không hợp lệ', () => {
  assert.equal(search('--category', '3d').length, 5)
  assert.equal(search('--category', '3d', '--limit', '3').length, 3)
  for (const value of ['0', '-1', '1.5', '3x']) assert.equal(cli('--query', 'lake', '--limit', value).status, 1)
  assert.equal(cli('--query', '  ').status, 1)
})

test('AC-05 · lọc đồng thời, không suy ra Blender từ mô tả phủ định', () => {
  const matches = search('--category', '3D', '--stack', 'GPU', '--resource', 'Code', '--group', 'environment')
  assert.deepEqual(matches.map(r => r.id), ['odinlovis-125216'])
  assert.deepEqual(search('--stack', 'blender', '--query', 'hand', '--category', 'games'), [])
  assert.ok(search('--stack', 'Blender', '--limit', '50').every(r => !/no Blender|without Blender/i.test(r.description)))
  assert.equal(search('--query', 'water shader', '--stack', 'Three.js')[0].id, 'nehulbuilds-845956')
})

test('AC-06 · độ liên quan trước tài nguyên, bỏ lượt xem', () => {
  assert.equal(search('--query', 'cabin')[0].id, 'itsmeajaykv-456556')
  assert.equal(search('--resource', 'code', '--category', '3d')[0].id, 'odinlovis-125216')
  assert.equal(search('--query', 'fishing game')[0].id, 'jason23818126-006818')
  assert.equal(search('--query', 'first-person hand animation')[0].id, '0x-vetra-995250')
  assert.ok(rows.every(r => !('views' in r || 'likes' in r)))
})

// Dựng lại các trường đầu vào từ một mục thật, chỉ ghi trong thư mục tạm.
const sample = rows.find(row => row.id === 'odinlovis-125216')
const source = {
  ...sample, title: { en: sample.title }, what: { en: sample.description }, wording: 'ours',
  authorSays: sample.authorNotes.map(en => ({ en })), shares: sample.resources,
}
const bytes = Buffer.from(JSON.stringify(source) + '\n')
const pin = {
  commit: selection.commit, sha256: sha256(bytes),
  groups: { environment: { [sample.id]: sample.tags.join(' ') } },
}

test('AC-07 · lỗi nhập, checksum, thiếu ID và dry-run bảo toàn dữ liệu', t => {
  const dir = mkdtempSync(join(tmpdir(), 'astra-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const target = join(dir, 'existing.jsonl')
  writeFileSync(target, 'unchanged')
  for (const bad of ['', '{}', '{', bytes + 'bad', JSON.stringify({ ...source, tools: null })]) {
    const input = Buffer.from(bad)
    assert.throws(() => publish(target, input, { ...pin, sha256: sha256(input) }, false), /JSONL/)
  }
  assert.throws(() => publish(target, bytes, selection, false), /SHA-256/)
  assert.throws(() => publish(target, bytes, { ...pin, groups: selection.groups }, false), /Thiếu/)
  publish(target, bytes, pin, true)
  assert.equal(readFileSync(target, 'utf8'), 'unchanged')
  publish(target, bytes, pin, false)
  assert.deepEqual(JSON.parse(readFileSync(target, 'utf8')), sample)
})

test('AC-07 · kết quả lặp lại, gộp trùng và từ chối xung đột', () => {
  const twice = Buffer.concat([bytes, bytes])
  assert.equal(build(twice, { ...pin, sha256: sha256(twice) }).data, build(bytes, pin).data)
  const conflict = Buffer.from(bytes + JSON.stringify({ ...source, tools: [] }))
  assert.throws(() => build(conflict, { ...pin, sha256: sha256(conflict) }), /xung đột/)
})

test('AC-08/09/11 · không gắn npm, build hoặc test game, tìm kiếm chỉ dùng Node', () => {
  for (const file of ['package.json', 'vite.config.ts', 'index.html']) {
    assert.doesNotMatch(read('../../../' + file), /gpt-6-3-astra|slow-life-cases|scripts\/update\.mjs/)
  }
  const script = read('scripts/search.mjs')
  assert.doesNotMatch(script, /fetch\(|node:(net|https?|child_process)|update\.mjs/)
  for (const [, name] of script.matchAll(/from '([^']+)'/g)) assert.match(name, /^node:/)
})

test('AC-10/12 · đường dẫn dự phòng và không cài dịch vụ', () => {
  const agents = read('../../../AGENTS.md').split('## Astra Reference Skill')[1].split('## ')[0]
  assert.ok(agents.includes('.agents/skills/gpt-6-3-astra-cases/SKILL.md'))
  assert.ok(agents.includes('search.mjs'))
  for (const value of [agents, read('SKILL.md'), read('README.md'), JSON.stringify(rows)]) {
    assert.doesNotMatch(value, /flowith\.io|makeOnFlowith|install flowith|npx |cài flowith/i)
  }
})
