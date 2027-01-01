// Server only. The way from a page or action to the database. Opening a MongoDB connection takes more than a
// second, and a Cloudflare request may not use one that another request opened. So there all work is done by
// one Durable Object (`Database` in worker.js) that keeps its connection. Elsewhere it runs right here.
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { onWorkers } from './db';
import { work } from './work';

const ask = (name) => async (...args) => (onWorkers
  ? getCloudflareContext().env.DATABASE.getByName('main').run(name, args)
  : work[name](...args));

export const allow = ask('allow');
export const changeSet = ask('changeSet');
export const readContent = ask('readContent');
export const saveRequest = ask('saveRequest');
export const listRequests = ask('listRequests');
export const findRequest = ask('findRequest');
export const countByStatus = ask('countByStatus');
export const unseenRequests = ask('unseenRequests');
export const markSeen = ask('markSeen');
export const markAllSeen = ask('markAllSeen');
export const updateRequest = ask('updateRequest');
export const deleteRequest = ask('deleteRequest');
