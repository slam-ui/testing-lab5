import { test, expect } from '@playwright/test';
import { addItem, getOrder, login, resetWorkspace } from './helpers';

test.beforeEach(async ({ request }) => {
  await resetWorkspace(request);
});

test('T05 покупка одной лампы и двух кабелей без скидки', async ({ page, request }) => {
  const token = await resetWorkspace(request);
  await addItem(request, token, 'p02', 1);
  await addItem(request, token, 'p09', 2);

  await login(page);
  await page.goto('/cart');
  await page.locator('input[name="recipient"]').fill('Андреев Никита');
  await page.locator('textarea[name="address"]').fill('Москва, ул. Тестовая, 1');
  await page.getByRole('button', { name: 'Оформить заказ' }).click();

  await page.waitForURL(/\/orders\/[0-9a-f-]+/i, { timeout: 20_000 });
  const orderId = page.url().split('/').pop()!;
  expect(orderId).toMatch(/^[0-9a-f-]{36}$/i);

  const order = await getOrder(request, token, orderId);
  expect(order.delivery).toBe(30_000);
  expect(order.discount).toBe(0);
  expect(order.total).toBe(210_000);
  expect(order.items.find((item: any) => item.product_id === 'p02')?.quantity).toBe(1);
  expect(order.items.find((item: any) => item.product_id === 'p09')?.quantity).toBe(2);
});
