import 'dotenv/config';
import { ensureSchema } from './schema.js';
import { pool } from './pool.js';

try {
  await ensureSchema();
  console.log('Database schema is ready.');
} catch (error) {
  console.error('Could not initialize database schema.');
  console.error(error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
