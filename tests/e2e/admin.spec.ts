import { expect, test } from '@playwright/test';

/**
 * Qoʻshimcha oqim: boshqaruv paneli himoyasi.
 * Sessiyasiz hech bir admin sahifasi ochilmasligi kerak.
 */
test.describe('Boshqaruv paneli himoyasi', () => {
  const protectedPaths = [
    '/admin',
    '/admin/mahsulotlar',
    '/admin/qoldiq',
    '/admin/import',
    '/admin/arizalar',
    '/admin/rasmlar',
  ];

  for (const path of protectedPaths) {
    test(`${path} sessiyasiz kirish sahifasiga yoʻnaltiradi`, async ({ page }) => {
      await page.goto(path);
      await expect(page).toHaveURL(/\/admin\/kirish/);
      await expect(
        page.getByRole('heading', { name: 'Boshqaruv paneliga kirish' }),
      ).toBeVisible();
    });
  }

  test('namuna fayl ham himoyalangan', async ({ request }) => {
    const response = await request.get('/admin/import/namuna?kind=products', {
      maxRedirects: 0,
    });
    expect([302, 307, 401, 403]).toContain(response.status());
  });

  test('telegram webhook sekretsiz qabul qilmaydi', async ({ request }) => {
    const response = await request.post('/api/telegram/webhook', { data: {} });
    expect([401, 503]).toContain(response.status());
  });
});
