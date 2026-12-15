import { defineConfig } from '@playwright/test'
export default defineConfig({
  testMatch: '**/*.spec.ts',
  workers: 1,
  timeout: 30000,
  use: {
    baseURL: 'http://localhost:3131',
    launchOptions: process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
  },
  webServer: [
    ...(process.env.CI ? [{
      command: 'node tests/service-fixture.mjs',
      url: 'http://127.0.0.1:3132',
      timeout: 20000,
    }] : []),
    {
      command: 'npm run start -- --port 3131',
      url: 'http://localhost:3131',
      reuseExistingServer: !process.env.CI,
      timeout: 60000,
      ...(process.env.CI ? { env: {
        SUPABASE_URL: 'http://127.0.0.1:3132',
        SUPABASE_PUBLISHABLE_KEY: 'local-test-only',
      } } : {}),
    },
  ],
})
