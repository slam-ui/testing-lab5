import { test, expect } from '@playwright/test';
import { addItem, login, resetWorkspace } from './helpers';

test.beforeEach(async ({ request }) => {
  await resetWorkspace(request);
});

test('T04 оформление с пустым именем получателя', async ({ page, request }) => {
  const token = await resetWorkspace(request);
  await addItem(request, token, 'p02', 1);
  await addItem(request, token, 'p09', 1);

  await login(page);
  await page.goto('/cart');

  const recipient = page.locator('input[name="recipient"]');
  await recipient.fill('');
  await expect(recipient).toHaveValue('');
  expect(await recipient.evaluate((element: HTMLInputElement) => element.validity.valid)).toBe(false);

  await page.getByRole('button', { name: 'Оформить заказ' }).click();

  await expect(page).toHaveURL(/\/cart$/);
  await expect(page.getByText('Настольная лампа').first()).toBeVisible();
  await expect(page.getByText('Кабель').first()).toBeVisible();

  const orders = await request.get('/api/v1/orders', {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(orders.status()).toBe(200);
  expect(await orders.json()).toEqual([]);
});
