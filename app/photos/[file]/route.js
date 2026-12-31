// Shows an uploaded photo from the private R2 bucket. A photo never changes under its name, so Vercel's network
// and the browser keep it for a year and R2 is asked only now and then.
import { hasPhotoStore, readPhoto } from '@/lib/photoStore';
import { isUpload } from '@/lib/photos';

export async function GET(request, { params }) {
  const { file } = await params;
  const [, pic] = file.match(/^(.+)-(?:640|1400)\.jpg$/) ?? [];
  if (!hasPhotoStore() || !isUpload(pic)) return new Response('Not found', { status: 404 });
  try {
    const photo = await readPhoto(file);
    if (!photo) return new Response('Not found', { status: 404 });
    return new Response(photo, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, s-maxage=31536000, immutable' } });
  } catch (error) {
    console.error('Reading a photo failed:', error);
    return new Response('Try again later', { status: 502 });
  }
}
