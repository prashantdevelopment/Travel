// The trip planner: what it asks, what each step needs, and the request it makes.
import { priceOf } from './catalog.js';
import { longDate } from './dates.js';
import { checkDate, priceFor } from './fare.js';
import { plural, rupees } from './format.js';
import { cleanPhone, demoNote, filled, isPhone } from './request.js';

export const stays = [
  ['No hotel, only the car', 'You book your own stay'],
  ['Budget hotels', 'Clean and simple rooms'],
  ['Comfortable hotels', 'Better rooms and location'],
  ['Premium hotels', 'The best we can find on your route'],
];

export const emptyPlan = {
  package: '', places: [], other: '', from: 'Zirakpur', date: '', flexible: false, days: 3, adults: 2, kids: 0,
  car: '', stay: stays[0][0], budget: '', name: '', phone: '', note: '', ref: '',
};

// Places to tick, plus the two yatras.
export const planPlaces = ({ places, packages }) => [...places, ...packages.filter((p) => p.area === 'yatra')].map(({ name, pic }) => ({ name, pic }));

export const stepErrors = (plan, step) => Object.fromEntries(filled(Object.entries({
  1: { places: !plan.package && !plan.places.length && !plan.other.trim() && 'Pick a place, or write one below.' },
  2: { date: checkDate(plan.date) },
  3: {},
  4: {
    budget: !plan.budget && 'Choose a budget.',
    name: !plan.name.trim() && 'Tell us your name.',
    phone: !isPhone(plan.phone) && 'Enter a 10 digit mobile number.',
  },
}[step])));

// The first step before `step` that still needs something, or 0.
export const firstOpenStep = (plan, step) => [1, 2, 3, 4].find((n) => n < step && Object.keys(stepErrors(plan, n)).length) ?? 0;

// Priced packages that go to a ticked place.
export const readyPackages = (site, plan) => {
  const wanted = site.places.filter((p) => plan.places.includes(p.name)).map((p) => p.city);
  return plan.package ? [] : site.packages.filter((p) => p.price && wanted.includes(p.to));
};

export function planGroups(site, plan) {
  const pkg = site.findPackage(plan.package);
  const car = site.findCar(plan.car);
  const people = plan.adults + plan.kids;
  // A cab estimate only makes sense for one known place.
  const only = !pkg && !plan.other.trim() && plan.places.length === 1 && site.places.find((p) => p.name === plan.places[0]);
  const km = only ? site.distanceKm(site.cities.find((c) => c.name === plan.from)?.id, only.city) : null;
  return [
    ['Route', filled([
      ['Package', pkg && `${pkg.name}, ${pkg.stay}`],
      ['Price shown', pkg?.price && `${rupees(priceOf(pkg))} ${pkg.per}`],
      ['Going to', [...plan.places, plan.other.trim()].filter(Boolean).join(', ')],
      ['Starting from', plan.from],
    ])],
    ['Dates and people', filled([
      ['Leaving on', plan.date && !checkDate(plan.date) && longDate(plan.date) + (plan.flexible ? ' (can move by a few days)' : '')],
      ['Trip length', plural(plan.days, 'day')],
      ['People', plural(plan.adults, 'adult') + (plan.kids ? ` and ${plural(plan.kids, 'child', 'children')}` : '')],
    ])],
    ['Car and stay', filled([
      ['Car', car?.name ?? 'Please suggest'],
      ['Hotel', plan.stay],
      ['Cab estimate', km && rupees(priceFor(site, km, true, plan.days, car ?? site.carFor(people)).total) + demoNote(site)],
    ])],
    ['Budget and contact', filled([
      ['Budget', plan.budget],
      ['Name', plan.name.trim()],
      ['Mobile', isPhone(plan.phone) && cleanPhone(plan.phone)],
      ['Note', plan.note.trim()],
    ])],
  ];
}
