import { test } from 'node:test';
import assert from 'node:assert/strict';
import { TRICITY, awayCities, cities, distanceKm, findCity, popularCities } from '../lib/cities.js';
import { categories, cheapestModel, findModel, modelFor, models, modelsIn } from '../lib/cabs.js';
import { addDays, isDate, todayISO } from '../lib/dates.js';
import { cabsTo, lowestFare, quote, quoteAll, readTrip, tripDays, tripQuery, validateTrip } from '../lib/fare.js';

const today = '2026-12-10';
const oneWay = { from: 'zirakpur', to: 'manali', trip: 'one-way', date: '2026-12-15', returnDate: '' };
const roundTrip = { ...oneWay, trip: 'round-trip', returnDate: '2026-12-18' };
const innova = findModel('innova');

test('tricity cities share distances and either order works', () => {
  for (const { id } of cities.filter((c) => c.group === TRICITY)) {
    assert.equal(distanceKm(id, 'delhi'), 250, id);
    assert.equal(distanceKm('delhi', id), 250, id);
  }
});

test('no distance inside a zone, for unknown cities or for pairs we do not have', () => {
  assert.equal(distanceKm('zirakpur', 'chandigarh'), null);
  assert.equal(distanceKm('zirakpur', 'goa'), null);
  assert.equal(distanceKm('manali', 'haridwar'), null);
});

test('every city outside the tricity can be priced, and popular ones show a driving time', () => {
  for (const c of awayCities) assert.ok(distanceKm('zirakpur', c.id) > 0, c.id);
  for (const c of popularCities) assert.ok(c.hours > 0, c.id);
  assert.equal(new Set(cities.map((c) => c.id)).size, cities.length);
});

test('every model has a known category and a rate', () => {
  for (const m of models) assert.ok(categories.some((c) => c.id === m.category) && m.perKm > 0 && m.driverPerDay > 0, m.id);
  for (const c of categories) assert.ok(modelsIn(c.id).length, c.id);
});

test('the suggested car is the smallest, then cheapest, that seats everyone', () => {
  assert.equal(modelFor(1).id, 'dzire');
  assert.equal(modelFor(5).id, 'ertiga');
  assert.equal(modelFor(7).id, 'innova');
  assert.equal(modelFor(12).id, 'tempo');
  assert.equal(modelFor(30).id, 'tempo');
});

test('today is the Indian date, also when the server clock is in UTC', () => {
  assert.equal(todayISO(new Date('2026-12-10T18:29:00Z')), '2026-12-10');
  assert.equal(todayISO(new Date('2026-12-10T18:31:00Z')), '2026-12-11');
  assert.equal(addDays('2026-12-31', 1), '2027-01-01');
});

test('a complete search is valid', () => {
  assert.deepEqual(validateTrip(oneWay, today), {});
  assert.deepEqual(validateTrip(roundTrip, today), {});
  assert.deepEqual(validateTrip({ ...oneWay, date: today }, today), {});
});

test('search errors: missing, unknown and same cities, bad trip kind', () => {
  assert.deepEqual(Object.keys(validateTrip({}, today)).sort(), ['date', 'from', 'to', 'trip']);
  assert.ok(validateTrip({ ...oneWay, to: 'goa' }, today).to);
  assert.match(validateTrip({ ...oneWay, to: 'zirakpur' }, today).to, /different/);
  assert.ok(validateTrip({ ...oneWay, trip: 'hourly' }, today).trip);
});

test('past, impossible and badly formatted dates are refused', () => {
  assert.match(validateTrip({ ...oneWay, date: '2026-12-09' }, today).date, /passed/);
  for (const bad of ['2027-02-31', '15/12/2026', '2027-13-01', '', undefined]) assert.ok(!isDate(bad) && validateTrip({ ...oneWay, date: bad }, today).date, bad);
});

test('round trip needs a return date on or after the start, within 30 days', () => {
  assert.ok(validateTrip({ ...roundTrip, returnDate: '' }, today).returnDate);
  assert.match(validateTrip({ ...roundTrip, returnDate: '2026-12-14' }, today).returnDate, /after/);
  assert.deepEqual(validateTrip({ ...roundTrip, returnDate: '2026-12-15' }, today), {});
  assert.deepEqual(validateTrip({ ...roundTrip, returnDate: '2027-01-13' }, today), {});
  assert.match(validateTrip({ ...roundTrip, returnDate: '2027-01-14' }, today).returnDate, /30 days/);
});

test('a trip read from the address bar: unknown values become empty, a missing date means today', () => {
  assert.deepEqual(readTrip({ from: 'x', to: ['delhi', 'manali'], trip: 'nope', date: '2026-12-15', returnDate: '2026-12-18' }), { from: '', to: '', trip: 'one-way', date: '2026-12-15', returnDate: '' });
  assert.equal(readTrip({}).date, todayISO());
  assert.deepEqual(readTrip(Object.fromEntries(new URLSearchParams(tripQuery(roundTrip)))), roundTrip);
  assert.equal(new URLSearchParams(tripQuery(oneWay, 'innova')).get('car'), 'innova');
  assert.deepEqual(validateTrip(readTrip(Object.fromEntries(new URL(cabsTo('delhi'), 'http://x').searchParams))), {});
});

test('one way fare: km times rate plus one driver day, billed for at least 100 km', () => {
  assert.deepEqual(quote(oneWay, innova), { km: 300, days: 1, billedKm: 300, kmFare: 5700, driverAllowance: 400, total: 6100 });
  assert.equal(quote({ ...oneWay, to: 'kasauli' }, findModel('dzire')).total, 100 * 12 + 300);
  assert.equal(lowestFare('manali'), 300 * cheapestModel.perKm + cheapestModel.driverPerDay);
});

test('round trip fare: both ways or 250 km a day, whichever is more, plus driver days', () => {
  assert.equal(tripDays('2026-12-31', '2027-01-01'), 2);
  assert.deepEqual(quote(roundTrip, innova), { km: 300, days: 4, billedKm: 1000, kmFare: 19000, driverAllowance: 1600, total: 20600 });
  assert.equal(quote({ ...roundTrip, to: 'delhi', returnDate: roundTrip.date }, innova).billedKm, 500);
});

test('results list every model, or nothing for a route without a distance', () => {
  assert.equal(quoteAll(oneWay).length, models.length);
  assert.equal(quoteAll({ ...oneWay, to: 'chandigarh' }), null);
  assert.equal(quote({ ...oneWay, to: 'chandigarh' }, innova), null);
  assert.equal(findCity('nowhere'), undefined);
});
