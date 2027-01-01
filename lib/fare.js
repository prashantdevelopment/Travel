// Trip checks and fares. Pure: the browser shows these numbers and the server works them out again on
// every booking. `site` is the catalog with the owner's cities, cars and rates (lib/catalog.js). Tolls, parking and state entry tax are paid on the way.
import { isDate, todayISO } from './dates.js';

export const MAX_DAYS = 30;

// Calendar days from start to end, both counted: same day = 1.
export const tripDays = (start, end) => (Date.parse(end) - Date.parse(start)) / 86_400_000 + 1;

// A trip from the address bar, where anything can be typed. Unknown cities become empty so the form
// asks again; a link without a date means today.
export function readTrip(site, query) {
  const text = (key) => (typeof query[key] === 'string' ? query[key] : '');
  const city = (key) => (site.findCity(text(key)) ? text(key) : '');
  const roundTrip = text('trip') === 'round-trip';
  return { from: city('from'), to: city('to'), trip: roundTrip ? 'round-trip' : 'one-way', date: text('date') || todayISO(), returnDate: roundTrip ? text('returnDate') : '' };
}

export const tripQuery = ({ from, to, trip, date, returnDate }, car) =>
  new URLSearchParams({ from, to, trip, date, ...(trip === 'round-trip' && { returnDate }), ...(car && { car }) }).toString();

// Results for a one way trip from Zirakpur today (links on static pages carry no date).
// Links to it use prefetch={false}: a search is made new for every visit, so loading it in advance is costly.
export const cabsTo = (cityId) => `/cabs/search?from=zirakpur&to=${cityId}&trip=one-way`;

export const checkDate = (date, today = todayISO()) => {
  if (!isDate(date)) return 'Choose a date.';
  return date < today ? 'This date has passed.' : '';
};

// Returns { field: message } for every problem with a search; empty means it can be priced.
export function validateTrip(site, { from, to, trip, date, returnDate }, today = todayISO()) {
  const errors = {};
  if (!site.findCity(from)) errors.from = 'Choose where you start from.';
  if (!site.findCity(to)) errors.to = 'Choose where you are going.';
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
export function priceFor({ settings }, km, roundTrip, days, car) {
  const billedKm = roundTrip ? Math.max(2 * km, settings.dayKm * days) : Math.max(km, settings.minKm);
  const kmFare = billedKm * car.perKm;
  const driverAllowance = days * car.driverPerDay;
  return { km, days, billedKm, kmFare, driverAllowance, total: kmFare + driverAllowance };
}

// Fare for one car on a checked trip, or null when we have no distance for this pair.
export function quote(site, trip, car) {
  const km = site.distanceKm(trip.from, trip.to);
  if (km === null) return null;
  const roundTrip = trip.trip === 'round-trip';
  return priceFor(site, km, roundTrip, roundTrip ? tripDays(trip.date, trip.returnDate) : 1, car);
}

// Every car with its fare. Null when the page should offer WhatsApp instead.
export const quoteAll = (site, trip) => (site.distanceKm(trip.from, trip.to) === null ? null : site.cars.map((car) => ({ car, fare: quote(site, trip, car) })));

// The "from" price on route cards: one way from the tricity in the cheapest car.
export const lowestFare = (site, cityId) => priceFor(site, site.distanceKm('zirakpur', cityId), false, 1, site.cheapestCar).total;
