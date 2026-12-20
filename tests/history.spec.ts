import { test, expect } from '@playwright/test';
import {
  addItem,
  createOrder,
  getOrder,
  login,
  productCard,
  resetWorkspace,
} from './helpers';

test.beforeEach(async ({ request }) => {
  await resetWorkspace(request);
});

test('T06 история первого заказа после новой покупки', async ({ page, request }) => {
  const token = await resetWorkspace(request);
  await addItem(request, token, 'p02', 1);
  await addItem(request, token, 'p09', 2);
  const firstOrder = await createOrder(request, token);
  const firstOrderId = firstOrder.id as string;

  await login(page);
  const lamp = productCard(page, 'Настольная лампа');
  const addResponse = page.waitForResponse(
    (response) => response.url().includes('/api/v1/cart/items') && response.request().method() === 'POST',
  );
  await lamp.getByRole('button', { name: 'В корзину: Настольная лампа' }).click();
  expect((await addResponse).status()).toBe(200);

  await page.goto('/cart');
  await expect(
    page.locator('form').filter({ hasText: 'Настольная лампа' }).locator('input[name="quantity"]'),
  ).toHaveValue('1');

  const saved = await getOrder(request, token, firstOrderId);
  expect(saved.items.find((item: any) => item.product_id === 'p02')?.quantity).toBe(1);
  expect(saved.total).toBe(210_000);
});
