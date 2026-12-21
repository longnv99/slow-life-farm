import console from 'node:console'
import process from 'node:process'
import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { parseArgs } from 'node:util'
import { publish } from './catalog.mjs'

async function download(commit) {
  const url = 'https://raw.githubusercontent.com/flowith-ai/awesome-gpt-6.3-astra/' + commit + '/data/cases.jsonl'
  const response = await globalThis.fetch(url, { redirect: 'error', signal: globalThis.AbortSignal.timeout(30000) })
  if (!response.ok) throw Error('HTTP ' + response.status)
  return new Uint8Array(await response.arrayBuffer())
}

try {
  const { values } = parseArgs({ options: {
    file: { type: 'string' }, download: { type: 'boolean' }, 'dry-run': { type: 'boolean' },
  } })
  if (Boolean(values.file) === Boolean(values.download)) {
    throw Error('Chọn --file <cases.jsonl> hoặc --download, có thể thêm --dry-run')
  }
  const selection = JSON.parse(readFileSync(new URL('../references/selection.json', import.meta.url)))
  if (!/^[0-9a-f]{40}$/.test(selection.commit)) throw Error('Cần SHA commit đầy đủ')
  const bytes = values.file ? readFileSync(values.file) : await download(selection.commit)
  const target = fileURLToPath(new URL('../references/slow-life-cases.jsonl', import.meta.url))
  console.log(publish(target, bytes, selection, Boolean(values['dry-run'])))
} catch (error) {
  console.error('Không cập nhật dữ liệu.', error.message)
  process.exitCode = 1
}
