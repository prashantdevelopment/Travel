// Only for `next dev`. On Cloudflare worker.js answers first.
import { showPhoto } from '@/lib/photoStore';

export const GET = async (request, { params }) => showPhoto((await params).file);
