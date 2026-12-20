# Лабораторная работа №6. Автоматический запуск браузерных тестов в GitHub Actions

**Выполнил:** Андреев Никита, группа БАС2301, вариант 2.

**Автор коммитов:** LaFree <c4p0ker@yandex.ru>.

**Репозиторий:** https://github.com/slam-ui/testing-lab5 (Public, ветка `main`).

**Отчет:** [report.pdf](./report.pdf).

Проект `testing-lab5` на TypeScript: шесть браузерных тестов Playwright для учебного магазина МТУСИ https://testing.mtuci.tech и CI-конвейер GitHub Actions.

## Тесты

| Тест | Файл | Что проверяет |
|---|---|---|
| T01 | `tests/auth.spec.ts` | Вход, выход и повторный вход |
| T02 | `tests/catalog.spec.ts` | Фильтр "Электроника" и сортировка `price_asc`; для варианта 2 фиксируются категория, карточки и цены |
| T03 | `tests/cart.spec.ts` | Две лампы и кабель, уменьшение количества лампы до одной |
| T04 | `tests/checkout-validation.spec.ts` | Оформление с пустым именем получателя |
| T05 | `tests/purchase.spec.ts` | Покупка лампы и двух кабелей без скидки |
| T06 | `tests/history.spec.ts` | История первого заказа после новой покупки |

## Запуски GitHub Actions

| Этап | Коммит | Ссылка на запуск | collect | e2e | Тесты |
|---|---|---|---|---|---|
| А - исходный | `b67a3c5` | https://github.com/slam-ui/testing-lab5/actions/runs/50603436961 | success, 43 с | failure, 1 мин 20 с | 3 passed (46.8 с) / 3 failed / 0 skipped |
| Б - контролируемое падение T01 | `8b5f16e` | https://github.com/slam-ui/testing-lab5/actions/runs/50603671506 | success, 50 с | failure, 1 мин 22 с | 2 passed (53.3 с) / 4 failed / 0 skipped |
| В - восстановление | `3c0876b` | https://github.com/slam-ui/testing-lab5/actions/runs/50603910314 | success, 47 с | failure, 1 мин 29 с | 3 passed (47.6 с) / 3 failed / 0 skipped |

Полные SHA коммитов: А - `b67a3c573efdccaf778469f38183b44637abeb69`, Б - `8b5f16e6e885160de04e844c54a81a5815009532`, В - `3c0876bc9960800e4aadedc9cb14a4b622caed1f`.

Все три запуска выполнены с первой попытки (attempt 1) при последовательной отправке коммитов и ожидании завершения предыдущего запуска. Группа `concurrency: store` с `cancel-in-progress: false` ограничивает одновременные запуски e2e. Общее время запуска на странице Actions включает ожидание в очереди и подготовку контейнера.

Этап Б: в T01 ожидаемый заголовок временно заменяется на "Учебная ошибка"; collect проходит, e2e падает на T01 по таймауту 10 с. Этап В: коммит Б отменяется через `git revert --no-edit HEAD`, поведение возвращается к этапу А.

## Локальный прогон

Локальный прогон 20.12.2026: 3 passed (T01 - 778 мс, T04 - 961 мс, T06 - 675 мс), 3 failed (T03 - 11.0 с, T02 - 11.6 с, T05 - 705 мс), общее время 27.8 с. Результат совпадает с запусками А и В по составу прошедших и упавших тестов.

Локально: Node.js 24.18.0, npm 11.16.0, Playwright 1.66.0, TypeScript 5.9.3, Chromium. В CI: Node.js 26.15.0, npm 11.21.3, образ `mcr.microsoft.com/playwright:v1.66.0-noble`.

Для варианта 2 в T02 добавлены именованные шаги `test.step` и вывод `VARIANT2` с категорией, количеством карточек, идентификаторами и ценами. После выбора категории `electronics` отображаются 4 карточки: `product-p02`, `product-p04`, `product-p05`, `product-p09` с ценами 1000, 1999.99, 3333.33 и 400 руб. После выбора сортировки `price_asc` категория сбрасывается в "Все категории", выводятся 10 карточек, цены идут в строковом порядке: 100; 1000; 100.01; 1500; 1999.99; 2000; 3000; 3333.33; 400; 90.

## Подтвержденные дефекты магазина

| ID | Важность | Тест | Дефект |
|---|---|---|---|
| BUG-01 | Major | T03 | После уменьшения количества ламп с 2 до 1 товары 1 400,00 и доставка 300,00, но итоговая сумма остается 2 700,00 вместо 1 700,00; серверный `total` равен 170 000 коп. |
| BUG-02 | Major | T02 | После сортировки `price_asc` категория `electronics` сбрасывается, выводятся 10 карточек, цены сортируются как строки, а не как числа. |
| BUG-03 | Critical | T05 | В снимке заказа позиция `p09` имеет `quantity: 1` вместо 2, хотя `total` 210 000 коп. и `line_total` 80 000 коп. соответствуют двум кабелям. |

Дефекты стабильно воспроизводятся в запусках А, Б и В и локально. В тестах не применялись `skip`, `test.only`, `retries` или `continue-on-error`; ожидания не подгонялись под дефекты магазина. Успешным в CI является задание `collect`; задание `e2e` завершается ошибкой из-за подтвержденных дефектов продукта.

## CI-конвейер

Workflow `.github/workflows/playwright.yml` запускается при каждом push и содержит два задания:

- `collect` - устанавливает зависимости через `npm ci`, выводит версии Node.js, npm и Playwright, собирает список тестов `npx playwright test --project=chromium --list` в `tests-list.txt` и загружает его артефактом `tests-list` на 7 дней;
- `e2e` - запускается после успешного `collect`, выполняет `npx playwright test --project=chromium --reporter=list` с секретами `STUDENT_NAME` и `STUDENT_GROUP`, ограничен группой `concurrency: store` с `cancel-in-progress: false`.

Оба задания выполняются на `ubuntu-24.04` в контейнере `mcr.microsoft.com/playwright:v1.66.0-noble`.

Секреты GitHub Actions: `STUDENT_NAME`, `STUDENT_GROUP` (Settings -> Secrets and variables -> Actions -> New repository secret). В workflow они передаются в задание `e2e` как `env`. В логах значения секретов маскируются, а в `tests-list.txt` попадают только названия тестов.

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

Разбор трассировки упавшего теста:

```bash
npx playwright show-trace test-results/<имя-теста>/trace.zip
```

Для локального запуска без секретов используются значения по умолчанию в `tests/helpers.ts` (`Андреев Никита`, `БАС2301`). В CI значения приходят из `process.env.STUDENT_NAME` и `process.env.STUDENT_GROUP`.

## Структура репозитория

```text
testing-lab5/
  .github/workflows/playwright.yml
  tests/
    helpers.ts
    auth.spec.ts
    catalog.spec.ts
    cart.spec.ts
    checkout-validation.spec.ts
    purchase.spec.ts
    history.spec.ts
  playwright.config.ts
  package.json
  package-lock.json
  tsconfig.json
  README.md
  report.pdf
```

В `.gitignore` добавлены `node_modules/`, `playwright-report/`, `test-results/`, `junit.xml`, `tests-list.txt`, `.env`, `.env.*` и `playwright/.auth/`. В репозитории хранятся только исходники, конфигурация, workflow, README и отчет.
