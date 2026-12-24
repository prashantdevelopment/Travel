'use server';

// The owner's photo library. Its list is the `uploads` document in the content collection.
import { changeSet } from '@/lib/content';
import { photoInUse } from '@/lib/contentSets';
import { hasPhotoStore, removePhoto, storePhoto } from '@/lib/photoStore';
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
  const file = form.get('file');
  if (!(await isJpeg(file))) return { error: 'This photo cannot be used. Try another one.' };
  let photo;
  try {
    photo = await storePhoto(file);
    await changeSet('uploads', ({ uploads = [] }) => ({ items: [photo, ...uploads] }));
    return { pic: photo.pic };
  } catch (error) {
    console.error('Uploading a photo failed:', error);
    if (photo) await removePhoto(photo.id).catch(() => {}); // no file without an entry
    return FAILED;
  }
}

export async function deletePhoto(pic) {
  await requireAdmin();
  try {
    let id;
    const { error } = await changeSet('uploads', (content) => {
      const { uploads = [] } = content;
      if (photoInUse(pic, content)) return { error: 'The website uses this photo. Choose another one there and save first.' };
      id = uploads.find((u) => u.pic === pic)?.id;
      return { items: uploads.filter((u) => u.pic !== pic) };
    });
    if (error) return { error };
    if (id) await removePhoto(id);
    return {};
  } catch (error) {
    console.error('Deleting a photo failed:', error);
    return FAILED;
  }
}
