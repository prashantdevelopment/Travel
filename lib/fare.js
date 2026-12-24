// Trip checks and fares. Pure: the browser shows these numbers and the server will recompute them
// on every booking, so both always agree. Tolls, parking and state entry tax are paid on the way.
import { isDate, todayISO } from './dates.js';
import { distanceKm, findCity } from './cities.js';
import { cheapestModel, models } from './cabs.js';

export const ONE_WAY_MIN_KM = 100;
export const ROUND_TRIP_KM_PER_DAY = 250;
export const MAX_DAYS = 30;

// Calendar days from start to end, both counted: same day = 1.
export const tripDays = (start, end) => (Date.parse(end) - Date.parse(start)) / 86_400_000 + 1;

// A trip from the address bar, where anything can be typed. Unknown cities become empty so the form
// asks again; a link without a date means today.
export function readTrip(query) {
  const text = (key) => (typeof query[key] === 'string' ? query[key] : '');
  const city = (key) => (findCity(text(key)) ? text(key) : '');
  const roundTrip = text('trip') === 'round-trip';
  return { from: city('from'), to: city('to'), trip: roundTrip ? 'round-trip' : 'one-way', date: text('date') || todayISO(), returnDate: roundTrip ? text('returnDate') : '' };
}

export const tripQuery = ({ from, to, trip, date, returnDate }, car) =>
  new URLSearchParams({ from, to, trip, date, ...(trip === 'round-trip' && { returnDate }), ...(car && { car }) }).toString();

// Results for a one way trip from Zirakpur today (links on static pages carry no date).
export const cabsTo = (cityId) => `/cabs/search?from=zirakpur&to=${cityId}&trip=one-way`;

export const checkDate = (date, today = todayISO()) => {
  if (!isDate(date)) return 'Choose a date.';
  return date < today ? 'This date has passed.' : '';
};

// Returns { field: message } for every problem with a search; empty means it can be priced.
export function validateTrip({ from, to, trip, date, returnDate }, today = todayISO()) {
  const errors = {};
  if (!findCity(from)) errors.from = 'Choose where you start from.';
  if (!findCity(to)) errors.to = 'Choose where you are going.';
  else if (from === to) errors.to = 'Choose a different city.';
  if (trip !== 'one-way' && trip !== 'round-trip') errors.trip = 'Choose one way or round trip.';
  if (checkDate(date, today)) errors.date = checkDate(date, today);
  else if (trip === 'round-trip') {
    if (!isDate(returnDate)) errors.returnDate = 'Choose a return date.';
    else if (returnDate < date) errors.returnDate = 'Return after you leave.';
    else if (tripDays(date, returnDate) > MAX_DAYS) errors.returnDate = `Call us for over ${MAX_DAYS} days.`;
  }
  return errors;
}

// Fare for a distance, with the parts shown to the visitor.
export function priceFor(km, roundTrip, days, model) {
  const billedKm = roundTrip ? Math.max(2 * km, ROUND_TRIP_KM_PER_DAY * days) : Math.max(km, ONE_WAY_MIN_KM);
  const kmFare = billedKm * model.perKm;
  const driverAllowance = days * model.driverPerDay;
  return { km, days, billedKm, kmFare, driverAllowance, total: kmFare + driverAllowance };
}

// Fare for one model on a checked trip, or null when we have no distance for this pair.
export function quote(trip, model) {
  const km = distanceKm(trip.from, trip.to);
  if (km === null) return null;
  const roundTrip = trip.trip === 'round-trip';
  return priceFor(km, roundTrip, roundTrip ? tripDays(trip.date, trip.returnDate) : 1, model);
}

// Every model with its fare. Null when the page should offer WhatsApp instead.
export const quoteAll = (trip) => (distanceKm(trip.from, trip.to) === null ? null : models.map((model) => ({ model, fare: quote(trip, model) })));

// The "from" price on route cards: one way from the tricity in the cheapest car.
export const lowestFare = (cityId) => priceFor(distanceKm('zirakpur', cityId), false, 1, cheapestModel).total;
