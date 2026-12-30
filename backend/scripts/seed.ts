import { closeDatabase, withTransaction } from '../src/database.ts';
import { seedMissingContent } from './portfolio-data.ts';

try {
  await withTransaction(seedMissingContent);
  console.log('Added missing portfolio content. Existing records were preserved.');
} finally {
  await closeDatabase();
}
