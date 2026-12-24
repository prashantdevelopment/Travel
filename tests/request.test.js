import { test } from 'node:test';
import assert from 'node:assert/strict';
import { makeCatalog, onOffer, priceOf } from '../lib/catalog.js';
import { addDays, todayISO } from '../lib/dates.js';
import { quote } from '../lib/fare.js';
import { emptyPlan, firstOpenStep, planGroups, readyPackages, stepErrors } from '../lib/plan.js';
import { buildMessage, cabGroups, cleanPhone, emptyDetails, isPhone, newRef, validateDetails } from '../lib/request.js';
import { startContent } from '../lib/startContent.js';

const site = makeCatalog(startContent);
const { budgets } = site.settings;

const details = { ...emptyDetails, name: ' Asha ', phone: '+91 98765 43210', pickup: 'House 5,\nBaltana' };
const full = { ...emptyPlan, places: ['Manali'], date: addDays(todayISO(), 9), budget: budgets[1], name: 'Ravi', phone: '9876543210' };
const rowsOf = (groups) => Object.fromEntries(groups.flatMap(([, rows]) => rows));

test('booking numbers have one shape and do not repeat', () => {
  const refs = Array.from({ length: 500 }, newRef);
  assert.ok(refs.every((r) => /^DFT-[A-HJKMNP-Z2-9]{6}$/.test(r)));
  assert.equal(new Set(refs).size, refs.length);
});

test('mobile numbers the way people type them', () => {
  for (const ok of ['9876543210', '+91 98765 43210', '09876543210', '98765-43210']) assert.ok(isPhone(ok) && cleanPhone(ok) === '9876543210', ok);
  for (const bad of ['', '12345', '5876543210', '98765432101', 'abcdefghij']) assert.ok(!isPhone(bad), bad);
});

test('cab details: required fields and a sensible number of people', () => {
  assert.deepEqual(validateDetails(details, 7), {});
  assert.deepEqual(Object.keys(validateDetails(emptyDetails, 7)), ['name', 'phone', 'pickup']);
  for (const people of ['8', '0', 'two', '-1']) assert.match(validateDetails({ ...details, people }, 7).people, /seats 7/, people);
  assert.deepEqual(validateDetails({ ...details, people: '7' }, 7), {});
});

test('cab message holds the trip, the fare and the customer, without empty lines', () => {
  const trip = { from: 'zirakpur', to: 'manali', trip: 'round-trip', date: '2026-12-15', returnDate: '2026-12-17' };
  const model = site.findCar('innova');
  const text = buildMessage('New cab booking', 'DFT-ABC234', cabGroups(site, trip, model, quote(site, trip, model), details));
  assert.equal(text, `*New cab booking*
Booking no. DFT-ABC234

*Trip*
Route: Zirakpur to Manali
Type: Round trip, 3 days
Leaving: Tue, 15 December 2026
Coming back: Thu, 17 December 2026

*Car and fare*
Car: Toyota Innova Crysta
750 km at ₹19: ₹14,250
Driver allowance: ₹1,200
Estimated fare: ₹15,450 (demo fare)
Extra: Tolls, parking and state tax

*Customer*
Name: Asha
Mobile: 9876543210
Pickup: House 5, Baltana`);
});

test('planner steps ask for what is missing and links into the middle go back', () => {
  assert.deepEqual(Object.keys(stepErrors(emptyPlan, 1)), ['places']);
  assert.deepEqual(stepErrors({ ...emptyPlan, other: 'Spiti' }, 1), {});
  assert.deepEqual(Object.keys(stepErrors(emptyPlan, 2)), ['date']);
  assert.match(stepErrors({ ...full, date: '2020-01-01' }, 2).date, /passed/);
  assert.deepEqual(Object.keys(stepErrors(emptyPlan, 4)), ['budget', 'name', 'phone']);
  assert.equal(firstOpenStep(emptyPlan, 1), 0);
  assert.equal(firstOpenStep(emptyPlan, 5), 1);
  assert.equal(firstOpenStep({ ...full, name: '' }, 5), 4);
  assert.equal(firstOpenStep(full, 5), 0);
});

test('planner request: estimate only for one known place, package price when one is chosen', () => {
  const one = rowsOf(planGroups(site, full));
  assert.equal(one['Cab estimate'], '₹9,900 (demo fare)'); // 750 km at 12 plus 3 days at 300
  assert.equal(one.People, '2 adults');
  assert.equal(rowsOf(planGroups(site, { ...full, kids: 1 })).People, '2 adults and 1 child');
  assert.equal(rowsOf(planGroups(site, { ...full, places: ['Manali', 'Kasol'] }))['Cab estimate'], undefined);
  const pkg = rowsOf(planGroups(site, { ...full, places: [], package: 'kasol-3-days' }));
  assert.equal(pkg.Package, 'Kasol Tour, 3 days, 2 nights');
  assert.equal(pkg['Price shown'], '₹17,000 per person, all included');
  assert.equal(pkg['Going to'], undefined);
});

test('ready packages follow the ticked places and stop once one is chosen', () => {
  assert.deepEqual(readyPackages(site, { ...emptyPlan, places: ['Kasol'] }).map((p) => p.id), ['kasol-3-days', 'kasol-4-days']);
  assert.deepEqual(readyPackages(site, { ...emptyPlan, places: ['Delhi'] }), []);
  assert.deepEqual(readyPackages(site, { ...emptyPlan, places: ['Kasol'], package: 'kasol-3-days' }), []);
});

test('an offer counts only while it is lower than the usual price and not over', () => {
  const p = { ...startContent.packages[0], offerPrice: 14500, offerUntil: '2026-12-31' };
  assert.ok(onOffer(p, '2026-12-31'));
  assert.equal(priceOf(p, '2026-12-31'), 14500);
  assert.equal(priceOf(p, '2027-01-01'), 17000);
  assert.ok(!onOffer({ ...p, offerPrice: 18000 }, '2026-12-31'));
  assert.deepEqual(makeCatalog({ ...startContent, packages: [p, startContent.packages[1]] }).currentOffers('2026-12-31'), [p]);
});
