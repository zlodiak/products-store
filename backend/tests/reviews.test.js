const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../app');

test('GET /api/reviews возвращает конверт с meta и data.items', async () => {
  const res = await request(app).get('/api/reviews?page=1&limit=5');

  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.ok(Array.isArray(res.body.data.items), 'data.items должен быть массивом');
  assert.ok(res.body.data.items.length <= 5, 'на странице не более 5 отзывов');

  const meta = res.body.meta;
  assert.equal(typeof meta.total, 'number');
  assert.equal(meta.page, 1);
  assert.equal(meta.limit, 5);
  assert.equal(typeof meta.totalPages, 'number');
  assert.equal(typeof meta.hasNextPage, 'boolean');
  assert.equal(typeof meta.hasPrevPage, 'boolean');

  for (const review of res.body.data.items) {
    assert.equal(typeof review.id, 'number');
    assert.equal(typeof review.author_name, 'string');
    assert.equal(typeof review.email, 'string');
    assert.equal(typeof review.message, 'string');
    assert.equal(typeof review.created_at, 'string');
    assert.equal(review.is_deleted, undefined, 'поле is_deleted не должно отдаваться');
  }
});

test('GET /api/reviews не содержит удалённых (is_deleted = true) отзывов', async () => {
  const res = await request(app).get('/api/reviews?page=1&limit=50');

  assert.equal(res.status, 200);

  const emails = res.body.data.items.map((r) => r.email);
  assert.ok(!emails.includes('spam@example.com'), 'удалённый спам-отзыв не должен отдаваться');
  assert.ok(
    !emails.includes('deleted@example.com'),
    'удалённый тестовый отзыв не должен отдаваться'
  );

  const messages = res.body.data.items.map((r) => r.message);
  assert.ok(
    !messages.some((m) => m.includes('помечен как удалённый')),
    'сообщение удалённого отзыва не должно отдаваться'
  );
});

test('GET /api/reviews сортирует по created_at DESC', async () => {
  const res = await request(app).get('/api/reviews?page=1&limit=50');

  assert.equal(res.status, 200);

  const dates = res.body.data.items.map((r) => new Date(r.created_at).getTime());
  for (let i = 1; i < dates.length; i += 1) {
    assert.ok(dates[i - 1] >= dates[i], 'даты должны идти по убыванию');
  }
});

test('GET /api/reviews пагинация: page=2 отдаёт следующую страницу', async () => {
  const page1 = await request(app).get('/api/reviews?page=1&limit=5');
  const page2 = await request(app).get('/api/reviews?page=2&limit=5');

  assert.equal(page2.status, 200);
  assert.equal(page2.body.meta.page, 2);
  assert.equal(page2.body.meta.hasPrevPage, true);

  const ids1 = page1.body.data.items.map((r) => r.id);
  const ids2 = page2.body.data.items.map((r) => r.id);
  assert.ok(ids1.length > 0 && ids2.length > 0, 'обе страницы должны содержать данные');
  assert.ok(
    ids2.every((id) => !ids1.includes(id)),
    'страницы не должны пересекаться'
  );
});

test('GET /api/reviews нормализует некорректные page/limit', async () => {
  const res = await request(app).get('/api/reviews?page=-3&limit=abc');

  assert.equal(res.status, 200);
  assert.equal(res.body.meta.page, 1);
  assert.equal(res.body.meta.limit, 5);
});

test('POST /api/reviews создаёт отзыв и возвращает 201 с конвертом', async () => {
  const payload = {
    author_name: 'Тестовый Пользователь',
    email: 'test.user@example.com',
    message: 'Это тестовый отзыв для проверки создания записи.',
  };

  const res = await request(app).post('/api/reviews').send(payload);

  assert.equal(res.status, 201);
  assert.equal(res.body.status, 'ok');
  assert.deepEqual(res.body.meta, {});
  assert.equal(typeof res.body.data.review.id, 'number');
  assert.equal(res.body.data.review.author_name, payload.author_name);
  assert.equal(res.body.data.review.email, payload.email);
  assert.equal(res.body.data.review.message, payload.message);
  assert.equal(typeof res.body.data.review.created_at, 'string');

  // Созданный отзыв должен появиться в списке.
  const list = await request(app).get('/api/reviews?page=1&limit=50');
  const ids = list.body.data.items.map((r) => r.id);
  assert.ok(ids.includes(res.body.data.review.id), 'созданный отзыв должен быть в списке');
});

test('POST /api/reviews валидирует тело запроса (400)', async () => {
  const cases = [
    { name: 'без author_name', body: { email: 'a@b.com', message: 'Норм отзыв' } },
    { name: 'короткое author_name', body: { author_name: 'A', email: 'a@b.com', message: 'Норм отзыв' } },
    { name: 'невалидный email', body: { author_name: 'Иван', email: 'not-an-email', message: 'Норм отзыв' } },
    { name: 'без email', body: { author_name: 'Иван', message: 'Норм отзыв' } },
    { name: 'короткое message', body: { author_name: 'Иван', email: 'a@b.com', message: 'ok' } },
    { name: 'без message', body: { author_name: 'Иван', email: 'a@b.com' } },
  ];

  for (const testCase of cases) {
    const res = await request(app).post('/api/reviews').send(testCase.body);
    assert.equal(res.status, 400, `случай «${testCase.name}» должен вернуть 400`);
    assert.equal(res.body.status, 'error');
    assert.equal(typeof res.body.message, 'string');
  }
});

test.after(async () => {
  await app.pool.end();
});
