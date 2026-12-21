import { createHash, randomUUID } from 'node:crypto'
import { URL } from 'node:url'
import { TextDecoder } from 'node:util'
import { renameSync, unlinkSync, writeFileSync } from 'node:fs'

const text = value => typeof value === 'string' && value.trim() && !/[\p{Cc}\p{Bidi_Control}]/u.test(value)
const strings = values => Array.isArray(values) && values.every(text)

function validate(row, line) {
  if (!text(row?.id) || !/^[a-z0-9-]+$/.test(row.id) || !text(row.category) ||
      !text(row.title?.en) || !text(row.what?.en) || !text(row.author?.name) ||
      !text(row.author.handle) || !/^https:\/\/x\.com\/\w+\/status\/\d+$/.test(row.post) ||
      !strings(row.stack) || !strings(row.tools) || !strings(row.shares) ||
      !row.shares.every(s => ['notes', 'recipe', 'prompt', 'code', 'demo'].includes(s)) ||
      !Array.isArray(row.authorSays) || !row.authorSays.every(s => text(s?.en)) ||
      !Array.isArray(row.links) || !row.links.every(l => text(l?.label) && text(l.url)) ||
      !(row.recipe === null || (text(row.recipe) && row.recipe.endsWith('/' + row.id + '.md')))) {
    throw Error('Sai cấu trúc JSONL ở dòng ' + line)
  }
}

function project(row, group, tags, commit) {
  const { id, category, author, post, stack, tools, shares } = row
  if (row.wording !== 'ours' || !text(tags) || Boolean(row.recipe) !== shares.includes('recipe')) {
    throw Error('Cần duyệt lại ' + id)
  }
  // Hai mô tả nói rõ tác giả không dùng Blender dù upstream gắn nhãn.
  const authorNotes = row.authorSays.map(s => s.en)
  const noBlender = /\b(no|without) Blender\b/i.test([row.what.en, ...authorNotes].join(' '))
  const used = items => items.filter(t => !(noBlender && t.toLowerCase() === 'blender'))
  const links = row.links.filter(l => ['Code', 'Demo', 'Play it', 'Open it'].includes(l.label))
    .map(({ label, url }) => {
      const parsed = new URL(url)
      if (parsed.protocol !== 'https:' || parsed.username || parsed.password) throw Error('URL không hợp lệ ' + id)
      return { label, url }
    })
  const result = {
    id, group, category, title: row.title.en, description: row.what.en,
    author: { name: author.name, handle: author.handle }, post,
    stack: used(stack), tools: used(tools), tags: tags.split(' '),
    resources: shares, links, authorNotes,
    recipe: row.recipe ? 'https://github.com/flowith-ai/awesome-gpt-6.3-astra/blob/' +
      commit + '/skills/gpt-6-3-astra-cases/recipes/' + id + '.md' : null,
  }
  if (/flowith\.io|makeOnFlowith/i.test(JSON.stringify(result))) throw Error('Cần lọc lại ' + id)
  return result
}

export function build(bytes, selection) {
  const lines = new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/\r?\n$/, '').split(/\r?\n/)
  const rows = new Map()
  for (const [i, line] of lines.entries()) {
    let row
    try { row = JSON.parse(line) } catch { throw Error('JSONL lỗi ở dòng ' + (i + 1)) }
    validate(row, i + 1)
    if (rows.has(row.id) && JSON.stringify(rows.get(row.id)) !== JSON.stringify(row)) {
      throw Error('ID có nội dung xung đột ở dòng ' + (i + 1))
    }
    rows.set(row.id, row)
  }
  if (createHash('sha256').update(bytes).digest('hex') !== selection.sha256) {
    throw Error('SHA-256 không khớp nguồn đã duyệt')
  }
  const chosen = new Map()
  const posts = new Set()
  for (const [group, entries] of Object.entries(selection.groups)) {
    for (const [id, tags] of Object.entries(entries)) {
      const row = rows.get(id)
      if (!row || chosen.has(id) || posts.has(row.post)) throw Error('Thiếu hoặc trùng nguồn ' + id)
      chosen.set(id, project(row, group, tags, selection.commit))
      posts.add(row.post)
    }
  }
  if (!chosen.size) throw Error('Danh sách trống')
  const data = [...chosen.keys()].sort().map(id => JSON.stringify(chosen.get(id))).join('\n') + '\n'
  return { data, input: lines.length, output: chosen.size }
}

export function publish(target, bytes, selection, dryRun) {
  const { data, input, output } = build(bytes, selection)
  if (!dryRun) {
    const temp = target + '.' + randomUUID() + '.tmp'
    try {
      writeFileSync(temp, data, { flag: 'wx' })
      renameSync(temp, target)
    } catch (error) {
      if (error.code !== 'EEXIST') {
        try { unlinkSync(temp) } catch { /* Chưa tạo được tệp tạm. */ }
      }
      throw error
    }
  }
  return { commit: selection.commit, input, output, dryRun }
}
