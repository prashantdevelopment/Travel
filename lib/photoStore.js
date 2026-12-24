// Server only. Keeps the owner's photos on ImageKit. For another host, change this file and photoSrc in photos.js.
import { FOLDER, isUpload } from './photos.js';

export const hasPhotoStore = () => Boolean(process.env.IMAGEKIT_URL_ENDPOINT && process.env.IMAGEKIT_PRIVATE_KEY);

async function call(url, options) {
  const response = await fetch(url, { ...options, headers: { Authorization: `Basic ${btoa(`${process.env.IMAGEKIT_PRIVATE_KEY}:`)}` }, signal: AbortSignal.timeout(25_000), cache: 'no-store' });
  if (!response.ok) throw new Error(`ImageKit answered ${response.status}`);
  return response;
}

// Gives { id, pic } for the photo it saved.
export async function storePhoto(file) {
  const form = new FormData();
  form.set('file', file, 'photo.jpg');
  form.set('fileName', 'photo.jpg'); // ImageKit adds letters, so names never clash
  form.set('folder', FOLDER);
  const { fileId, filePath } = await (await call('https://upload.imagekit.io/api/v1/files/upload', { method: 'POST', body: form })).json();
  const pic = String(filePath).replace(/^\//, '');
  if (!fileId || !isUpload(pic)) throw new Error('ImageKit gave an unexpected answer');
  return { id: fileId, pic };
}

export const removePhoto = (id) => call(`https://api.imagekit.io/v1/files/${encodeURIComponent(id)}`, { method: 'DELETE' });
