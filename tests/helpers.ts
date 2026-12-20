import { APIRequestContext, Page, expect } from '@playwright/test';

export const USER = {
  username: process.env.STUDENT_NAME ?? 'Андреев Никита',
  group: process.env.STUDENT_GROUP ?? 'БАС2301',
};

export const BASE = 'https://testing.mtuci.tech';

export async function apiLogin(request: APIRequestContext): Promise<string> {
  const response = await request.post('/api/v1/auth/login', {
    data: { username: USER.username, group: USER.group },
  });
  expect(response.status()).toBe(200);
  const body = await response.json();
  return body.access_token as string;
}

export async function resetWorkspace(request: APIRequestContext): Promise<string> {
  const token = await apiLogin(request);
  const response = await request.post('/api/v1/workspace/reset', {
    headers: { Authorization: `Bearer ${token}` },
    data: { confirm: true },
  });
  expect(response.status()).toBe(204);
  return token;
}

export async function addItem(
  request: APIRequestContext,
  token: string,
  productId: string,
  quantity: number,
) {
  const response = await request.post('/api/v1/cart/items', {
    headers: { Authorization: `Bearer ${token}` },
    data: { product_id: productId, quantity },
  });
  expect(response.status()).toBe(200);
  return response.json();
}

export async function createOrder(
  request: APIRequestContext,
  token: string,
  recipient = USER.username,
  address = 'Москва, ул. Тестовая, 1',
) {
  const response = await request.post('/api/v1/orders', {
    headers: { Authorization: `Bearer ${token}` },
    data: { recipient, address },
  });
  expect(response.status()).toBe(201);
  return response.json();
}

export async function getOrder(request: APIRequestContext, token: string, id: string) {
  const response = await request.get(`/api/v1/orders/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  expect(response.status()).toBe(200);
  return response.json();
}

export async function login(page: Page) {
  await page.goto('/');
  await page.locator('input[name="username"]').fill(USER.username);
  await page.locator('input[name="group"]').fill(USER.group);
  await page.getByRole('button', { name: 'Войти в магазин' }).click();
  await expect(page.getByRole('button', { name: 'Выйти' })).toBeVisible();
}

export async function logout(page: Page) {
  await page.getByRole('button', { name: 'Выйти' }).click();
  await expect(page.getByRole('button', { name: 'Войти в магазин' })).toBeVisible();
}

export function parsePrice(text: string): number {
  const match = text.replace(/\u00a0/g, ' ').match(/([\d\s]+,\d{2})\s*₽/);
  if (!match) throw new Error(`Не удалось разобрать цену: ${text}`);
  return Number(match[1].replace(/\s/g, '').replace(',', '.'));
}

export function productCard(page: Page, name: string) {
  return page.locator('article.product-card').filter({ hasText: name });
}
