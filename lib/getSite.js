// Server only. The content every public page is built from.
import { cache } from 'react';
import { unstable_cache } from 'next/cache';
import { makeCatalog } from './catalog';
import { readContent } from './content';
import { hasDb } from './db';
import { startContent } from './startContent';

export const CONTENT_TAG = 'content';

// Read from the database once and kept until the owner saves (or an hour passes), so visitors never wait
// for it. The address is part of the key: another database is other content.
const load = unstable_cache(readContent, ['content', process.env.MONGODB_DB ?? '', process.env.MONGODB_URI?.split('@').at(-1) ?? ''], { tags: [CONTENT_TAG], revalidate: 3600 });

export const getSite = cache(async () => makeCatalog(hasDb() ? await load() : startContent));
