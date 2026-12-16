import { defineConfig } from '@playwright/test'
import base from '../../playwright.config'

export default defineConfig({
  ...base,
  testDir: '.',
  testMatch: 'route.ts',
  projects: [{ name: 'chromium' }],
  webServer: { ...base.webServer as { command: string }, cwd: '../..' },
  workers: 1,
  // Includes the new 60 s sample and walking to the point of interest.
  timeout: 120000,
})
