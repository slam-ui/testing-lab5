import { test, expect } from '@playwright/test';
import { addItem, login, resetWorkspace } from './helpers';

test.beforeEach(async ({ request }) => {
  await resetWorkspace(request);
});

test('T03 корзина: две лампы и кабель, уменьшение количества ламп до одной', async ({ page, request }) => {
  const token = await resetWorkspace(request);
  await addItem(request, token, 'p02', 2);
  await addItem(request, token, 'p09', 1);

  await login(page);
  await page.goto('/cart');

  await expect(page.getByText('Настольная лампа').first()).toBeVisible();
  await expect(page.getByText('Кабель').first()).toBeVisible();
  await expect(page.locator('body')).toContainText('2 400,00');
  await expect(page.locator('body')).toContainText('2 700,00');

  const lampForm = page.locator('form').filter({ hasText: 'Настольная лампа' });
  await lampForm.locator('input[name="quantity"]').fill('1');
  const update = page.waitForResponse(
    (response) => response.url().includes('/api/v1/cart/items/p02') && response.request().method() === 'PATCH',
  );
  await lampForm.getByRole('button', { name: 'Обновить' }).click();
  expect((await update).status()).toBe(200);

  await expect(page.locator('body')).toContainText('1 400,00');
  await expect(page.locator('body')).toContainText('1 700,00');
  await expect(page.locator('form').filter({ hasText: 'Настольная лампа' }).locator('input[name="quantity"]')).toHaveValue('1');
});
