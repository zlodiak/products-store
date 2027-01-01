Пайплайн разработки Frontend-фичи (Angular 22 + MCP Playwright)

Выполни поставленную задачу строго по шагам, опираясь на системный контекст из AGENTS.md и контракт из .agent/task-handoff.md (если он актуален для задачи).

Шаг 1. Анализ и декомпозиция (БЕЗ написания кода)

1. Прочитай AGENTS.md, .agent/task-handoff.md, frontend/src/app/app.routes.ts и существующие компоненты/сервисы для соблюдения единого стиля.
2. Сформируй компактный план реализации:
	• Какие TypeScript-интерфейсы (models/) будут созданы строго по JSON-контракту.
	• Какие сервисы (services/) с inject(HttpClient) и сигналами/RxJS будут добавлены.
	• Какие standalone-компоненты (components/), маршруты (app.routes.ts) и пункты меню навигации появятся.
	• Какие состояния UI будут обработаны (загрузка, пустой список, ошибка API) и какие анимации/интерактивность предусмотрены.
	• Какие юнит-тесты (*.spec.ts) будут написаны.
3. ОСТАНОВИСЬ на этом шаге. Покажи план пользователю и дождись явного подтверждения («Ок» / «Утверждаю») перед изменением любых файлов.

Шаг 2. Реализация (после утверждения плана)

1. Создай модели данных, API-сервис (относительный URL /api/...) и standalone-компоненты в frontend/src/app/ с использованием современного синтаксиса Angular 22 (inject(), @if, @for, без устаревших *ngIf/*ngFor и constructor injection).
2. Добавь маршрут в app.routes.ts и ссылку в меню навигации.
3. Реализуй все требования к вёрстке, интерактивности (кликабельные mailto: ссылки, плавные CSS-переходы/анимации) и адаптивности.

Шаг 3. Качество кода и юнит-тесты (внутри контейнера frontend)

Выполни проверки через docker compose -f docker-compose.dev.yml exec frontend ... и исправь все замечания, если они появятся:
1. Форматирование Prettier:
docker compose -f docker-compose.dev.yml exec frontend npx prettier --write "src/**/*.{ts,html,scss}"
2. Проверка линтером ESLint:
docker compose -f docker-compose.dev.yml exec frontend npm run lint
3. Напиши юнит-тесты (*.spec.ts с использованием глобальных describe, it, expect для Vitest и HttpTestingController для сервиса) и запусти прогон:
docker compose -f docker-compose.dev.yml exec frontend npm run test:ci

Шаг 4. E2E-проверка в браузере через MCP Playwright

1. Убедись, что dev-сервер Angular в контейнере пересобрался без ошибок (docker compose -f docker-compose.dev.yml logs --tail=20 frontend).
2. Используй инструменты MCP Playwright:
	• Открой http://localhost:4200.
	• Перейди на новую страницу через пункт меню навигации.
	• Проверь консоль браузера и сетевые запросы на отсутствие ошибок (4xx/5xx, ошибки загрузки картинок naturalWidth > 0).
	• Проверь отрисовку данных с бэкенда, корректность атрибутов href="mailto:..." и срабатывание hover-эффектов/стилей.
	• удали все временные файлы, которые создавал playwright для свой работы.
3. Обнови статус в .agent/task-handoff.md на Выполнено (Backend + Frontend) и представь пользователю краткий отчёт с результатами всех проверок.