Пайплайн разработки Backend-фичи (Express + PostgreSQL)

Выполни поставленную задачу строго по шагам, опираясь на системный контекст из AGENTS.md.

Шаг 1. Анализ и декомпозиция (БЕЗ написания кода)

1. Изучи AGENTS.md, backend/app.js, db/init/ и существующие сиды в backend/seeds/.
2. Сформируй компактный план реализации:
	• Какие таблицы/колонки в PostgreSQL нужно создать или изменить.
	• Какие сид-скрипты и npm-команды в backend/package.json появятся.
	• Какие роуты, middleware и JSON-контракты ({ status: 'ok', data: ... }) будут добавлены.
	• Какие юнит-тесты (*.test.js) будут написаны.
3. ОСТАНОВИСЬ на этом шаге. Покажи план пользователю и дождись явного подтверждения («Ок» / «Утверждаю») перед изменением любых файлов.

Шаг 2. Реализация (после утверждения плана)

1. База данных и сиды:
	• Если нужны новые таблицы — добавь DDL-скрипт в db/init/ (с нумерацией по порядку) и примени его к работающей dev-БД:
docker compose -f docker-compose.dev.yml exec -T db psql -U postgres -d products_store < db/init/<имя_файла>.sql
	• Создай идемпотентный сид-скрипт (INSERT ... ON CONFLICT ... DO UPDATE) в backend/seeds/ и добавь команду его запуска в backend/package.json.
	• Выполни сидирование в контейнере:
docker compose -f docker-compose.dev.yml exec backend node seeds/<имя_сида>.js
2. Backend (Express):
	• Реализуй необходимые middleware и маршруты в backend/, строго соблюдая формат ответа { status: 'ok', data } и обработку ошибок (400/404/500).

Шаг 3. Качество кода и тесты (внутри контейнера backend)

Выполни проверки через `docker compose -f docker-compose.dev.yml exec backend ...` (соблюдая лимит из `AGENTS.md`: максимум 3 попытки на исправление одной ошибки, иначе — стоп и эскалация пользователю):

1. Форматирование и линтер (если настроены в backend/package.json).
2. Напиши юнит- и интеграционные тесты в backend/tests/*.test.js с использованием node:test, node:assert/strict и supertest.
3. Запусти тесты:
docker compose -f docker-compose.dev.yml exec backend npm test

Шаг 4. Эмуляция запросов и фиксация контракта

1. Убедись, что контейнер backend перезапустился без ошибок (docker compose -f docker-compose.dev.yml logs --tail=20 backend).
2. Выполни реальные HTTP-запросы (через curl или node -e "fetch(...)") к http://localhost:3000/api/... для всех новых/изменённых эндпоинтов (успешные сценарии и сценарии ошибок) и убедись, что данные корректно читаются и пишутся в PostgreSQL.
3. Запиши актуальный API-контракт и список изменённых файлов в .agent/task-handoff.md (статус: Готово к Frontend), чтобы следующий агент мог реализовать интерфейс.