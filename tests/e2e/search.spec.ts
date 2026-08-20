import { expect, test } from '@playwright/test';

/**
 * 4-oqim: qidiruv. Sotuvchi kod kiritadi, mijoz rus yoki oʻzbek tilida yozadi —
 * uchala holat ham ishlashi kerak.
 */
test.describe('Qidiruv', () => {
  test('kirill soʻrov oʻzbekcha nomdagi mahsulotni topadi', async ({ page }) => {
    await page.goto('/uz/qidiruv?q=%D0%BA%D0%B0%D1%80%D1%80%D0%B0%D1%80%D0%B0');

    await expect(page.getByRole('heading', { name: 'Mahsulotlar' })).toBeVisible();
    await expect(page.getByText('Carrara').first()).toBeVisible();
  });

  test('artikul boʻyicha aniq mahsulot birinchi chiqadi', async ({ page }) => {
    await page.goto('/uz/qidiruv?q=CW-60120-MAT1');

    const firstResult = page.locator('a[href*="/mahsulot/"]').first();
    await expect(firstResult).toContainText('CW-60120-MAT1');

    await firstResult.click();
    await expect(page).toHaveURL(/mahsulot\/carrara-white-60x120-mat/);
  });

  test('xato yozilgan soʻrov ham natija beradi', async ({ page }) => {
    await page.goto('/uz/qidiruv?q=karara');
    await expect(page.getByText('Carrara').first()).toBeVisible();
  });

  test('natijasiz soʻrovda takliflar koʻrsatiladi', async ({ page }) => {
    await page.goto('/uz/qidiruv?q=zzzqqqxxx');

    await expect(page.getByText('Hech narsa topilmadi')).toBeVisible();
    await expect(page.getByRole('link', { name: '60x120' })).toBeVisible();
  });
});
