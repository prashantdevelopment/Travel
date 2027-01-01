import test from 'node:test';
import assert from 'node:assert/strict';
import { rightAddress, siteUrl } from '../lib/site.js';

test('every other address goes to the same page on the domain', () => {
  for (const other of ['https://www.dhruvfinetrip.com', 'http://dhruvfinetrip.com', 'https://dhruv-fine-trip.dhruvfinetrip.workers.dev']) {
    assert.equal(rightAddress(`${other}/cabs/search?from=zirakpur&to=delhi`), `${siteUrl}/cabs/search?from=zirakpur&to=delhi`);
  }
  assert.equal(rightAddress(`${siteUrl}/cabs?from=zirakpur`), undefined);
  assert.equal(rightAddress('http://localhost:3100/cabs'), undefined);
});
