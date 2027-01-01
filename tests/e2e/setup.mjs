// Shared by every e2e-*.mjs. Needs tests/e2e/build.mjs first. Runs the site in Cloudflare's own engine on a
// test port, so the dev server on 3000 keeps running. WhatsApp links are read, never opened.
import { spawn, execSync } from 'child_process';
import { cpSync, mkdtempSync, openSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { fileURLToPath } from 'url';
import { MongoClient } from 'mongodb';
import { createServer } from 'http';
import { chromium } from 'playwright-core';
import { hashPassword } from '../../lib/auth.js';
import { addDays, todayISO } from '../../lib/dates.js';
import { DB, startMongo, uri } from '../mongo.mjs';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PORT = process.env.E2E_APP_PORT ?? '3100';
export const APP = `http://localhost:${PORT}`;
export const PASSWORD = 'test password only';
export const HASH = hashPassword(PASSWORD);
export const day = (n) => addDays(todayISO(), n);

let pass = 0;
let fail = 0;
export const check = (name, ok, extra = '') => {
  if (ok) pass++;
  else { fail++; console.log(`FAIL  ${name}  ->`, extra); }
};

const up = () => fetch(APP).then(() => true, () => false);
if (await up()) throw new Error(`port ${PORT} is already in use; stop that server first`);
const stopMongo = await startMongo();
{ // the index the real build makes
  const client = await new MongoClient(uri).connect();
  await client.db(DB).collection('requests').createIndex({ ref: 1 }, { unique: true });
  await client.close();
}
// Stands in for the email service, so no test sends a real email.
export const mails = [];
const mailPort = +PORT + 2;
const mailServer = createServer(async (req, res) => {
  let body = '';
  for await (const part of req) body += part;
  mails.push({ key: req.headers['idempotency-key'], auth: req.headers.authorization, ...JSON.parse(body) });
  res.writeHead(mails.broken ? 500 : 200, { 'Content-Type': 'application/json' }).end('{}');
}).listen(mailPort);
// Cloudflare's own engine, with a fresh copy of the built pages and only these values.
const folder = mkdtempSync(join(tmpdir(), 'dhruv-worker-'));
cpSync(`${ROOT}.test-worker/.wrangler/state`, folder, { recursive: true });
writeFileSync(join(folder, 'env'), `MONGODB_URI="${uri}"\nMONGODB_DB="${DB}"\nADMIN_PASSWORD_HASH='${HASH}'\nRESEND_API_KEY="test-key"\nRESEND_URL="http://127.0.0.1:${mailPort}/emails"\n`);
const server = spawn(`npx wrangler dev -c .test-worker/wrangler.jsonc --port ${PORT} --inspector-port ${+PORT + 1} --persist-to "${folder}" --env-file "${join(folder, 'env')}"`, { cwd: ROOT, shell: true, env: { ...process.env, CI: '1' }, detached: process.platform !== 'win32', stdio: ['ignore', openSync(`${ROOT}.test-worker/log.txt`, 'w'), 'ignore'] });
const stop = () => { try { process.platform === 'win32' ? execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: 'ignore' }) : process.kill(-server.pid); } catch {} };
const crash = (e) => { console.log('Error:', String(e?.stack ?? e).slice(0, 900)); stop(); stopMongo().finally(() => process.exit(1)); };
process.on('uncaughtException', crash);
process.on('unhandledRejection', crash);
for (let i = 0; i < 60 && !(await up()); i++) await new Promise((r) => setTimeout(r, 500));

const browser = await chromium.launch({ channel: process.platform === 'win32' ? 'msedge' : 'chrome' });
export const errors = [];

// A page whose WhatsApp pop ups are blocked and whose errors are collected.
export async function newPage(options) {
  const context = await browser.newContext(options);
  context.setDefaultTimeout(8000);
  await context.route(/wa\.me|google\.com/, (route) => route.abort());
  await context.addInitScript(() => { window.open = (url) => { window.opened = url; return null; }; });
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(`${page.url()} ${e.message}`));
  page.on('console', (m) => m.type() === 'error' && !/ERR_FAILED|status of 404/.test(m.text()) && errors.push(`${page.url()} ${m.text()}`));
  return page;
}

export const messageOf = (url) => new URL(url).searchParams.get('text');

export async function finish() {
  check('no errors in the browser console', !errors.length, errors.slice(0, 5));
  await browser.close();
  mailServer.close();
  stop();
  await stopMongo();
  rmSync(folder, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
