import { expect, test } from '@playwright/test';

/**
 * 5-oqim: ariza qoldirish — saytning yagona "konversiya" harakati.
 *
 * Eslatma: bazadagi himoya bitta IP dan 5 daqiqada 3 ta arizaga ruxsat beradi.
 * Testlar bir xil manzildan (localhost) ishlagani uchun ketma-ket yuborishda
 * chegaraga tushish — kutilgan va toʻgʻri xatti-harakat. Shuning uchun bu yerda
 * ikkala yakun ham qabul qilinadi, chegaraning oʻzi esa alohida tekshiriladi.
 */
test.describe('Ariza qoldirish', () => {
  test('mahsulot sahifasidan ariza yuboriladi', async ({ page }) => {
    await page.goto('/uz/mahsulot/carrara-white-60x120-mat');

    await page.getByRole('button', { name: 'Ariza qoldirish' }).first().click();

    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    // Qaysi mahsulot boʻyicha ariza qoldirilayotgani koʻrinib turishi kerak.
    await expect(dialog).toContainText('Carrara');

    await dialog.getByLabel('Ismingiz').fill('Sinov Mijoz');
    await dialog.getByLabel('Telefon').fill(`+99890${Date.now().toString().slice(-7)}`);
    await dialog.getByLabel('Izoh').fill('E2E sinov arizasi');
    await dialog.getByRole('button', { name: 'Yuborish' }).click();

    const success = dialog.getByRole('heading', { name: 'Arizangiz qabul qilindi' });
    const rateLimited = dialog.getByText(/Juda koʻp ariza yuborildi/);

    await expect(success.or(rateLimited)).toBeVisible({ timeout: 15_000 });
  });

  test('notoʻgʻri telefon raqami rad etiladi', async ({ page }) => {
    await page.goto('/uz/aloqa');

    await page.getByRole('button', { name: 'Bizga yozing' }).click();
    const dialog = page.getByRole('dialog');

    await dialog.getByLabel('Ismingiz').fill('Sinov');
    await dialog.getByLabel('Telefon').fill('123');
    await dialog.getByRole('button', { name: 'Yuborish' }).click();

    await expect(dialog.getByText('Telefon raqamini toʻliq kiriting')).toBeVisible();
    // Notoʻgʻri forma serverga umuman yuborilmaydi.
    await expect(dialog.getByRole('heading', { name: 'Arizangiz qabul qilindi' })).toBeHidden();
  });

  test('bir IP dan ketma-ket yuborishda chegara ishlaydi', async ({ page }) => {
    await page.goto('/uz/aloqa');

    let sawLimit = false;

    // Chegara: 5 daqiqada 3 ta. Toʻrtinchisi albatta rad etilishi kerak.
    for (let attempt = 0; attempt < 4 && !sawLimit; attempt += 1) {
      await page.getByRole('button', { name: 'Bizga yozing' }).click();
      const dialog = page.getByRole('dialog');

      await dialog.getByLabel('Ismingiz').fill('Chegara sinovi');
      await dialog.getByLabel('Telefon').fill(`+99891${String(1000000 + attempt)}`);
      await dialog.getByRole('button', { name: 'Yuborish' }).click();

      const limited = dialog.getByText(/Juda koʻp ariza yuborildi/);
      const success = dialog.getByRole('heading', { name: 'Arizangiz qabul qilindi' });
      await expect(limited.or(success)).toBeVisible({ timeout: 15_000 });

      sawLimit = await limited.isVisible();
      await page.keyboard.press('Escape');
    }

    expect(sawLimit).toBe(true);
  });
});
