import pg from 'pg';

const { Pool } = pg;
const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL is required. Copy .env.example to .env and set your PostgreSQL connection string.');
}

const shouldUseSsl =
  process.env.PGSSLMODE === 'require' ||
  process.env.NODE_ENV === 'production' ||
  connectionString.includes('railway');

export const pool = new Pool({
  connectionString,
  ssl: shouldUseSsl ? { rejectUnauthorized: false } : false
});
