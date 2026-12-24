// The trip planner: what it asks, what each step needs, and the request it makes.
import { findModel, modelFor } from './cabs.js';
import { cities, distanceKm } from './cities.js';
import { places } from './content.js';
import { longDate } from './dates.js';
import { checkDate, priceFor } from './fare.js';
import { plural, rupees } from './format.js';
import { findPackage, packages, priceOf } from './packages.js';
import { cleanPhone, demoNote, filled, isPhone } from './request.js';

export const budgets = ['Under ₹15,000', '₹15,000 to ₹30,000', '₹30,000 to ₹50,000', 'Above ₹50,000', 'Not sure yet'];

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
export const planPlaces = [...places, ...packages.filter((p) => p.area === 'yatra')].map(({ name, pic }) => ({ name, pic }));

export const stepErrors = (plan, step) => Object.fromEntries(filled(Object.entries({
  1: { places: !plan.package && !plan.places.length && !plan.other.trim() && 'Pick a place, or write one below.' },
  2: { date: checkDate(plan.date) },
  3: {},
  4: {
    budget: !plan.budget && 'Choose a budget, or Not sure yet.',
    name: !plan.name.trim() && 'Tell us your name.',
    phone: !isPhone(plan.phone) && 'Enter a 10 digit mobile number.',
  },
}[step])));

// The first step before `step` that still needs something, or 0.
export const firstOpenStep = (plan, step) => [1, 2, 3, 4].find((n) => n < step && Object.keys(stepErrors(plan, n)).length) ?? 0;

// Priced packages that go to a ticked place.
export const readyPackages = (plan) => {
  const wanted = places.filter((p) => plan.places.includes(p.name)).map((p) => p.city);
  return plan.package ? [] : packages.filter((p) => p.price && wanted.includes(p.to));
};

export function planGroups(plan) {
  const pkg = findPackage(plan.package);
  const car = findModel(plan.car);
  const people = plan.adults + plan.kids;
  // A cab estimate only makes sense for one known place.
  const only = !pkg && !plan.other.trim() && plan.places.length === 1 && places.find((p) => p.name === plan.places[0]);
  const km = only ? distanceKm(cities.find((c) => c.name === plan.from)?.id, only.city) : null;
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
      ['Cab estimate', km && rupees(priceFor(km, true, plan.days, car ?? modelFor(people)).total) + demoNote],
    ])],
    ['Budget and contact', filled([
      ['Budget', plan.budget],
      ['Name', plan.name.trim()],
      ['Mobile', isPhone(plan.phone) && cleanPhone(plan.phone)],
      ['Note', plan.note.trim()],
    ])],
  ];
}
