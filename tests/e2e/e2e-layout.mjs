// Every page at 13 widths: no sideways scroll, big enough tap targets, equal gutters, nothing cut off.
// SHOTS_DIR=<folder> also saves full page screenshots at 390 and 1440.
import { APP, check, day, finish, newPage } from './setup.mjs';

const trip = `from=zirakpur&to=manali&trip=round-trip&date=${day(5)}&returnDate=${day(7)}`;
const routes = [
  '/', '/cabs', '/cabs/daily', '/cabs/zirakpur-to-delhi', '/cabs/zirakpur-to-dehradun', `/cabs/search?${trip}`, `/cabs/search?from=amritsar&to=haridwar&trip=one-way&date=${day(3)}`, '/cabs/search?from=x',
  `/cabs/book?${trip}&car=innova`, '/packages', '/packages/kasol-3-days', '/packages/chardham-yatra', '/destinations', '/destinations/manali', '/destinations/rishikesh',
  '/chardham', '/offers', '/fleet', '/about', '/contact', '/help', '/plan', '/nope',
];
const links = new Set();
const photos = new Set();

for (const w of [320, 360, 375, 390, 414, 430, 600, 768, 820, 1024, 1100, 1440, 1920]) {
  const page = await newPage({ viewport: { width: w, height: 800 }, hasTouch: w < 1000, reducedMotion: 'reduce' });
  for (const route of routes) {
    await page.goto(APP + route, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    const x = await page.evaluate(() => {
      const W = innerWidth;
      const gutter = W >= 768 ? 32 : 20;
      const seen = (e) => e.checkVisibility() && e.getBoundingClientRect().width > 2;
      const small = [], font = [], clip = [], edge = [];
      for (const e of document.querySelectorAll('a, button, summary, select, input, textarea')) {
        if (!seen(e) || e.closest('.skip')) continue;
        const q = (e.closest('.f, .tabs label, .tile, .opt') || e).getBoundingClientRect();
        if (W < 1000 && (q.height < 43.5 || q.width < 43.5) && !e.matches('.more, .crumb a, .card h3 a')) small.push(`${(e.textContent || e.name).trim().slice(0, 24)} ${Math.round(q.width)}x${Math.round(q.height)}`);
        if (/INPUT|SELECT|TEXTAREA/.test(e.tagName) && !/radio|checkbox/.test(e.type) && parseFloat(getComputedStyle(e).fontSize) < 16) font.push(e.name);
      }
      for (const e of document.querySelectorAll('main *, footer *, .top *')) {
        if (!seen(e) || e.closest('svg') || e.matches('.sr, .sr *, .mi')) continue;
        const q = e.getBoundingClientRect();
        if (e.clientWidth && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible' && !e.matches('.rail, .chips, .pic, .svc span, .hero-pic, .cover, .shots figure, .dham-pic, img')) clip.push(e.className || e.tagName);
        if (!e.children.length && e.textContent.trim() && !e.closest('.rail, .chips, .pic, .crumb, .top-tel, .menu-open') && (q.right > W - gutter + 1.5 || q.left < gutter - 1.5)) edge.push(`${e.className || e.tagName} ${e.textContent.trim().slice(0, 20)} ${Math.round(q.left)} to ${Math.round(q.right)}`);
      }
      const lefts = [...document.querySelectorAll('main .head h2, main .page-top h1')].filter((e) => seen(e) && !e.closest('.narrow, .panel')).map((e) => Math.round(e.getBoundingClientRect().left));
      return {
        over: document.documentElement.scrollWidth - W, small, font, clip, edge, lefts: [...new Set(lefts)], h1: document.querySelectorAll('h1').length, title: document.title, text: document.body.innerText,
        alts: document.querySelectorAll('img:not([alt])').length, links: [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute('href')),
        actions: [...document.querySelectorAll('main [type=submit]')].filter(seen).length, photos: [...document.querySelectorAll('img')].flatMap((i) => i.srcset.split(', ').map((s) => s.split(' ')[0])),
        icons: [...document.querySelectorAll('.mi')].filter(seen).every((e) => getComputedStyle(e).fontFamily.toLowerCase().includes('icons')),
      };
    });
    const name = `${w} ${route.split('?')[0]}`;
    check(`${name} no sideways scroll`, x.over <= 0, x.over);
    check(`${name} tap targets`, !x.small.length, x.small.slice(0, 4));
    check(`${name} inputs 16px or more`, !x.font.length, x.font);
    check(`${name} nothing cut off`, !x.clip.length, [...new Set(x.clip)]);
    check(`${name} inside the gutters`, !x.edge.length, x.edge.slice(0, 4));
    check(`${name} one left edge`, x.lefts.length <= 1, x.lefts);
    check(`${name} one h1 and a title`, x.h1 === 1 && x.title.includes('Dhruv Fine Trip'), `${x.h1} ${x.title}`);
    check(`${name} icon font`, x.icons);
    if (w === 390) {
      x.links.forEach((l) => links.add(l));
      x.photos.forEach((p) => photos.add(p));
      check(`${route} at most one submit button on a phone`, x.actions <= 1, x.actions);
      check(`${route} photos have alt text`, !x.alts, x.alts);
      check(`${route} no dashes or arrows in the text`, !/[–—→]/.test(x.text), x.text.match(/.{20}[–—→].{10}/)?.[0]);
    }
    if (process.env.SHOTS_DIR && [390, 1440].includes(w)) await page.screenshot({ path: `${process.env.SHOTS_DIR}/${w}${route.split('?')[0].replaceAll('/', '_')}${routes.indexOf(route)}.png`, fullPage: true });
  }
  await page.goto(APP);
  await page.check('input[value=full]', { force: true });
  const box = await page.evaluate(() => {
    const tabs = [...document.querySelectorAll('.tabs label')];
    const bottom = (s) => document.querySelector(s).getBoundingClientRect().bottom;
    return { rows: new Set(tabs.map((e) => Math.round(e.getBoundingClientRect().top))).size, cut: tabs.some((e) => e.scrollWidth > e.clientWidth + 1), hang: Math.round(bottom('.booker') - bottom('.hero')) };
  });
  check(`${w} trip tabs on one line`, box.rows === 1 && !box.cut, box);
  if (w >= 900) check(`${w} booking box hangs over the hero`, box.hang === 56, box.hang);
  await page.context().close();
}

for (const link of links) {
  const { status } = await fetch(APP + link);
  check(`link ${link}`, status === 200, status);
}
for (const photo of photos) {
  const { status, headers } = await fetch(APP + photo);
  check(`photo ${photo}`, status === 200 && headers.get('content-type') === 'image/webp', status);
}
check('unknown pages answer 404', (await fetch(`${APP}/nope`)).status === 404 && (await fetch(`${APP}/packages/nope`)).status === 404 && (await fetch(`${APP}/destinations/nope`)).status === 404);

await finish();
