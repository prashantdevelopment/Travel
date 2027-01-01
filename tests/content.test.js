// The first copy of the content, and what the owner may save.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { makeCatalog, monthNames } from '../lib/catalog.js';
import { fieldsOf, newId, photoInUse, problemWith, readItem, sets } from '../lib/contentSets.js';
import { splitPairs } from '../lib/format.js';
import { photoNames, photoSrc } from '../lib/photos.js';
import { startContent } from '../lib/startContent.js';

const { packages, picks, reviews } = startContent;
const site = makeCatalog(startContent);
const file = (path) => new URL(`../public/img/${path}`, import.meta.url);

// What the browser sends for an item: the same names, lists as lines, ticked boxes only.
function formOf(name, item, change = {}) {
  const form = new FormData();
  for (const f of fieldsOf(name, item.id)) {
    const value = f.name in change ? change[f.name] : item[f.name];
    if (f.type === 'months') value.forEach((m) => form.append(f.name, m));
    else if (f.type === 'lines') form.set(f.name, value.join('\n'));
    else if (f.type !== 'bool') form.set(f.name, value);
    else if (value) form.set(f.name, 'on');
  }
  return form;
}
const errorsOf = (name, change, item = [startContent[name]].flat()[0]) => readItem(name, formOf(name, item, change), startContent).errors;

test('the photo list is exactly what is in the folder, in both sizes', () => {
  for (const pic of photoNames) for (const w of [640, 1400]) assert.ok(existsSync(file(`${pic}-${w}.webp`)), `${pic} ${w}`);
  assert.equal(readdirSync(file('')).length, photoNames.length * 2);
});

test('the first copy passes the same checks as the owner, and saving it unchanged changes nothing', () => {
  assert.equal(problemWith(startContent), '');
  assert.deepEqual(Object.keys(startContent).sort(), Object.keys(sets).sort());
  for (const [name, set] of Object.entries(sets)) {
    for (const item of [startContent[name]].flat()) {
      const others = set.single ? [] : startContent[name].filter((x) => x !== item);
      const { item: saved, errors } = readItem(name, formOf(name, item), startContent, others, item.id);
      assert.deepEqual(errors, {}, `${name} ${item.id}`);
      const { id, ...rest } = item;
      if (name === 'picks') { rest.months = [...rest.months].sort((a, b) => a - b); }
      assert.deepEqual(saved, rest, `${name} ${id}`);
    }
  }
});

test('monthly picks cover the whole year', () => {
  for (let m = 0; m < 12; m++) assert.ok(picks.some((p) => p.months.includes(m)), monthNames[m]);
});

test("client prices are the client's own, and no offer or review is made up", () => {
  assert.deepEqual(Object.fromEntries(packages.filter((p) => p.price).map((p) => [p.id, p.price])), { 'kasol-3-days': 17000, 'manali-4-days': 16500, 'kasol-4-days': 13900 });
  assert.ok(packages.every((p) => !p.offerPrice));
  assert.deepEqual(reviews, []);
});

test('forms: what is needed, numbers, offers, phones', () => {
  assert.deepEqual(Object.keys(errorsOf('packages', { name: ' ', stay: 'A week' })).sort(), ['name', 'stay']);
  assert.match(errorsOf('packages', { offerPrice: 18000, offerUntil: '2030-01-01' }).offerPrice, /lower/);
  assert.match(errorsOf('packages', { offerPrice: 12000 }).offerUntil, /last day/);
  assert.match(errorsOf('packages', { offerPrice: 12000, offerUntil: '2030-02-31' }).offerUntil, /date/);
  assert.deepEqual(errorsOf('packages', { price: '₹17,500' }), {});
  for (const perKm of ['', '0', '-5', '12.5', 'abc', '1e3', '99999']) assert.ok(errorsOf('cars', { perKm }).perKm, perKm);
  assert.deepEqual(errorsOf('cities', { hours: '2.5' }, startContent.cities[4]), {});
  assert.ok(errorsOf('cities', { km: '' }, startContent.cities[4]).km);
  assert.ok(errorsOf('settings', { phone1: '12345' }).phone1);
  assert.deepEqual(errorsOf('settings', { phone2: '' }), {});
  for (const email of ['x', 'a@b', 'a b@c.in', 'a@b.in"><i>']) assert.ok(errorsOf('settings', { email }).email, email);
  assert.deepEqual(errorsOf('settings', { email: '' }), {});
  assert.ok(errorsOf('settings', { budgets: [] }).budgets);
  assert.ok(errorsOf('picks', { months: [] }).months);
});

test('forms: choices we do not offer, unsafe links and unknown fields are refused', () => {
  assert.ok(errorsOf('packages', { to: 'goa' }).to);
  assert.ok(errorsOf('packages', { pic: '../../secret' }).pic);
  assert.ok(errorsOf('picks', { href: 'https://example.com' }).href);
  for (const instagram of ['javascript:alert(1)', 'http://x.com', 'x']) assert.ok(errorsOf('settings', { instagram }).instagram, instagram);
  const form = formOf('cars', startContent.cars[0]);
  form.set('hidden', 'on');
  form.set('id', 'other');
  assert.deepEqual(Object.keys(readItem('cars', form, startContent).item).sort(), sets.cars.fields.map((f) => f.name).sort());
});

test('the same name or route twice is refused', () => {
  const twice = (name, change = {}) => readItem(name, formOf(name, startContent[name][0], change), startContent, startContent[name]).errors;
  assert.match(twice('cars', { name: 'swift dzire' }).name, /already/);
  assert.match(twice('pairs', { a: 'haridwar', b: 'delhi' }).b, /already/);
  assert.match(twice('pairs', { a: 'delhi', b: 'delhi' }).b, /different/);
});

test('new items get a readable id of their own', () => {
  assert.equal(newId('packages', { name: 'Spiti & Kinnaur Tour!' }, []), 'spiti-kinnaur-tour');
  assert.equal(newId('packages', { name: 'Kasol 3 days' }, packages), 'kasol-3-days-2');
  assert.equal(newId('places', { name: 'मनाली' }, []), 'destination');
  assert.match(newId('faqs', { q: 'x' }, []), /^[0-9a-f-]{36}$/);
});

test('a change that would break the website is refused in words', () => {
  const without = (name, id) => ({ ...startContent, [name]: startContent[name].filter((x) => x.id !== id) });
  const hiding = (name, id) => ({ ...startContent, [name]: startContent[name].map((x) => (x.id === id ? { ...x, hidden: true } : x)) });
  assert.match(problemWith(without('cities', 'zirakpur')), /Zirakpur/);
  assert.match(problemWith(hiding('cities', 'kasol')), /Kasol Tour needs this city/);
  assert.match(problemWith(hiding('packages', 'chardham-yatra')), /Chardham page/);
  assert.match(problemWith(without('places', 'kasauli')), /"Kasauli" in Where to go/);
  assert.match(problemWith({ ...startContent, cars: [] }), /at least one car/);
  assert.equal(problemWith(hiding('cities', 'jalandhar')), '');
  assert.equal(problemWith(hiding('cars', 'hycross')), '');
  assert.equal(problemWith({ ...startContent, picks: [], faqs: [], photos: [], pairs: [] }), '');
  assert.equal(site.distanceKm('delhi', 'manali'), 530);
});

test('uploaded photos: only ones in the library, and one in use is known', () => {
  const pic = 'up-3f2b8c1e-0d4a-4c55-9a77-1b2c3d4e5f60';
  const withIt = { ...startContent, uploads: [{ pic }] };
  const form = formOf('photos', startContent.photos[0], { pic });
  assert.ok(readItem('photos', form, startContent).errors.pic);
  assert.deepEqual(readItem('photos', form, withIt).errors, {});
  assert.equal(photoInUse(pic, withIt), false);
  assert.equal(photoInUse(pic, { ...withIt, places: [{ pic, hidden: true }] }), true);
  assert.equal(photoInUse(pic, { ...withIt, settings: { heroPic: pic } }), true);
  assert.equal(photoSrc(pic, 640), `/photos/${pic}-640.jpg`);
  assert.equal(photoSrc('kasol', 1400), '/img/kasol-1400.webp');
});

test('page texts: what is needed, title and text lines, and only the fields of that page', () => {
  const read = (id, change) => { const item = startContent.pages.find((x) => x.id === id); return readItem('pages', formOf('pages', item, change), startContent, [], id); };
  assert.ok(read('about', { title: ' ' }).errors.title);
  assert.deepEqual(read('about', { text: '' }).errors, {});
  assert.match(read('about', { work: ['One way cabs'] }).errors.work, /colon/);
  assert.match(read('about', { work: Array(5).fill('a: b') }).errors.work, /up to 4/);
  assert.ok(read('home', { tile1Pic: 'nope' }).errors.tile1Pic);
  const form = formOf('pages', startContent.pages.find((x) => x.id === 'help'));
  form.set('planPic', 'road');
  assert.deepEqual(Object.keys(readItem('pages', form, startContent, [], 'help').item).sort(), ['callText', 'callTitle', 'text', 'title']);
  const pic = 'up-3f2b8c1e-0d4a-4c55-9a77-1b2c3d4e5f60';
  assert.equal(photoInUse(pic, { ...startContent, pages: [{ id: 'home', tile3Pic: pic }] }), true);
  assert.deepEqual(splitPairs(['Pickup: at 10: 30', 'Alone']), [['Pickup', 'at 10: 30'], ['Alone']]);
});
