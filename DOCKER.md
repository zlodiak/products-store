# Запуск приложения в Docker

Приложение разбито на три контейнера:

| Сервис   | Образ                    | Назначение                         | Доступ с хоста              |
|----------|--------------------------|------------------------------------|-----------------------------|
| `db`     | `postgres:16-alpine`     | PostgreSQL                         | `localhost:5433` (DBeaver)  |
| `backend`| собственный (Node/Express)| REST API                          | только внутри docker-сети   |
| `frontend`| собственный (Angular+nginx)| SPA + прокси `/api` → backend   | http://localhost            |

Схема БД (`mission_cards`) создаётся автоматически скриптом [`db/init/01-schema.sql`](db/init/01-schema.sql) при первом старте.

## Подготовка

```bash
# 1. Создать файл переменных окружения из шаблона
copy .env.example .env        # Windows (cmd)
# cp .env.example .env        # Linux / macOS

# При необходимости отредактировать логин/пароль/имя БД в .env
```

## Основные команды (production-подобный режим)

```bash
# Собрать образы и поднять все контейнеры в фоне
docker compose up -d --build

# Посмотреть статус контейнеров
docker compose ps

# Посмотреть логи (всех / конкретного сервиса)
docker compose logs -f
docker compose logs -f backend

# Остановить контейнеры (данные БД в томе сохраняются)
docker compose down

# Остановить и удалить данные БД (том) — полный сброс
docker compose down -v

# Перезапустить конкретный сервис
docker compose restart backend

# Зайти в shell контейнера
docker compose exec backend sh
docker compose exec db psql -U postgres -d products_store
```

## Сидирование БД

Схема создаётся автоматически при первом старте. Данные загружаются скриптом
[`backend/seeds/seed-mission.js`](backend/seeds/seed-mission.js):

```bash
# Загрузить/обновить карточки миссии (идемпотентно, ON CONFLICT)
docker compose exec backend node seeds/seed-mission.js
```

> После `docker compose down -v` схема и данные создаются заново: сначала поднимите
> контейнеры (`docker compose up -d`), затем выполните сидирование.

## Подключение к БД из DBeaver

* Host: `localhost`
* Port: `5433`
* Database: значение `DB_NAME` из `.env` (по умолчанию `products_store`)
* User / Password: значения `DB_USER` / `DB_PASSWORD` из `.env` (по умолчанию `postgres` / `postgres`)

## Режим разработки (hot-reload)

Исходники монтируются в контейнеры, backend работает под `node --watch`, frontend — через `ng serve`.

```bash
docker compose -f docker-compose.dev.yml up
# frontend: http://localhost:4200
# db:       localhost:5433
```

## Адреса

* Приложение: http://localhost
* API через nginx: http://localhost/api/mission
* PostgreSQL (DBeaver): `localhost:5433`
