import { closeDatabase, getPool } from '../src/database.ts';

try {
  await getPool();
  console.log('PostgreSQL schema and portfolio migrations are up to date.');
} finally {
  await closeDatabase();
}
