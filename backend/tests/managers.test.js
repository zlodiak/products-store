const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../app');

test('GET /api/managers возвращает конверт { status: "ok", data: { managers } }', async () => {
  const res = await request(app).get('/api/managers');

  assert.equal(res.status, 200);
  assert.equal(res.body.status, 'ok');
  assert.ok(Array.isArray(res.body.data.managers), 'data.managers должен быть массивом');
  assert.ok(
    res.body.data.managers.length >= 5,
    'должно быть не менее 5 менеджеров после сидирования'
  );

  for (const manager of res.body.data.managers) {
    assert.equal(typeof manager.id, 'number');
    assert.equal(typeof manager.name, 'string');
    assert.equal(typeof manager.email, 'string');
    assert.equal(typeof manager.image_url, 'string');
    assert.match(manager.image_url, /^\/api\/static\/managers\//);
  }
});

test('GET /api/static/managers/<file> отдаёт изображение менеджера', async () => {
  const res = await request(app).get('/api/static/managers/anna-smirnova.jpg');

  assert.equal(res.status, 200);
  assert.match(res.headers['content-type'], /image\/jpeg/);
});

test('неизвестный маршрут возвращает 404 в конверте ошибки', async () => {
  const res = await request(app).get('/api/unknown-route');

  assert.equal(res.status, 404);
  assert.equal(res.body.status, 'error');
  assert.equal(res.body.message, 'Not Found');
});

test.after(async () => {
  await app.pool.end();
});
