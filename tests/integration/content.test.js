// The website's content in a real MongoDB.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DB, startMongo, uri } from '../mongo.mjs';

process.env.MONGODB_URI = uri;
process.env.MONGODB_DB = DB;
const { closeDb, getDb } = await import('../../lib/db.js');
const { changeSet, readContent, seedContent } = await import('../../lib/content.js');
const { startContent } = await import('../../lib/startContent.js');

let stop;
before(async () => { stop = await startMongo(); });
after(async () => { await closeDb(); await stop(); });

test('an empty database shows the first copy, and a first save keeps the rest of it', async () => {
  assert.deepEqual(await readContent(), startContent);
  await changeSet('reviews', () => ({ items: [{ id: 'a', name: 'Asha' }] }));
  const content = await readContent();
  assert.equal(content.reviews.length, 1);
  assert.deepEqual(content.cars, startContent.cars);
});

test('a page text saved before another one was added gets its first value', async () => {
  await changeSet('pages', () => ({ items: [{ id: 'about', title: 'Ours' }] }));
  const { pages } = await readContent();
  assert.deepEqual(pages.map((p) => p.id), startContent.pages.map((p) => p.id));
  assert.equal(pages.find((p) => p.id === 'about').title, 'Ours');
  assert.equal(pages.find((p) => p.id === 'about').workTitle, 'What we do');
  await (await getDb()).collection('content').deleteOne({ _id: 'pages' });
});

test('settings saved before a setting was added get its first value, an emptied one stays empty', async () => {
  const { email, ...older } = startContent.settings;
  await changeSet('settings', () => ({ items: older }));
  assert.equal((await readContent()).settings.email, email);
  await changeSet('settings', () => ({ items: { ...older, email: '' } }));
  assert.equal((await readContent()).settings.email, '');
  await (await getDb()).collection('content').deleteOne({ _id: 'settings' });
});

test('seeding fills what is missing and never touches what is there', async () => {
  const added = await seedContent();
  assert.equal(added.length, Object.keys(startContent).length - 1);
  assert.ok(!added.includes('reviews'));
  assert.equal((await readContent()).reviews[0].name, 'Asha');
  assert.deepEqual(await seedContent(), []);
  assert.equal(await (await getDb()).collection('content').countDocuments(), Object.keys(startContent).length);
});

test('saves at the same moment all count', async () => {
  await Promise.all([1, 2, 3].map((n) => changeSet('faqs', ({ faqs }) => ({ items: [...faqs, { id: `new-${n}` }] }))));
  assert.equal((await readContent()).faqs.length, startContent.faqs.length + 3);
});

test('a refused change saves nothing', async () => {
  assert.deepEqual(await changeSet('cars', () => ({ error: 'No.' })), { error: 'No.' });
  assert.deepEqual((await readContent()).cars, startContent.cars);
});
