// Saving and finding requests in a real MongoDB (tests/mongo.mjs starts and removes it).
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DB, startMongo, uri } from '../mongo.mjs';

process.env.MONGODB_URI = uri;
process.env.MONGODB_DB = DB;
const { closeDb, getDb } = await import('../../lib/db.js');
const { allow } = await import('../../lib/rateLimit.js');
const requests = await import('../../lib/requests.js');

let stop;
before(async () => { stop = await startMongo(); });
after(async () => { await closeDb(); await stop(); });

const record = (ref, change = {}) => ({ ref, kind: 'cab', type: 'booking', name: 'Asha', phone: '9876543210', about: 'Zirakpur to Manali', date: '2030-01-01', total: 100, groups: [], ...change });

test('a request is saved once and never overwritten', async () => {
  assert.equal(await requests.saveRequest(record('DFT-AAAAAA')), true);
  assert.equal(await requests.saveRequest(record('DFT-AAAAAA', { total: 1 })), true, 'the same person again');
  assert.equal(await requests.saveRequest(record('DFT-AAAAAA', { phone: '9000000000' })), false, 'someone else');
  const saved = await requests.findRequest('DFT-AAAAAA');
  assert.equal(saved.total, 100);
  assert.equal(saved.phone, '9876543210');
  assert.equal(saved.status, 'new');
  assert.equal(saved.seen, false);
  assert.equal(await (await getDb()).collection('requests').countDocuments(), 1);
});

test('two sends at the same moment make one request', async () => {
  assert.deepEqual(await Promise.all([1, 2, 3].map(() => requests.saveRequest(record('DFT-BBBBBB', { type: 'lead', name: 'Ravi', phone: '9000000001', about: 'Kasol (3 days)' })))), [true, true, true]);
  assert.equal(await (await getDb()).collection('requests').countDocuments({ ref: 'DFT-BBBBBB' }), 1);
});

test('list: newest first, filters, search and special characters', async () => {
  const refs = async (options) => (await requests.listRequests(options)).rows.map((r) => r.ref);
  assert.deepEqual(await refs({}), ['DFT-BBBBBB', 'DFT-AAAAAA']);
  assert.deepEqual(await refs({ show: 'lead' }), ['DFT-BBBBBB']);
  assert.deepEqual(await refs({ show: 'confirmed' }), []);
  assert.deepEqual(await refs({ search: 'asha' }), ['DFT-AAAAAA']);
  assert.deepEqual(await refs({ search: '9000000001' }), ['DFT-BBBBBB']);
  assert.deepEqual(await refs({ search: 'kasol (3' }), ['DFT-BBBBBB']);
  assert.deepEqual(await refs({ search: '.*' }), []);
});

test('unseen, change, count and delete', async () => {
  assert.equal((await requests.unseenRequests()).count, 2);
  assert.equal((await requests.unseenRequests()).latest.ref, 'DFT-BBBBBB');
  await requests.markSeen('DFT-BBBBBB');
  assert.equal((await requests.unseenRequests()).latest.ref, 'DFT-AAAAAA');
  await requests.updateRequest('DFT-AAAAAA', { status: 'confirmed', finalFare: 90 });
  assert.deepEqual(await requests.countByStatus(), { new: 1, confirmed: 1 });
  await requests.deleteRequest({ $ne: null });
  assert.equal(await (await getDb()).collection('requests').countDocuments(), 2, 'an object is not a booking number');
  await requests.deleteRequest('DFT-AAAAAA');
  assert.equal(await requests.findRequest('DFT-AAAAAA'), null);
});

test('pages of 50', async () => {
  for (let i = 0; i < 50; i++) await requests.saveRequest(record(`DFT-P${String(i).padStart(5, '0')}`), true);
  const first = await requests.listRequests({});
  const second = await requests.listRequests({ page: 2 });
  assert.deepEqual([first.rows.length, first.more, second.rows.length, second.more], [50, true, 1, false]);
});

test('rate limit: per person, per action, and it opens again', async () => {
  const now = Date.now();
  const tries = (who, time) => allow('login', who, 5, 15, time);
  assert.deepEqual(await Promise.all(Array.from({ length: 5 }, () => tries('a', now))), Array(5).fill(true));
  assert.equal(await tries('a', now), false);
  assert.equal(await tries('b', now), true);
  assert.equal(await allow('request', 'a', 5, 15, now), true);
  assert.equal(await tries('a', now + 15 * 60_000), true);
});
