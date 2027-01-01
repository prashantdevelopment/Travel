import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import incrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache';
import { withRegionalCache } from '@opennextjs/cloudflare/overrides/incremental-cache/regional-cache';
import queue from '@opennextjs/cloudflare/overrides/queue/do-queue';
import tagCache from '@opennextjs/cloudflare/overrides/tag-cache/d1-next-tag-cache';

// A copy of each finished page is kept in the data centre near the visitor; the tag cache still says if it is old.
// With interception a finished page is sent without starting Next.js, which saves CPU time.
export default defineCloudflareConfig({ incrementalCache: withRegionalCache(incrementalCache, { mode: 'long-lived' }), queue, tagCache, enableCacheInterception: true });
