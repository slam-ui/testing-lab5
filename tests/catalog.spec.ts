import { test, expect } from '@playwright/test';
import { login, parsePrice, resetWorkspace } from './helpers';

test.beforeEach(async ({ request }) => {
  await resetWorkspace(request);
});

test('T02 фильтр по категории Электроника и сортировка по возрастанию цены', async ({ page }) => {
  await login(page);

  const category = page.locator('select').nth(0);
  const sorting = page.locator('select').nth(1);
  const cards = page.locator('article.product-card');

  await test.step('Выбрать категорию electronics', async () => {
    await category.selectOption('electronics');
    await page.waitForLoadState('networkidle');
    await expect(cards).toHaveCount(4);
    const categoryValue = await category.inputValue();
    const count = await cards.count();
    const ids = await cards.evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')));
    const prices = await cards.locator('strong').allInnerTexts().then((texts) => texts.map(parsePrice));
    console.log(`VARIANT2 после категории: категория=${categoryValue}; карточек=${count}; ids=${ids.join(',')}; цены=${prices.join(',')}`);
  });

  const observed = await test.step('Вариант 2: выбрать сортировку price_asc и зафиксировать категорию и цены', async () => {
    await sorting.selectOption('price_asc');
    await page.waitForLoadState('networkidle');
    await expect(cards.first()).toBeVisible();
    const categoryValue = await category.inputValue();
    const count = await cards.count();
    const ids = await cards.evaluateAll((elements) => elements.map((element) => element.getAttribute('data-testid')));
    const prices = await cards.locator('strong').allInnerTexts().then((texts) => texts.map(parsePrice));
    const details = `категория=${categoryValue}; карточек=${count}; ids=${ids.join(',')}; цены=${prices.join(',')}`;
    await test.step(`Вариант 2: наблюдаемые данные: ${details}`, async () => {});
    console.log(`VARIANT2 после сортировки: ${details}`);
    return { ids, prices };
  });

  await expect(cards).toHaveCount(4);
  expect(observed.ids).toEqual(['product-p09', 'product-p02', 'product-p04', 'product-p05']);
  expect(observed.prices).toEqual([...observed.prices].sort((a, b) => a - b));
});
