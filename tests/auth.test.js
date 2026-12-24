import test from 'node:test';
import assert from 'node:assert/strict';
import { SESSION_HOURS, checkPassword, hashPassword, isSession, makeSession } from '../lib/auth.js';

const key = hashPassword('correct horse');

test('only the right password opens the hash, and the hash does not hold it', () => {
  assert.ok(checkPassword('correct horse', key));
  assert.ok(!checkPassword('correct horsf', key));
  assert.ok(!checkPassword('', key));
  assert.ok(!key.includes('correct'));
  assert.notEqual(hashPassword('correct horse'), key);
  assert.ok(!checkPassword('x', 'broken'));
});

test('a session works until it ends', () => {
  const now = Date.now();
  const token = makeSession(key, now);
  assert.ok(isSession(token, key, now));
  assert.ok(isSession(token, key, now + SESSION_HOURS * 3_600_000 - 1));
  assert.ok(!isSession(token, key, now + SESSION_HOURS * 3_600_000));
});

test('changed, foreign and empty sessions are refused', () => {
  const [expiry, signature] = makeSession(key).split('.');
  assert.ok(!isSession(`${Number(expiry) + 1}.${signature}`, key));
  assert.ok(!isSession(`${expiry}.${signature.slice(0, -1)}`, key));
  assert.ok(!isSession(makeSession(hashPassword('another password')), key));
  for (const token of [undefined, '', '.', 'x', `${expiry}.`]) assert.ok(!isSession(token, key));
  assert.ok(!isSession(makeSession(''), ''));
  assert.ok(!isSession(makeSession('undefined'), undefined));
});
