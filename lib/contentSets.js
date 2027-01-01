// What the owner can change: every set, its fields, and what may be saved. The admin builds its lists and
// forms from this, and the server reads every form through it, so a field not named here is never saved.
import { TRICITY, categories, makeCatalog } from './catalog.js';
import { isDate } from './dates.js';
import { rupees } from './format.js';
import { pageTexts } from './pageTexts.js';
import { isUpload, photoNames } from './photos.js';
import { cleanPhone, filled, isPhone } from './request.js';

const field = (type, extra) => (name, label, more) => ({ name, label, type, ...extra, ...more });
const text = field('text', { max: 80 });
const long = field('long', { max: 600 });
const number = field('number', { min: 0, max: 100_000 });
const lines = field('lines', { max: 200, most: 30 });
const select = field('select');
const yes = field('bool');
const link = field('link', { max: 300 });
const phone = field('phone', { max: 18 });
const email = field('email', { max: 80 });
const must = { must: true };

const pic = (label = 'Photo') => ({ name: 'pic', label, type: 'pic' });
const alt = text('alt', 'What is in the photo', { ...must, max: 140, help: 'For people who cannot see it, and for Google.' });
const awayOptions = (content) => makeCatalog(content).awayCities.map((c) => [c.id, c.name]);

const pageOptions = (content) => {
  const { places, packages } = makeCatalog(content);
  return [['/chardham', 'Chardham Yatra page'], ['/packages', 'All packages'], ...places.map((p) => [`/destinations/${p.id}`, p.name]), ...packages.map((p) => [`/packages/${p.id}`, `${p.name}, ${p.stay}`])];
};

// `slug`: the item has its own page or is named in links, so its id is made from its name.
// `forms`: a list that never gets longer or shorter, where every item has fields of its own.
// `unique`: two items cannot share this field. `keep`: the website needs at least one.
export const sets = {
  packages: {
    label: 'Packages', one: 'package', slug: true, page: (x) => `/packages/${x.id}`, title: (x) => x.name, line: (x) => [x.stay, x.price ? rupees(x.price) : 'On request', x.offerPrice > 0 && `offer ${rupees(x.offerPrice)}`].filter(Boolean).join(', '),
    lead: 'Tours and yatra plans. Leave the price empty for "On request". The first ones show on the home page.',
    fields: [
      text('name', 'Name', must), text('stay', 'Length', { ...must, max: 40, hold: '3 days, 2 nights' }),
      select('area', 'Type', { options: () => [['himachal', 'Himachal tour'], ['yatra', 'Yatra']] }), select('to', 'City for the cab fare', { options: awayOptions }),
      pic(), alt, long('line', 'Short description', { ...must, max: 200 }),
      number('price', 'Usual price in ₹'), text('per', 'The price is', { max: 60, hold: 'per person' }),
      number('offerPrice', 'Offer price in ₹', { help: 'Leave empty when there is no offer.' }), { name: 'offerUntil', label: 'Last day of the offer', type: 'date' },
      lines('points', 'What to know', { help: 'One on each line.' }), lines('days', 'Day by day plan', { max: 400, help: 'One day on each line.' }),
      lines('stops', 'Route', { help: 'One stop on each line, like this: Shimla: The Ridge and Mall Road' }),
      lines('incl', 'Included', { help: 'One on each line.' }), lines('excl', 'Not included', { help: 'One on each line.' }),
    ],
    check: (x) => ({
      stay: !/^\d/.test(x.stay) && 'Start with the number of days, like 3 days.',
      offerPrice: x.offerPrice > 0 && x.offerPrice >= x.price && 'The offer has to be lower than the usual price.',
      offerUntil: x.offerPrice > 0 && !x.offerUntil && 'Choose the last day of the offer.',
    }),
  },
  cars: {
    label: 'Cars and rates', one: 'car', slug: true, unique: 'name', keep: true, title: (x) => x.name, line: (x) => `${rupees(x.perKm)} per km, driver ${rupees(x.driverPerDay)} a day, ${x.seats} seats`,
    lead: 'Every fare on the website is worked out from these rates.',
    fields: [
      text('name', 'Name', must), select('category', 'Type', { options: () => categories.map((c) => [c.id, c.name]) }), pic(),
      number('perKm', 'Rate per km in ₹', { ...must, min: 1, max: 500 }), number('driverPerDay', 'Driver allowance a day in ₹', { ...must, max: 10_000 }),
      number('seats', 'Seats for passengers', { ...must, min: 1, max: 60 }), number('bags', 'Bags', { ...must, max: 60 }),
      long('note', 'Short description', { max: 200 }), yes('demoModel', 'Show a "Demo car" tag'),
    ],
  },
  cities: {
    label: 'Cities and km', one: 'city', slug: true, unique: 'name', title: (x) => x.name, line: (x) => (x.group === TRICITY ? 'Pickup area' : `${x.km} km${x.hours ? `, about ${x.hours} hours` : ''}${x.popular ? ', popular route' : ''}`),
    lead: 'Where people can search a cab. The km is by road from Zirakpur.',
    fields: [
      text('name', 'City', must), text('group', 'State', { ...must, max: 40, hold: 'Himachal Pradesh', help: `Write "${TRICITY}" for a pickup area next to Zirakpur.` }),
      number('km', 'Km from Zirakpur by road', { max: 5000 }), number('hours', 'Driving hours', { step: 0.5, max: 100 }), yes('popular', 'Show in popular routes'),
    ],
    check: (x) => ({ km: x.group !== TRICITY && !x.km && 'Write the km. The fare is worked out from it.' }),
  },
  pairs: {
    label: 'Other routes', one: 'route', title: (x, { cityName }) => `${cityName(x.a)} to ${cityName(x.b)}`, line: (x) => `${x.km} km`,
    lead: 'Km between two cities when the trip does not start near Zirakpur. It works in both directions.',
    fields: [select('a', 'From', { options: awayOptions }), select('b', 'To', { options: awayOptions }), number('km', 'Km by road', { ...must, min: 1, max: 5000 })],
    check: (x, others) => ({ b: x.a === x.b ? 'Choose a different city.' : others.some((o) => [o.a, o.b].sort().join() === [x.a, x.b].sort().join()) && 'You already have this route.' }),
  },
  places: {
    label: 'Destinations', one: 'destination', slug: true, unique: 'name', keep: true, page: (x) => `/destinations/${x.id}`, title: (x) => x.name, line: (x) => x.line,
    lead: 'Each one has its own page with the km and the fares.',
    fields: [
      text('name', 'Name', must), select('city', 'City for the cab fare', { options: awayOptions }), pic(), alt, text('line', 'One line about it', { ...must, max: 120 }),
      text('best', 'Best time to go', must), long('about', 'About', must), lines('see', 'What to see', { help: 'One on each line.' }),
    ],
  },
  picks: {
    label: 'Where to go', one: 'month pick', title: (x) => x.name, line: (x) => x.line,
    lead: 'Suggestions for each month on the home page.',
    fields: [text('name', 'Title', must), { name: 'months', label: 'Months', type: 'months' }, pic(), alt, long('line', 'Why go then', { ...must, max: 200 }), select('href', 'Opens', { options: pageOptions })],
  },
  reviews: {
    label: 'Reviews', one: 'review', title: (x) => x.name, line: (x) => x.text,
    lead: 'Shown on the home page once there is one. Add only what a customer really wrote, and ask them first.',
    fields: [text('name', 'Customer name', { ...must, max: 60 }), text('trip', 'Their trip', { hold: 'Zirakpur to Manali' }), long('text', 'What they wrote', must)],
  },
  photos: {
    label: 'Trip photos', one: 'photo', title: (x) => x.alt, line: () => '',
    lead: 'Photos your customers shared. Ask them before you add one.', fields: [pic(), alt],
  },
  faqs: {
    label: 'Questions', one: 'question', title: (x) => x.q, line: (x) => x.group + (x.home ? ', on the home page' : ''),
    lead: 'The Help page. Some of them also show on the home page.',
    fields: [text('q', 'Question', { ...must, max: 140 }), long('a', 'Answer', must), select('group', 'Group', { options: () => ['Booking', 'Fares', 'Trips and cars'].map((g) => [g, g]) }), yes('home', 'Show on the home page')],
  },
  pages: {
    label: 'Page text and photos', one: 'page', forms: pageTexts, title: (x) => formOf(x.id).name, line: (x) => formOf(x.id).about, page: (x) => formOf(x.id).href,
    lead: 'The titles, texts and photos of every page.',
  },
  settings: {
    label: 'Phone and text', single: true,
    lead: 'The home page text, your numbers, the office and the fare rules.',
    fields: [
      text('heroTitle', 'Home page title', { ...must, max: 90, full: true, help: 'Words between *stars* are yellow.' }), long('heroText', 'Text under the title', { ...must, max: 200 }), { ...pic('Home page photo'), name: 'heroPic' },
      phone('phone1', 'Phone', must), phone('phone2', 'Second phone'), phone('whatsapp', 'WhatsApp number', { ...must, help: 'Bookings from the website open this chat.' }), email('email', 'Email', { help: 'Shown on the website. New bookings are sent here too.' }), text('address', 'Office address', { ...must, max: 160, full: true }),
      link('instagram', 'Instagram link'), link('facebook', 'Facebook link'),
      number('minKm', 'Shortest one way trip billed, in km', { ...must, max: 1000 }), number('dayKm', 'Round trip km billed a day', { ...must, max: 1000 }),
      lines('budgets', 'Budgets to choose from', { ...must, max: 40, most: 10, help: 'One on each line.' }), yes('demo', 'Show the "Demo fares" tags'),
    ],
  },
};

const formOf = (id) => pageTexts.find((x) => x.id === id);
export const fieldsOf = (name, id) => (sets[name].forms ? formOf(id)?.fields : sets[name].fields);

export const isSet = (name) => Object.hasOwn(sets, name);

const clean = (value, max) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

// One value from the form: { value } to save, or with { error }.
const readers = {
  text: (f, form) => ({ value: clean(form.get(f.name), f.max) }),
  long: (f, form) => ({ value: clean(form.get(f.name), f.max) }),
  lines(f, form) {
    const value = String(form.get(f.name) ?? '').split('\n').map((x) => clean(x, f.max)).filter(Boolean);
    return { value, error: value.length > f.most ? `Use up to ${f.most} lines.` : f.pair && value.some((x) => !/^[^:]+: \S/.test(x)) && 'Write a colon and a space after the title on every line.' };
  },
  bool: (f, form) => ({ value: form.get(f.name) === 'on' }),
  date(f, form) { const value = clean(form.get(f.name), 10); return { value, error: value && !isDate(value) && 'Choose a date.' }; },
  number(f, form) {
    const typed = clean(form.get(f.name), 12).replace(/[₹,\s]/g, '');
    const value = Number(typed);
    if (!/^\d*\.?\d*$/.test(typed) || Number.isNaN(value) || value % (f.step ?? 1)) return { value: typed, error: 'Enter a number.' };
    if (typed && (value < f.min || value > f.max)) return { value: typed, error: `Enter a number from ${f.min} to ${f.max}.` };
    return { value, empty: !typed };
  },
  phone(f, form) { const value = cleanPhone(clean(form.get(f.name), f.max)); return { value, error: value && !isPhone(value) && 'Enter a 10 digit mobile number.' }; },
  email(f, form) { const value = clean(form.get(f.name), f.max); return { value, error: value && !/^[\w.+-]+@[\w-]+(\.[\w-]+)+$/.test(value) && 'Enter an email address.' }; },
  // Only https, so a link can never run a script on the website.
  link(f, form) { const value = clean(form.get(f.name), f.max); return { value, error: value && URL.parse(value)?.protocol !== 'https:' && 'Paste the full link, starting with https.' }; },
  select(f, form, content) { const value = clean(form.get(f.name), 200); return { value, error: !f.options(content).some(([id]) => id === value) && 'Choose one.' }; },
  pic(f, form, { uploads = [] }) { const value = clean(form.get(f.name), 120); return { value, error: !photoNames.includes(value) && !uploads.some((u) => u.pic === value) && 'Choose a photo.' }; },
  months(f, form) { const value = [...new Set(form.getAll(f.name))].map(Number).filter((m) => Number.isInteger(m) && m >= 0 && m < 12).sort((a, b) => a - b); return { value, error: !value.length && 'Choose at least one month.' }; },
};

// A form becomes { item, errors }. `others` are the other items of the set.
export function readItem(name, form, content, others = [], id) {
  const set = sets[name];
  const item = {};
  const errors = {};
  for (const f of fieldsOf(name, id)) {
    const { value, error, empty = value === '' || value?.length === 0 } = readers[f.type](f, form, content);
    item[f.name] = value;
    if (error) errors[f.name] = error;
    else if (f.must && empty) errors[f.name] = 'This is needed.';
  }
  if (set.unique && others.some((o) => o[set.unique].toLowerCase() === item[set.unique].toLowerCase())) errors[set.unique] ??= `You already have this ${set.one}.`;
  return { item, errors: { ...Object.fromEntries(filled(Object.entries(set.check?.(item, others) ?? {}))), ...errors } };
}

// An id for a new item, not used by another one.
export function newId(name, item, items) {
  if (!sets[name].slug) return crypto.randomUUID();
  const base = item.name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 50) || sets[name].one;
  let id = base;
  for (let n = 2; items.some((x) => x.id === id); n++) id = `${base}-${n}`;
  return id;
}

// Whether any item, hidden ones included, shows this photo.
export const photoInUse = (pic, content) => Object.keys(sets).some((name) => [content[name]].flat().some((x) => Object.values(x).includes(pic)));

// The uploaded photos of one item (or of the settings).
export const uploadsOf = (item = {}) => [...new Set(Object.values(item).filter((x) => typeof x === 'string' && isUpload(x)))];

// What would break on the website with this content, in words for the owner, or ''.
export function problemWith(content) {
  const site = makeCatalog(content);
  for (const [name, set] of Object.entries(sets)) if (set.keep && !site[name].length) return `The website needs at least one ${set.one}.`;
  if (site.findCity('zirakpur')?.group !== TRICITY) return `Every fare starts from Zirakpur, so it has to stay in ${TRICITY}.`;
  if (!site.findPackage('chardham-yatra')) return 'The Chardham page is made from this package, so it has to stay.';
  const isAway = (id) => site.distanceKm('zirakpur', id) > 0;
  const lost = [...site.packages.map((p) => [p, p.to]), ...site.places.map((p) => [p, p.city])].find(([, city]) => !isAway(city));
  if (lost) return `${lost[0].name} needs this city for its fare. Change or hide ${lost[0].name} first.`;
  const pages = pageOptions(content).map(([href]) => href);
  const pick = site.picks.find((p) => !pages.includes(p.href));
  return pick ? `"${pick.name}" in Where to go opens this page. Change or hide it there first.` : '';
}
