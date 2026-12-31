// Server only. Counts tries per visitor in MongoDB, because every server has its own memory.
import { getDb } from './db.js';

// Cloudflare sets this header itself, so a visitor cannot fake it. x-forwarded-for can be faked.
export const ipOf = (headers) => headers.get('cf-connecting-ip') ?? 'local';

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
