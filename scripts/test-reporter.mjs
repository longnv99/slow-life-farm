import { writeFileSync } from 'node:fs'
import { relative } from 'node:path'

// Used both for discovery and execution. IDs distinguish projects and repeated
// titles across describes. Never infer success by parsing the terminal output.
export default class Reporter {
  onBegin(config, suite) {
    this.cases = suite.allTests().map(test => {
      const project = test.parent.project().name
      const file = relative(config.rootDir, test.location.file).replaceAll('\\', '/')
      const titles = test.titlePath().slice(3)
      return { id: test.id, project, file, titles, tags: test.tags }
    })
    this.finished = []
    this.started = new Map()
    this.timer = setInterval(() => {
      for (const [test, start] of this.started) {
        console.log('[active]', test.title, Math.round((Date.now() - start) / 1000) + 's')
      }
    }, 15000).unref()
  }

  onTestBegin(test) {
    this.started.set(test, Date.now())
    console.log('[start]', test.parent.project().name, test.title)
  }

  onTestEnd(test, result) {
    this.started.delete(test)
    const error = result.errors.map(e => e.stack ?? e.message ?? '').join('\n').slice(0, 8000)
    this.finished.push({ id:test.id, status:result.status, duration:result.duration, error:error || undefined })
    // A killed group is never a receipt. Preserve completed evidence for triage.
    writeFileSync('progress.json', JSON.stringify(this.finished))
  }

  onEnd(result) {
    clearInterval(this.timer)
    writeFileSync('cases.json', JSON.stringify({ cases: this.cases, finished: this.finished, status: result.status }, null, 2))
  }
}
