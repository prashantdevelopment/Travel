// The owner changes the website from the admin, visitors see it at once, outsiders can change nothing.
import { MongoClient } from 'mongodb';
import sharp from 'sharp';
import { DB, uri } from '../mongo.mjs';
import { hashPassword, makeSession } from '../../lib/auth.js';
import { sets } from '../../lib/contentSets.js';
import { APP, HASH, check, day, finish, newPage } from './setup.mjs';

const client = await new MongoClient(uri).connect();
const saved = client.db(DB).collection('content');
const itemsOf = async (name) => (await saved.findOne({ _id: name }))?.items;
const page = async (path) => (await fetch(APP + path)).text();
const at = (path) => `${APP}/admin/content/${path}`;
const SHOTS = process.env.SHOTS;

// --- Before: the first copy, from an empty database
check('the website shows the first copy', (await page('/packages')).includes('Manali Tour') && (await page('/')).includes('Char Dham'));

// --- Outsider
for (const [who, token] of [['no cookie', ''], ['another password', makeSession(hashPassword('something else'))]]) {
  for (const path of ['packages', 'packages/new', 'packages/kasol-3-days', 'settings', 'pages/home']) {
    const res = await fetch(at(path), { headers: token ? { Cookie: `dft_admin=${token}` } : {}, redirect: 'manual' });
    check(`${who}: ${path} goes to the login`, res.status === 307 && !/Usual price|c-phone1|c-tile1/.test(await res.text()), res.status);
  }
}

const session = { name: 'dft_admin', value: makeSession(HASH), url: APP, httpOnly: true };
const owner = await newPage({ viewport: { width: 1440, height: 900 } });
await owner.context().addCookies([session]);
let call;
owner.on('request', (r) => { if (r.method() === 'POST' && r.headers()['next-action']) call = r; });
const save = async () => { await owner.click('form.panel button:has-text("Save")'); };
const savedList = (name) => owner.waitForURL(`${at(name)}?saved=1`);

// --- Every list and form opens
for (const [name, set] of Object.entries(sets)) {
  await owner.goto(at(name));
  check(`${name}: opens`, (await owner.textContent('h1')) === set.label && (await owner.getAttribute(`.side a[href="/admin/content/${name}"]`, 'aria-current')) === 'page');
  if (set.single) continue;
  if (set.forms) {
    for (const { id, name: title, fields } of set.forms) {
      await owner.goto(at(`${name}/${id}`));
      const names = new Set(await owner.locator('form.panel [name]').evaluateAll((all) => all.map((e) => e.name)));
      check(`${name}/${id}: every field is in the form`, (await owner.textContent('h1')) === title && fields.every((f) => names.has(f.name)) && !(await owner.locator('.delete').count()));
    }
    check(`${name}: nothing to add`, (await owner.goto(at(`${name}/new`))).status() === 404);
    continue;
  }
  await owner.goto(at(`${name}/new`));
  check(`${name}: has a form`, (await owner.locator('form.panel [name]').count()) >= set.fields.length - 1);
}
check('an unknown list is not found', (await owner.goto(at('constructor'))).status() === 404 && (await owner.goto(at('packages/nope'))).status() === 404);

// --- Change a rate: the website and the server's fare follow
await owner.goto(at('cars/dzire'));
await owner.fill('#c-perKm', '');
await owner.fill('#c-note', 'Typed before the mistake');
await save();
check('a missing rate is refused next to the field', (await owner.waitForSelector('#c-perKm-e').then((e) => e.textContent())) === 'This is needed.');
check('the first wrong field gets the focus and nothing typed is lost', (await owner.evaluate(() => document.activeElement.id)) === 'c-perKm' && (await owner.inputValue('#c-note')) === 'Typed before the mistake');
check('nothing was saved', !(await itemsOf('cars')));
const waiting = await newPage({ viewport: { width: 390, height: 844 } }); // has the website open while the rate changes
await waiting.goto(APP);
await owner.fill('#c-perKm', '20');
await save();
await savedList('cars');
check('the rate is saved', (await itemsOf('cars'))[0].perKm === 20 && (await itemsOf('cars'))[0].id === 'dzire' && (await owner.textContent('main')).includes('Saved.'));
const visitor = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await visitor.goto(`${APP}/cabs/search?from=zirakpur&to=delhi&trip=one-way&date=${day(3)}`);
check('visitors get the new fare', (await visitor.textContent('main')).includes('₹5,300')); // 250 km at 20 plus 300
await waiting.locator('footer a[href*="to=delhi"]').click();
check('also in a tab that was already open', await waiting.waitForSelector('.car:has-text("₹5,300")').then(() => true, () => false));
check('the route page too', (await page('/cabs/zirakpur-to-delhi')).includes('₹5,300'));
check('built pages too', (await page('/fleet')).includes('Typed before the mistake'));
const cab = { ref: 'DFT-AAAAAA', kind: 'cab', car: 'dzire', trip: { from: 'zirakpur', to: 'delhi', trip: 'one-way', date: day(3) }, details: { name: 'Asha', phone: '9000000001', pickup: 'Baltana' } };
await fetch(`${APP}/api/requests`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: APP }, body: JSON.stringify(cab) });
check('and the server saves bookings at the new fare', (await client.db(DB).collection('requests').findOne({ ref: 'DFT-AAAAAA' }))?.total === 5300);

// --- The same call without the owner's cookie, as an outsider
const outsider = async (cookie) => fetch(call.url(), { method: 'POST', redirect: 'manual', headers: { ...Object.fromEntries(Object.entries(call.headers()).filter(([k]) => !['cookie', 'content-length', 'host'].includes(k) && !k.startsWith(':'))), ...(cookie && { Cookie: cookie }) }, body: call.postDataBuffer() });
await saved.updateOne({ _id: 'cars' }, { $set: { 'items.0.perKm': 21 } });
await outsider('');
await outsider(`dft_admin=${makeSession(hashPassword('x'))}`);
check('an outsider cannot repeat the save', (await itemsOf('cars'))[0].perKm === 21);
await outsider(`dft_admin=${session.value}`);
check('with the cookie the same call works, so the test is real', (await itemsOf('cars'))[0].perKm === 20);

// --- Add a package with an offer: its page, the list, the offers link, the sitemap
await owner.goto(at('packages/new'));
await save();
await owner.waitForSelector('#c-name-e');
check('an empty package says what is needed', (await owner.locator('form.panel .err').count()) >= 6);
await owner.fill('#c-name', 'Spiti Tour <b>');
await owner.fill('#c-stay', '6 days, 5 nights');
await owner.selectOption('#c-area', 'himachal');
await owner.selectOption('#c-to', 'manali');
await owner.check('.pics input[value="snow"]', { force: true });
await owner.fill('#c-alt', 'Snow on the hills');
await owner.fill('#c-line', 'High villages and clear skies.');
await owner.fill('#c-price', '₹20,000');
await owner.fill('#c-offerPrice', '25000');
await owner.fill('#c-offerUntil', day(10));
await owner.fill('#c-incl', 'Car and driver\n\n  Hotel  ');
await save();
check('an offer above the price is refused', (await owner.waitForSelector('#c-offerPrice-e').then((e) => e.textContent())).includes('lower'));
await owner.fill('#c-offerPrice', '18000');
await save();
await savedList('packages');
const spiti = (await itemsOf('packages')).at(-1);
check('the package is saved clean', spiti.id === 'spiti-tour-b' && spiti.price === 20000 && spiti.incl.join('|') === 'Car and driver|Hotel', spiti);
const made = await fetch(`${APP}/packages/spiti-tour-b`);
const html = await made.text();
check('it has its own page, as text', made.status === 200 && html.includes('Spiti Tour &lt;b&gt;') && html.includes('₹18,000') && html.includes('Included'));
check('it is in the list, the offers and the sitemap', (await page('/packages')).includes('spiti-tour-b') && (await page('/offers')).includes('spiti-tour-b') && (await page('/sitemap.xml')).includes('/packages/spiti-tour-b'));
check('the menu links to offers now', (await page('/')).includes('href="/offers"'));

// --- Order, hide, show, delete
const row = (name) => owner.locator('.row', { has: owner.locator(`h2 a:text-is("${name}")`) });
const until = async (test) => { for (let i = 0; i < 60; i++) { if (await test()) return true; await new Promise((r) => setTimeout(r, 100)); } return false; };
await row('Spiti Tour <b>').locator('[value=up]').click();
check('move up', await until(async () => (await itemsOf('packages')).at(-2).id === 'spiti-tour-b'));
await until(async () => (await row('Spiti Tour <b>').locator('[value=hide]').isEnabled()));
await row('Spiti Tour <b>').locator('[value=hide]').click();
await row('Spiti Tour <b>').locator('text=Hidden').waitFor();
check('hidden: gone for visitors', (await fetch(`${APP}/packages/spiti-tour-b`)).status === 404 && !(await page('/packages')).includes('Spiti') && !(await page('/')).includes('Spiti'));
await row('Chardham Yatra').locator('[value=hide]').click();
check('what the website needs cannot be hidden', (await row('Chardham Yatra').locator('.err').textContent()).includes('has to stay') && !(await itemsOf('packages')).find((p) => p.id === 'chardham-yatra').hidden);
if (SHOTS) await owner.screenshot({ path: `${SHOTS}/list-1440.png` });
await row('Spiti Tour <b>').locator('[value=show]').click();
check('shown again', await until(async () => (await fetch(`${APP}/packages/spiti-tour-b`)).status === 200));
await owner.goto(at('packages/spiti-tour-b'));
await owner.click('.delete summary');
await owner.click('text=Yes, delete it');
await owner.waitForURL(`${at('packages')}?deleted=1`);
check('deleted', !(await itemsOf('packages')).some((p) => p.id === 'spiti-tour-b') && (await fetch(`${APP}/packages/spiti-tour-b`)).status === 404);
await owner.goto(at('cities/kasol'));
await owner.click('.delete summary');
await owner.click('text=Yes, delete it');
check('a city in use cannot be deleted', (await owner.waitForSelector('.delete .err').then((e) => e.textContent())).includes('Kasol Tour needs this city'));

// --- Page text and photos
const edit = async (id, values) => { await owner.goto(at(`pages/${id}`)); for (const [key, value] of Object.entries(values)) await owner.fill(`#c-${key}`, value); };
await edit('about', { title: '', work: 'No colon here' });
await save();
check('a page needs its title and proper lines', (await owner.waitForSelector('#c-title-e').then((e) => e.textContent())) === 'This is needed.' && (await owner.textContent('#c-work-e')).includes('colon'));
await edit('about', { title: 'Hill drivers <b>since</b> Baltana', text: '', work: 'Night pickup: We come at any hour\nFerry: Trips' });
await save();
await savedList('pages');
await visitor.goto(`${APP}/about`);
check('the new words are on the page, as plain text', (await visitor.textContent('h1')) === 'Hill drivers <b>since</b> Baltana' && (await visitor.locator('.facts li').allTextContents()).join() === 'Night pickupWe come at any hour,FerryTrips');
await owner.goto(at('pages/home'));
await owner.locator('fieldset:has([data-upload=tile1Pic]) summary').click();
await owner.check('input[name=tile1Pic][value=ganga]');
await owner.fill('#c-tile1', 'Cabs out of town');
await owner.fill('#c-planTitle', 'Let us plan it');
await save();
await savedList('pages');
await visitor.goto(APP);
check('a tile gets its new photo and name', (await visitor.getAttribute('.svc a >> nth=0 >> img', 'src')).includes('ganga') && (await visitor.textContent('.svc a >> nth=0')) === 'Cabs out of town' && (await visitor.textContent('.plan-ad h2')) === 'Let us plan it');
await edit('shared', { callTitle: 'Ring us', footer: 'Made in Baltana' });
await save();
await savedList('pages');
check('a shared text changes on every page', (await Promise.all(['/', '/about', '/fleet', '/offers'].map(page))).every((html) => html.includes('Ring us') && html.includes('Made in Baltana')));
await edit('plan', { title1: 'Where shall we go?' });
await save();
await savedList('pages');
await visitor.goto(`${APP}/plan`);
check('the planner asks in the new words', (await visitor.textContent('h1')) === 'Where shall we go?');
check('the other texts stay', (await itemsOf('pages')).length === sets.pages.forms.length && (await page('/help')).includes('Still have a question?'));

// --- Settings, reviews
await owner.goto(at('settings'));
await owner.fill('#c-heroTitle', 'Drive to *Spiti* </script> with us');
await owner.fill('#c-address', '65 Phase 1 </script><i>, Baltana');
await owner.fill('#c-phone1', '+91 98765 43210');
await owner.fill('#c-instagram', 'javascript:alert(1)');
check('the email starts filled in', (await owner.inputValue('#c-email')) === 'dhruvfinetrip@gmail.com');
await owner.fill('#c-email', 'office@example.in');
await save();
check('an unsafe link is refused', (await owner.waitForSelector('#c-instagram-e').then((e) => e.textContent())).includes('https'));
await owner.fill('#c-instagram', '');
await save();
await owner.waitForSelector('text=Saved. The website shows it now.');
await visitor.goto(APP);
check('new title and phone on the website', (await visitor.textContent('h1')) === 'Drive to Spiti </script> with us' && (await visitor.textContent('h1 em')) === 'Spiti' && (await visitor.getAttribute('.top-tel', 'href')) === 'tel:+919876543210');
check('business data stays valid', JSON.parse(await visitor.textContent('script[type="application/ld+json"]').catch(() => 'null').then((t) => { try { JSON.parse(t); return t; } catch { return 'null'; } }))?.telephone[0] === '+919876543210');
check('new email on the website', (await visitor.getAttribute('footer a[href^="mailto"]', 'href')) === 'mailto:office@example.in' && (await page('/contact')).includes('mailto:office@example.in'));
check('no Instagram link without an address', !(await visitor.locator('a:has-text("Instagram")').count()));
check('no reviews section while there are none', !(await page('/')).includes('What travellers say'));
await owner.goto(at('reviews/new'));
await owner.fill('#c-name', 'Test traveller');
await owner.fill('#c-text', 'The driver was on time.');
await save();
await savedList('reviews');
check('a review shows on the home page', (await page('/')).includes('What travellers say') && (await page('/')).includes('The driver was on time.'));

// --- Photos: upload, use, delete
const photo = (pic, width = 640) => fetch(`${APP}/photos/${pic}-${width}.jpg`);
const uploads = async () => (await itemsOf('uploads')) ?? [];
const big = { name: 'IMG_1.png', mimeType: 'image/png', buffer: await sharp({ create: { width: 4000, height: 3000, channels: 3, background: '#357', noise: { type: 'gaussian', mean: 120, sigma: 60 } } }).png().toBuffer() };
await owner.goto(at('photos/new'));
await owner.setInputFiles('[data-upload=pic]', { name: 'x.png', mimeType: 'image/png', buffer: Buffer.from('not a photo') });
check('a file that is not a photo is refused', (await owner.waitForSelector('#c-pic-e').then((e) => e.textContent())).includes('JPG'));
await owner.setInputFiles('[data-upload=pic]', big);
await owner.waitForSelector('.pic-now img[src^="/photos/up-"]');
const upload = call;
const removeNow = async () => { await owner.click('.pic-tools >> text=Delete this photo'); await owner.click('.ask >> text=Yes, delete it'); };
const [{ pic: first }] = await uploads();
const kept = await Promise.all([640, 1400].map(async (width) => (await (await photo(first, width)).arrayBuffer()).byteLength));
check('a 12 megapixel photo arrives small, in two sizes', big.buffer.length > 5_000_000 && kept[0] > 5000 && kept[0] < kept[1] && kept[0] + kept[1] < 1_000_000, { sent: big.buffer.length, kept });
const seen = await fetch(`${APP}/photos/${first}-1400.jpg`);
const seenIs = await sharp(Buffer.from(await seen.arrayBuffer())).metadata();
check('anyone can see the photo, and it is remembered', seen.status === 200 && seen.headers.get('content-type') === 'image/jpeg' && /max-age=31536000/.test(seen.headers.get('cache-control')) && seenIs.width === 1400 && seenIs.height === 1050, { cache: seen.headers.get('cache-control'), w: seenIs.width });
for (const path of [`${first}-9000.jpg`, 'secret.txt', '..%2Fother', first.replace(/.$/, (c) => (c === '0' ? '1' : '0')) + '-640.jpg']) check(`no such photo: ${path.slice(-12)}`, (await fetch(`${APP}/photos/${path}`)).status === 404);
check('other files in the bucket stay private', (await photo('backup')).status === 404);
check('the photo really shows in the admin', await until(() => owner.evaluate(() => document.querySelector('.pic-now img').naturalWidth > 0)));
if (SHOTS) await owner.screenshot({ path: `${SHOTS}/upload-1440.png`, fullPage: true });
await owner.fill('#c-alt', 'A family beside our car');
await save();
await savedList('photos');
check('visitors see the uploaded photo', (await page('/')).includes(`/photos/${first}-1400.jpg 1400w`));
const photoItem = (await itemsOf('photos')).at(-1);
await owner.goto(at(`photos/${photoItem.id}`));
await removeNow();
check('a photo in use cannot be deleted', (await owner.waitForSelector('#c-pic-e').then((e) => e.textContent())).includes('The website uses this photo') && (await photo(first)).status === 200);
const boundary = upload.headers()['content-type'].split('boundary=')[1];
const jpeg = await sharp({ create: { width: 20, height: 20, channels: 3, background: '#357' } }).jpeg().toBuffer();
const part = (name, body, extra = '') => Buffer.concat([Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${name}"${extra}\r\n\r\n`), Buffer.from(body), Buffer.from('\r\n')]);
const photoPart = (name, body) => part(name, body, '; filename="blob"\r\nContent-Type: image/jpeg');
const replay = async (cookie, large) => {
  const headers = Object.fromEntries(Object.entries(upload.headers()).filter(([k]) => !['cookie', 'content-length', 'host'].includes(k) && !k.startsWith(':')));
  return fetch(upload.url(), { method: 'POST', redirect: 'manual', headers: { ...headers, ...(cookie && { cookie }) }, body: Buffer.concat([photoPart('_1_small', jpeg), photoPart('_1_large', large), part('0', '["$K1"]'), Buffer.from(`--${boundary}--\r\n`)]) });
};
await replay('', jpeg);
check('an outsider cannot upload', (await uploads()).length === 1);
await replay(`dft_admin=${session.value}`, jpeg);
check('with the cookie the same upload works, so the test is real', (await uploads()).length === 2);
await replay(`dft_admin=${session.value}`, '<svg onload=alert(1)>'.repeat(20));
check('the server looks at the file itself, not its name', (await uploads()).length === 2);
const [{ pic: second }] = await uploads();
check('the second photo is there', (await photo(second)).status === 200);
await owner.goto(at('photos/new'));
await owner.check(`.pics input[value="${second}"]`, { force: true });
await owner.click('.pic-tools >> text=Delete this photo');
await owner.click('.ask >> text=Cancel');
await owner.waitForTimeout(300);
check('Cancel deletes nothing', (await photo(second)).status === 200 && (await uploads()).length === 2);
await removeNow();
check('an unused photo is deleted in both places', await until(async () => (await photo(second)).status === 404 && (await photo(second, 1400)).status === 404 && (await uploads()).length === 1) && (await photo(first)).status === 200);
await saved.updateOne({ _id: 'uploads' }, { $push: { items: { pic: second } } });
await outsider('');
check('an outsider cannot delete a photo', (await uploads()).length === 2);
await outsider(`dft_admin=${session.value}`);
check('with the cookie the same delete works, so the test is real', (await uploads()).length === 1);

// --- The old photo after a change, and the photo of a deleted item
const small = { name: 'a.png', mimeType: 'image/png', buffer: await sharp({ create: { width: 800, height: 600, channels: 3, background: '#a53' } }).png().toBuffer() };
const gone = (pic) => until(async () => (await photo(pic)).status === 404 && (await photo(pic, 1400)).status === 404 && !(await uploads()).some((u) => u.pic === pic));
const there = async (pic) => (await photo(pic)).status === 200 && (await photo(pic, 1400)).status === 200 && (await uploads()).some((u) => u.pic === pic);
const put = async (path, field = 'pic') => {
  await owner.goto(at(path));
  const old = await owner.locator(`fieldset:has([data-upload=${field}]) .pic-now img`).getAttribute('src').catch(() => '');
  await owner.setInputFiles(`[data-upload=${field}]`, small);
  await owner.waitForFunction(([name, src]) => { const now = document.querySelector(`fieldset:has([data-upload=${name}]) .pic-now img`)?.getAttribute('src'); return now?.startsWith('/photos/') && now !== src; }, [field, old]);
  return (await uploads())[0].pic;
};
const third = await put(`photos/${photoItem.id}`);
await save();
check('a changed photo asks about the old one', (await owner.textContent('.ask h2')) === 'Delete the old photo?' && (await owner.getAttribute('.ask img', 'src')).includes(first));
if (SHOTS) await owner.screenshot({ path: `${SHOTS}/ask-1440.png` });
await owner.click('.ask >> text=Cancel');
await owner.waitForTimeout(300);
check('Cancel saves nothing', (await itemsOf('photos')).at(-1).pic === first && (await there(first)));
await save();
await owner.click('.ask >> text=Save, keep it');
await savedList('photos');
check('keep: the old photo stays in the library', (await itemsOf('photos')).at(-1).pic === third && (await there(first)) && (await there(third)));
const fourth = await put(`photos/${photoItem.id}`);
await save();
await owner.click('.ask >> text=Save and delete it');
await savedList('photos');
check('delete: the old photo is gone from Cloudflare and the library', (await gone(third)) && (await there(fourth)) && (await there(first)));
await owner.goto(at('places/manali'));
await owner.click('.pic-all summary');
await owner.check(`.pics input[value="${fourth}"]`, { force: true });
await save();
await savedList('places');
await owner.goto(at(`photos/${photoItem.id}`));
await owner.click('.pic-all summary');
await owner.check('.pics input[value=ganga]', { force: true });
await save();
await savedList('photos');
check('no question while another page uses the photo', await there(fourth));
await put('settings', 'heroPic');
await save();
await owner.waitForSelector('text=Saved. The website shows it now.');
const hero = (await itemsOf('settings')).heroPic;
await owner.waitForTimeout(500);
await owner.setInputFiles('[data-upload=heroPic]', small);
await owner.waitForFunction((pic) => { const now = document.querySelector('.pic-now img').getAttribute('src'); return now.startsWith('/photos/') && !now.includes(pic); }, hero);
await save();
await owner.click('.ask >> text=Save and delete it');
check('the home photo works the same way', (await gone(hero)) && (await there((await itemsOf('settings')).heroPic)));
const fifth = await put('photos/new');
await owner.fill('#c-alt', 'Two people at a lake');
await save();
await savedList('photos');
const last = (await itemsOf('photos')).at(-1);
await owner.goto(at(`photos/${last.id}`));
await owner.click('.delete summary');
if (SHOTS) await owner.screenshot({ path: `${SHOTS}/delete-1440.png`, fullPage: true });
await owner.click('text=Delete it and the photo file');
await owner.waitForURL(`${at('photos')}?deleted=1`);
check('a deleted item takes its photo along when asked', last.pic === fifth && (await gone(fifth)) && !(await itemsOf('photos')).some((x) => x.id === last.id));
const sixth = await put('photos/new');
await owner.fill('#c-alt', 'A car at a lake');
await save();
await savedList('photos');
await owner.goto(at(`photos/${(await itemsOf('photos')).at(-1).id}`));
await owner.click('.delete summary');
await owner.click('text=Delete it, keep the photo file');
await owner.waitForURL(`${at('photos')}?deleted=1`);
check('or leaves it in the library', await there(sixth));

// --- Looks: no sideways scroll, tap sizes, the drawer
const phone = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
await phone.context().addCookies([session]);
for (const width of [360, 390, 768, 1000, 1440]) {
  await phone.setViewportSize({ width, height: 844 });
  await phone.emulateMedia({ reducedMotion: 'reduce' });
  for (const path of ['packages', 'packages/kasol-3-days', 'picks/pick-1', 'pairs', 'settings', 'cities', 'pages', 'pages/home', 'pages/chardham']) {
    await phone.goto(at(path));
    const x = await phone.evaluate(() => ({
      over: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      h1: document.querySelectorAll('h1').length,
      small: innerWidth >= 1000 ? [] : [...document.querySelectorAll('a, button, summary, select, textarea, input:not([type=hidden], .opt input)')].filter((e) => e.checkVisibility() && !e.closest('.skip')).map((e) => [e, e.getBoundingClientRect()]).filter(([, q]) => q.height < 43.5 || q.width < 43.5).map(([e, q]) => `${e.outerHTML.slice(0, 60)} ${Math.round(q.width)}x${Math.round(q.height)}`),
      dash: /[–—→]/.test(document.body.innerText),
    }));
    check(`${path} at ${width}: fits, easy to tap`, x.over <= 0 && x.h1 === 1 && !x.small.length && !x.dash, x);
    if (SHOTS && (width === 390 || width === 1440)) await phone.screenshot({ path: `${SHOTS}/${path.replace('/', '_')}-${width}.png`, fullPage: true });
  }
}
await phone.setViewportSize({ width: 390, height: 844 });
await phone.click('[aria-label="Open menu"]');
if (SHOTS) await phone.screenshot({ path: `${SHOTS}/drawer-390.png` });
await phone.click('.drawer a:has-text("Reviews")');
await phone.waitForURL(at('reviews'));
check('the drawer closes after a tap', !(await phone.locator('.drawer[open]').count()));
if (SHOTS) { await visitor.setViewportSize({ width: 1440, height: 900 }); await visitor.goto(APP); await visitor.locator('.quote').scrollIntoViewIfNeeded(); await visitor.screenshot({ path: `${SHOTS}/review-1440.png` }); }

await client.close();
await finish();
