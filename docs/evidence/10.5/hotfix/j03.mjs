/* global process, window, document, MutationObserver, IDBObjectStore */
// Reuse the exact UI-00 route from D145. Only the copy under test-results
// contains the timing probes. The game and the historical script stay intact.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

if (process.argv[2] !== 'C' || !process.argv.includes('--diagnostic')) throw Error('Use C --diagnostic')
const out = 'test-results/j03-hotfix/'
mkdirSync(out, {recursive: true})
let source = readFileSync('docs/evidence/10.5/friction.mjs', 'utf8')
function edit(original, replacement) {
  assert.equal(source.split(original).length, 2, 'Expected one matching J03 anchor')
  source = source.replace(original, () => replacement)
}
// The studio advances performance.now by simulation ticks. audit.now is
// the original clock from before the studio override.
function observe() {
  const now = window.audit.now
  const t = now()
  const seen = {}
  const mark = key => { seen[key] ??= now() - t }
  const watch = new MutationObserver(() => {
    if (document.querySelector('.inventory[aria-busy=true]')) mark('busy')
    if (document.querySelector('.receipt')?.textContent.includes('Đã cất 1')) mark('receipt')
  })
  watch.observe(document.body, {childList:true, subtree:true, characterData:true, attributes:true, attributeFilter:['aria-busy']})
  for (const type of ['pointerdown','click']) {
    document.addEventListener(type, () => mark(type), {capture:true, once:true})
  }
  const put = IDBObjectStore.prototype.put
  IDBObjectStore.prototype.put = function (...args) {
    if (this.name === 'snapshots' && args[1] === 'current') {
      mark('put')
      this.transaction.addEventListener('complete', () => mark('complete'), {once:true})
    }
    return put.apply(this, args)
  }
  window.depositTimes = seen
}

edit("const out='test-results/audit105/'", "const out='" + out + "'")
edit('   const start=performance.now()', '   await p.evaluate(' + observe.toString() + ')\n   const start=performance.now()')
edit('   await click(name)', '   await click(name)\n   const clicked=performance.now()')
edit('   record.ms=elapsed', `   record.ms=elapsed
   record.clickMs=clicked-start
   record.dom=await p.evaluate(()=>window.depositTimes)`)
edit('     assert.equal(stored.stored,1)', `     assert.equal(stored.stored,1)
     assert.equal(stored.lettuce,1)
     assert.equal(stored.revision,preview.revision+1)
     assert.ok(stored.dom.complete <= stored.dom.receipt)`)
edit(" for(const id of ['J02','J03','J06','J13']) if(process.argv.includes(id)) await review(id)",
  " for(let sample=0;sample<5 && !process.exitCode;sample++) await review('J03')")
writeFileSync(out+'probe.mjs', source)
await import(pathToFileURL(out+'probe.mjs'))
