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

async function seedMission() {
  const client = await pool.connect();

  try {
    const filePath = path.join(__dirname, 'mission.json');
    const rawData = fs.readFileSync(filePath, 'utf-8');
    const { mission } = JSON.parse(rawData);

    await client.query('BEGIN');

    for (let i = 0; i < mission.cards.length; i++) {
      const card = mission.cards[i];
      await client.query(
        `INSERT INTO mission_cards (title, description, sort_order)
         VALUES ($1, $2, $3)
         ON CONFLICT (title)
         DO UPDATE SET
           description = EXCLUDED.description,
           sort_order = EXCLUDED.sort_order`,
        [card.title, card.description, i + 1]
      );
    }

    await client.query('COMMIT');
    console.log(`Успешно загружено карточек: ${mission.cards.length}`);
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Ошибка при сидировании mission_cards:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seedMission();
