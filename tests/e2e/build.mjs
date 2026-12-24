// Builds the site the way Vercel does, with a database, but a throwaway one: never the real one in .env.local.
import { spawnSync } from 'child_process';
import { fileURLToPath } from 'url';
import { DB, startMongo, uri } from '../mongo.mjs';

const stop = await startMongo();
const { status } = spawnSync('npx next build', { cwd: fileURLToPath(new URL('../../', import.meta.url)), shell: true, stdio: 'inherit', env: { ...process.env, MONGODB_URI: uri, MONGODB_DB: DB, IMAGEKIT_URL_ENDPOINT: 'https://ik.imagekit.io/test' } });
await stop();
process.exit(status ?? 1);
