import { defineConfig } from '@playwright/test'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  testDir: './tests/browser',
  outputDir: fileURLToPath(new URL('./test-results', import.meta.url)),
  fullyParallel: true,
  workers: 2,
  timeout: 30000,
  expect: { timeout: 8000 },
  reporter: 'list',
  use: {
    baseURL: process.env.LANDING_BASE_URL || 'http://127.0.0.1:4199',
    locale: 'es-AR',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  webServer: process.env.LANDING_BASE_URL ? undefined : {
    command: 'npm run preview -- --host 127.0.0.1 --port 4199 --strictPort',
    cwd: fileURLToPath(new URL('.', import.meta.url)),
    url: 'http://127.0.0.1:4199',
    reuseExistingServer: !process.env.CI,
  },
})