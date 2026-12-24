// npm run content:seed: puts the first copy of the website's content into the database in .env.local.
// Safe to run again: a set that is already there is left alone.
import { closeDb } from '../lib/db.js';
import { seedContent } from '../lib/content.js';

const added = await seedContent();
console.log(added.length ? `Added: ${added.join(', ')}` : 'Everything is already in the database. Nothing was changed.');
await closeDb();
