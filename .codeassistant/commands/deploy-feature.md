Пайплайн подготовки и деплоя фичи на VPS (Production Build Gate + SSH Deploy Script)

Выполни поставленную задачу строго по шагам, опираясь на системный контекст из AGENTS.md и контракт из .agent/task-handoff.md.

Шаг 1. Аудит изменений и проверка готовности (БЕЗ изменения файлов)

1. Изучи AGENTS.md, .agent/task-handoff.md, docker-compose.yml, backend/Dockerfile, frontend/Dockerfile и новые файлы в db/init/ и backend/seeds/.
2. Проверь критичные условия продакшена:
	• Все новые DDL-скрипты в db/init/ идемпотентны (IF NOT EXISTS / OR REPLACE).
	• Все новые сиды в backend/seeds/ идемпотентны (INSERT ... ON CONFLICT ... DO UPDATE) и используют только пакеты из dependencies в backend/package.json.
	• В backend/ и frontend/ нет лишних локальных .env файлов, которые могут попасть в сборку образов.
	• Все проверки в .agent/task-handoff.md имеют статус «Выполнено (Backend + Frontend)».
3. ОСТАНОВИСЬ на этом шаге, если найдены критичные расхождения (опиши их пользователю). Если всё в порядке — сразу переходи к Шагу 2.

Шаг 2. Локальный Production Build Gate (Windows 11)

Выполни тестовую продакшен-сборку образов локально (лимит из AGENTS.md: не более 3 попыток на исправление одной ошибки, при превышении — стоп и эскалация пользователю):

1. Запусти сборку продакшен-образов без запуска контейнеров (чтобы не конфликтовать с dev-стендом):
docker compose -f docker-compose.yml build
2. Убедись, что сборка Angular (AOT / production-конфигурация) и сборка backend-образа завершились с кодом 0 без ошибок.
3. Проверь статус git (git status), чтобы убедиться, что все изменения готовы к коммиту и пушу в репозиторий.

Шаг 3. Генерация безопасного сценария деплоя на VPS

1. Сформируй для пользователя пошаговый bash-скрипт для выполнения на VPS по SSH (строго БЕЗ флага -v у docker compose down, чтобы не удалить том pgdata):
	• Создание директории и резервной копии БД перед обновлением:
mkdir -p ~/backups && docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB"' > ~/backups/products_store_$(date +%Y%m%d_%H%M%S).sql
	• Получение актуального кода и пересборка контейнеров:
git pull && docker compose up -d --build
	• Накат новых DDL-скриптов (перечисли конкретные новые файлы из db/init/ по порядку):
docker compose exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < db/init/<имя_файла>.sql
	• Запуск идемпотентных сидов напрямую через node (без --env-file):
docker compose exec backend node seeds/<имя_сида>.js
	• Smoke-проверка логов и доступности API/фронтенда:
docker compose ps && docker compose logs --tail=20 backend && curl -I http://localhost/api/mission
2. Выведи пользователю:
	• Итоги проверки Production Build Gate.
	• Напоминание о проверке переменных в корневом .env на VPS (если фича добавляла новые env-переменные).
	• Готовый copy-paste список команд для запуска на сервере.
