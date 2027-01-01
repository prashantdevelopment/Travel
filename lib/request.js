// What a visitor sends us: the lines shown on the review page and the WhatsApp message made from them.
// Pure, so the server saves the same lines the visitor saw (lib/incoming.js).
import { longDate, shortDate } from './dates.js';
import { checkDate } from './fare.js';
import { plural, rupees } from './format.js';

const letters = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

export const newRef = () => `DFT-${[...crypto.getRandomValues(new Uint8Array(6))].map((n) => letters[n % letters.length]).join('')}`;

export const isRef = (value) => typeof value === 'string' && new RegExp(`^DFT-[${letters}]{6}$`).test(value);

// 10 digits from what people really type: +91 98765 43210, 098765-43210.
export const cleanPhone = (value) => value.replace(/[\s-]/g, '').replace(/^(\+91|0)/, '');
export const isPhone = (value) => /^[6-9]\d{9}$/.test(cleanPhone(value));

export const demoNote = (site) => (site.settings.demo ? ' (demo fare)' : '');

// Drops the lines the visitor left empty.
export const filled = (rows) => rows.filter(([, value]) => value);

export const cleanLine = (value) => String(value).replace(/\s+/g, ' ');

// Every WhatsApp message: a bold title, the booking number if there is one, a greeting if there is one, then
// bold headings with one detail per line.
export const buildMessage = (title, ref, groups, hello) =>
  [`*${title}*`, ...(ref ? [`Booking no. ${ref}`] : []), ...(hello ? [`\n${hello}`] : []), ...groups.map(([heading, rows]) => `\n*${heading}*\n${rows.map(([label, value]) => `${label}: ${cleanLine(value)}`).join('\n')}`)].join('\n');

export const routeName = (site, trip) => `${site.cityName(trip.from)} to ${site.cityName(trip.to)}`;

// What the cab details form holds. `tripKey` ties the booking number to one trip and car. Any
// change gives a new number, because a number that was already sent must not mean something else.
export const emptyDetails = { name: '', phone: '', pickup: '', time: '', people: '', note: '', ref: '', tripKey: '' };

export function validateDetails({ name, phone, pickup, people }, seats) {
  const errors = {};
  if (!name.trim()) errors.name = 'Tell us your name.';
  if (!isPhone(phone)) errors.phone = 'Enter a 10 digit mobile number.';
  if (!pickup.trim()) errors.pickup = 'Tell us where to pick you up.';
  if (people.trim() && !(/^\d+$/.test(people.trim()) && +people >= 1 && +people <= seats)) errors.people = `This car seats ${seats}.`;
  return errors;
}

export function cabGroups(site, trip, car, fare, details) {
  const roundTrip = trip.trip === 'round-trip';
  return [
    ['Trip', filled([
      ['Route', routeName(site, trip)],
      ['Type', roundTrip ? `Round trip, ${plural(fare.days, 'day')}` : 'One way'],
      ['Leaving', longDate(trip.date) + (details.time ? `, ${details.time}` : '')],
      ['Coming back', roundTrip && longDate(trip.returnDate)],
      ['People', details.people.trim()],
    ])],
    ['Car and fare', [
      ['Car', car.name],
      [`${fare.billedKm} km at ₹${car.perKm}`, rupees(fare.kmFare)],
      ['Driver allowance', rupees(fare.driverAllowance)],
      ['Estimated fare', rupees(fare.total) + demoNote(site)],
      ['Extra', 'Tolls, parking and state tax'],
    ]],
    ['Customer', filled([
      ['Name', details.name.trim()],
      ['Mobile', cleanPhone(details.phone)],
      ['Pickup', details.pickup.trim()],
      ['Note', details.note.trim()],
    ])],
  ];
}

// Daily pick and drop
export const dailyErrors = ({ pickup, drop, date, phone }) => ({
  pickup: !pickup.trim() && 'Tell us the pickup area.', drop: !drop.trim() && 'Tell us the drop area.', date: checkDate(date), phone: !isPhone(phone) && 'Enter 10 digits.',
});
export const dailyGroups = ({ pickup, drop, date, phone }) => [['Ride', [['Pickup', pickup.trim()], ['Drop', drop.trim()], ['Starting from', shortDate(date)], ['Mobile', cleanPhone(phone)]]]];

// Questions from the contact page
export const topics = ['A cab booking', 'A tour package', 'The Chardham Yatra', 'Daily pick and drop', 'Something else'];
export const questionErrors = ({ name, phone, text }) => ({
  name: !name.trim() && 'Tell us your name.', phone: !isPhone(phone) && 'Enter a 10 digit mobile number.', text: !text.trim() && 'Write your question.',
});
export const questionGroups = ({ name, phone, about, text }) => [['Question', [['Name', name.trim()], ['Mobile', cleanPhone(phone)], ['About', about], ['Question', text.trim()]]]];
