// Server only. Saving, finding and changing the requests visitors send. Callers check who is asking.
import { getDb } from './db.js';

export const PAGE_SIZE = 50;

const table = async () => (await getDb()).collection('requests');

// Adds a request once. The number comes from the visitor's browser, so an existing one is never changed:
// the same person sending it again is fine, anyone else is refused.
export async function saveRequest(record, seen = false) {
  const requests = await table();
  const now = new Date();
  try {
    await requests.insertOne({ ...record, status: 'new', seen, finalFare: 0, driver: '', memo: '', createdAt: now, updatedAt: now });
    return true;
  } catch (error) {
    if (error.code !== 11000) throw error;
    return Boolean(await requests.findOne({ ref: record.ref, phone: record.phone }));
  }
}

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// show: all, booking, lead or a status. Newest first; one more than a page tells if there are older ones.
export async function listRequests({ show = 'all', search = '', page = 1 }) {
  const filter = {};
  if (show === 'booking' || show === 'lead') filter.type = show;
  else if (show !== 'all') filter.status = show;
  if (search) {
    const like = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = ['name', 'phone', 'ref', 'about'].map((field) => ({ [field]: like }));
  }
  const rows = await (await table()).find(filter, { projection: { _id: 0 } }).sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE + 1).toArray();
  return { rows: rows.slice(0, PAGE_SIZE), more: rows.length > PAGE_SIZE };
}

export const findRequest = async (ref) => (await table()).findOne({ ref: String(ref) }, { projection: { _id: 0 } });

// How many there are of each status.
export async function countByStatus() {
  const groups = await (await table()).aggregate([{ $group: { _id: '$status', n: { $sum: 1 } } }]).toArray();
  return Object.fromEntries(groups.map(({ _id, n }) => [_id, n]));
}

// How many the owner has not opened yet, and the newest of them.
export async function unseenRequests() {
  const requests = await table();
  const [count, latest] = await Promise.all([
    requests.countDocuments({ seen: false }),
    requests.findOne({ seen: false }, { sort: { createdAt: -1 }, projection: { _id: 0, ref: 1, type: 1, name: 1, about: 1 } }),
  ]);
  return { count, latest };
}

export const markSeen = async (ref) => (await table()).updateOne({ ref: String(ref) }, { $set: { seen: true } });

export const markAllSeen = async () => (await table()).updateMany({ seen: false }, { $set: { seen: true } });

export const updateRequest = async (ref, changes) => (await table()).updateOne({ ref: String(ref) }, { $set: { ...changes, updatedAt: new Date() } });

export const deleteRequest = async (ref) => (await table()).deleteOne({ ref: String(ref) });
