'use server';

// The owner's photo library. Its list is the `uploads` document in the content collection.
import { randomUUID } from 'node:crypto';
import { changeSet } from '@/lib/content';
import { photoInUse } from '@/lib/contentSets';
import { hasPhotoStore, removePhoto, storePhoto } from '@/lib/photoStore';
import { isUpload } from '@/lib/photos';
import { requireAdmin } from '@/lib/session';

const FAILED = { error: 'The photo service did not answer. Please try again.' };

// The browser makes every photo a small JPEG first (components/admin/PhotoField.js); anything else is refused.
const isJpeg = async (file) => {
  if (!(file instanceof Blob) || file.size < 100 || file.size > 1_000_000) return false;
  const [a, b, c] = new Uint8Array(await file.slice(0, 3).arrayBuffer());
  return a === 0xff && b === 0xd8 && c === 0xff;
};

export async function uploadPhoto(form) {
  await requireAdmin();
  if (!hasPhotoStore()) return { error: 'Photo uploads are not set up yet.' };
  const small = form.get('small');
  const large = form.get('large');
  if (!(await isJpeg(small)) || !(await isJpeg(large))) return { error: 'This photo cannot be used. Try another one.' };
  const pic = `up-${randomUUID()}`;
  try {
    await storePhoto(pic, { 640: small, 1400: large });
    await changeSet('uploads', ({ uploads = [] }) => ({ items: [{ pic }, ...uploads] }));
    return { pic };
  } catch (error) {
    console.error('Uploading a photo failed:', error);
    await removePhoto(pic).catch(() => {}); // no file without an entry
    return FAILED;
  }
}

export async function deletePhoto(pic) {
  await requireAdmin();
  try {
    const { error } = await changeSet('uploads', (content) => {
      const { uploads = [] } = content;
      if (photoInUse(pic, content)) return { error: 'The website uses this photo. Choose another one there and save first.' };
      return { items: uploads.filter((u) => u.pic !== pic) };
    });
    if (error) return { error };
    if (isUpload(pic)) await removePhoto(pic);
    return {};
  } catch (error) {
    console.error('Deleting a photo failed:', error);
    return FAILED;
  }
}
