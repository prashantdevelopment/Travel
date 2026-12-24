// Server only. Counts tries per visitor in MongoDB, because every Vercel instance has its own memory.
import { getDb } from './db.js';

// Vercel sets x-forwarded-for itself, so a visitor cannot fake it there.
export const ipOf = (headers) => (headers.get('x-forwarded-for') ?? 'local').split(',')[0].trim().slice(0, 60);

// True while `who` is within `max` tries in the current window. Old counters delete themselves.
export async function allow(action, who, max, minutes, now = Date.now()) {
  const length = minutes * 60_000;
  const window = Math.floor(now / length);
  const { count } = await (await getDb()).collection('rate_limits').findOneAndUpdate(
    { _id: `${action}:${who}:${window}` },
    { $inc: { count: 1 }, $setOnInsert: { expiresAt: new Date((window + 1) * length) } },
    { upsert: true, returnDocument: 'after' },
  );
  return count <= max;
}
