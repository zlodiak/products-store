const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const cookieParser = require('cookie-parser');
const { Pool } = require('pg');

// Загрузка переменных окружения из .env (dev) или .env.production (prod).
// Файл выбирается по NODE_ENV с фолбэком на второй вариант; если переменные
// уже заданы извне (--env-file или окружение хостинга), загрузка не выполняется.
if (!process.env.DB_PASSWORD) {
  const envFiles =
    process.env.NODE_ENV === 'production'
      ? ['.env.production', '.env']
      : ['.env', '.env.production'];

  const envFile = envFiles
    .map((name) => path.join(__dirname, name))
    .find((fullPath) => fs.existsSync(fullPath));

  if (envFile) {
    try {
      process.loadEnvFile(envFile);
      console.log(`Загружен файл окружения: ${path.basename(envFile)}`);
    } catch (error) {
      console.warn(`Не удалось загрузить ${envFile}:`, error.message);
    }
  }
}

const app = express();
const PORT = process.env.PORT || 3000;

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Middleware: добавление заголовков CORS
// app.use((req, res, next) => {
//   res.setHeader('Access-Control-Allow-Origin', '*');
//   res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
//   res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
//   next();
// });

const authMiddleware = (req, res, next) => {
  req.user = { id: 1, name: 'guest' };
  next();
};

// Раздача статических файлов (изображения менеджеров и т.п.).
// Префикс /api/static выбран намеренно: он проходит через прокси /api как в dev,
// так и в prod, не требуя дополнительных правил в nginx и прокси frontend.
app.use('/api/static', express.static(path.join(__dirname, 'public')));

app.get('/', (req, res) => {
  res.type('text/plain').send('Products Store API is running');
});

app.get('/api/products', authMiddleware, (req, res) => {
  res.json({
    status: 'ok',
    data: [
      { id: 1, name: 'Product 1', price: 100 },
      { id: 2, name: 'Product 2', price: 200 },
    ],
  });
});

app.get('/api/product/:id', authMiddleware, (req, res) => {
  res.json({
    status: 'ok',
    data: { id: req.params.id, name: `Product ${req.params.id}`, price: 0 },
  });
});

app.get('/api/mission', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, title, description FROM mission_cards ORDER BY sort_order ASC'
    );
    res.json({
      status: 'ok',
      data: { cards: rows },
    });
  } catch (error) {
    console.error('Ошибка при получении mission_cards:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
});

app.get('/api/managers', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT id, name, email, image_url FROM managers ORDER BY id ASC'
    );
    res.json({
      status: 'ok',
      data: { managers: rows },
    });
  } catch (error) {
    console.error('Ошибка при получении managers:', error);
    res.status(500).json({ status: 'error', message: 'Internal Server Error' });
  }
});

app.post('/api/product/:id', authMiddleware, (req, res) => {
  res.json({
    status: 'ok',
    message: `Product ${req.params.id} updated (stub)`,
    body: req.body,
    cookies: req.cookies,
  });
});

app.use((req, res) => {
  res.status(404).json({ status: 'error', message: 'Not Found' });
});

// Запускаем сервер только при прямом запуске файла, чтобы supertest
// мог импортировать app без открытия сетевого порта (см. backend/tests).
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
  });
}

module.exports = app;
// Пул экспортируется для корректного завершения в интеграционных тестах (supertest).
module.exports.pool = pool;
