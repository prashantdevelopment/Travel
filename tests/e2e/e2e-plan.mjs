// The trip planner, packages, questions and the small interactive parts, on a phone and with a keyboard.
import { APP, check, day, finish, messageOf, newPage } from './setup.mjs';

const page = await newPage({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
const h1 = () => page.textContent('h1');
const next = '.cta .btn-y';
const step = async (n) => { await page.click(next); await page.waitForURL(`**/plan?step=${n}`); await page.waitForFunction((n) => (n < 5 ? document.querySelector('.steps span')?.textContent === `Step ${n} of 4` : document.querySelector('.review')), n); };
// Taps a link that opens WhatsApp in a new tab and closes that tab again.
const tapOut = async (selector) => { const [tab] = await Promise.all([page.context().waitForEvent('page'), page.click(selector)]); await tab.close(); };
const more = async (label, times) => { for (let i = 0; i < times; i++) await page.click(`[aria-label="More: ${label}"]`); };

// --- Planner from the start
await page.goto(`${APP}/plan?step=4`);
await page.waitForURL(`${APP}/plan`);
check('a link into the middle starts at the first open step', (await h1()).startsWith('Where do you want'));
await page.click(next);
check('a place is required', await page.isVisible('#pe-places'));
await page.click('.tile:has-text("Manali")');
check('the error goes away', !(await page.isVisible('#pe-places')));
await page.click('.tile:has-text("Kasol")');
check('ready packages are offered', (await page.locator('#ready .chosen').count()) === 3);
await page.fill('#p-other', 'Tosh & Malana');
await step(2);
await page.click(next);
check('a date is required', await page.isVisible('#p-date-e'));
await page.fill('#p-date', day(20));
await more('Number of days', 2);
await more('Adults', 3);
await more('Children', 1);
await page.check('[name=flexible]');
await step(3);
await page.click('.opt:has-text("Innova Crysta")');
await page.click('.opt:has-text("Comfortable")');
await step(4);
await page.click(next);
check('budget, name and number are required', (await page.locator('.err').count()) === 3);
await page.waitForTimeout(100);
check('focus goes to the budget first', await page.evaluate(() => document.activeElement.name === 'budget'));
await page.click('.opt:has-text("₹30,000 to")');
await page.fill('#p-name', 'Ravi');
await page.fill('#p-phone', '09876543210');
await page.fill('#p-note', 'Older parents\nslow drive');
await page.reload();
await page.waitForFunction(() => document.querySelector('#p-name')?.value === 'Ravi');
check('a reload keeps the plan', await page.isChecked('.opt:has-text("₹30,000 to") input'));
await step(5);
check('review page', (await h1()) === 'Check your trip, Ravi');
const message = messageOf(await page.getAttribute(next, 'href'));
const lines = ['*New trip request*', 'Going to: Manali, Kasol, Tosh & Malana', 'Trip length: 5 days', 'People: 5 adults and 1 child', 'can move', 'Car: Toyota Innova Crysta', 'Hotel: Comfortable hotels', 'Budget: ₹30,000 to ₹50,000', 'Mobile: 9876543210', 'Note: Older parents slow drive'];
check('planner message is complete', lines.every((l) => message.includes(l)), message);
const ref = (await page.textContent('.ref b')).trim();
await tapOut(next);
await page.waitForSelector('.big-ref');
check('thank you page', (await page.textContent('.big-ref')) === ref);
check('the plan is saved for the owner', await page.waitForSelector('text=We have your request').then(() => true, () => false));
await page.click('text=Plan another trip');
await page.waitForSelector('.tile');
await page.waitForTimeout(200);
check('the next plan starts empty', !(await page.locator('.tile :checked').count()) && !(await page.inputValue('#p-other')));

// --- Packages into the planner
await page.click('.tile:has-text("Kasol")');
await page.click('#ready button >> nth=0');
check('Use this picks the package and drops the double place', (await page.textContent('.chosen')).includes('Kasol Tour') && !(await page.locator('.tile :checked').count()));
await page.goto(`${APP}/packages`);
await page.click('.chips button:has-text("Yatra")');
check('package filter', (await page.locator('.card').count()) === 2);
await page.click('.card:has-text("Do Dham")');
await page.waitForURL('**/packages/do-dham-yatra');
await page.goto(`${APP}/packages/manali-4-days`);
check("shows the client's price, no invented offer", (await page.textContent('aside .price')).includes('₹16,500') && !(await page.locator('.save').count()));
await tapOut('.btn:has-text("Share with family")');
check('sharing carries the page address', messageOf(await page.getAttribute('.btn:has-text("Share with family")', 'href')).endsWith('/packages/manali-4-days'));
await page.click(next);
await page.waitForURL(`${APP}/plan`);
await page.waitForSelector('.chosen');
check('the package reaches the planner', (await page.textContent('.chosen')).includes('Manali Tour'));
await page.click('.chosen button');
await page.reload();
await page.waitForTimeout(300);
check('a removed package stays removed', !(await page.locator('.chosen').count()));

// --- Full trip from the home box
await page.goto(APP);
await page.check('input[value=full]', { force: true });
await page.click('.booker [type=submit]');
check('full trip asks for a place and a budget', (await page.isVisible('#e-place')) && (await page.isVisible('#e-budget')));
await page.selectOption('#b-place', 'manali-4-days');
await page.selectOption('#b-budget', '₹15,000 to ₹30,000');
await page.fill('#b-date', day(9));
await page.click('.booker [type=submit]');
await page.waitForURL('**/plan?step=2');
await page.waitForFunction((d) => document.querySelector('#p-date')?.value === d, day(9));
check('the box fills the planner', (await page.textContent('.stepper output')) === '4');
await step(3);
await step(4);
check('the budget is kept', await page.isChecked('.opt:has-text("₹15,000 to") input'));
await page.fill('#p-name', 'Ravi');
await page.fill('#p-phone', '9876543210');
await step(5);
check('a package is a booking', (await page.textContent(next)).includes('Book now') && messageOf(await page.getAttribute(next, 'href')).startsWith('*New package booking*'));

// --- Questions
await page.goto(`${APP}/contact`);
await page.click('form [type=submit]');
check('question: 3 required fields', (await page.locator('.err').count()) === 3);
await page.fill('#a-name', 'Asha');
await page.fill('#a-phone', '9876543210');
await page.fill('#a-text', 'Is Rohtang open?');
await page.click('form [type=submit]');
await page.waitForSelector('.big-ref');
check('question message', messageOf(await page.getAttribute('.ticket .btn-y', 'href')).includes('Question: Is Rohtang open?'));

// --- Home: calculator, months, questions, menu
await page.goto(APP);
await page.click('.seg button:has-text("Round trip")');
await page.waitForTimeout(700);
check('calculator: round trip of 3 days', (await page.textContent('.calc-total')) === '₹9,900', await page.textContent('.calc-total'));
await more('People', 3);
await page.waitForTimeout(700);
check('7 people get an Innova', (await page.textContent('.calc-car b')).includes('Crysta') && (await page.textContent('.calc-total')) === '₹15,450', await page.textContent('.calc-out'));
check('calculator message is in lines', messageOf(await page.getAttribute('.calc .btn-g', 'href')).startsWith('*Please share the exact fare*\n\n*Trip*\nRoute: Zirakpur to Manali\nType: Round trip, 3 days\nPeople: 7\n\n*Car and fare*\nCar: Toyota Innova Crysta\nEstimated fare: ₹15,450'), messageOf(await page.getAttribute('.calc .btn-g', 'href')));
await page.click('.calc .btn-y');
await page.waitForURL('**/cabs/search?**');
check('its round trip opens the cars with dates', new URL(page.url()).searchParams.get('returnDate') === day(2));
await page.goto(APP);
await page.click('button[aria-label=July]');
check('July picks', (await page.textContent('#picks')).includes('Kasauli'));
await page.click('.faq summary >> nth=0');
check('a question opens', (await page.locator('.faq details[open]').count()) === 1);
await page.click('.menu-open');
await page.keyboard.press('Escape');
check('Escape closes the menu', !(await page.isVisible('.drawer')));
await page.click('.menu-open');
await page.click('.drawer a[href="/packages"]');
await page.waitForURL('**/packages');
check('the menu navigates and closes', !(await page.isVisible('.drawer')) && (await page.getAttribute('.tabbar a[href="/packages"]', 'aria-current')) === 'page');
check('Offers is not linked while there are none', !(await page.locator('a[href="/offers"]').count()));

// --- Keyboard, landscape, motion
const desk = await newPage({ viewport: { width: 844, height: 390 } });
await desk.goto(APP);
check('landscape phone fits', await desk.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
await desk.keyboard.press('Tab');
check('skip link comes first', await desk.evaluate(() => document.activeElement.className === 'skip'));
await desk.keyboard.press('Enter');
check('it moves to the content', await desk.evaluate(() => document.activeElement.id === 'main'));
await desk.evaluate(() => document.querySelector('.faq').scrollIntoView({ block: 'center' }));
await desk.waitForTimeout(300);
check('sections are visible once scrolled to', await desk.evaluate(() => +getComputedStyle(document.querySelector('.faq').closest('.rv')).opacity > 0.99));

// --- Every step opens at the top
const walker = await newPage({ viewport: { width: 390, height: 844 } });
await walker.goto(`${APP}/plan`);
await walker.click('.tile:has-text("Manali")');
for (const n of [2, 3, 4]) {
  if (n === 3) await walker.fill('#p-date', day(20));
  await walker.evaluate(() => scrollTo(0, 500));
  await walker.click(next);
  await walker.waitForSelector(`.steps span:text-is("Step ${n} of 4")`);
  check(`step ${n} opens at the top`, (await walker.evaluate(() => scrollY)) === 0);
}

await finish();
