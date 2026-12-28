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
  // Raw invocations may mix profiling with functional tests. The selector
  // partitions these first and overrides workers only on independent files.
  workers: 1,
  fullyParallel: false,
  retries: 0,
  repeatEach: 1,
  use: {
    locale: 'vi-VN', // Existing acceptance flows assert Vietnamese copy. Locale tests override this.
    baseURL: 'http://127.0.0.1:4173',
    launchOptions: { args: ['--enable-gpu', '--enable-unsafe-swiftshader'] },
    screenshot: process.env.FARM_REVIEW ? 'on' : 'only-on-failure',
    video: process.env.FARM_REVIEW ? 'on' : 'off',
  },
  webServer: {
    reuseExistingServer: false,
    command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
  },
})
