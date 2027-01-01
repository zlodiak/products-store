const fs = require('node:fs');
const path = require('node:path');
const { Pool } = require('pg');

const pool = new Pool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

async function seedReviews() {
  const client = await pool.connect();

  try {
    const filePath = path.join(__dirname, 'reviews.json');
    const rawData = fs.readFileSync(filePath, 'utf-8');
    const { reviews } = JSON.parse(rawData);

    await client.query('BEGIN');

    for (const review of reviews) {
      await client.query(
        `INSERT INTO reviews (id, author_name, email, message, is_deleted, created_at)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (id)
         DO UPDATE SET
           author_name = EXCLUDED.author_name,
           email = EXCLUDED.email,
           message = EXCLUDED.message,
           is_deleted = EXCLUDED.is_deleted,
           created_at = EXCLUDED.created_at`,
        [
          review.id,
          review.author_name,
          review.email,
          review.message,
          review.is_deleted,
          review.created_at,
        ]
      );
    }

    // Выравниваем последовательность SERIAL, чтобы новые отзывы из формы
    // получали id после максимального сид-значения.
    await client.query(
      `SELECT setval(pg_get_serial_sequence('reviews', 'id'), (SELECT MAX(id) FROM reviews))`
    );

    await client.query('COMMIT');
    console.log(`Успешно загружено отзывов: ${reviews.length}`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Ошибка при сидировании reviews:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedReviews();
