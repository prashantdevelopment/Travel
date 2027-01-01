// What Google, WhatsApp previews and phones read: sitemap, robots, share image, icons, titles, business data, headers.
import { APP, check, finish, newPage } from './setup.mjs';
import { business } from '../../lib/business.js';
import { startContent } from '../../lib/startContent.js';

const get = (path) => fetch(APP + path);
const robots = await (await get('/robots.txt')).text();
check('robots allows the site and names the sitemap', /Allow: \/\s/.test(robots) && /Sitemap: https?:\/\/.+\/sitemap\.xml/.test(robots), robots);

const paths = [...(await (await get('/sitemap.xml')).text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
check('sitemap has every kind of page', ['/', '/cabs', '/cabs/zirakpur-to-delhi', '/cabs/zirakpur-to-ludhiana', '/packages/kasol-3-days', '/destinations/manali'].every((p) => paths.includes(p)), paths);

const page = await newPage();
const meta = (sel, attr = 'content') => page.locator(sel).first().getAttribute(attr);
await page.goto(APP);
check('the maker is named in the page and linked in the footer', (await meta('meta[name=creator]')) === 'NxtFolds' && (await meta('.foot-end p a', 'href')) === 'https://nxtfolds.com');
// Everything a page tells search engines, by kind.
const dataOf = async () => Object.fromEntries((await page.locator('script[type="application/ld+json"]').allTextContents()).map(JSON.parse).map((x) => [[x['@type']].flat()[0], x]));
const titles = [];
const descriptions = [];
for (const path of paths) {
  const res = await page.goto(APP + path);
  check(`${path} opens`, res.status() === 200, res.status());
  check(`${path} may be indexed`, !(await page.locator('meta[name=robots][content*=noindex]').count()));
  check(`${path} canonical is itself`, new URL(await meta('link[rel=canonical]', 'href')).pathname === path, await meta('link[rel=canonical]', 'href'));
  check(`${path} share title and image`, (await meta('meta[property="og:title"]')) && (await meta('meta[property="og:image"]')).includes('opengraph-image'));
  check(`${path} names the business, and where it is on the site`, ((d) => d.LocalBusiness?.name === business.name && (path === '/' ? d.WebSite : d.BreadcrumbList))(await dataOf()));
  titles.push(await page.title());
  descriptions.push(await meta('meta[name=description]'));
}
check('titles are unique', new Set(titles).size === titles.length, titles);
check('descriptions are unique', new Set(descriptions).size === descriptions.length, descriptions);

await page.goto(APP);
const data = (await dataOf()).LocalBusiness;
check('business data matches the site', data.name === business.name && data.telephone[0] === `+91${startContent.settings.phone1}`, data);

// --- A route page answers what people ask, and demo fares never leave the page
await page.goto(`${APP}/cabs/zirakpur-to-delhi`);
const route = await dataOf();
const seen = await page.locator('.faq').evaluate((e) => e.textContent);
check('the answers for search engines are the ones on the page', route.FAQPage.mainEntity.length === 5 && route.FAQPage.mainEntity.every((x) => seen.includes(x.name) && seen.includes(x.acceptedAnswer.text)));
check('fares are on the page, demo fares not in the data', (await page.textContent('.table')).includes('₹3,300') && route.Service && !/₹|INR/.test(JSON.stringify(route)), route);
check('the route page opens the cars', (await page.locator('.side-btns a').first().getAttribute('href')).includes('to=delhi'));
await page.goto(`${APP}/packages/kasol-3-days`);
check('a tour with a price says it', (await dataOf()).TouristTrip.offers.price === 17000);
for (const path of ['/cabs/zirakpur-to-nowhere', '/cabs/zirakpur-to-mohali', '/cabs/delhi']) check(`${path} is a real 404`, (await get(path)).status === 404);
await page.goto(APP);
for (const [name, url] of [['share image', await meta('meta[property="og:image"]')], ['phone icon', await meta('link[rel=apple-touch-icon]', 'href')]]) {
  const { pathname, search } = new URL(url, APP);
  const res = await get(pathname + search);
  check(`${name} loads`, res.ok && res.headers.get('content-type').startsWith('image/'), res.status);
}
const headers = (await get('/')).headers;
check('security headers', headers.get('x-frame-options') === 'DENY' && headers.get('x-content-type-options') === 'nosniff' && !headers.get('x-powered-by'));
check('unknown address is a real 404', (await get('/nope')).status === 404);

// --- Pages that read the address come from the finished copies, whatever the address says
for (const path of ['/plan?step=', '/cabs/search?from=zirakpur&to=delhi&n=', '/cabs/book?car=dzire&n=', '/cabs/review?car=dzire&n=']) {
  await get(`${path}1`);
  const res = await get(`${path}2`);
  check(`${path} is not made for every visit`, /HIT|STALE/.test(res.headers.get('x-opennext-cache') ?? res.headers.get('x-nextjs-cache')), [...res.headers].join(' '));
}

// --- No page loads cab searches nobody asked for
const reader = await newPage({ viewport: { width: 390, height: 844 } });
const early = [];
reader.on('request', (r) => r.url().includes('/cabs/search') && early.push(r.url()));
for (const path of ['/', '/cabs', '/packages/kasol-3-days', '/destinations/manali']) {
  await reader.goto(APP + path);
  for (let i = 0; i < 20; i++) { await reader.mouse.wheel(0, 700); await reader.waitForTimeout(60); }
}
check('cab searches are not loaded in advance', !early.length, early.length);

await finish();
