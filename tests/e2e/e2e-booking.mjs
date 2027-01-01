// The cab flow on a phone: search, cars, details, review, WhatsApp message, thank you. Plus daily rides.
import { APP, check, day, finish, messageOf, newPage } from './setup.mjs';

const page = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const h1 = () => page.textContent('h1');
const submit = '.booker [type=submit]';
const active = (test) => page.evaluate(test);

// --- Search box
await page.goto(APP);
await page.waitForFunction(() => document.querySelector('#b-date').value);
check('travel date starts at today', (await page.inputValue('#b-date')) === day(0));
await page.click(submit);
check('empty To shows an error', (await page.textContent('#e-to')).includes('Choose where'));
await page.waitForTimeout(100);
check('the error takes focus to To', await active(() => document.activeElement.dataset.pick === 'to'));
await page.click('[data-pick=to]');
check('picker opens without the From city', (await page.isVisible('.picker')) && !(await page.locator('.picker [data-city=zirakpur]').count()));
await page.fill('#find', '<b>zzz');
check('no match offers WhatsApp with the typed place', messageOf(await page.getAttribute('.picker .btn-y', 'href')).includes('a trip to <b>zzz'));
await page.fill('#find', 'man');
await page.click('[data-city=manali]');
check('city chosen and picker closed', (await page.textContent('[data-pick=to] b')) === 'Manali' && !(await page.isVisible('.picker')));
check('error gone after choosing', !(await page.locator('#e-to').count()));
await page.click('[data-pick=from]');
check('From picker opens with cities by state', (await page.isVisible('.picker')) && (await page.locator('.picker [data-city]').count()) === 16);
await page.keyboard.press('Escape');
check('Escape closes the picker', !(await page.isVisible('.picker')));
check('focus returns to From', await active(() => document.activeElement.dataset.pick === 'from'));
await page.click('.swap');
check('swap', (await page.textContent('[data-pick=from] b')) === 'Manali');
await page.click('.swap');
await page.check('input[value=round-trip]', { force: true });
await page.fill('#b-date', day(5));
await page.click(submit);
check('return date is required', await page.isVisible('#e-returnDate'));
await page.fill('#b-returnDate', day(7));
await page.click(submit);
await page.waitForURL('**/cabs/search?**');
await page.waitForSelector('.car');

// --- Cars
check('cars page', (await h1()) === 'Choose your car');
check('7 cars, 2 marked as demo cars', (await page.locator('.car').count()) === 7 && (await page.locator('.car h3 .tag').count()) === 2);
check('Innova: 750 km at 19 plus 3 driver days', (await page.textContent('.car:has-text("Crysta") .price')).includes('15,450'));
await page.click('.chips button:has-text("SUV")');
check('filter by type', (await page.locator('.car').count()) === 3);
await page.click('.chips button:has-text("All cars")');
await page.click('.trip-bar button');
check('edit keeps the search', (await page.inputValue('#b-returnDate')) === day(7));
await page.click('.trip-bar button');
await page.locator('.car a[aria-label*="Crysta"]').scrollIntoViewIfNeeded();
const y = await active(() => scrollY);
await page.click('.car a[aria-label*="Crysta"]');
await page.waitForSelector('#details');
await page.waitForTimeout(300);
check('details page starts at the top', (await active(() => scrollY)) === 0);
await page.goBack();
await page.waitForSelector('.car');
await page.waitForTimeout(400);
check('Back keeps the place on the page', Math.abs((await active(() => scrollY)) - y) < 60, [y, await active(() => scrollY)]);
await page.goForward();
await page.waitForSelector('#details');

// --- Details
const next = '.cta .btn-y';
await page.click(next);
check('3 required fields', (await page.locator('.err').count()) === 3);
await page.waitForTimeout(100);
check('focus goes to the first one', await active(() => document.activeElement.id === 'k-name'));
for (const [id, value] of Object.entries({ name: 'Asha <b>K</b>', phone: '12345', pickup: 'House 5, Baltana', people: '9' })) await page.fill(`#k-${id}`, value);
await page.click(next);
check('bad number and too many people', (await page.locator('.err').count()) === 2 && (await page.textContent('#k-people-e')).includes('seats 7'));
await page.fill('#k-phone', '+91 98765 43210');
await page.fill('#k-people', '6');
await page.click(next);
await page.waitForURL('**/cabs/review?**');
await page.waitForSelector('.review');

// --- Review and send
check('review page', (await h1()) === 'Check and book, Asha');
check('typed text stays text', (await page.locator('.review dd b').count()) === 0);
const message = messageOf(await page.getAttribute(next, 'href'));
const lines = ['*New cab booking*', 'Route: Zirakpur to Manali', 'Type: Round trip, 3 days', 'Car: Toyota Innova Crysta', 'Estimated fare: ₹15,450 (demo fare)', 'Mobile: 9876543210', 'Pickup: House 5, Baltana', 'People: 6'];
check('message is complete', lines.every((l) => message.includes(l)), message);
const ref = (await page.textContent('.ref b')).trim();
check('message carries the booking number', /^DFT-[A-Z0-9]{6}$/.test(ref) && message.includes(ref));
check('button goes to the owner', (await page.getAttribute(next, 'href')).startsWith('https://wa.me/917310224488?'));
await page.reload();
await page.waitForSelector('.review');
check('a reload keeps the details and the number', (await page.textContent('.ref b')).trim() === ref);
await page.click('.review a:has-text("Change") >> nth=2');
await page.waitForSelector('#details');
await page.waitForFunction(() => document.querySelector('#k-pickup').value);
check('Change brings the details back', (await page.inputValue('#k-pickup')) === 'House 5, Baltana');
await page.fill('#k-note', 'Two bags');
await page.click(next);
await page.waitForSelector('.review');
const changed = (await page.textContent('.ref b')).trim();
check('changed details get a new number', changed !== ref && messageOf(await page.getAttribute(next, 'href')).includes('Note: Two bags'));
const [popup] = await Promise.all([page.context().waitForEvent('page'), page.click(next)]);
await popup.close();
await page.waitForURL('**/sent');
await page.waitForSelector('.big-ref');
check('thank you page', (await h1()) === 'Thank you, Asha' && (await page.textContent('.big-ref')) === changed);
check('it says so once the booking is saved', await page.waitForSelector('text=We have your booking').then(() => true, () => false));
check('Open WhatsApp again has the same message', messageOf(await page.getAttribute('.ticket .btn-y', 'href')).includes(changed));

// --- Another trip gets another number
const other = `from=zirakpur&to=delhi&trip=one-way&date=${day(2)}`;
// The old details also fit this 6 seater, so only the changed trip can send the visitor back.
await page.goto(`${APP}/cabs/review?${other}&car=ertiga`);
await page.waitForURL('**/cabs/book?**');
await page.waitForFunction(() => document.querySelector('#k-name')?.value);
await page.fill('#k-people', '2');
await page.click(next);
await page.waitForSelector('.review');
check('new trip, new number', (await page.textContent('.ref b')).trim() !== ref);

// --- Addresses typed by hand
const fresh = await newPage({ viewport: { width: 390, height: 844 } });
await fresh.goto(`${APP}/cabs/review?${other}&car=dzire`);
await fresh.waitForURL('**/cabs/book?**');
check('review without details asks for them', await fresh.waitForSelector('#details').then(() => true));
await fresh.goto(`${APP}/cabs/book?${other}&car=rocket`);
await fresh.waitForURL('**/cabs/search?**');
await fresh.waitForSelector('.car');
check('unknown car goes back to the cars', fresh.url().includes('/cabs/search?') && (await fresh.locator('.car').count()) === 7);
await fresh.goto(`${APP}/cabs/search?from=zirakpur&to=shimla&trip=one-way&date=2020-01-01`);
check('past date asks again', await fresh.isVisible('#e-date'));
await fresh.goto(`${APP}/cabs/search?from=%3Cscript%3E&to=goa`);
check('unknown cities ask again', (await fresh.isVisible('#e-from')) && (await fresh.isVisible('#e-to')));
await fresh.goto(`${APP}/cabs/search?from=amritsar&to=haridwar&trip=one-way&date=${day(2)}`);
check('a route without a distance is asked on WhatsApp', messageOf(await fresh.getAttribute('.empty .btn-y', 'href')).startsWith('*Please share the fare*\n\n*Trip*\nRoute: Amritsar to Haridwar\nType: One way\nLeaving: '));
await fresh.goto(`${APP}/cabs/search?from=zirakpur&to=delhi&trip=one-way`);
check('a link without a date means today', (await fresh.locator('.car').count()) === 7);
await fresh.goto(`${APP}/sent`);
await fresh.waitForURL(`${APP}/`);
check('thank you without a booking goes home', true);

// --- A new search opens at the top, Back keeps the place
const scrolled = () => fresh.evaluate(() => Math.round(scrollY));
const fromFooter = async (city) => {
  const link = fresh.locator(`footer a[href*="to=${city.toLowerCase()}"]`);
  await link.hover(); // scrolls to it
  const y = await scrolled();
  await link.click();
  await fresh.waitForSelector(`.trip-bar b:has-text("${city}")`);
  return y;
};
await fresh.goto(`${APP}/cabs/search?${other}`);
await fresh.waitForSelector('.car');
await fromFooter('Shimla');
const left = await fromFooter('Manali');
check('a new search opens at the top', left > 500 && (await scrolled()) < 60, [left, await scrolled()]);
await fresh.goBack();
await fresh.waitForSelector('.trip-bar b:has-text("Shimla")');
await fresh.waitForTimeout(500);
check('Back keeps the place', Math.abs((await scrolled()) - left) < 60, [left, await scrolled()]);

// --- Daily rides
await fresh.goto(`${APP}/cabs/daily`);
await fresh.click(submit);
check('daily rides: 3 required fields', (await fresh.locator('.err').count()) === 3);
await fresh.fill('#b-pickup', 'Baltana');
await fresh.fill('#b-drop', 'IT Park');
await fresh.fill('#b-phone', '9876543210');
await fresh.click(submit);
await fresh.waitForURL('**/sent');
await fresh.waitForSelector('.big-ref');
const daily = messageOf(await fresh.getAttribute('.ticket .btn-y', 'href'));
check('daily rides message', daily.includes('*Daily pick and drop*') && daily.includes('Pickup: Baltana\nDrop: IT Park') && daily.includes('Mobile: 9876543210'), daily);

await finish();
