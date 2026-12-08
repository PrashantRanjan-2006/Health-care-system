import app from './app.js';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { seedDatabaseIfEmpty } from './services/seedData.js';

async function startServer() {
  try {
    await connectDB();
    const seedResult = await seedDatabaseIfEmpty();
    if (seedResult.seeded) {
      console.log('[Seed] Populated initial HealthCare+ demonstration data.');
    }

    app.listen(env.port, () => {
      console.log(`[API] HealthCare+ server running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[Startup Error]', err.message);
    process.exit(1);
  }
}

startServer();
