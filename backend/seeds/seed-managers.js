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

async function seedManagers() {
  const client = await pool.connect();

  try {
    const filePath = path.join(__dirname, 'managers.json');
    const rawData = fs.readFileSync(filePath, 'utf-8');
    const { managers } = JSON.parse(rawData);

    await client.query('BEGIN');

    for (const manager of managers) {
      await client.query(
        `INSERT INTO managers (name, email, image_url)
         VALUES ($1, $2, $3)
         ON CONFLICT (email)
         DO UPDATE SET
           name = EXCLUDED.name,
           image_url = EXCLUDED.image_url`,
        [manager.name, manager.email, manager.image_url]
      );
    }

    await client.query('COMMIT');
    console.log(`Успешно загружено менеджеров: ${managers.length}`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Ошибка при сидировании managers:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedManagers();
