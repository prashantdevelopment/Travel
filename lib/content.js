// Server only. The website's content in MongoDB: one document per set, { _id: 'packages', v, items }.
// A set is small and always read whole, so its order is simply the order of the list.
import { getDb } from './db.js';
import { startContent } from './startContent.js';

const table = async () => (await getDb()).collection('content');

// Every set, hidden items included, and the version of each. A set not in the database is the first copy.
async function readAll() {
  const rows = await (await table()).find().toArray();
  const content = { ...startContent, ...Object.fromEntries(rows.map(({ _id, items }) => [_id, items])) };
  content.settings = { ...startContent.settings, ...content.settings }; // a setting added later starts with its first value
  // Pages and texts added later too.
  content.pages = startContent.pages.map((first) => ({ ...first, ...content.pages.find((x) => x.id === first.id) }));
  return { content, versions: Object.fromEntries(rows.map(({ _id, v }) => [_id, v])) };
}

export const readContent = async () => (await readAll()).content;

// Changes one set. `change(content)` gives { items } to save or { error }. The version makes sure two saves
// at the same moment both count: the slower one starts again from what the first one saved.
export async function changeSet(name, change) {
  for (let tries = 0; tries < 5; tries++) {
    const { content, versions } = await readAll();
    const result = await change(content); // lib/store.js runs `change` in the page's own process
    if (!result.items) return result;
    const v = versions[name] ?? 0;
    try {
      const { matchedCount, upsertedCount } = await (await table()).updateOne({ _id: name, v }, { $set: { items: result.items, updatedAt: new Date() }, $inc: { v: 1 } }, { upsert: v === 0 });
      if (matchedCount || upsertedCount) return result;
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
  }
  throw new Error(`The content set ${name} kept changing.`);
}

// Puts the sets that are missing into the database and never touches one that is there. Returns their names.
export async function seedContent() {
  const sets = Object.entries(startContent);
  const { upsertedIds } = await (await table()).bulkWrite(sets.map(([_id, items]) => ({ updateOne: { filter: { _id }, update: { $setOnInsert: { items, v: 1, updatedAt: new Date() } }, upsert: true } })));
  return Object.values(upsertedIds);
}
