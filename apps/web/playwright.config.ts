import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'pnpm --filter server dev',
      port: 3000,
      env: { DATABASE_FILE: ':memory:' },
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'pnpm --filter web dev',
      port: 5173,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
