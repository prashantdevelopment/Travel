// Server only. Keeps the owner's photos in a private Cloudflare R2 bucket. app/photos/[file]/route.js shows them.
import { AwsClient } from 'aws4fetch';

const { R2_BUCKET_URL, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
export const hasPhotoStore = () => Boolean(R2_BUCKET_URL && R2_ACCESS_KEY_ID && R2_SECRET_ACCESS_KEY);

async function call(file, options) {
  const r2 = new AwsClient({ accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY, retries: 1 });
  const response = await r2.fetch(`${R2_BUCKET_URL.replace(/\/+$/, '')}/${file}`, { ...options, signal: AbortSignal.timeout(20_000), cache: 'no-store' });
  if (!response.ok && response.status !== 404) throw new Error(`R2 answered ${response.status}`);
  return response;
}

// `sizes` is { width: file }.
export const storePhoto = (pic, sizes) => Promise.all(Object.entries(sizes).map(async ([width, file]) => {
  const { ok } = await call(`${pic}-${width}.jpg`, { method: 'PUT', body: await file.arrayBuffer(), headers: { 'Content-Type': 'image/jpeg' } });
  if (!ok) throw new Error('R2 has no such bucket');
}));

export const removePhoto = (pic) => Promise.all([640, 1400].map((width) => call(`${pic}-${width}.jpg`, { method: 'DELETE' })));

// The photo as a stream, or null when there is none.
export async function readPhoto(file) {
  const { ok, body } = await call(file);
  return ok ? body : null;
}
