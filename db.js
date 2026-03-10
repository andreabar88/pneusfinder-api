import pg from 'pg';

const { Pool } = pg;

const connectionString = process.env.DATABASE_URL;

let pool = null;

export function getPool() {
  if (!connectionString) {
    return null;
  }

  if (!pool) {
    pool = new Pool({
      connectionString,
      ssl: { rejectUnauthorized: false }
    });
  }

  return pool;
}

export async function query(text, params = []) {
  const db = getPool();
  if (!db) {
    throw new Error('DATABASE_URL non configurata');
  }
  return db.query(text, params);
}
