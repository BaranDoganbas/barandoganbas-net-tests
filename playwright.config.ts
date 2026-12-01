import { defineConfig, devices } from '@playwright/test';

// Local settings come from an optional .env file (see .env.example); Node reads it without dotenv.
try {
  process.loadEnvFile();
} catch {
  // no .env: test the live site
}

// By default the suite checks the live site. SITE_DIR points it at a local copy of the portfolio,
// which it then serves itself; SITE_URL points it at any other deploy, such as a preview.
const LOCAL_PORT = 4173;
const siteDir = process.env.SITE_DIR;
const baseURL = siteDir ? `http://127.0.0.1:${LOCAL_PORT}` : (process.env.SITE_URL ?? 'https://barandoganbas.net');
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 0,
  timeout: 45_000,
  expect: { timeout: 8_000 },
  reporter: isCI ? [['github'], ['html', { open: 'never' }]] : [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },
  ...(siteDir && {
    webServer: { command: `node scripts/serve.mjs ${LOCAL_PORT}`, url: `${baseURL}/`, reuseExistingServer: !isCI },
  }),
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: { ...devices['Pixel 7'] },
      // links and EN/TR parity do not depend on the screen size
      testIgnore: ['**/links.spec.ts', '**/parity.spec.ts'],
    },
  ],
});
