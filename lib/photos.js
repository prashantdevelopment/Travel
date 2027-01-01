// Every photo in /public/img, by name. Each has two sizes: <name>-640.webp and <name>-1400.webp.
export const photoNames = [
  'hero', 'road', 'manali', 'solang', 'snow', 'shimla', 'kasol', 'milestone', 'kasauli', 'rishikesh', 'ganga', 'delhi', 'sukhna',
  'kedarnath', 'badrinath', 'gangotri', 'car-dzire', 'car-etios', 'car-amaze', 'car-ertiga', 'car-innova', 'car-hycross', 'car-tempo',
  'guest-01', 'guest-05', 'guest-06', 'guest-07', 'guest-08',
];

// A photo the owner uploaded. It has the same two sizes, on Cloudflare R2 (lib/photoStore.js).
export const isUpload = (pic) => /^up-[0-9a-f-]{36}$/.test(pic);

// The address of a photo at a width, 640 or 1400: the one place to change for another image host.
export const photoSrc = (pic, width) => (isUpload(pic) ? `/photos/${pic}-${width}.jpg` : `/img/${pic}-${width}.webp`);

export const PHOTO_KEPT = 'The old photo could not be deleted now. Find it under Choose another photo and delete it there.';
