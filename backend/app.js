const express = require('express');
const cookieParser = require('cookie-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

// Middleware: добавление заголовков CORS
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  next();
});

const authMiddleware = (req, res, next) => {
  req.user = { id: 1, name: 'guest' };
  next();
};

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

app.get('/api/mission', (req, res) => {
  const mockPath = path.join(__dirname, 'mocks', 'mission.json');
  const data = JSON.parse(fs.readFileSync(mockPath, 'utf-8'));
  res.json({
    status: 'ok',
    data: data.mission,
  });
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

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

module.exports = app;
