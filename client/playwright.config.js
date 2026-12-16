import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  workers: 1,
  timeout: 60000,
  use: {
    actionTimeout: 7000,
    locale: 'en-US',
    timezoneId: 'America/New_York',
    channel: process.platform === 'win32' ? 'msedge' : undefined,
    baseURL: 'http://127.0.0.1:5188',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node tests/start.mjs',
    url: 'http://127.0.0.1:5188',
    reuseExistingServer: false,
    timeout: 120000,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },
})
