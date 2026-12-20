import { test, expect } from '@playwright/test';
import { USER, login, logout, resetWorkspace } from './helpers';

test.beforeEach(async ({ request }) => {
  await resetWorkspace(request);
});

test('T01 вход, выход и повторный вход', async ({ page }) => {
  await login(page);
  const header = page.locator('header');
  await expect(header.getByText(USER.username, { exact: true }).first()).toBeVisible();
  await expect(header.getByText(USER.group, { exact: true }).first()).toBeVisible();

  await logout(page);
  await expect(page.locator('input[name="username"]')).toBeVisible();
  await expect(page.locator('input[name="group"]')).toBeVisible();

  await login(page);
  await expect(page.locator('header').getByText(USER.username, { exact: true }).first()).toBeVisible();
});
