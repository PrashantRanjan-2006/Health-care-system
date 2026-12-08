import { connectDB, disconnectDB } from '../server/config/db.js';
import { seedDatabaseIfEmpty } from '../server/services/seedData.js';

async function run() {
  try {
    await connectDB();
    const force = process.argv.includes('--force');
    const result = await seedDatabaseIfEmpty({ force });
    console.log('[Seed]', result);
  } catch (err) {
    console.error('[Seed Error]', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

run();
