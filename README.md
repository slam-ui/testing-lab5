# Лабораторная работа №6. Автоматический запуск браузерных тестов в GitHub Actions

**Выполнил:** Андреев Никита, группа БАС2301, вариант 2.

**Отчет:** [report.pdf](./report.pdf) (добавляется в финальном коммите вместе со ссылками на запуски).

Проект `testing-lab5` на TypeScript: шесть браузерных тестов Playwright для учебного магазина МТУСИ https://testing.mtuci.tech и CI-конвейер GitHub Actions.

## Тесты

| Тест | Файл | Что проверяет |
|---|---|---|
| T01 | `tests/auth.spec.ts` | Вход, выход и повторный вход |
| T02 | `tests/catalog.spec.ts` | Фильтр "Электроника" и сортировка `price_asc`; для варианта 2 фиксируются категория и цены |
| T03 | `tests/cart.spec.ts` | Две лампы и кабель, уменьшение количества лампы до одной |
| T04 | `tests/checkout-validation.spec.ts` | Оформление с пустым именем получателя |
| T05 | `tests/purchase.spec.ts` | Покупка лампы и двух кабелей без скидки |
| T06 | `tests/history.spec.ts` | История первого заказа после новой покупки |

Локальный запуск 20.12.2026: 3 passed (T01, T04, T06), 3 failed (T02, T03, T05). Падения T02, T03 и T05 воспроизводят дефекты приложения, описанные в работе №5.

Для варианта 2 в T02 добавлены именованные шаги `test.step` и вывод `VARIANT2` с категорией, идентификаторами и ценами после выбора сортировки. Локально после `price_asc` категория сбрасывается в "Все категории", выводятся 10 карточек, цены идут в строковом порядке.

## Версии и окружение

- Node.js 24.18.0, npm 11.16.0;
- Playwright 1.66.0, TypeScript 5.9.3;
- образ CI: `mcr.microsoft.com/playwright:v1.66.0-noble`;
- переменные окружения (значения задаются секретами репозитория): `STUDENT_NAME`, `STUDENT_GROUP`;
- секреты GitHub Actions: `STUDENT_NAME`, `STUDENT_GROUP` (Settings -> Secrets and variables -> Actions -> New repository secret).

## Запуски GitHub Actions

| Этап | Коммит | Ссылка на запуск | Результат |
|---|---|---|---|
| А - исходный | будет добавлен | будет добавлена | 3 passed / 3 failed |
| Б - контролируемое падение T01 | будет добавлен | будет добавлена | T01 failed |
| В - восстановление | будет добавлен | будет добавлена | 3 passed / 3 failed |

Этап Б: в T01 ожидаемый заголовок временно заменяется на "Учебная ошибка"; collect проходит, e2e падает на T01. Этап В: коммит Б отменяется через `git revert --no-edit HEAD`, поведение возвращается к этапу А.

## CI-конвейер

Workflow `.github/workflows/playwright.yml` запускается при каждом push и содержит два задания:

- `collect` - устанавливает зависимости, выводит версии Node.js, npm и Playwright, собирает список тестов `npx playwright test --project=chromium --list` в `tests-list.txt` и загружает его артефактом `tests-list` на 7 дней;
- `e2e` - запускается после успешного `collect`, выполняет `npx playwright test --project=chromium --reporter=list` с секретами `STUDENT_NAME` и `STUDENT_GROUP`, ограничен группой `concurrency: store` с `cancel-in-progress: false`.

## Установка и запуск

```bash
npm ci
npx playwright --version
npx playwright install chromium
npx playwright test --project=chromium --list
npx playwright test --project=chromium
```

Открыть локальный HTML-отчет:

```bash
npx playwright show-report playwright-report
```

Для локального запуска без секретов используются значения по умолчанию в `tests/helpers.ts`. В CI значения приходят из `process.env.STUDENT_NAME` и `process.env.STUDENT_GROUP`.
