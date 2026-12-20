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

// Narrow unit receipts only when the complete local import closure is known.
// Runtime assets, configuration, tooling, test helpers and environment stay
// global. E2E receipts always depend on the entire build and dist.
export function unitDependencies(suites, paths, read = path => readFileSync(path,'utf8')) {
  const available = new Set(paths)
  const { preProcessFile } = createRequire(import.meta.url)('typescript')
  const edges = new Map()
  function imports(path) {
    if (edges.has(path)) return edges.get(path)
    const source = read(path)
    const links = []
    let bounded = !/\b(?:require|readFileSync|readFile|fetch)\s*\(|import\.meta\.(glob|url)|\bimport\s*\(\s*[^'"\s]/.test(source)
    for (const {fileName} of preProcessFile(source).importedFiles) {
      if (!fileName.startsWith('.')) {
        if (!/^(vitest|react|three|@react-three\/fiber)(\/|$)/.test(fileName)) bounded = false
        continue
      }
      const base = posix.join(posix.dirname(path),fileName).replace(/\.jsx?$/,'')
      const dependency = ['', '.ts','.tsx','/index.ts','/index.tsx'].map(s => base+s).find(f => available.has(f))
      if (!dependency) bounded = false
      else if (/\.tsx?$/.test(dependency)) links.push(dependency)
    }
    edges.set(path,bounded ? links : null)
    return edges.get(path)
  }
  return new Map(suites.map(suite => {
    const visited = new Set([suite])
    for (const path of visited) {
      const next = imports(path)
      if (!next) return [suite,null]
      for (const link of next) visited.add(link)
    }
    return [suite,[...visited].sort()]
  }))
}
