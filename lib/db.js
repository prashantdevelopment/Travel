// Server only. One MongoDB client per server process, kept through hot reloads in development.
import { MongoClient } from 'mongodb';

export const hasDb = () => Boolean(process.env.MONGODB_URI);

async function connect() {
  const client = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 5, serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || 'dhruv');
    await Promise.all([
      db.collection('requests').createIndex({ ref: 1 }, { unique: true }),
      db.collection('requests').createIndex({ createdAt: -1 }),
      db.collection('rate_limits').createIndex({ expiresAt: 1 }, { expireAfterSeconds: 0 }),
    ]);
    return { client, db };
  } catch (error) {
    await client.close();
    throw error;
  }
}

// A failed connection is forgotten, so the next request tries again.
const connection = () => (globalThis.dftDb ??= connect().catch((error) => { globalThis.dftDb = undefined; throw error; }));

export const getDb = async () => (await connection()).db;

export async function closeDb() {
  await (await globalThis.dftDb)?.client.close();
  globalThis.dftDb = undefined;
}
