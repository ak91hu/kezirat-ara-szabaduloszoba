import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: 'tests/e2e', timeout: 600000, expect: { timeout: 45000 }, workers: 1, reporter: 'line',
  use: { baseURL: 'http://localhost:5173', viewport: { width: 960, height: 540 }, launchOptions: { executablePath: process.env.CHROMIUM || undefined, args: process.env.CI ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--mute-audio'] : ['--headless=new', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] } },
  webServer: { command: 'node tools/private/bundle.mjs && npx vite --port 5173', url: 'http://localhost:5173', reuseExistingServer: true }
});
