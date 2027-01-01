// Builds the site for Cloudflare with a throwaway database, never the real one in .env.local. The suites start from
// .test-worker: the same settings as wrangler.jsonc, with the finished pages in local storage of their own.
import { spawnSync } from 'node:child_process';
import { rmSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { DB, startMongo, uri } from '../mongo.mjs';

const cwd = fileURLToPath(new URL('../../', import.meta.url));
const env = { ...process.env, MONGODB_URI: uri, MONGODB_DB: DB, CI: '1', NODE_OPTIONS: `--import=${new URL('./junctions.mjs', import.meta.url)}` };
const run = (command) => spawnSync(command, { cwd, shell: true, stdio: 'inherit', env }).status;

rmSync(`${cwd}.test-worker`, { recursive: true, force: true });
mkdirSync(`${cwd}.test-worker`);
writeFileSync(`${cwd}.test-worker/wrangler.jsonc`, readFileSync(`${cwd}wrangler.jsonc`, 'utf8').replace(/"routes": .*/, '').replace('"worker.js"', '"../worker.js"').replace('".open-next/assets"', '"../.open-next/assets"'));

const stop = await startMongo();
let status = run('npx opennextjs-cloudflare build');
await stop();
// The build copies .env.local into the worker. Tests must never know those values.
writeFileSync(`${cwd}.open-next/cloudflare/next-env.mjs`, 'export const production = {};\nexport const development = {};\nexport const test = {};\n');
status ||= run('npx opennextjs-cloudflare populateCache local -c .test-worker/wrangler.jsonc');
// A file of someone else in the photo bucket: visitors must not get it.
status ||= run('npx wrangler r2 object put dhruv-photos/backup-640.jpg --file package.json --local --persist-to .test-worker/.wrangler/state');
process.exit(status ?? 1);
