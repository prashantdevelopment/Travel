// What the server accepts from a browser. Dates are relative, so these do not expire.
import test from 'node:test';
import assert from 'node:assert/strict';
import { addDays, todayISO } from '../lib/dates.js';
import { makeCatalog } from '../lib/catalog.js';
import { readRequest as read } from '../lib/incoming.js';
import { emptyPlan } from '../lib/plan.js';
import { startContent } from '../lib/startContent.js';

const readRequest = (body) => read(makeCatalog(startContent), body);

const ref = 'DFT-ABC234';
const day = (n) => addDays(todayISO(), n);
const cab = (change = {}, details = {}) => ({
  ref, kind: 'cab', car: 'innova', trip: { from: 'zirakpur', to: 'manali', trip: 'round-trip', date: day(5), returnDate: day(7) },
  details: { name: ' Asha ', phone: '+91 98765 43210', pickup: 'House 5', time: '06:30', people: '6', note: '', ...details }, ...change,
});
const plan = (change = {}) => ({ ref, kind: 'plan', plan: { ...emptyPlan, places: ['Manali'], date: day(5), budget: 'Not sure yet', name: 'Asha', phone: '9876543210', ...change } });
const errorsOf = (body) => Object.keys(readRequest(body).errors ?? {}).filter((k) => readRequest(body).errors[k]);

test('a cab booking is priced by the server, whatever the browser says', () => {
  const { record } = readRequest(cab({ fare: { total: 1 }, total: 1, status: 'confirmed', type: 'lead', groups: [['x', [['y', 'z']]]] }));
  assert.equal(record.total, 15450);
  assert.equal(record.phone, '9876543210');
  assert.equal(record.name, 'Asha');
  assert.equal(record.type, 'booking');
  assert.equal(record.about, 'Zirakpur to Manali, Toyota Innova Crysta');
  assert.deepEqual(Object.keys(record).sort(), ['about', 'date', 'groups', 'kind', 'name', 'phone', 'ref', 'total', 'type']);
  assert.match(JSON.stringify(record.groups), /15,450/);
});

test('cab bookings with wrong details are refused', () => {
  assert.deepEqual(errorsOf(cab({ car: 'rocket' })), ['car']);
  assert.deepEqual(errorsOf(cab({}, { phone: '12345' })), ['phone']);
  assert.deepEqual(errorsOf(cab({}, { people: '9' })), ['people']);
  assert.deepEqual(errorsOf(cab({}, { name: { $ne: null } })), ['name']);
  assert.deepEqual(errorsOf(cab({ trip: { from: 'zirakpur', to: 'manali', trip: 'one-way', date: '2020-01-01' } })), ['date']);
  assert.deepEqual(errorsOf(cab({ trip: { from: 'amritsar', to: 'haridwar', trip: 'one-way', date: day(1) } })), ['to']);
  assert.ok(errorsOf(cab({ trip: null, details: null })).length);
});

test('a trip plan is a lead, with a package it is a booking', () => {
  assert.equal(readRequest(plan()).record.type, 'lead');
  assert.equal(readRequest(plan()).record.about, 'Manali');
  const { record } = readRequest(plan({ package: 'kasol-3-days', places: [] }));
  assert.equal(record.type, 'booking');
  assert.match(record.about, /Kasol/);
});

test('a trip plan keeps only choices we offer', () => {
  const { record } = readRequest(plan({ places: ['Manali', '<b>x</b>', 5], from: 'Mars', stay: 'Castle', car: 'rocket', days: 9999, adults: -4, kids: '3', extra: 'x' }));
  const text = JSON.stringify(record.groups);
  assert.doesNotMatch(text, /<b>|Mars|Castle|rocket|9999|-4/);
  assert.deepEqual(errorsOf(plan({ budget: 'Free' })), ['budget']);
  assert.deepEqual(errorsOf(plan({ places: 'Manali' })), ['places']);
});

test('daily rides and questions', () => {
  const ride = readRequest({ ref, kind: 'daily', ride: { pickup: 'Baltana', drop: 'IT Park', date: day(1), phone: '9876543210' } }).record;
  assert.equal(ride.about, 'Baltana to IT Park');
  assert.equal(ride.type, 'lead');
  assert.deepEqual(errorsOf({ ref, kind: 'daily', ride: {} }).sort(), ['date', 'drop', 'phone', 'pickup']);
  const question = readRequest({ ref, kind: 'question', question: { name: 'Asha', phone: '9876543210', about: 'Lottery', text: 'x'.repeat(900) } }).record;
  assert.equal(question.about, 'Something else');
  assert.equal(question.groups[0][1].at(-1)[1].length, 500);
  assert.deepEqual(errorsOf({ ref, kind: 'question', question: null }).sort(), ['name', 'phone', 'text']);
});

test('unknown kinds, numbers and bodies are refused', () => {
  for (const body of [null, 5, 'x', [], {}, { ref, kind: 'constructor' }, { ref, kind: '__proto__' }, { ...cab(), ref: { $ne: null } }, { ...cab(), ref: 'DFT-abc' }, { ...cab(), ref: undefined }]) assert.deepEqual(errorsOf(body), ['kind']);
});
