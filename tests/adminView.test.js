// The WhatsApp messages from the owner to a customer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { replyText } from '../lib/adminView.js';

const booking = {
  ref: 'DFT-ABC234', type: 'booking', status: 'new', name: 'Asha', date: '2027-01-11', finalFare: 0, driver: '',
  groups: [
    ['Trip', [['Route', 'Zirakpur to Shimla'], ['Leaving', 'Mon, 11 January 2027, 06:30']]],
    ['Car and fare', [['Car', 'Swift Dzire'], ['105 km at ₹12', '₹1,260'], ['Driver allowance', '₹300'], ['Estimated fare', '₹1,560'], ['Extra', 'Tolls, parking and state tax']]],
    ['Customer', [['Name', 'Asha'], ['Mobile', '9876543210'], ['Budget', '₹15,000 to ₹30,000']]],
  ],
};

test('a new booking: title, number, greeting and every detail on its own line', () => {
  assert.equal(replyText(booking), `*We have your booking*
Booking no. DFT-ABC234

Hello Asha,
Thank you. We will confirm the car and the fare shortly.

*Trip*
Route: Zirakpur to Shimla
Leaving: Mon, 11 January 2027, 06:30

*Car and fare*
Car: Swift Dzire
105 km at ₹12: ₹1,260
Driver allowance: ₹300
Estimated fare: ₹1,560
Extra: Tolls, parking and state tax

*Customer*
Name: Asha
Mobile: 9876543210
Budget: ₹15,000 to ₹30,000

Dhruv Fine Trip`);
});

test('a confirmed one shows the final fare and driver, and no older price', () => {
  const text = replyText({ ...booking, status: 'confirmed', finalFare: 1800, driver: 'Raj, PB 01 1234' });
  assert.match(text, /^\*Your trip is confirmed\*\n/);
  assert.match(text, /\*Confirmed\*\nTravel date: Mon, 11 January 2027\nFinal fare: ₹1,800\nDriver and car: Raj, PB 01 1234\n/);
  assert.match(text, /\*Car and fare\*\nCar: Swift Dzire\nExtra: Tolls/);
  assert.match(text, /Budget: ₹15,000 to ₹30,000/);
  assert.match(replyText({ ...booking, status: 'confirmed' }), /Estimated fare: ₹1,560/);
});

test('completed and cancelled ones are short, leads are requests, a missing name is fine', () => {
  for (const status of ['done', 'cancelled']) {
    const text = replyText({ ...booking, status });
    assert.match(text, /Route: Zirakpur to Shimla/);
    assert.doesNotMatch(text, /Car and fare|Mobile/);
  }
  assert.match(replyText({ ...booking, type: 'lead', name: '' }), /^\*We have your request\*[^]*Hello there,/);
  assert.match(replyText({ ...booking, type: 'lead', kind: 'question' }), /answer your question/);
});
