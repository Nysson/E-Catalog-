import { expect, test } from '@playwright/test';

/**
 * 3-oqim: m² kalkulyatori — loyihaning eng kuchli marketing quroli.
 * Hisob natijasi havolada saqlanishi va ulashilishi kerak.
 */
test.describe('m² kalkulyatori', () => {
  test('pol maydonini va zaxirani hisoblaydi', async ({ page }) => {
    await page.goto('/uz/kalkulyator');

    await page.getByLabel('Uzunligi, m').fill('5');
    await page.getByLabel('Kengligi, m').fill('4');

    const results = page.getByRole('heading', { name: 'Natija' }).locator('..');
    await expect(results).toContainText('20');
    // 10% zaxira bilan 22 m²
    await expect(results).toContainText('22');
  });

  test('devor maydoni eshik va derazani chegiradi', async ({ page }) => {
    await page.goto('/uz/kalkulyator?u=4&k=3&devor=1');

    const results = page.getByRole('heading', { name: 'Natija' }).locator('..');
    // Perimetr 14 m × 2,7 m = 37,8 m² (ochiqliklarsiz)
    await expect(results).toContainText('37,8');

    await page.getByLabel('Eshiklar').fill('1');
    // Eshik 0,9 × 2,1 = 1,89 → 35,91
    await expect(results).toContainText('35,91');
  });

  test('hisob URL da saqlanadi va qayta ochilganda tiklanadi', async ({ page }) => {
    await page.goto('/uz/kalkulyator');

    await page.getByLabel('Uzunligi, m').fill('6');
    await page.getByLabel('Kengligi, m').fill('5');
    await page.getByRole('button', { name: '15%' }).click();

    await expect(page).toHaveURL(/u=6/);
    await expect(page).toHaveURL(/zaxira=15/);

    const url = page.url();
    await page.goto(url);

    await expect(page.getByLabel('Uzunligi, m')).toHaveValue('6');
    await expect(page.getByRole('button', { name: '15%' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });
});
