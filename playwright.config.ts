import { defineConfig, devices } from '@playwright/test';

/**
 * E2E testlar prod build ustida ishlaydi — dev serverdagi qayta kompilyatsiya
 * kechikishlari natijalarni beqaror qiladi.
 *
 * Talab: `.env.local` da Supabase sozlangan boʻlishi kerak, aks holda katalog
 * boʻsh boʻladi va testlar toʻxtaydi (bu holat testda aniq xabar bilan chiqadi).
 */
const PORT = Number(process.env.E2E_PORT ?? 3210);
const BASE_URL = process.env.E2E_BASE_URL ?? `http://localhost:${PORT}`;

/**
 * Ba'zi muhitlarda (CI konteynerlari) Chromium allaqachon oʻrnatilgan boʻladi
 * va Playwright uni oʻzi yuklab olishi shart emas. Shunday holatda
 * `PLAYWRIGHT_CHROMIUM_PATH` ni koʻrsatish kifoya.
 */
const chromiumPath = process.env.PLAYWRIGHT_CHROMIUM_PATH;
const launchOptions = chromiumPath ? { executablePath: chromiumPath } : undefined;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  timeout: 45_000,
  expect: { timeout: 10_000 },

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    locale: 'uz-UZ',
    timezoneId: 'Asia/Tashkent',
  },

  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions } },
    // Mijozlarning ~80% mobil qurilmadan kiradi — kritik oqimlar u yerda ham tekshiriladi.
    { name: 'mobile', use: { ...devices['Pixel 7'], launchOptions } },
  ],

  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: `pnpm build && pnpm start -p ${PORT}`,
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 300_000,
      },
});
