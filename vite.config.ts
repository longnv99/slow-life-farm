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
      const publicFiles = [
        'lake.svg', 'manifest.webmanifest', 'apple-touch-icon.png',
        'icon-192.png', 'icon-512.png', 'icon-maskable-512.png',
      ]
      const manifest = [...publicFiles, ...Object.keys(bundle).filter(file=>file.startsWith('assets/')).sort()]
      const shell = bundle['index.html']
      if (shell?.type!=='asset') throw new Error('Missing game entry point')
      const code = readFileSync('src/ui/offline.js','utf8')
      const hash = createHash('sha256').update(shell.source).update(JSON.stringify(manifest)).update(code)
      // Public filenames stay stable across releases. Refresh their offline copies on content changes.
      for (const file of publicFiles) hash.update(readFileSync('public/'+file))
      const version = hash.digest('hex')
      this.emitFile({type:'asset',fileName:'offline.js',
        source:'const version='+JSON.stringify(version)+',manifest='+JSON.stringify(manifest)+'\n'+code})
    },
  },
}
export default defineConfig({
  plugins: [react(),offline],
  test: { include: ['tests/unit/**/*.test.ts'] },
})
