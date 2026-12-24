// Every photo in /public/img, by name. Each has two sizes: <name>-640.webp and <name>-1400.webp.
export const photoNames = [
  'hero', 'road', 'manali', 'solang', 'snow', 'shimla', 'kasol', 'milestone', 'kasauli', 'rishikesh', 'ganga', 'delhi', 'sukhna',
  'kedarnath', 'badrinath', 'gangotri', 'car-dzire', 'car-etios', 'car-amaze', 'car-ertiga', 'car-innova', 'car-hycross', 'car-tempo',
  'guest-01', 'guest-05', 'guest-06', 'guest-07', 'guest-08',
];

// Photos the owner uploaded are on ImageKit, in this folder. Their name is the path there.
export const FOLDER = 'dhruv';
export const isUpload = (pic) => new RegExp(`^${FOLDER}/[\\w.-]+$`).test(pic);

// The address of a photo at a width: the one place to change for another image host. ImageKit sizes a photo
// from its address (never larger than it is) and sends the best format for each browser.
const HOST = (process.env.IMAGEKIT_URL_ENDPOINT ?? '').replace(/\/+$/, '');
export const photoSrc = (pic, width) => (isUpload(pic) ? `${HOST}/${pic}?tr=w-${width},c-at_max` : `/img/${pic}-${width}.webp`);
