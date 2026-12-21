import js from '@eslint/js'
import hooks from 'eslint-plugin-react-hooks'
import ts from 'typescript-eslint'
import globals from 'globals'

// Globals installed by the original page for callbacks passed to page.evaluate.
function pageGlobals(files, names) {
  return { files, languageOptions: { globals: Object.fromEntries(names.map(name => [name, 'readonly'])) } }
}

export default ts.config(
  { ignores: [
    'dist/', 'test-results/', 'playwright-report/', 'coverage/',
    // Frozen classic-script prototypes and the original round-one HTML packer.
    // Keep subsequent evidence, measurements and all shipped UI under lint.
    'docs/evidence/10.1/concepts/shared/{art,game,review}.js',
    'docs/evidence/10.1/concepts/measurements/offline.mjs',
    'docs/evidence/10.1/soft-glass/{icons,prototype,review}.js',
  ] },
  js.configs.recommended,
  ...ts.configs.recommended,
  // Node audit runners also execute callbacks inside Playwright pages.
  {
    files: [
      'docs/evidence/09.0/replay.mjs',
      'docs/evidence/10.0/{check-review,input,live,pair,recovery,steady,survey}.mjs',
      'docs/evidence/10.1/{concepts,soft-glass}/measurements/*.mjs',
    ],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  pageGlobals([
    'docs/evidence/10.0/{input,pair,recovery,steady,survey}.mjs',
    'docs/evidence/10.1/concepts/measurements/{scenes,targets}.mjs',
    'docs/evidence/10.1/soft-glass/measurements/{landing,scenes}.mjs',
  ], ['audit']),
  pageGlobals(['docs/evidence/10.1/concepts/measurements/{check,flows,perf,states}.mjs'],
    ['app', 's', 'el']),
  pageGlobals(['docs/evidence/10.1/soft-glass/measurements/{contrast,flows,layout,perf}.mjs'],
    ['app', 's', 'root', 'get', 'reset', 'back', 'act', 'effective']),
  { files: ['scripts/**/*.mjs'], languageOptions: { globals: globals.node } },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': hooks },
    rules: {
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'error',
    },
  },
)
