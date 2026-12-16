import { readFileSync, readdirSync } from 'node:fs'
import { createRequire } from 'node:module'
import { posix } from 'node:path'

export function tree(root) {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile())
    .map(entry => posix.join(entry.parentPath.replaceAll('\\', '/'), entry.name)).sort()
}

const suite = /^tests\/(unit\/.+\.test|browser\/.+\.(test|spec))\.ts$/

// Traverse reverse edges to a fixed point, including barrels, dynamic literal
// imports, fixtures and cycles. DOM and storage contracts live in modules.
export function impact(files, paths = [...tree('src'), ...tree('tests')],
  read = path => readFileSync(path, 'utf8')) {
  const catalog = paths.filter(path => suite.test(path))
  const changed = files.filter(path => /^(src|tests)\/.*\.tsx?$/.test(path) && !suite.test(path))
  if (!changed.length) return { catalog }
  const { preProcessFile, createSourceFile, ScriptTarget, isImportDeclaration, isExportDeclaration } = createRequire(import.meta.url)('typescript')
  const available = new Set([...paths, ...changed])
  const consumers = new Map()
  for (const path of paths.filter(path => /\.tsx?$/.test(path))) {
    const source = read(path)
    const imports = preProcessFile(source).importedFiles
    if (!imports.length) continue
    const ast = createSourceFile(path, source, ScriptTarget.Latest)
    const erased = ast.statements.filter(s => (isImportDeclaration(s) && s.importClause?.isTypeOnly) ||
      (isExportDeclaration(s) && s.isTypeOnly))
    for (const { fileName, pos } of imports) {
      // Only erase explicit type-only declarations. Keep executable imports,
      // side effects, barrels, dynamic imports and all ambiguous references.
      if (erased.some(s => pos >= s.getStart(ast) && pos < s.end)) continue
      if (!fileName.startsWith('.')) continue
      const base = posix.join(posix.dirname(path), fileName).replace(/\.jsx?$/, '')
      const from = ['', '.ts', '.tsx', '/index.ts', '/index.tsx']
        .map(ext => base + ext).find(candidate => available.has(candidate))
      if (!from) continue
      if (!consumers.has(from)) consumers.set(from, [])
      consumers.get(from).push(path)
    }
  }
  const related = new Set()
  const helpers = []
  for (const file of changed) {
    const visited = new Set([file])
    for (const path of visited) for (const next of consumers.get(path) ?? []) visited.add(next)
    const suites = catalog.filter(path => visited.has(path))
    if (file.startsWith('tests/') && suites.length) helpers.push(file)
    for (const path of suites) related.add(path)
  }
  return { catalog, helpers, related: [...related] }
}
