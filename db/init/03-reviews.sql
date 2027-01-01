-- Таблица отзывов гостевой книги.
-- Идемпотентно применяется вручную к работающей dev-БД:
--   docker compose -f docker-compose.dev.yml exec -T db psql -U postgres -d products_store < db/init/03-reviews.sql
-- (файлы из /docker-entrypoint-initdb.d выполняются только при пустом томе данных).

CREATE TABLE IF NOT EXISTS reviews (
  id          SERIAL       PRIMARY KEY,
  author_name VARCHAR(255) NOT NULL,
  email       VARCHAR(255) NOT NULL,
  message     TEXT         NOT NULL,
  is_deleted  BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Индекс для сортировки списка отзывов по дате (created_at DESC).
CREATE INDEX IF NOT EXISTS idx_reviews_created_at_desc
  ON reviews (created_at DESC);

-- Частичный индекс только по активным (не удалённым) отзывам,
-- используется в GET /api/reviews (WHERE is_deleted = FALSE).
CREATE INDEX IF NOT EXISTS idx_reviews_active
  ON reviews (created_at DESC)
  WHERE is_deleted = FALSE;
