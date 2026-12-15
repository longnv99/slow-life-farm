import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'tests/browser',
  forbidOnly: true,
  outputDir: 'test-results/playwright',
  timeout: 60_000,
  expect: { timeout: 10_000 },
  projects: [
    { name: 'chromium' },
    { name: 'chrome', use: { channel: 'chrome' }, grep: /1366x768|desktop movement/ },
    { name: 'edge', use: { channel: 'msedge' }, grep: /1366x768|desktop movement/ },
  ],
  workers: 1, // Shared GPU and fixed screenshot names. See docs/TEST_STRATEGY.md.
  use: {
    baseURL: 'http://127.0.0.1:4173',
    launchOptions: { args: ['--enable-gpu', '--enable-unsafe-swiftshader'] },
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
  },
})
