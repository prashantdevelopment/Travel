// Server only. Keeps the owner's photos in a private Cloudflare R2 bucket, `PHOTOS` in wrangler.jsonc.
import { getCloudflareContext } from '@opennextjs/cloudflare';
import { isUpload } from './photos.js';

const bucket = () => getCloudflareContext().env.PHOTOS;

// `sizes` is { width: file }.
export const storePhoto = (pic, sizes) => Promise.all(Object.entries(sizes).map(async ([width, file]) => bucket().put(`${pic}-${width}.jpg`, await file.arrayBuffer())));

export const removePhoto = (pic) => bucket().delete([640, 1400].map((width) => `${pic}-${width}.jpg`));

// The answer for /photos/<file>. A photo never changes under its name, so browsers keep it for a year.
export async function showPhoto(file, photos = bucket()) {
  const [, pic] = file.match(/^(.+)-(?:640|1400)\.jpg$/) ?? [];
  const photo = isUpload(pic) ? await photos.get(file) : null;
  if (!photo) return new Response('Not found', { status: 404 });
  return new Response(photo.body, { headers: { 'Content-Type': 'image/jpeg', 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=31536000, immutable' } });
}
