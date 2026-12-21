import { URL } from 'node:url'
import console from 'node:console'
import process from 'node:process'
import { readFileSync } from 'node:fs'
import { parseArgs } from 'node:util'

const fields = ['query', 'category', 'group', 'stack', 'resource', 'limit']
const options = Object.fromEntries(fields.map(name => [name, { type: 'string' }]))
options.json = { type: 'boolean' }
options.help = { type: 'boolean' }

// Ưu tiên mức khớp từ khóa. Tài nguyên chỉ phân hạng khi cùng điểm.
function words(value) {
  return value.toLowerCase().replace(/\bthree[. ]js\b/g, 'threejs').replace(/\bwebgl 2\b/g, 'webgl2')
    .match(/[\p{L}\p{N}]+/gu) ?? []
}

function matches(row, filters) {
  return (!filters.category || row.category === filters.category) &&
    (!filters.group || row.group === filters.group) &&
    (!filters.stack || row.stack.includes(filters.stack)) &&
    (!filters.resource || row.resources.includes(filters.resource))
}

function score(row, terms) {
  const title = words(row.title)
  const technical = words([...row.tags, ...row.stack, ...row.tools].join(' '))
  const detail = words([row.category, row.group, row.description, ...row.authorNotes].join(' ')
    .replace(/\b(no|without) Blender\b/gi, ''))
  let relevance = 0
  for (const term of terms) {
    if (title.includes(term)) relevance += 4
    else if (technical.includes(term)) relevance += 3
    else if (detail.includes(term)) relevance++
    else return -1
  }
  const bonus = ['notes', 'prompt', 'demo', 'recipe', 'code']
    .reduce((sum, key, i) => sum + (row.resources.includes(key) ? 2 ** i : 0), 0)
  return relevance * 32 + bonus
}

function search(args) {
  const limit = args.limit ?? '5'
  if (!/^[1-9]\d*$/.test(limit) || !Number.isSafeInteger(Number(limit))) {
    throw Error('--limit cần số nguyên dương')
  }
  const terms = new Set(words(args.query ?? ''))
  if ((args.query !== undefined && !terms.size) ||
      (!terms.size && !args.stack && !args.resource && !args.category && !args.group)) {
    throw Error('Cần --query hoặc ít nhất một bộ lọc')
  }
  const filters = {}
  for (const key of ['stack', 'category', 'group', 'resource']) {
    if (args[key] !== undefined) {
      filters[key] = words(args[key]).join('-')
      if (!filters[key]) throw Error('Bộ lọc trống')
    }
  }
  const path = new URL('../references/slow-life-cases.jsonl', import.meta.url)
  return readFileSync(path, 'utf8').trim().split(/\r?\n/).map(line => JSON.parse(line))
    .filter(row => matches(row, filters))
    .map(row => ({ row, score: score(row, terms) }))
    .filter(item => item.score >= 0)
    .sort((a, b) => b.score - a.score || a.row.id.localeCompare(b.row.id, 'en'))
    .slice(0, Number(limit)).map(item => item.row)
}

try {
  const { values } = parseArgs({ options })
  if (values.help) {
    console.log('node search.mjs [--query "..."] [--category 3d] [--group environment] [--stack threejs] [--resource code] [--limit 5] [--json]')
  } else {
    const rows = search(values)
    if (values.json) console.log(JSON.stringify(rows))
    else if (!rows.length) console.log('Không tìm thấy tham khảo khớp đủ điều kiện.')
    else for (const row of rows) {
      console.log(row.title, '·', row.author.handle, '·', row.id)
      console.log(row.description)
      console.log([row.category, ...row.stack, ...row.resources].join(' · '), row.post)
      if (row.recipe) console.log('Ghi chú nội bộ: recipes/' + row.id + '.md')
    }
  }
} catch (error) {
  console.error('Lỗi tìm kiếm.', error.message)
  process.exitCode = 1
}
