import { defineConfig } from '@playwright/test';
const port = Number(process.env.MOROCCO_KIT_TEST_PORT ?? 4331);
const baseURL = `http://localhost:${port}`;
export default defineConfig({
  testDir: 'tests-e2e',
  timeout: 30000,
  workers: 2,
  use: { baseURL, locale: 'fr-FR' },
  // Sert dist/ : lancer `npm run build` avant.
  webServer: { command: `npx astro preview --port ${port}`, url: `${baseURL}/fr`, reuseExistingServer: true, timeout: 60000 },
});
