-- Инициализация схемы БД.
-- Скрипт автоматически выполняется контейнером postgres при первом старте
-- (файлы из /docker-entrypoint-initdb.d применяются только для пустого тома данных).

CREATE TABLE IF NOT EXISTS mission_cards (
  id          SERIAL       PRIMARY KEY,
  title       VARCHAR(255) NOT NULL UNIQUE,
  description TEXT         NOT NULL,
  sort_order  INTEGER      NOT NULL DEFAULT 0
);
