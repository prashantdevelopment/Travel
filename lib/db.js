// Server only. One MongoDB client per process, kept through hot reloads in development. On Cloudflare only the
// `Database` object in worker.js connects; pages reach it through lib/store.js.

export const onWorkers = globalThis.navigator?.userAgent === 'Cloudflare-Workers';

export const hasDb = () => Boolean(process.env.MONGODB_URI);

async function connect() {
  const { MongoClient } = await import('mongodb'); // only where it is used, to start faster
  const client = new MongoClient(process.env.MONGODB_URI, { maxPoolSize: 5, serverSelectionTimeoutMS: 5000 });
  try {
    await client.connect();
    const db = client.db(process.env.MONGODB_DB || 'dhruv');
    // Every build makes these, so the live site need not.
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
const connection = () => (globalThis.dftDb ??= connect().catch((error) => { globalThis.dftDb = undefined; throw error; }));

export const getDb = async () => (await connection()).db;

// Cloudflare may start a new `Database` object where an old one ran, and it cannot use the old connection.
export const forgetDb = () => { globalThis.dftDb = undefined; };

export async function closeDb() {
  await (await globalThis.dftDb)?.client.close();
  forgetDb();
}
