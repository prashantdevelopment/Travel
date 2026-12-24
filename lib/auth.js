// Server only. The owner's password and the signed session, without cookies (see lib/session.js).
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';

export const SESSION_HOURS = 12;

const same = (a, b) => a.length === b.length && timingSafeEqual(a, b);

// "salt:hash" in hex. Only this goes into ADMIN_PASSWORD_HASH, never the password.
export const hashPassword = (password, salt = randomBytes(16).toString('hex')) => `${salt}:${scryptSync(password.normalize(), salt, 64).toString('hex')}`;

export const checkPassword = (password, stored) => same(Buffer.from(hashPassword(password, stored.split(':')[0])), Buffer.from(stored));

// "expiry.signature". The key is the stored hash, so a new password ends every session.
const sign = (expiry, key) => createHmac('sha256', key).update(`admin session ${expiry}`).digest('base64url');

export const makeSession = (key, now = Date.now()) => {
  const expiry = String(now + SESSION_HOURS * 3_600_000);
  return `${expiry}.${sign(expiry, key)}`;
};

export function isSession(token, key, now = Date.now()) {
  const [expiry = '', signature = ''] = (token ?? '').split('.');
  return Boolean(key) && same(Buffer.from(signature), Buffer.from(sign(expiry, key))) && Number(expiry) > now;
}
