// Shared by every e2e-*.mjs. Needs a production build first (`npm run build`). Runs `next start` on a
// test port, so the dev server on 3000 keeps running. WhatsApp links are read, never opened.
import { spawn, execSync } from 'child_process';
import { fileURLToPath } from 'url';
import { chromium } from 'playwright-core';
import { addDays, todayISO } from '../../lib/dates.js';

const ROOT = fileURLToPath(new URL('../../', import.meta.url));
const PORT = process.env.E2E_APP_PORT ?? '3100';
export const APP = `http://localhost:${PORT}`;
export const day = (n) => addDays(todayISO(), n);

let pass = 0;
let fail = 0;
export const check = (name, ok, extra = '') => {
  if (ok) pass++;
  else { fail++; console.log(`FAIL  ${name}  ->`, extra); }
};

const up = () => fetch(APP).then(() => true, () => false);
if (await up()) throw new Error(`port ${PORT} is already in use; stop that server first`);
const server = spawn(`npx next start -p ${PORT}`, { cwd: ROOT, shell: true, detached: process.platform !== 'win32', stdio: 'ignore' });
const stop = () => { try { process.platform === 'win32' ? execSync(`taskkill /pid ${server.pid} /T /F`, { stdio: 'ignore' }) : process.kill(-server.pid); } catch {} };
const crash = (e) => { console.log('Error:', String(e?.stack ?? e).slice(0, 900)); stop(); process.exit(1); };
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
  stop();
  console.log(`${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}
