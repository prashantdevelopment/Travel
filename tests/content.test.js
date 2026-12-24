import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import * as business from '../lib/business.js';
import * as cabs from '../lib/cabs.js';
import { findCity, distanceKm } from '../lib/cities.js';
import * as content from '../lib/content.js';
import { photoCredits } from '../lib/credits.js';
import { packages } from '../lib/packages.js';

const { places, picks, guestPhotos, faqs } = content;
const file = (path) => new URL(`../public/img/${path}`, import.meta.url);
const pics = [...packages, ...places, ...picks, ...guestPhotos, ...photoCredits, ...cabs.models.map((m) => ({ pic: `car-${m.id}` }))].map((x) => x.pic);

test('every photo exists in both sizes', () => {
  for (const pic of new Set(pics)) for (const w of [640, 1400]) assert.ok(existsSync(file(`${pic}-${w}.webp`)), `${pic} ${w}`);
  assert.equal(readdirSync(file('')).length % 2, 0);
});

test('photos have a description', () => {
  for (const x of [...packages, ...places, ...picks, ...guestPhotos]) assert.ok(x.alt?.length > 5, x.name ?? x.pic);
});

test('packages and places point to cities we can price', () => {
  for (const x of packages) assert.ok(distanceKm('zirakpur', x.to) > 0, x.id);
  for (const x of places) assert.ok(findCity(x.city).hours > 0, x.id);
});

test('monthly picks cover the whole year and link to real pages', () => {
  for (let m = 0; m < 12; m++) assert.ok(picks.some((p) => p.months.includes(m)), content.monthNames[m]);
  for (const p of picks) assert.ok(p.href === '/chardham' || places.some((x) => p.href === `/destinations/${x.id}`), p.href);
});

test("client prices are the client's own, and no offer is made up", () => {
  assert.deepEqual(Object.fromEntries(packages.filter((p) => p.price).map((p) => [p.id, p.price])), { 'kasol-3-days': 17000, 'manali-4-days': 16500, 'kasol-4-days': 13900 });
  assert.ok(packages.every((p) => !p.offer));
});

test('the answers name only cars the client owns', () => {
  const cars = faqs.find((f) => f.q.startsWith('Which cars')).a;
  for (const m of cabs.models) assert.equal(cars.includes(m.name.replace('Maruti ', '')), !m.demoModel, m.name);
});

test('copy has no dashes used as punctuation and no arrows', () => {
  const words = JSON.stringify([business.business, content, cabs.categories, cabs.models, packages]);
  assert.doesNotMatch(words, /[–—→←]| - /);
});

test('links carry the right number and encode the message', () => {
  assert.equal(business.telLink(), 'tel:+917310224488');
  assert.equal(business.formatPhone('9621110066'), '+91 96211 10066');
  const url = new URL(business.askLink('fare for A & B?'));
  assert.equal(url.pathname, '/917310224488');
  assert.equal(url.searchParams.get('text'), 'Hi Dhruv Fine Trip, fare for A & B?');
});
