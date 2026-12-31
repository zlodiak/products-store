# Task Handoff — фича «Менеджеры» (backend)

**Статус:** Готово к Frontend
**Дата:** 2026-12-31
**Область:** Backend (Express + PostgreSQL)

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

## 3. Изменённые / созданные файлы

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

## 5. Результаты проверок

- `npm test`: 3/3 passed (контракт `/api/managers`, статика изображения, 404)
- `curl /api/managers`: `200`, 5 менеджеров
- `curl /api/static/managers/anna-smirnova.jpg`: `200`, `image/jpeg`, 3539 bytes
- `curl /api/nope`: `404`
- Повторный сид: по-прежнему 5 строк (идемпотентность подтверждена)

## 6. Примечания для фронтенда

- Изображения раздаются по префиксу `/api/static/...`, который проходит через прокси `/api` и в dev (`proxy.conf.docker.json`), и в prod (nginx `location /api/`). Отдельных правил для статики добавлять не нужно.
- В prod-сборке образ backend уже копирует каталог `public/` (COPY . . в Dockerfile) — статика доступна.
- Для повторного применения на чистом окружении DDL выполнится автоматически из `db/init/` при первом старте пустого тома PostgreSQL.
