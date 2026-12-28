import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import type { Plugin } from 'vite'

const offline: Plugin = {
  name:'farm-offline-assets',
  apply:'build',
  enforce:'post',
  generateBundle: {
    order:'post',
    handler(_,bundle) {
      const manifest = ['lake.svg', ...Object.keys(bundle).filter(file=>file.startsWith('assets/')).sort()]
      const shell = bundle['index.html']
      if (shell?.type!=='asset') throw new Error('Missing game entry point')
      const code = readFileSync('src/ui/offline.js','utf8')
      const version = createHash('sha256').update(shell.source).update(JSON.stringify(manifest)).update(code).digest('hex')
      this.emitFile({type:'asset',fileName:'offline.js',
        source:'const version='+JSON.stringify(version)+',manifest='+JSON.stringify(manifest)+'\n'+code})
    },
  },
}
export default defineConfig({
  plugins: [react(),offline],
  test: { include: ['tests/unit/**/*.test.ts'] },
})
