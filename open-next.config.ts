import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import incrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache';
import queue from '@opennextjs/cloudflare/overrides/queue/do-queue';
import tagCache from '@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache';

// With interception a finished page is sent without starting Next.js, which saves CPU time.
export default defineCloudflareConfig({ incrementalCache, queue, tagCache, enableCacheInterception: true });
