// From a visitor's request to the owner's admin. The owner sees and changes it; an outsider gets nothing.
import { MongoClient } from 'mongodb';
import { DB, uri } from '../mongo.mjs';
import { makeSession, hashPassword } from '../../lib/auth.js';
import { APP, HASH, PASSWORD, check, day, errors, finish, mails, messageOf, newPage } from './setup.mjs';

const client = await new MongoClient(uri).connect();
const saved = client.db(DB).collection('requests');
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const main = (p) => p.textContent('main');
const until = async (test, tries = 50) => { for (let i = 0; i < tries; i++) { if (await test()) return true; await new Promise((r) => setTimeout(r, 100)); } return false; };

// --- The save route, called directly
const cab = { ref: 'DFT-AAAAAA', kind: 'cab', car: 'dzire', trip: { from: 'zirakpur', to: 'delhi', trip: 'one-way', date: day(3) }, details: { name: 'Direct <i>D</i>', phone: '9000000001', pickup: 'Baltana' } };
const post = (body, headers = {}) => fetch(`${APP}/api/requests`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: APP, 'cf-connecting-ip': '10.0.0.1', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
check('a good request is saved', (await post(cab)).status === 201);
check('the owner gets it by email', await until(() => mails.length === 1) && mails[0].to === 'dhruvfinetrip@gmail.com' && mails[0].from.endsWith('@dhruvfinetrip.com>') && mails[0].key === 'DFT-AAAAAA' && mails[0].auth === 'Bearer test-key' && mails[0].html.includes('Direct &#60;i&#62;D') && !mails[0].html.includes('<i>'), mails);
check('sent twice it stays one', (await post(cab)).status === 201 && (await saved.countDocuments()) === 1);
check('another person cannot take its number', (await post({ ...cab, details: { ...cab.details, phone: '9000000002' } })).status === 409);
check('wrong details give the field', (await (await post({ ...cab, ref: 'DFT-BBBBBB', details: {} })).json()).errors.phone?.includes('10 digit'));
check('a refused request sends no email', mails.every((m) => m.key === 'DFT-AAAAAA'));
mails.broken = true;
check('a broken email service does not lose a booking', (await post(cab)).status === 201);
mails.broken = false;
check('another website is refused', (await post(cab, { Origin: 'https://example.com' })).status === 403);
check('only JSON', (await post(cab, { 'Content-Type': 'text/plain' })).status === 415 && (await post('{')).status === 400);
check('too long is refused', (await post({ ...cab, extra: 'x'.repeat(11_000) })).status === 413);
check('nothing extra was saved', (await saved.countDocuments()) === 1);
let last;
for (let i = 0; i < 11; i++) last = (await post(cab, { 'cf-connecting-ip': '10.0.0.9' })).status;
check('the 11th request in 10 minutes waits', last === 429, last);

// --- Outsider: no cookie, a made up cookie, an old cookie, a cookie signed with another password
const past = Date.now() - 13 * 3_600_000;
for (const [who, token] of [['no cookie', ''], ['made up cookie', '9999999999999.abc'], ['ended session', makeSession(HASH, past)], ['another password', makeSession(hashPassword('something else'))]]) {
  const headers = token ? { Cookie: `dft_admin=${token}` } : {};
  for (const path of ['/admin', '/admin/bookings/DFT-AAAAAA', '/admin/bookings/new']) {
    const res = await fetch(APP + path, { headers, redirect: 'manual' });
    const body = await res.text();
    check(`${who}: ${path} goes to the login`, res.status === 307 && res.headers.get('location').endsWith('/admin/login') && !/Direct|9000000001/.test(body), res.status);
  }
  check(`${who}: the alerts route is closed`, (await fetch(`${APP}/api/admin/unseen`, { headers })).status === 401);
}

// --- Login
const owner = await newPage(phone);
await owner.goto(`${APP}/admin`);
check('the owner is asked to log in', owner.url().endsWith('/admin/login'));
check('no website header or tab bar in the admin', !(await owner.locator('.tabbar, .foot, .nav').count()));
check('the admin is not for Google', (await owner.getAttribute('meta[name=robots]', 'content')).includes('noindex'));
await owner.fill('#password', 'wrong password');
await owner.click('[type=submit]');
check('wrong password', await owner.waitForSelector('#password-e').then((e) => e.textContent()).then((t) => t.includes('did not work')));
await owner.fill('#password', PASSWORD);
await owner.click('[type=submit]');
await owner.waitForURL(`${APP}/admin`);
const cookie = (await owner.context().cookies()).find((c) => c.name === 'dft_admin');
check('session cookie is locked down', cookie.httpOnly && cookie.secure && cookie.sameSite === 'Strict' && cookie.expires - Date.now() / 1000 < 12.1 * 3600);
check('the request is on the list, as text', (await main(owner)).includes('Direct <i>D</i>') && (await owner.locator('.row.unread').count()) === 1);
check('new requests are counted', (await owner.textContent('.alert')).includes('1 not opened yet') && (await owner.title()).startsWith('(1)'), await owner.title());

// Every action is closed too: the same call the owner's browser makes, without the cookie.
await owner.goto(`${APP}/admin/bookings/DFT-AAAAAA`);
await owner.waitForSelector('#m-status');
check('opening it marks it as read', await until(async () => (await saved.findOne({ ref: 'DFT-AAAAAA' })).seen));
let call;
owner.on('request', (r) => { if (r.method() === 'POST' && r.headers()['next-action']) call = r; });
await owner.selectOption('#m-status', 'confirmed');
await owner.fill('#m-fare', '₹4,000');
await owner.fill('#m-driver', 'Raju, PB 65 1234');
await owner.fill('#m-memo', 'Paid 500');
await owner.click('button:has-text("Save")');
await owner.waitForSelector('text=Saved.');
const after = await saved.findOne({ ref: 'DFT-AAAAAA' });
check('changes are saved', after.status === 'confirmed' && after.finalFare === 4000 && after.driver === 'Raju, PB 65 1234' && after.memo === 'Paid 500', after);
check('the form shows them', (await owner.inputValue('#m-status')) === 'confirmed' && (await owner.inputValue('#m-memo')) === 'Paid 500');
const { cookie: _, ...open } = await call.allHeaders();
await saved.updateOne({ ref: 'DFT-AAAAAA' }, { $set: { status: 'new' } });
await fetch(call.url(), { method: 'POST', headers: Object.fromEntries(Object.entries(open).filter(([k]) => !k.startsWith(':') && k !== 'content-length')), body: call.postDataBuffer(), redirect: 'manual' });
check('the same change without the cookie does nothing', (await saved.findOne({ ref: 'DFT-AAAAAA' })).status === 'new');
await owner.reload();
await owner.selectOption('#m-status', 'confirmed');
await owner.fill('#m-fare', 'four');
await owner.click('button:has-text("Save")');
check('a fare that is no number', (await (await owner.waitForSelector('#m-fare-e')).textContent()).includes('number') && (await owner.inputValue('#m-fare')) === 'four' && (await owner.inputValue('#m-status')) === 'confirmed', [await owner.inputValue('#m-fare'), await owner.inputValue('#m-status')]);
await owner.fill('#m-fare', '4000');
await owner.click('button:has-text("Save")');
await owner.waitForSelector('text=Saved.');
const reply = await owner.getAttribute('.title .acts a >> nth=1', 'href');
check('message to the customer, not to us', reply.startsWith('https://wa.me/919000000001?') && messageOf(reply).includes('Your trip is confirmed') && messageOf(reply).includes('₹4,000') && !messageOf(reply).includes('Paid 500'), messageOf(reply));
check('call the customer', (await owner.getAttribute('.title .acts a >> nth=0', 'href')) === 'tel:+919000000001');
await owner.click('text=All bookings');
await owner.waitForSelector('.list');
check('the list is up to date', (await owner.textContent('.row')).includes('Confirmed') && !(await owner.locator('.unread, .alert').count()) && !(await owner.title()).startsWith('('), await owner.title());

// --- A visitor plans a trip while the owner has the admin open
const visitor = await newPage(phone);
await visitor.goto(`${APP}/contact`);
await visitor.fill('#a-name', 'Meera');
await visitor.fill('#a-phone', '098765 11111');
await visitor.fill('#a-text', 'Do you go to Spiti?');
await visitor.click('form [type=submit]');
await visitor.waitForSelector('text=We have your request');
const ref = await visitor.textContent('.big-ref');
const question = await saved.findOne({ ref });
check('a question is saved as a lead', question.type === 'lead' && question.phone === '9876511111' && question.name === 'Meera', question);
await visitor.reload();
await visitor.waitForSelector('text=We have your request');
check('a reload does not save it again', (await saved.countDocuments({ ref })) === 1);
await owner.waitForSelector('.alert:has-text("You have a new lead")', { timeout: 35_000 });
check('the open admin tells about it by itself', await until(async () => (await owner.textContent('.alert')).includes('Meera') && (await owner.title()).startsWith('(1)') && (await owner.locator('.row').count()) === 2));
await owner.click('.alert a');
await owner.waitForURL(`**/bookings/${ref}`);
check('Open leads to it', (await owner.textContent('main')).includes('Do you go to Spiti?'));

// A cab booking and a plan through the pages
await visitor.goto(`${APP}/cabs/book?from=zirakpur&to=shimla&trip=one-way&date=${day(4)}&car=ertiga`);
await visitor.waitForSelector('#details');
for (const [id, value] of Object.entries({ name: 'Karan', phone: '9876522222', pickup: 'Sector 17' })) await visitor.fill(`#k-${id}`, value);
await visitor.click('.cta .btn-y');
await visitor.waitForSelector('.review');
const [popup] = await Promise.all([visitor.context().waitForEvent('page'), visitor.click('.cta .btn-y')]);
await popup.close();
await visitor.waitForSelector('text=We have your booking');
const ride = await saved.findOne({ name: 'Karan' });
check('a cab booking is saved with the fare from the server', ride.type === 'booking' && ride.total > 0 && ride.about === 'Zirakpur to Shimla, Maruti Ertiga', ride);

await owner.goto(`${APP}/admin/bookings/${ride.ref}`);
const received = messageOf(await owner.getAttribute('.title a:has-text("Message")', 'href'));
check('the message to the customer has the whole booking in lines', ['*We have your booking*', `Booking no. ${ride.ref}`, 'Hello Karan,', 'Route: Zirakpur to Shimla', 'Car: Maruti Ertiga', 'Pickup: Sector 17'].every((line) => received.split('\n').includes(line)), received);

// --- The database is not there: the visitor is told to use WhatsApp, and a reload saves it later
await visitor.route('**/api/requests', (r) => r.fulfill({ status: 503, body: '{}' }));
await visitor.goto(`${APP}/cabs/daily`);
for (const [id, value] of Object.entries({ pickup: 'Baltana', drop: 'IT Park', phone: '9876533333' })) await visitor.fill(`#b-${id}`, value);
await visitor.click('.booker [type=submit]');
await visitor.waitForSelector('.big-ref');
await visitor.waitForTimeout(500);
check('not saved is never called saved', (await main(visitor)).includes('Press send in WhatsApp') && !(await main(visitor)).includes('We have your'));
await visitor.unroute('**/api/requests');
await visitor.reload();
await visitor.waitForSelector('text=We have your request');
check('the next look saves it', (await saved.countDocuments({ phone: '9876533333' })) === 1);
errors.splice(0, errors.length, ...errors.filter((e) => !e.includes('status of 503')));

// --- Search, filters, add by hand, delete
await owner.goto(`${APP}/admin`);
check('all four are listed', (await owner.locator('.row').count()) === 4);
await owner.click('.chips a:has-text("Leads")');
await owner.waitForURL('**show=lead**');
check('leads only', await until(async () => (await owner.locator('.row').count()) === 2));
await owner.fill('[name=q]', 'meera');
await owner.keyboard.press('Enter');
await owner.waitForURL('**q=meera**');
check('search inside the filter', (await owner.locator('.row').count()) === 1);
await owner.goto(`${APP}/admin?q=%3Cscript%3E&show=x&page=-4`);
check('odd addresses are harmless', (await main(owner)).includes('Nothing matches'));
await owner.goto(`${APP}/admin/bookings/new`);
await owner.fill('#n-name', 'Phone Customer');
await owner.fill('#n-phone', '123');
await owner.click('main form [type=submit]');
await owner.waitForSelector('#n-phone-e');
check('missing fields, typed text stays', (await owner.locator('main .err').count()) === 2 && (await owner.inputValue('#n-name')) === 'Phone Customer');
await owner.fill('#n-phone', '9876544444');
await owner.fill('#n-about', 'Zirakpur to Kasauli');
await owner.fill('#n-total', '2,500');
await owner.click('main form [type=submit]');
await owner.waitForURL('**/bookings/DFT-*');
check('added by hand', (await main(owner)).includes('₹2,500') && (await saved.findOne({ phone: '9876544444' })).seen === true);
await owner.click('summary:has-text("Delete")');
await owner.click('text=Yes, delete it');
await owner.waitForURL(`${APP}/admin`);
check('deleted', (await saved.countDocuments({ phone: '9876544444' })) === 0 && (await saved.countDocuments()) === 4);
await owner.goto(`${APP}/admin/bookings/DFT-ZZZZZZ`);
check('a booking that does not exist', (await main(owner)).includes('This is not here'));

// --- Every size
for (const w of [320, 360, 390, 600, 768, 1024, 1440]) {
  await owner.setViewportSize({ width: w, height: 850 });
  for (const path of ['/admin', `/admin/bookings/${ride.ref}`, '/admin/bookings/new']) {
    await owner.goto(APP + path);
    await owner.evaluate(() => document.fonts.ready);
    const x = await owner.evaluate(() => ({
      over: document.documentElement.scrollWidth - innerWidth,
      h1: document.querySelectorAll('h1').length,
      small: innerWidth < 1000 ? [...document.querySelectorAll('a, button, summary, select, input, textarea')].filter((e) => e.checkVisibility() && !e.closest('.skip') && e.type !== 'hidden').map((e) => [e, e.getBoundingClientRect()]).filter(([, q]) => q.height < 43.5 || q.width < 43.5).map(([e, q]) => `${e.textContent.trim().slice(0, 20)} ${Math.round(q.width)}x${Math.round(q.height)}`) : [],
      cut: [...document.querySelectorAll('main *')].filter((e) => e.clientWidth && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible' && !e.matches('.chips, .mi, .sr, input')).map((e) => e.className || e.tagName),
      dash: /[–—→]/.test(document.body.innerText),
    }));
    check(`${w} ${path.replace(ride.ref, 'ref')}`, x.over <= 0 && x.h1 === 1 && !x.small.length && !x.cut.length && !x.dash, x);
    if (process.env.SHOTS_DIR && [390, 1440].includes(w)) await owner.screenshot({ path: `${process.env.SHOTS_DIR}/admin-${w}-${['list', 'one', 'new'][['/admin', `/admin/bookings/${ride.ref}`, '/admin/bookings/new'].indexOf(path)]}.png`, fullPage: true });
  }
}

// --- Log out, then too many wrong passwords
await owner.goto(`${APP}/admin`);
await owner.click('.side >> text=Log out');
await owner.waitForURL('**/admin/login');
await owner.goto(`${APP}/admin`);
check('logged out', owner.url().endsWith('/admin/login'));
if (process.env.SHOTS_DIR) await owner.screenshot({ path: `${process.env.SHOTS_DIR}/admin-login.png` });
const windowLeft = 900_000 - (Date.now() % 900_000); // tries are counted in quarters of an hour
if (windowLeft < 20_000) await owner.waitForTimeout(windowLeft);
for (let i = 0; i < 5; i++) {
  await owner.fill('#password', `wrong ${i}`);
  const answer = owner.waitForResponse((r) => r.request().method() === 'POST');
  await owner.click('[type=submit]');
  await answer;
  await owner.waitForSelector('button:has-text("Log in"):not([disabled])');
}
await owner.fill('#password', PASSWORD);
await owner.click('[type=submit]');
check('after 5 tries even the right password waits', await owner.waitForSelector('text=Too many tries').then(() => true, () => false));

// --- Speed: one connection is kept, and a tap is seen to work
const made = async () => (await client.db('admin').command({ serverStatus: 1 })).connections.totalCreated;
const desk = await newPage({ viewport: { width: 1440, height: 900 } });
await desk.context().addCookies([{ name: 'dft_admin', value: makeSession(HASH), url: APP }]);
await desk.goto(`${APP}/admin`);
const before = await made();
let answers = 0;
for (let i = 0; i < 12; i++) answers += (await desk.request.get(`${APP}/api/admin/unseen`)).ok();
const opened = (await made()) - before;
check('pages share the database connection', answers === 12 && opened < 6, [answers, opened]);
await desk.route(/_rsc/, async (route) => { await new Promise((r) => setTimeout(r, 600)); await route.continue(); });
await desk.click('.side a:has-text("Reviews")');
check('a tap in the menu shows at once', await desk.waitForSelector('.side .opening', { timeout: 400 }).then(() => true, () => false));
await desk.waitForURL('**/admin/content/reviews');
await client.close();
await finish();
