// The email the owner gets for a new request.
import test from 'node:test';
import assert from 'node:assert/strict';
import { requestMail } from '../lib/mail.js';

const record = { ref: 'DFT-ABC234', kind: 'cab', type: 'booking', name: 'Asha\r\nBcc: x@y.in', phone: '9876543210', about: 'Zirakpur to Shimla, Swift Dzire', groups: [['Trip', [['Route', 'Zirakpur to Shimla']]], ['Customer', [['Name', 'Asha'], ['Note', '<script>alert("1")</script> & more']]]] };

test('every detail is in the email, as text and as a table', () => {
  const { subject, text, html } = requestMail(record, 'https://site.example');
  assert.equal(subject, 'New cab booking: Asha Bcc: x@y.in, Zirakpur to Shimla, Swift Dzire (DFT-ABC234)');
  for (const part of ['Zirakpur to Shimla', 'DFT-ABC234', '+919876543210', 'https://site.example/admin/bookings/DFT-ABC234']) assert.ok(text.includes(part) && html.includes(part), part);
  assert.match(text, /\nRoute: Zirakpur to Shimla\n/);
});

test('what a visitor types cannot become part of the page', () => {
  const { html } = requestMail(record, 'https://site.example');
  assert.ok(!html.includes('<script') && html.includes('&#60;script&#62;'));
});

test('the title says what came in', () => {
  const title = (change) => requestMail({ ...record, ...change }, '').subject.split(':')[0];
  assert.deepEqual([title({ kind: 'daily' }), title({ kind: 'question' }), title({ kind: 'plan' }), title({ kind: 'plan', type: 'lead' })], ['New daily ride', 'New question', 'New package booking', 'New trip request']);
});
