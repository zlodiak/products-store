# AGENTS.md — системный контекст для ИИ-агентов

## 1. Обзор и архитектура

`products-store` — SPA-витрина магазина (Angular) + REST API (Express) + PostgreSQL.
Домен: карточки миссии (`mission_cards`) и заглушки товаров.

Поток запроса:
`Angular (SPA)` → `Nginx` (SPA-фолбэк + прокси `/api/` → `backend:3000`) → `Express` → `pg.Pool` → `PostgreSQL 16`.

Ключевые паттерны кода:
- Backend — CommonJS (`type: commonjs`), один файл [`backend/app.js`](backend/app.js:1), роуты объявлены прямо на `app`.
- Единый конверт ответов API (обязателен для всех новых эндпоинтов; существующие `/api/mission` и `/api/managers` сохраняют формат `{ status: 'ok', data: ... }` для обратной совместимости):
  - Успех без пагинации: `{ status: 'ok', meta: {}, data: ... }` (`meta` всегда присутствует и равен пустому объекту `{}`).
  - Успех с пагинацией: `{ status: 'ok', meta: { total, page, limit, totalPages, hasNextPage, hasPrevPage }, data: ... }` (пример: `{ total: 42, page: 2, limit: 5, totalPages: 9, hasNextPage: true, hasPrevPage: true }`).
  - Ошибка (400/404/500): `{ status: 'error', message: '...' }`.
- `authMiddleware` — заглушка: всегда `req.user = { id: 1, name: 'guest' }`.
- Загрузка env вручную: `.env` / `.env.production` по `NODE_ENV` (см. [`backend/app.js`](backend/app.js:10)).
- Frontend — standalone Angular: роуты [`frontend/src/app/app.routes.ts`](frontend/src/app/app.routes.ts:6), доступ к API через сервисы (`inject(HttpClient)`), базовый URL `/api/...` (относительный, проксируется nginx/ng).
- Сидирование идемпотентно: `INSERT ... ON CONFLICT (title) DO UPDATE`.

## 2. Структура репозитория

```
products-store/
├─ docker-compose.yml          # prod-подобный режим (сборка образов)
├─ docker-compose.dev.yml      # режим разработки (hot-reload, монтирование исходников)
├─ .env.example                # шаблон переменных окружения (DB_USER/DB_PASSWORD/DB_NAME)
├─ DOCKER.md                   # инструкции по Docker
├─ backend/                    # Express API (Node 22, CommonJS)
│  ├─ app.js                   # точка входа: роуты, pg.Pool, env-загрузка
│  ├─ Dockerfile
│  └─ seeds/                   # seed-mission.js + mission.json (сид mission_cards)
├─ frontend/                   # Angular 22 SPA
│  ├─ proxy.conf.json          # прокси /api для локального ng serve
│  ├─ proxy.conf.docker.json   # прокси /api → http://backend:3000 (в контейнере)
│  ├─ eslint.config.js         # flat-config ESLint (angular-eslint + typescript-eslint)
│  ├─ .prettierrc              # конфиг Prettier
│  ├─ Dockerfile
│  └─ src/app/                 # app.ts, app.routes.ts, components/, services/, models/
├─ db/init/01-schema.sql       # DDL схемы (выполняется при первом старте БД)
└─ nginx/default.conf          # SPA + прокси /api/ → backend:3000
```

## 3. Стек и версии

- **Frontend**: Angular `^22.3.0`, `@angular/cli`/`@angular/build` `^22.3.2`, TypeScript `~6.0.2`, RxJS `~7.8.0`, Prettier `^3.8.1`, пакетный менеджер `npm@11.12.1`.
- **Backend**: Node.js `22` (`node:22-alpine`), Express `^4.21.2`, драйвер БД `pg` `^8.23.1`, `cookie-parser` `^1.4.7`.
- **БД**: PostgreSQL `16` (`postgres:16-alpine`).
- **Тесты (frontend)**: Vitest `^5.1.2` + jsdom `^31.3.0`; builder `@angular/build:unit-test` с `runner: vitest` ([`frontend/angular.json`](frontend/angular.json:98)); типы `vitest/globals` ([`frontend/tsconfig.spec.json`](frontend/tsconfig.spec.json:6)); скрипты `npm test` (watch) и `npm run test:ci` (`--watch=false`).
- **Тесты (backend)**: встроенный `node --test` + `supertest@^7.3.2` (скрипт `npm test`).
- **Линтеры**: ESLint `^10.17.0` (flat-config [`frontend/eslint.config.js`](frontend/eslint.config.js:1): `@eslint/js@^10.0.1`, `typescript-eslint@8.73.0`, `angular-eslint@22.9.0`, recommended + stylistic + template accessibility, selector-правила `app`) и Prettier `^3.8.1` ([`frontend/.prettierrc`](frontend/.prettierrc:1)). Скрипт `npm run lint` (`ng lint`, builder `@angular-eslint/builder:lint`, паттерны `src/**/*.ts`, `src/**/*.html`).

## 4. Правила среды выполнения (Docker-first)

**Все команды выполняются ВНУТРИ контейнеров.** Запуск проекта в dev-режиме идёт через `docker-compose.dev.yml`.

Адреса dev-режима:
- Frontend: `http://localhost:4200`
- Backend: `http://localhost:3000`
- PostgreSQL: `localhost:5433` (внутри сети — `db:5432`)

Запуск / остановка:
```bash
docker compose -f docker-compose.dev.yml up
docker compose -f docker-compose.dev.yml down
docker compose -f docker-compose.dev.yml logs -f backend
```

Любые CLI-команды (установка пакетов, сиды, тесты, линтеры, сборка) — только через `exec`:
```bash
# сид БД (идемпотентно)
docker compose -f docker-compose.dev.yml exec backend node seeds/seed-mission.js

# установка зависимостей
docker compose -f docker-compose.dev.yml exec backend npm install
docker compose -f docker-compose.dev.yml exec frontend npm install

# тесты
docker compose -f docker-compose.dev.yml exec frontend npm run test:ci
docker compose -f docker-compose.dev.yml exec backend npm test

# линтеры
docker compose -f docker-compose.dev.yml exec frontend npm run lint
docker compose -f docker-compose.dev.yml exec frontend npx prettier --check .

# shell в контейнере
docker compose -f docker-compose.dev.yml exec backend sh
docker compose -f docker-compose.dev.yml exec db psql -U postgres -d products_store
```

ЗАПРЕЩЕНО: запускать `npm`/`node`/тесты/сиды напрямую в ОС хоста (риск рассинхрона версий и БД).

### Предохранитель от зацикливания (Circuit Breaker)
- На исправление ошибок одного типа (падение тестов, ошибки ESLint/Prettier, сбой запуска контейнера или провала проверки Playwright) отводится **не более 3 последовательных попыток**.
- Если после 3-й попытки ошибка сохраняется: **немедленно останови выполнение пайплайна**, зафиксируй текущее состояние в `.agent/task-handoff.md` (статус: `Заблокировано: ошибка`), выведи пользователю текст ошибки и гипотезу о её причине и жди ручных указаний.

## 5. Ограничения и исключения контекста

Не читать, не индексировать и не изменять без явного запроса:
- `node_modules/`, `dist/`, `.angular/`, `.git/`
- `.env`, `.env.*` (кроме `.env.example`)
- тома БД (`pgdata`, `pgdata-dev`)
- `*.log`, `.history/`, `__screenshots__/`

Файл .agent/task-handoff.md разрешено читать и перезаписывать для передачи контракта между этапами Backend и Frontend (сама папка .agent/ остаётся в .gitignore)

Дополнительные исключения для плагина VS Code настроены в корневом файле `.codeassistantignore`.
