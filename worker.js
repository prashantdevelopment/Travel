// What Cloudflare runs. Uploaded photos are answered here, before Next.js starts, to save CPU time.
import { DurableObject } from 'cloudflare:workers';
import next from './.open-next/worker.js';
import { forgetDb } from './lib/db.js';
import { showPhoto } from './lib/photoStore.js';
import { rightAddress } from './lib/site.js';
import { work } from './lib/work.js';

export { DOQueueHandler } from './.open-next/worker.js';

// Keeps one MongoDB connection for the whole site. Only our own code can reach it, through lib/store.js.
export class Database extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    forgetDb();
  }

  run(name, args) {
    return work[name](...args);
  }
}

export default {
  fetch(request, env, ctx) {
    const moved = request.method === 'GET' && rightAddress(request.url);
    if (moved) return Response.redirect(moved, 301);
    const [, file] = new URL(request.url).pathname.match(/^\/photos\/([^/]+)$/) ?? [];
    return file && request.method === 'GET' ? showPhoto(file, env.PHOTOS) : next.fetch(request, env, ctx);
  },
};
