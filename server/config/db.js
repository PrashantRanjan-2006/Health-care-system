import mongoose from 'mongoose';
import { env } from './env.js';

let memoryServer = null;
let cachedConnection = null;
let connectionPromise = null;

export async function connectDB() {
  if (cachedConnection && mongoose.connection.readyState === 1) {
    return cachedConnection;
  }

  if (connectionPromise) {
    return connectionPromise;
  }

  connectionPromise = (async () => {
    let uri = env.mongodbUri;
    let mode = 'atlas';

    if (!uri) {
      if (env.isProd && !process.env.ALLOW_MEMORY_DB) {
        throw new Error('MONGODB_URI is required in production environment.');
      }
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      memoryServer = await MongoMemoryServer.create();
      uri = memoryServer.getUri();
      mode = 'memory';
    }

    mongoose.set('strictQuery', true);
    const conn = await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 8000,
    });

    cachedConnection = conn;
    if (env.nodeEnv !== 'test') {
      console.log(`[DB] Connected (${mode}): ${conn.connection.name}`);
    }
    return conn;
  })();

  try {
    return await connectionPromise;
  } catch (err) {
    connectionPromise = null;
    throw err;
  }
}

export async function disconnectDB() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
  cachedConnection = null;
  connectionPromise = null;
}

export function getDbStatus() {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  return {
    state: states[mongoose.connection.readyState] || 'unknown',
    mode: env.mongodbUri ? 'mongodb-uri' : 'in-memory-demo',
  };
}
