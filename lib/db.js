// Server only. On Cloudflare one MongoDB client per request, because a request may not use a connection another one
// opened. Elsewhere (build, development, scripts) one per process, kept through hot reloads.
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { MongoClient } from 'mongodb';

const onWorkers = globalThis.navigator?.userAgent === 'Cloudflare-Workers';
const owner = () => (onWorkers ? getCloudflareContext() : globalThis);

export const hasDb = () => Boolean(process.env.MONGODB_URI);

async function connect() {
  const client = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: onWorkers ? 1 : 5, serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || 'dhruv');
    // Every build makes these, so a request need not.
    if (!onWorkers) await Promise.all([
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
function connection() {
  const keeper = owner();
  return (keeper.dftDb ??= connect().catch((error) => { keeper.dftDb = undefined; throw error; }));
}

export const getDb = async () => (await connection()).db;

export async function closeDb() {
  await (await globalThis.dftDb)?.client.close();
  globalThis.dftDb = undefined;
}
