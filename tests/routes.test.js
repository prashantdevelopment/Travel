import test from 'node:test';
import assert from 'node:assert/strict';
import { makeCatalog } from '../lib/catalog.js';
import { routeCity, routeDays, routeFares, routeHref, routeQuestions } from '../lib/routes.js';
import { routeSchema } from '../lib/schema.js';
import { startContent } from '../lib/startContent.js';

const site = (demo) => makeCatalog({ ...startContent, settings: { ...startContent.settings, demo } });
const delhi = site(false).findCity('delhi');

test('every city away from the tricity has a route page, nothing else does', () => {
  const s = site(false);
  for (const city of s.awayCities) assert.equal(routeCity(s, routeHref(city.id).split('/').pop()), city);
  for (const slug of ['zirakpur-to-mohali', 'zirakpur-to-', 'delhi', 'daily']) assert.equal(routeCity(s, slug), undefined);
});

test('route fares are the fares of the search', () => {
  const dzire = routeFares(site(false), delhi).find((x) => x.car.id === 'dzire');
  assert.equal(dzire.oneWay, 250 * 12 + 300);
  assert.equal(routeDays(delhi.km), 2);
  assert.equal(dzire.roundTrip, 500 * 12 + 2 * 300);
  assert.equal(routeDays(105), 1);
});

test('real fares are quoted to search engines and AI, demo fares never', () => {
  const real = JSON.stringify([routeQuestions(site(false), delhi), routeSchema(site(false), delhi)]);
  assert.match(real, /starts at ₹3,300 in a Swift Dzire/);
  assert.match(real, /"lowPrice":3300,"highPrice":7000/);
  assert.doesNotMatch(JSON.stringify([routeQuestions(site(true), delhi), routeSchema(site(true), delhi)]), /₹|Price/);
});

test('a short route says the km it is billed for', () => {
  const s = site(false);
  assert.match(routeQuestions(s, s.findCity('kasauli'))[2].a, /billed for 100 km/);
});
