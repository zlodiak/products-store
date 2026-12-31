# Task Handoff — фича «Менеджеры» (backend + frontend)

**Статус:** Выполнено (Backend + Frontend)
**Дата:** 2026-12-31
**Область:** Backend (Express + PostgreSQL) + Frontend (Angular 22)

## 1. API-контракт

### GET /api/managers
Возвращает список менеджеров магазина.

- Метод: `GET`
- Путь: `/api/managers`
- Авторизация: не требуется
- Ответ `200`:
```json
{
  "status": "ok",
  "data": {
    "managers": [
      { "id": 1, "name": "Анна Смирнова",  "email": "anna.smirnova@products-store.ru",   "image_url": "/api/static/managers/anna-smirnova.jpg" },
      { "id": 2, "name": "Дмитрий Волков", "email": "dmitry.volkov@products-store.ru",   "image_url": "/api/static/managers/dmitry-volkov.jpg" },
      { "id": 3, "name": "Елена Кузнецова","email": "elena.kuznetsova@products-store.ru","image_url": "/api/static/managers/elena-kuznetsova.jpg" },
      { "id": 4, "name": "Игорь Соколов",  "email": "igor.sokolov@products-store.ru",    "image_url": "/api/static/managers/igor-sokolov.jpg" },
      { "id": 5, "name": "Мария Попова",   "email": "maria.popova@products-store.ru",    "image_url": "/api/static/managers/maria-popova.jpg" }
    ]
  }
}
```
- Ответ `500` (ошибка БД): `{ "status": "error", "message": "Internal Server Error" }`

### GET /api/static/managers/<file>.jpg
Раздача статики (изображения менеджеров). Значение `image_url` уже является готовым относительным URL — во фронтенде можно использовать его напрямую (`<img [src]="manager.image_url">`).

- Ответ `200`: `Content-Type: image/jpeg`
- Ответ `404`: стандартный конверт ошибки

## 2. Модель данных

Таблица `managers` (DDL: `db/init/02-managers.sql`):

| Колонка     | Тип          | Ограничения               |
|-------------|--------------|---------------------------|
| `id`        | SERIAL       | PRIMARY KEY               |
| `name`      | VARCHAR(255) | NOT NULL                  |
| `email`     | VARCHAR(255) | NOT NULL, UNIQUE          |
| `image_url` | TEXT         | NOT NULL                  |

Сидируется 5 записей идемпотентно (`ON CONFLICT (email) DO UPDATE`).

## 3. Изменённые / созданные файлы (Backend)

Созданы:
- `db/init/02-managers.sql` — DDL таблицы `managers`
- `backend/seeds/managers.json` — 5 менеджеров (name, email, image_url)
- `backend/seeds/seed-managers.js` — идемпотентный сид
- `backend/public/managers/*.jpg` — 5 изображений (скачаны из сети, randomuser.me)
- `backend/tests/managers.test.js` — интеграционные тесты (node:test + supertest)

Изменены:
- `backend/app.js` — `express.static('/api/static')`, роут `GET /api/managers`, запуск `app.listen` только при прямом старте, экспорт `pool` для тестов
- `backend/package.json` — скрипт `"seed:managers"`

## 4. Команды (dev, внутри контейнеров)

```bash
# применить DDL к работающей dev-БД
docker compose -f docker-compose.dev.yml exec -T db psql -U postgres -d products_store < db/init/02-managers.sql

# сид (идемпотентно)
docker compose -f docker-compose.dev.yml exec backend node seeds/seed-managers.js
# или
docker compose -f docker-compose.dev.yml exec backend npm run seed:managers

# тесты
docker compose -f docker-compose.dev.yml exec backend npm test
```

## 5. Результаты проверок (Backend)

- `npm test`: 3/3 passed (контракт `/api/managers`, статика изображения, 404)
- `curl /api/managers`: `200`, 5 менеджеров
- `curl /api/static/managers/anna-smirnova.jpg`: `200`, `image/jpeg`, 3539 bytes
- `curl /api/nope`: `404`
- Повторный сид: по-прежнему 5 строк (идемпотентность подтверждена)

## 6. Frontend (Angular 22)

### Созданные файлы
- `frontend/src/app/models/manager.model.ts` — интерфейсы `Manager`, `ManagersResponse` строго по JSON-контракту
- `frontend/src/app/services/managers.service.ts` — `ManagersService` (`inject(HttpClient)`), `getManagers()` → `GET /api/managers`
- `frontend/src/app/components/managers/managers.ts` — standalone-компонент `app-managers` (`inject()`, `signal()`, `@if`/`@for`)
- `frontend/src/app/components/managers/managers.html` — сетка карточек, состояния loading / error (+ повтор) / empty / data
- `frontend/src/app/components/managers/managers.scss` — адаптивная сетка, hover-увеличение фото на 20% (`transform: scale(1.2)` + `transition: transform 0.3s ease`)
- `frontend/src/app/services/managers.service.spec.ts` — 3 теста (URL/метод, маппинг конверта, ошибка)
- `frontend/src/app/components/managers/managers.spec.ts` — 6 тестов (создание, загрузка, рендер, mailto/src, empty, error+retry)

### Изменённые файлы
- `frontend/src/app/app.routes.ts` — маршрут `{ path: 'managers', component: Managers }`
- `frontend/src/app/app.html` — пункт меню навигации «Менеджеры» (`routerLink="/managers"`)

### Реализованное поведение
- Вывод карточек менеджеров без пагинации, фильтрации и сортировки.
- Email — кликабельная ссылка `href="mailto:..."`.
- Фото менеджера при hover плавно увеличивается на 20%.

## 7. Результаты проверок (Frontend)

- Prettier (`npx prettier --write "src/**/*.{ts,html,scss}"`): без замечаний
- ESLint (`npm run lint`): `All files pass linting`
- Vitest (`npm run test:ci`): 3 файла, 10/10 passed
- E2E (MCP Playwright, `http://localhost:4200/managers`):
  - навигация через пункт меню «Менеджеры» → URL `/managers`
  - консоль: 0 ошибок, 0 предупреждений
  - сеть: `GET /api/managers` → `200`
  - 5 изображений загружены (`naturalWidth = 128 > 0`)
  - 5 корректных ссылок `href="mailto:<email>"`
  - hover: `transform: matrix(1.2, 0, 0, 1.2, 0, 0)` (scale 1.2 = +20%), `transition: transform 0.3s`

## 8. Примечания

- Изображения раздаются по префиксу `/api/static/...`, который проходит через прокси `/api` и в dev (`proxy.conf.docker.json`), и в prod (nginx `location /api/`). Отдельных правил для статики добавлять не нужно.
- В prod-сборке образ backend уже копирует каталог `public/` (COPY . . в Dockerfile) — статика доступна.
- Для повторного применения на чистом окружении DDL выполнится автоматически из `db/init/` при первом старте пустого тома PostgreSQL.
