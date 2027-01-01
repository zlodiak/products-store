# Task Handoff — фича «Гостевая книга» (backend + frontend)

**Статус:** Выполнено (Backend + Frontend)
**Дата:** 2027-01-01
**Область:** Backend (Express + PostgreSQL) + Frontend (Angular 22)
**Команда:** fullstack-feature (Фаза 1 — проектирование, код не пишется)

---

## 0. Сводка решения

Сквозная фича «Гостевая книга»: хранение отзывов в таблице `reviews` с soft-delete,
REST-эндпоинты `POST /api/reviews` (создание) и `GET /api/reviews` (список с пагинацией,
только `is_deleted = false`), а также две Angular-страницы («Оставить отзыв», «Отзывы»)
с выпадающим пунктом навигации. Контракт ниже согласован между слоями.

---

## 1. Схема БД (PostgreSQL 16)

### Таблица `reviews`

| Колонка       | Тип            | Ограничения                                   |
|---------------|----------------|-----------------------------------------------|
| `id`          | SERIAL         | PRIMARY KEY                                   |
| `author_name` | VARCHAR(255)   | NOT NULL                                      |
| `email`       | VARCHAR(255)   | NOT NULL                                      |
| `message`     | TEXT           | NOT NULL                                      |
| `is_deleted`  | BOOLEAN        | NOT NULL, DEFAULT FALSE                       |
| `created_at`  | TIMESTAMPTZ    | NOT NULL, DEFAULT NOW()                       |

### Индексы
- `idx_reviews_created_at_desc` — `(created_at DESC)` для сортировки списка.
- `idx_reviews_active` — частичный индекс `(created_at DESC) WHERE is_deleted = FALSE`
  для быстрой выборки активных отзывов (используется в `GET /api/reviews`).

### Правило фильтрации (soft-delete)
- Записи с `is_deleted = TRUE` **никогда** не возвращаются в API списка.
- Физического удаления нет; удаление = `UPDATE reviews SET is_deleted = TRUE`.
- DDL-файл: `db/init/03-reviews.sql` (идемпотентно: `CREATE TABLE IF NOT EXISTS`,
  `CREATE INDEX IF NOT EXISTS`), применяется вручную к работающей dev-БД:
  `docker compose -f docker-compose.dev.yml exec -T db psql -U postgres -d products_store < db/init/03-reviews.sql`

---

## 2. API-контракт

Единый конверт по AGENTS.md. Все новые эндпоинты возвращают `meta` (для непагинированных —
пустой `{}`).

### POST /api/reviews
Создание отзыва.

- Метод: `POST`, путь: `/api/reviews`, авторизация: не требуется.
- Тело запроса (`application/json`):
```json
{ "author_name": "Иван Петров", "email": "ivan@example.com", "message": "Отличный магазин!" }
```

**Валидация** (после `trim()`):
| Поле          | Правило                                             |
|---------------|-----------------------------------------------------|
| `author_name` | обязательное, строка, длина 2..255                  |
| `email`       | обязательное, строка, длина ≤255, валидный формат   |
| `message`     | обязательное, строка, длина 5..2000                 |

- Успех `201`:
```json
{
  "status": "ok",
  "meta": {},
  "data": {
    "review": {
      "id": 13,
      "author_name": "Иван Петров",
      "email": "ivan@example.com",
      "message": "Отличный магазин!",
      "created_at": "2027-01-01T13:20:00.000Z"
    }
  }
}
```
- Ошибка валидации `400`: `{ "status": "error", "message": "Некорректное значение поля: email" }`
  (в `message` указывается первое невалидное поле/причина).
- Ошибка сервера `500`: `{ "status": "error", "message": "Internal Server Error" }`

### GET /api/reviews?page=1&limit=5
Список активных отзывов с пагинацией.

- Метод: `GET`, путь: `/api/reviews`, авторизация: не требуется.
- Query-параметры:
  | Параметр | Тип | По умолчанию | Правило                                  |
  |----------|-----|--------------|------------------------------------------|
  | `page`   | int | `1`          | ≥ 1; невалидное → `1`                     |
  | `limit`  | int | `5`          | 1..50; невалидное/вне диапазона → `5`     |

- Фильтр: `is_deleted = FALSE`. Сортировка: `created_at DESC, id DESC`.
- Успех `200`:
```json
{
  "status": "ok",
  "meta": {
    "total": 10,
    "page": 1,
    "limit": 5,
    "totalPages": 2,
    "hasNextPage": true,
    "hasPrevPage": false
  },
  "data": {
    "items": [
      {
        "id": 12,
        "author_name": "Мария Сидорова",
        "email": "maria@example.com",
        "message": "Быстрая доставка, всё понравилось.",
        "created_at": "2027-01-01T12:00:00.000Z"
      }
    ]
  }
}
```
  - `data.items` — массив отзывов (всегда массив, возможно пустой).
  - `meta` — полный набор по AGENTS.md: `total, page, limit, totalPages, hasNextPage, hasPrevPage`.
- Ошибка сервера `500`: `{ "status": "error", "message": "Internal Server Error" }`

---

## 3. Сиды

- `backend/seeds/reviews.json` — 12 отзывов; **10 активных** + **2 с `is_deleted: true`**
  (для проверки фильтрации; в API-списке будут только 10).
  У каждой записи явный `id` (1..12), `author_name`, `email`, `message`, `is_deleted`,
  `created_at` (разнесены во времени для стабильной сортировки).
- `backend/seeds/seed-reviews.js` — идемпотентный сид:
  `INSERT INTO reviews (id, author_name, email, message, is_deleted, created_at) VALUES (...)`
  `ON CONFLICT (id) DO UPDATE SET ...`, затем
  `SELECT setval(pg_get_serial_sequence('reviews','id'), (SELECT MAX(id) FROM reviews))`
  (чтобы новые отзывы из формы получали id после 12).
- npm-скрипт в `backend/package.json`: `"seed:reviews": "node --env-file=.env seeds/seed-reviews.js"`.

---

## 4. Backend — файлы и изменения

**Создаются:**
- `db/init/03-reviews.sql` — DDL таблицы `reviews` + индексы.
- `backend/seeds/reviews.json` — данные сида (12 записей).
- `backend/seeds/seed-reviews.js` — идемпотентный сид.
- `backend/tests/reviews.test.js` — интеграционные тесты (node:test + supertest).

**Изменяются:**
- `backend/app.js` — роуты `GET /api/reviews` и `POST /api/reviews` + хелперы валидации
  и нормализации пагинации.
- `backend/package.json` — скрипт `seed:reviews`.

**Тесты (`backend/tests/reviews.test.js`):**
1. `POST /api/reviews` валидный → `201`, конверт `{ status:'ok', meta:{}, data:{ review } }`,
   запись создаётся.
2. `POST /api/reviews` без `author_name` / невалидный `email` / короткий `message` → `400`.
3. `GET /api/reviews?page=1&limit=5` → `200`, `data.items` ≤ 5, только активные, `meta` корректен.
4. `GET /api/reviews` не содержит записей с `is_deleted = true`.
5. Пагинация: `page=2` отдаёт следующую страницу; `hasNextPage/hasPrevPage` корректны.
6. `total` учитывает только активные записи.

### Результаты проверок Backend (Фаза 2)
- DDL применён: `db/init/03-reviews.sql` → `CREATE TABLE`, 2 `CREATE INDEX`.
- Сид `seed:reviews` выполнен дважды: идемпотентно, `total = 12`, `deleted = 2`.
- `npm test` (в контейнере backend): **10/10 passed**
  (3 существующих менеджера + 7 новых reviews).
- Живые HTTP-запросы (`fetch` внутри контейнера к `http://localhost:3000`):
  - `GET /api/reviews?page=1&limit=5` → `200`, `meta.total=11` (в момент проверки),
    `totalPages=3`, `hasNextPage=true`, `hasPrevPage=false`, только активные, сортировка DESC.
  - `POST /api/reviews` (валидный) → `201`, `data.review.id=14`.
  - `POST /api/reviews` (невалидный `author_name`) → `400`, `message` с причиной.
- После проверок тестовые записи удалены — БД возвращена к сид-состоянию (10 активных + 2 удалённых).
- ВАЖНО для Frontend: после правки `backend/app.js` dev-контейнер `node --watch` не подхватил
  изменения через bind-mount — потребовался `docker compose -f docker-compose.dev.yml restart backend`.

---

## 5. Frontend — архитектура (Angular 22, standalone)

### Модели (`frontend/src/app/models/review.model.ts`)
```ts
export interface Review {
  id: number;
  author_name: string;
  email: string;
  message: string;
  created_at: string;
}

export interface ReviewsMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ReviewsListResponse {
  status: string;
  meta: ReviewsMeta;
  data: { items: Review[] };
}

export interface CreateReviewRequest {
  author_name: string;
  email: string;
  message: string;
}

export interface CreateReviewResponse {
  status: string;
  meta: Record<string, never>;
  data: { review: Review };
}
```

### Сервис (`frontend/src/app/services/reviews.service.ts`)
- `ReviewsService` (`providedIn: 'root'`, `inject(HttpClient)`, базовый URL `/api/reviews`).
- `getReviews(page = 1, limit = 5): Observable<ReviewsListResponse>` → `GET /api/reviews?page=&limit=`.
- `createReview(payload: CreateReviewRequest): Observable<CreateReviewResponse>` → `POST /api/reviews`.

### Компоненты и маршруты
| Маршрут          | Компонент              | Назначение                          |
|------------------|------------------------|-------------------------------------|
| `/guestbook`     | `Guestbook`            | Список отзывов с пагинацией         |
| `/guestbook/new` | `GuestbookNew`         | Форма «Оставить отзыв»              |

- `frontend/src/app/components/guestbook/guestbook.ts|html|scss` — список:
  - `signal` для `reviews`, `meta`, `page`, `loading`, `error`;
  - **`@defer`** вокруг блока вывода списка (отложенная загрузка тяжёлой части);
  - `@if` (loading / error + retry / empty / data), `@for` (`track review.id`);
  - кнопки пагинации «Назад»/«Вперёд» на основе `meta.hasNextPage/hasPrevPage`,
    счётчик «Страница X из Y»; клик → `load(page)`.
- `frontend/src/app/components/guestbook-new/guestbook-new.ts|html|scss` — форма:
  - реактивная форма (`FormBuilder`/`FormGroup`) с `Validators` (`required`, `minLength`,
    `maxLength`, `email`), синхронизированными с серверной валидацией;
  - вывод ошибок под полями; состояние `submitting` (дизейбл кнопки);
  - на успех — уведомление (inline success-блок) и **редирект на `/guestbook`**
    (`Router.navigate`) после короткой задержки;
  - на `400/500` — показ серверного `message`.

### Навигация (`app.html`, `app.ts`, `app.scss`)
- Добавляется выпадающий пункт **«Гостевая книга»** в верхнее меню (dropdown на CSS/клике),
  с двумя ссылками:
  - «Оставить отзыв» → `routerLink="/guestbook/new"`;
  - «Отзывы» → `routerLink="/guestbook"`.
- Состояние открытия — `signal` в `App`; закрытие по клику вне/выбору ссылки.

### Тесты (`*.spec.ts`, Vitest + HttpTestingController)
- `reviews.service.spec.ts` — URL/метод для `getReviews` (query-параметры) и `createReview`,
  маппинг конвертов, обработка ошибок.
- `guestbook.spec.ts` — загрузка списка, рендер, состояния empty/error+retry, пагинация.
- `guestbook-new.spec.ts` — валидность формы, успешная отправка → редирект, показ ошибки API.

### Пользовательские сценарии
1. Пользователь открывает «Гостевая книга → Отзывы» → видит 5 последних активных отзывов
   (удалённые скрыты), листает страницы.
2. «Гостевая книга → Оставить отзыв» → заполняет форму → при валидности отправляет →
   видит уведомление → автоматически переходит на `/guestbook`, где видит свой отзыв сверху.
3. При невалидных данных — блокировка отправки и подсказки; при ошибке сервера — сообщение.

---

## 6. Порядок реализации и проверок

**Backend (Фаза 2):**
1. `db/init/03-reviews.sql` → применить в контейнере `db`.
2. `backend/seeds/reviews.json` + `seed-reviews.js` → `seed:reviews` → выполнить сид.
3. Роуты и валидация в `backend/app.js`.
4. `backend/tests/reviews.test.js` → `npm test` (в контейнере backend).
5. Живые запросы `curl`/`fetch` к `http://localhost:3000/api/reviews` (успех + ошибки).
6. Статус handoff → **Готово к Frontend**.

**Frontend (Фаза 3):**
1. Модели, сервис, компоненты, маршруты, навигация.
2. Prettier → `npm run lint` → `npm run test:ci` (в контейнере frontend).
3. E2E через MCP Playwright на `http://localhost:4200`: переходы меню, форма, пагинация,
   проверка консоли и сети, отсутствие удалённых отзывов.
4. Статус handoff → **Выполнено (Backend + Frontend)**.

---

## 7. Реализованные файлы Frontend (Фаза 3)

**Созданы:**
- `frontend/src/app/models/review.model.ts` — `Review`, `ReviewsMeta`, `ReviewsListResponse`,
  `CreateReviewRequest`, `CreateReviewResponse` строго по JSON-контракту.
- `frontend/src/app/services/reviews.service.ts` — `getReviews(page, limit)` (GET, `HttpParams`)
  и `createReview(payload)` (POST).
- `frontend/src/app/components/guestbook/guestbook.{ts,html,scss}` — список с `@defer (on immediate)`,
  `@if`/`@for`, состояния loading/error+retry/empty/data, пагинация (Назад/Вперёд, «Страница X из Y»).
- `frontend/src/app/components/guestbook-new/guestbook-new.{ts,html,scss}` — реактивная форма
  (`FormBuilder`, `Validators`: required/minLength/maxLength/email), состояния submitting/success/error,
  уведомление об успехе и редирект на `/guestbook` через 1.5 c.
- `frontend/src/app/services/reviews.service.spec.ts` — 4 теста.
- `frontend/src/app/components/guestbook/guestbook.spec.ts` — 6 тестов.
- `frontend/src/app/components/guestbook-new/guestbook-new.spec.ts` — 3 теста.

**Изменены:**
- `frontend/src/app/app.routes.ts` — маршруты `/guestbook` и `/guestbook/new`.
- `frontend/src/app/app.html` — выпадающий пункт «Гостевая книга» (кнопка + 2 ссылки).
- `frontend/src/app/app.ts` — `guestbookOpen` (signal), `toggleGuestbook`, `@HostListener('document:click')`.
- `frontend/src/app/app.scss` — стили выпадающего меню.

## 8. Результаты проверок Frontend (Фаза 3)

- Prettier (`npx prettier --write "src/**/*.{ts,html,scss}"`): без замечаний.
- ESLint (`npm run lint`): `All files pass linting`.
- Vitest (`npm run test:ci`): **6 файлов, 23/23 passed**
  (app 1, managers.service 3, reviews.service 4, managers 6, guestbook 6, guestbook-new 3).
- E2E (MCP Playwright, `http://localhost:4200`):
  - меню «Гостевая книга» раскрывается, содержит ссылки «Оставить отзыв» (`/guestbook/new`)
    и «Отзывы» (`/guestbook`); переходы работают.
  - `/guestbook`: 5 отзывов на странице, сортировка DESC, «Страница 1 из 2»; «Вперёд» → page 2
    («Страница 2 из 2», «Вперёд» disabled). Удалённые отзывы (Спам-бот, Тестовый Удалённый)
    **не отображаются**.
  - `/guestbook/new`: форма заполнена и отправлена → показано уведомление об успехе →
    автопереход на `/guestbook`, где созданный отзыв появился сверху.
  - Сеть: `GET /api/reviews?page=1&limit=5` → 200, `page=2` → 200, `POST /api/reviews` → 201,
    затем `GET /api/reviews?page=1&limit=5` → 200.
  - Консоль: 0 ошибок, 0 предупреждений.
  - Временные файлы Playwright удалены; тестовый отзыв удалён из БД (состояние сида: 10 активных + 2 удалённых).

## 9. Итог

- Таблица `reviews` с soft-delete, 12 сид-записей (2 удалённых), идемпотентный сид.
- `POST /api/reviews` (201, валидация 400, 500) и `GET /api/reviews` (пагинация, фильтр `is_deleted=false`).
- Angular: страницы `/guestbook` и `/guestbook/new`, выпадающее меню, `@defer`, реактивная форма.
- Тесты: backend 10/10, frontend 23/23; E2E-проверка через Playwright пройдена.
