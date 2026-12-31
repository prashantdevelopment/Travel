// What Cloudflare runs. Uploaded photos are answered here, before Next.js starts, to save CPU time.
import next from './.open-next/worker.js';
import { showPhoto } from './lib/photoStore.js';

export { DOQueueHandler } from './.open-next/worker.js';

export default {
  fetch(request, env, ctx) {
    const [, file] = new URL(request.url).pathname.match(/^\/photos\/([^/]+)$/) ?? [];
    return file && request.method === 'GET' ? showPhoto(file, env.PHOTOS) : next.fetch(request, env, ctx);
  },
};
