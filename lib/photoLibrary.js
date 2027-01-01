// Server only. Deletes an uploaded photo for good: its files on Cloudflare and its entry in the library.
import { photoInUse } from './contentSets';
import { isUpload } from './photos';
import { removePhoto } from './photoStore';
import { changeSet, readContent } from './store';

// {} when it is gone, { used } while the website shows it, { failed } when something did not answer. The files go
// first: if Cloudflare does not answer, the photo stays in the library and can be deleted again.
export async function dropPhoto(pic) {
  if (!isUpload(pic)) return { failed: true };
  try {
    if (photoInUse(pic, await readContent())) return { used: true };
    await removePhoto(pic);
    await changeSet('uploads', ({ uploads = [] }) => ({ items: uploads.filter((u) => u.pic !== pic) }));
    return {};
  } catch (error) {
    console.error('Deleting a photo failed:', error);
    return { failed: true };
  }
}
