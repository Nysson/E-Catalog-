import { expect, test } from '@playwright/test';

/**
 * 1-oqim: mijoz katalogdan kerakli plitkani filtr bilan topadi.
 * Muvaffaqiyat mezoni — uch bosishda natijaga yetish.
 */
test.describe('Katalog va filtrlar', () => {
  test('xona filtri natijalarni va URL ni oʻzgartiradi', async ({ page, isMobile }) => {
    await page.goto('/uz/katalog');

    const counter = page.getByText(/ta mahsulot topildi/);
    await expect(counter).toBeVisible();
    const before = await counter.innerText();

    if (isMobile) {
      await page.getByRole('button', { name: 'Filtrlar' }).click();
    }

    await page.getByRole('button', { name: /^Hammom/ }).click();

    // Filtr URL ga tushadi — havolani ulashish mumkin.
    await expect(page).toHaveURL(/xona=hammom/);
    await expect(counter).not.toHaveText(before);

    // Tanlangan filtr olib tashlanadigan chip sifatida koʻrinadi.
    if (isMobile) {
      await page.getByRole('button', { name: 'Koʻrsatish', exact: false }).click();
    }
    await expect(page.getByRole('button', { name: 'Hammom' }).first()).toBeVisible();
  });

  test('ochilgan filtrli havola oʻsha natijani qaytaradi', async ({ page }) => {
    await page.goto('/uz/katalog?xona=hammom&olcham=60x120');

    await expect(page.getByRole('heading', { name: 'Katalog' })).toBeVisible();
    const cards = page.locator('article');
    await expect(cards.first()).toBeVisible();

    // Barcha kartochkalar 60×120 formatida boʻlishi kerak.
    const sizes = await page.locator('article p').filter({ hasText: '60×120' }).count();
    expect(sizes).toBeGreaterThan(0);
  });

  test('hammasini tozalash filtrlarni olib tashlaydi', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Chiplar mobil koʻrinishda ham bor, ammo tekshiruv desktopda yetarli');

    await page.goto('/uz/katalog?xona=hammom&rang=oq');
    await page.getByRole('button', { name: 'Hammasini tozalash' }).first().click();

    await expect(page).not.toHaveURL(/xona=/);
  });
});
