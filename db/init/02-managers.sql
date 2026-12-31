-- Таблица менеджеров магазина.
-- Идемпотентно применяется вручную к работающей dev-БД:
--   docker compose -f docker-compose.dev.yml exec -T db psql -U postgres -d products_store < db/init/02-managers.sql
-- (файлы из /docker-entrypoint-initdb.d выполняются только при пустом томе данных).

CREATE TABLE IF NOT EXISTS managers (
  id        SERIAL       PRIMARY KEY,
  name      VARCHAR(255) NOT NULL,
  email     VARCHAR(255) NOT NULL UNIQUE,
  image_url TEXT         NOT NULL
);
