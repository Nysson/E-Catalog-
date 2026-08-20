import { expect, test } from '@playwright/test';

/**
 * 2-oqim: mahsulot sahifasi — narx, qoldiq, artikul va ichki kalkulyator.
 * Mijoz doʻkonga aynan shu maʼlumot bilan boradi.
 */
test.describe('Mahsulot sahifasi', () => {
  test('asosiy bloklar koʻrinadi', async ({ page }) => {
    await page.goto('/uz/mahsulot/carrara-white-60x120-mat');

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Carrara');
    await expect(page.getByText('CW-60120-MAT1').first()).toBeVisible();

    // Qoldiq — mijozning eng koʻp beriladigan savoli.
    await expect(page.getByRole('heading', { name: 'Doʻkonlardagi qoldiq' })).toBeVisible();

    // Xarakteristikalar jadvali
    await expect(page.getByRole('heading', { name: 'Xarakteristikalar' })).toBeVisible();
    await expect(page.getByText('PEI klass')).toBeVisible();

    // Kolleksiya bloki savdoni oshiradi — u ham boʻlishi shart.
    await expect(page.getByRole('heading', { name: 'Bu seriyaga mos keladi' })).toBeVisible();
  });

  test('ichki kalkulyator quti sonini hisoblaydi', async ({ page }) => {
    await page.goto('/uz/mahsulot/carrara-white-60x120-mat');

    await page.getByLabel('Uzunligi, m').fill('5');
    await page.getByLabel('Kengligi, m').fill('4');

    // 20 m² + 10% zaxira = 22 m²; qutida 1,44 m² → 16 quti.
    await expect(page.getByText('Kerakli quti').locator('..')).toContainText('16');
  });

  test('narxi yopiq mahsulotda narx koʻrsatilmaydi', async ({ page, request }) => {
    // Narxi yopiq pozitsiyani API dan topamiz.
    const response = await request.get('/api/katalog?limit=96');
    const data = (await response.json()) as {
      items: Array<{ slug: string; price_visible: boolean; price_per_sqm: number | null }>;
    };

    const hidden = data.items.find((item) => !item.price_visible);
    test.skip(!hidden, 'Narxi yopiq mahsulot yoʻq');

    // API javobida ham narx boʻlmasligi kerak.
    expect(hidden?.price_per_sqm).toBeNull();

    await page.goto(`/uz/mahsulot/${hidden?.slug}`);

    // Narx bloki — sarlavhadan keyingi birinchi kartochka. Sahifadagi boshqa
    // mahsulotlar (kolleksiya, oʻxshashlar) oʻz narxini koʻrsatishi mumkin,
    // shuning uchun tekshiruv aynan shu blokka cheklanadi.
    const priceBlock = page.getByText('Narxni soʻrang').first().locator('..');
    await expect(priceBlock).toBeVisible();
    await expect(priceBlock).not.toContainText('soʻm/m²');
  });
});
